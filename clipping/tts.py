"""Voce (Kokoro gratis o ElevenLabs) + tempi delle parole per i sottotitoli."""
from __future__ import annotations

import re
from difflib import SequenceMatcher
from pathlib import Path

import numpy as np
import requests
import soundfile as sf

from .config import env

SR = 24000
PAUSE = 0.18  # secondi di silenzio tra le scene

_kokoro = None


def _kokoro_scene(cfg: dict, text: str) -> np.ndarray:
    global _kokoro
    from kokoro import KPipeline
    lang = cfg["canale"]["lingua"]
    if _kokoro is None:
        _kokoro = KPipeline(lang_code={"it": "i", "en": "a"}.get(lang, "a"))
    v = cfg["voce"]
    parts = [np.asarray(audio, dtype=np.float32)
             for _, _, audio in _kokoro(text, voice=v["kokoro_voce"], speed=v["kokoro_velocita"])]
    return np.concatenate(parts) if parts else np.zeros(0, dtype=np.float32)


def _decode_mp3(data: bytes) -> np.ndarray:
    import subprocess
    r = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", "pipe:0", "-f", "s16le", "-ac", "1",
                        "-ar", str(SR), "pipe:1"], input=data, capture_output=True, check=True)
    return np.frombuffer(r.stdout, dtype=np.int16).astype(np.float32) / 32768.0


def pick_voice(cfg: dict) -> str:
    """Gio (13/12): voci che si alternano da un video all'altro (voce.rotazione in config).
    Prende la voce successiva a quella dell'ultimo video (data/esecuzioni.json) e la mette in cfg["voce"]."""
    import json
    from .config import DATA
    v = cfg["voce"]
    rot = v.get("rotazione") or []
    if not rot:
        return v.get("edge_voce", "it-IT-DiegoNeural")
    last = None
    try:
        for r in reversed(json.loads((DATA / "esecuzioni.json").read_text(encoding="utf-8"))):
            if r.get("voce_edge"):
                last = r["voce_edge"]; break
    except Exception:
        pass
    names = [r["voce"] for r in rot]
    i = (names.index(last) + 1) % len(rot) if last in names else 0
    v["edge_voce"] = rot[i]["voce"]
    v["edge_velocita"] = rot[i].get("velocita", "+5%")
    v["edge_tono"] = rot[i].get("tono", "+0Hz")
    return v["edge_voce"]


def _edge_scene(cfg: dict, text: str) -> np.ndarray:
    """Voci neurali Microsoft (gratis): molto più naturali di Kokoro in italiano."""
    import edge_tts
    v = cfg["voce"]
    com = edge_tts.Communicate(text, v.get("edge_voce", "it-IT-DiegoNeural"),
                               rate=v.get("edge_velocita", "+5%"), pitch=v.get("edge_tono", "+0Hz"))
    audio = b"".join(c["data"] for c in com.stream_sync() if c["type"] == "audio")
    return _decode_mp3(audio)


def _elevenlabs_scene(cfg: dict, text: str, previous: str, following: str) -> np.ndarray:
    v = cfg["voce"]
    r = requests.post(
        f"https://api.elevenlabs.io/v1/text-to-speech/{v['elevenlabs_voice_id']}",
        params={"output_format": "pcm_24000"},
        headers={"xi-api-key": env("ELEVENLABS_API_KEY")},
        json={"text": text, "model_id": v["elevenlabs_modello"],
              "previous_text": previous, "next_text": following},
        timeout=120,
    )
    r.raise_for_status()
    return np.frombuffer(r.content, dtype=np.int16).astype(np.float32) / 32768.0


def _heard_words(cfg: dict, audio: Path) -> list[dict]:
    from faster_whisper import WhisperModel
    model = WhisperModel("small", device="cpu", compute_type="int8")
    segments, _ = model.transcribe(str(audio), language=cfg["canale"]["lingua"], word_timestamps=True)
    return [{"w": w.word.strip(), "start": w.start, "end": w.end} for s in segments for w in s.words]


def _synthesize_continuous(cfg: dict, scenes: list[dict], out: Path) -> tuple[Path, list[dict]]:
    """Voce letta tutta di fila (intonazione naturale, niente pause artificiali tra le frasi).
    I confini delle scene si ricavano poi dai tempi delle parole sentite da Whisper."""
    full = " ".join(s["testo"].strip() for s in scenes)
    audio = _edge_scene(cfg, full)
    path = out / "voce.wav"
    sf.write(path, audio, SR)
    total = len(audio) / SR
    heard = _heard_words(cfg, path)
    script, owner = [], []
    for i, s in enumerate(scenes):
        for w in s["testo"].split():
            script.append(w)
            owner.append(i)
    times: list = [None] * len(script)
    sm = SequenceMatcher(None, [_tok(w) for w in script], [_tok(h["w"]) for h in heard], autojunk=False)
    for a, b, size in sm.get_matching_blocks():
        for k in range(size):
            times[a + k] = (heard[b + k]["start"], heard[b + k]["end"])
    words = _fill_gaps(script, times, 0.0, total)
    timed = []
    for i, s in enumerate(scenes):
        ws = [w for w, o in zip(words, owner) if o == i]
        timed.append({**s, "start": ws[0]["start"] if ws else 0.0, "end": ws[-1]["end"] if ws else 0.0})
    # le scene si toccano: ogni scena inizia dove finisce la precedente (niente buchi)
    timed[0]["start"] = 0.0
    for a, b in zip(timed, timed[1:]):
        mid = (a["end"] + b["start"]) / 2
        a["end"], b["start"] = mid, mid
    timed[-1]["end"] = total
    return path, timed


def synthesize(cfg: dict, scenes: list[dict], out: Path) -> tuple[Path, list[dict]]:
    """Crea voce.wav e restituisce le scene con start/end in secondi."""
    if cfg["voce"]["motore"] == "edge" and cfg["voce"].get("continua", True):
        try:
            return _synthesize_continuous(cfg, scenes, out)
        except Exception as e:
            print(f"Voce continua non riuscita ({e}): uso la voce frase per frase")
    chunks, timed, t = [], [], 0.0
    silence = np.zeros(int(PAUSE * SR), dtype=np.float32)
    texts = [s["testo"] for s in scenes]
    for i, scene in enumerate(scenes):
        engine = cfg["voce"]["motore"]
        if engine == "elevenlabs":
            audio = _elevenlabs_scene(cfg, scene["testo"], " ".join(texts[:i]), " ".join(texts[i + 1:]))
        elif engine == "edge":
            audio = _edge_scene(cfg, scene["testo"])
        else:
            audio = _kokoro_scene(cfg, scene["testo"])
        dur = len(audio) / SR
        timed.append({**scene, "start": t, "end": t + dur})
        chunks += [audio, silence]
        t += dur + PAUSE
    path = out / "voce.wav"
    sf.write(path, np.concatenate(chunks), SR)
    return path, timed


# ---------------------------------------------------------------- word timestamps

def _tok(w: str) -> str:
    return re.sub(r"[^\w]", "", w.lower())


def word_timestamps(cfg: dict, audio: Path, scenes: list[dict]) -> list[dict]:
    """Tempi parola-per-parola: Whisper ascolta l'audio, il testo resta quello del copione."""
    from faster_whisper import WhisperModel
    model = WhisperModel("small", device="cpu", compute_type="int8")
    segments, _ = model.transcribe(str(audio), language=cfg["canale"]["lingua"], word_timestamps=True)
    heard = [{"w": w.word.strip(), "start": w.start, "end": w.end} for s in segments for w in s.words]

    words: list[dict] = []
    for scene in scenes:
        script_words = scene["testo"].split()
        window = [h for h in heard if scene["start"] - 0.1 <= (h["start"] + h["end"]) / 2 <= scene["end"] + 0.1]
        times: list[tuple[float, float] | None] = [None] * len(script_words)
        sm = SequenceMatcher(None, [_tok(w) for w in script_words], [_tok(h["w"]) for h in window], autojunk=False)
        for a, b, size in sm.get_matching_blocks():
            for k in range(size):
                times[a + k] = (window[b + k]["start"], window[b + k]["end"])
        words += _fill_gaps(script_words, times, scene["start"], scene["end"])
    return words


def _fill_gaps(ws: list[str], times: list, s0: float, s1: float) -> list[dict]:
    """Le parole non riconosciute ricevono un tempo interpolato in base alla lunghezza."""
    out, i, n = [], 0, len(ws)
    while i < n:
        if times[i] is not None:
            out.append({"word": ws[i], "start": times[i][0], "end": times[i][1]})
            i += 1
            continue
        j = i
        while j < n and times[j] is None:
            j += 1
        left = out[-1]["end"] if out else s0
        right = times[j][0] if j < n else s1
        span = max(right - left, 0.05 * (j - i))
        total = sum(len(w) for w in ws[i:j]) or 1
        t = left
        for k in range(i, j):
            d = span * len(ws[k]) / total
            out.append({"word": ws[k], "start": t, "end": t + d})
            t += d
        i = j
    return out
