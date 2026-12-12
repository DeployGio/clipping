"""Ricerca e download di clip verticali gratuite da Pexels."""
from __future__ import annotations

import json
import random
from pathlib import Path

import requests

from .config import DATA, env

API = "https://api.pexels.com/videos/search"
USED = DATA / "clip_usate.json"
MAX_SEGMENT = 3.2  # secondi massimi per clip: ritmo più dinamico


def _search(query: str, orientation: str | None = "portrait") -> list[dict]:
    params = {"query": query, "per_page": 20, "size": "medium"}
    if orientation:
        params["orientation"] = orientation
    r = requests.get(API, params=params, headers={"Authorization": env("PEXELS_API_KEY")}, timeout=30)
    r.raise_for_status()
    return r.json().get("videos", [])


def _best_file(video: dict) -> dict | None:
    files = [f for f in video.get("video_files", []) if f.get("file_type") == "video/mp4"
             and (f.get("height") or 0) >= 1000]
    if not files:
        return None
    return min(files, key=lambda f: abs((f.get("height") or 0) - 1920))


def _candidates(query: str, need: float, used: set) -> list[dict]:
    vids = _search(query)
    if len(vids) < 4:  # pochi risultati verticali: accetta anche orizzontali (verranno ritagliati)
        vids += _search(query, orientation=None)
    if len(vids) < 4 and " " in query:  # query troppo specifica: semplifica
        vids += _search(" ".join(query.split()[:2]))
    good = [v for v in vids if v["id"] not in used and v.get("duration", 0) >= min(need, 3)]
    random.shuffle(good)
    return good


def download_for_scenes(scenes: list[dict], out: Path) -> list[dict]:
    """Restituisce una lista di segmenti: {path, start, duration} che coprono tutta la voce."""
    used_global = set(json.loads(USED.read_text()) if USED.exists() else [])
    used_now: set = set()
    segments = []
    for i, scene in enumerate(scenes):
        end = scenes[i + 1]["start"] if i + 1 < len(scenes) else scene["end"] + 0.6
        total = end - scene["start"]
        n = max(1, round(total / MAX_SEGMENT))
        seg_len = total / n
        pool = _candidates(scene["ricerca_video"], seg_len, used_global | used_now)
        for k in range(n):
            video, f, tries = None, None, 0
            while f is None:
                tries += 1
                if tries > 40:
                    raise RuntimeError(f"Nessuna clip trovata per: {scene['ricerca_video']}")
                if not pool:
                    pool = _candidates(scene["ricerca_video"], seg_len, used_now) or \
                        _candidates("nature landscape", seg_len, used_now)
                video = pool.pop(0)
                f = _best_file(video)
            path = out / f"clip_{i:02d}_{k}.mp4"
            with requests.get(f["link"], stream=True, timeout=120) as r:
                r.raise_for_status()
                with open(path, "wb") as fh:
                    for chunk in r.iter_content(1 << 20):
                        fh.write(chunk)
            used_now.add(video["id"])
            segments.append({"path": path, "duration": seg_len, "clip_len": video.get("duration", seg_len)})
    USED.write_text(json.dumps(sorted(used_global | used_now)[-2000:]))
    return segments
