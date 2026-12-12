"""Montaggio 9:16 con ffmpeg: clip, voce, musica con ducking, sottotitoli bruciati."""
from __future__ import annotations

import random
import subprocess
from pathlib import Path

import soundfile as sf

from .config import FONTS, MUSIC


def _run(cmd: list[str]) -> None:
    r = subprocess.run(cmd, capture_output=True, text=True)
    if r.returncode != 0:
        raise RuntimeError(f"ffmpeg fallito:\n{' '.join(cmd)}\n{r.stderr[-3000:]}")


def _segment(cfg: dict, seg: dict, out: Path, idx: int) -> Path:
    m = cfg["montaggio"]
    W, H, fps = m["larghezza"], m["altezza"], m["fps"]
    d = seg["duration"]
    clip_len = float(seg.get("clip_len") or d)
    offset = random.uniform(0, max(clip_len - d - 0.2, 0)) if clip_len > d + 0.5 else 0
    zoom = 1.10 if m.get("zoom_lento", True) else 1.0
    direction = random.choice(["(iw-ow)*t/{d}", "(iw-ow)*(1-t/{d})", "(iw-ow)/2"]).format(d=d)
    vf = (f"scale={int(W * zoom)}:{int(H * zoom)}:force_original_aspect_ratio=increase,"
          f"crop={W}:{H}:x='{direction}':y='(ih-oh)/2',fps={fps},setsar=1,format=yuv420p")
    path = out / f"seg_{idx:03d}.mp4"
    cmd = ["ffmpeg", "-y", "-loglevel", "error"]
    if clip_len < d:
        cmd += ["-stream_loop", "-1"]
    cmd += ["-ss", f"{offset:.2f}", "-i", str(seg["path"]), "-t", f"{d:.3f}", "-an", "-vf", vf,
            "-c:v", "libx264", "-preset", "veryfast", "-crf", "20", str(path)]
    _run(cmd)
    return path


def _pick_music() -> Path | None:
    tracks = [p for p in MUSIC.glob("*") if p.suffix.lower() in {".mp3", ".wav", ".m4a", ".ogg"}]
    return random.choice(tracks) if tracks else None


def render(cfg: dict, segments: list[dict], voice: Path, ass: Path, out: Path) -> Path:
    parts = [_segment(cfg, s, out, i) for i, s in enumerate(segments)]
    concat_list = out / "concat.txt"
    concat_list.write_text("".join(f"file '{p.name}'\n" for p in parts))
    joined = out / "joined.mp4"
    _run(["ffmpeg", "-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", str(concat_list),
          "-c", "copy", str(joined)])

    voice_len = sf.info(str(voice)).duration
    total = voice_len + 0.6
    music = _pick_music()
    vol = cfg["montaggio"]["volume_musica"]
    ass_arg = str(ass).replace(":", r"\:").replace("'", r"\'")
    fonts_arg = str(FONTS).replace(":", r"\:")
    vfilter = f"[0:v]subtitles='{ass_arg}':fontsdir='{fonts_arg}'[v]"

    cmd = ["ffmpeg", "-y", "-loglevel", "error", "-i", str(joined), "-i", str(voice)]
    if music:
        cmd += ["-stream_loop", "-1", "-i", str(music)]
        afilter = (f"[1:a]aresample=48000,apad[voice];[voice]asplit=2[vmix][vkey];"
                   f"[2:a]aresample=48000,volume={vol},afade=t=in:d=0.5[mus];"
                   f"[mus][vkey]sidechaincompress=threshold=0.03:ratio=6:attack=20:release=400[duck];"
                   f"[vmix][duck]amix=inputs=2:duration=first:normalize=0,"
                   f"afade=t=out:st={total - 0.6:.2f}:d=0.6[a]")
    else:
        afilter = "[1:a]aresample=48000,apad[a]"
    final = out / "video.mp4"
    cmd += ["-filter_complex", f"{vfilter};{afilter}", "-map", "[v]", "-map", "[a]",
            "-t", f"{total:.2f}", "-c:v", "libx264", "-preset", "medium", "-crf", "19",
            "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", str(final)]
    _run(cmd)
    return final
