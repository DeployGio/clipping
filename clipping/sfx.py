"""Effetti sonori generati col codice (gratis, nessun file con diritti): whoosh ai cambi
di scena e "pop" quando compaiono puntine, foto o numeri."""
from __future__ import annotations

from pathlib import Path

import numpy as np
import soundfile as sf

SR = 48000


def _whoosh(rng: np.random.Generator, dur: float = 0.42) -> np.ndarray:
    n = int(SR * dur)
    noise = rng.standard_normal(n)
    # filtro passa-basso che si apre e si chiude: suono d'aria che passa
    out = np.zeros(n)
    acc = 0.0
    for i in range(n):
        a = 0.02 + 0.25 * np.sin(np.pi * i / n) ** 2
        acc += a * (noise[i] - acc)
        out[i] = acc
    env = np.sin(np.pi * np.linspace(0, 1, n)) ** 1.5
    return out * env / (np.abs(out).max() + 1e-9)


def _pop(dur: float = 0.09) -> np.ndarray:
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    freq = 900 * np.exp(-t * 30) + 220
    wave = np.sin(2 * np.pi * np.cumsum(freq) / SR)
    return wave * np.exp(-t * 45)


POP_TYPES = {"mappa", "mappa_immagine", "rotta", "contatore", "corona", "dipinto"}


def build(segs: list[dict], total: float, out: Path, seed: int = 0) -> Path:
    rng = np.random.default_rng(seed)
    track = np.zeros(int(SR * (total + 1)))
    whoosh = [_whoosh(rng) for _ in range(3)]
    pop = _pop()

    def add(sound: np.ndarray, at: float, vol: float) -> None:
        i = int(at * SR)
        j = min(len(track), i + len(sound))
        if 0 <= i < len(track):
            track[i:j] += vol * sound[: j - i]

    for k, s in enumerate(segs):
        tipo = s.get("testo", "").split("]")[0].lstrip("[")
        if k > 0:
            add(whoosh[k % 3], max(0, s["start"] - 0.2), 0.35)
        if tipo in POP_TYPES:
            delay = 0.45 * (s["end"] - s["start"]) if tipo.startswith("mappa") else 0.25
            add(pop, s["start"] + delay, 0.5)
    path = out / "sfx.wav"
    sf.write(str(path), np.clip(track, -1, 1).astype(np.float32), SR)
    return path
