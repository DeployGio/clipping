"""Ricerca e download di clip gratuite da Pixabay (default) o Pexels."""
from __future__ import annotations

import json
import random
from pathlib import Path

import requests

from .config import DATA, env

API = "https://api.pexels.com/videos/search"
PIXABAY_API = "https://pixabay.com/api/videos/"
PROVIDER = "pixabay"  # impostato da download_for_scenes in base al config
USED = DATA / "clip_usate.json"
MAX_SEGMENT = 3.2  # secondi massimi per clip: ritmo più dinamico


def _pixabay(query: str) -> list[dict]:
    r = requests.get(PIXABAY_API, params={"key": env("PIXABAY_API_KEY"), "q": query[:100],
                                          "per_page": 30, "safesearch": "true"}, timeout=30)
    r.raise_for_status()
    out = []
    for h in r.json().get("hits", []):
        files = [{"link": v["url"], "width": v.get("width"), "height": v.get("height"),
                  "file_type": "video/mp4"} for v in h.get("videos", {}).values() if v.get("url")]
        # verticali prima: si ritagliano meglio in 9:16
        portrait = any((f["height"] or 0) > (f["width"] or 0) for f in files)
        out.append({"id": f"px{h['id']}", "duration": h.get("duration", 0), "video_files": files,
                    "_portrait": portrait})
    out.sort(key=lambda v: not v["_portrait"])
    return out


def _search(query: str, orientation: str | None = "portrait") -> list[dict]:
    if PROVIDER == "pixabay":
        return _pixabay(query) if orientation else []
    params = {"query": query, "per_page": 20, "size": "medium"}
    if orientation:
        params["orientation"] = orientation
    r = requests.get(API, params=params, headers={"Authorization": env("PEXELS_API_KEY")}, timeout=30)
    r.raise_for_status()
    return r.json().get("videos", [])


def _best_file(video: dict) -> dict | None:
    files = [f for f in video.get("video_files", []) if f.get("file_type") == "video/mp4"
             and min(f.get("height") or 0, f.get("width") or 0) >= 700]
    if not files:
        return None
    return min(files, key=lambda f: abs(max(f.get("height") or 0, f.get("width") or 0) - 1920))


def _candidates(query: str, need: float, used: set) -> list[dict]:
    vids = _search(query)
    if len(vids) < 4:  # pochi risultati verticali: accetta anche orizzontali (verranno ritagliati)
        vids += _search(query, orientation=None)
    if len(vids) < 4 and " " in query:  # query troppo specifica: semplifica
        vids += _search(" ".join(query.split()[:2]))
    good = [v for v in vids if v["id"] not in used and v.get("duration", 0) >= min(need, 3)]
    # mescola ma tieni in testa i migliori (verticali)
    head, tail = good[:8], good[8:]
    random.shuffle(head)
    random.shuffle(tail)
    return head + tail


def download_for_scenes(scenes: list[dict], out: Path, provider: str = "pixabay") -> list[dict]:
    """Restituisce una lista di segmenti: {path, start, duration} che coprono tutta la voce."""
    global PROVIDER
    PROVIDER = provider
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
