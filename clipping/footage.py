"""Ricerca, scelta e download delle clip.

Per ogni scena: cerca su Pixabay (o Pexels) con più query, poi Claude guarda le
anteprime e sceglie la clip che illustra meglio la frase. Una clip per frase
(due se la frase è lunga), così le immagini cambiano insieme al racconto.
"""
from __future__ import annotations

import json
from pathlib import Path

import requests

from .config import DATA, env

PEXELS_API = "https://api.pexels.com/videos/search"
PIXABAY_API = "https://pixabay.com/api/videos/"
USED = DATA / "clip_usate.json"
MAX_SEGMENT = 5.0      # oltre questa durata la scena usa due clip
CANDIDATES = 8         # anteprime mostrate a Claude per scena


# ---------------------------------------------------------------- ricerca

def _pixabay(query: str) -> list[dict]:
    r = requests.get(PIXABAY_API, params={"key": env("PIXABAY_API_KEY"), "q": query[:100],
                                          "per_page": 20, "safesearch": "true"}, timeout=30)
    r.raise_for_status()
    out = []
    for h in r.json().get("hits", []):
        if any(b in h.get("tags", "").lower() for b in ("green screen", "chroma", "greenscreen", "alpha")):
            continue  # sfondi verdi da scontornare: inutilizzabili così come sono
        sizes = h.get("videos", {})
        files = [{"link": v["url"], "width": v.get("width"), "height": v.get("height")}
                 for v in sizes.values() if v.get("url")]
        thumb = next((v.get("thumbnail") for k in ("tiny", "small", "medium", "large")
                      if (v := sizes.get(k)) and v.get("thumbnail")), None)
        out.append({"id": f"px{h['id']}", "duration": h.get("duration", 0), "files": files,
                    "thumb": thumb, "tags": h.get("tags", "")})
    return out


def _pexels(query: str) -> list[dict]:
    r = requests.get(PEXELS_API, params={"query": query, "per_page": 15, "size": "medium"},
                     headers={"Authorization": env("PEXELS_API_KEY")}, timeout=30)
    r.raise_for_status()
    return [{"id": f"pe{v['id']}", "duration": v.get("duration", 0),
             "files": [{"link": f["link"], "width": f.get("width"), "height": f.get("height")}
                       for f in v.get("video_files", []) if f.get("file_type") == "video/mp4"],
             "thumb": v.get("image"), "tags": ""} for v in r.json().get("videos", [])]


def _search(provider: str, query: str) -> list[dict]:
    try:
        return _pixabay(query) if provider == "pixabay" else _pexels(query)
    except requests.RequestException as e:
        print(f"Ricerca clip fallita per '{query}': {e}")
        return []


def _best_file(video: dict) -> dict | None:
    files = [f for f in video["files"] if min(f.get("height") or 0, f.get("width") or 0) >= 700]
    if not files:
        return None
    return min(files, key=lambda f: abs(max(f.get("height") or 0, f.get("width") or 0) - 1920))


# ---------------------------------------------------------------- scelta con Claude

def _choose(cfg: dict, scene_text: str, cands: list[dict]) -> list[int]:
    """Chiede a Claude di ordinare le anteprime per pertinenza. Restituisce gli indici."""
    from . import llm
    content: list[dict] = []
    for i, c in enumerate(cands):
        content.append({"type": "text", "text": f"Clip {i} (tag: {c['tags'][:80]})"})
        content.append({"type": "image", "source": {"type": "url", "url": c["thumb"]}})
    content.append({"type": "text", "text": (
        f'Frase narrata in un video Shorts di storia: "{scene_text}"\n'
        "Ordina le clip dalla più adatta alla meno adatta a illustrare QUESTA frase. "
        "Premia: pertinenza concreta (epoca, luogo, oggetto citato), atmosfera cinematografica, qualità. "
        "Scarta: persone moderne riconoscibili spacciate per personaggi storici, loghi, testo in sovraimpressione, "
        "immagini fuori tema. Includi solo le clip accettabili.")})
    schema = {"type": "object", "properties": {"ordine": {"type": "array", "items": {"type": "integer"}}},
              "required": ["ordine"], "additionalProperties": False}
    try:
        out = llm.client().messages.create(
            model=cfg["copione"]["modello"], max_tokens=2000,
            output_config={"effort": "low", "format": {"type": "json_schema", "schema": schema}},
            messages=[{"role": "user", "content": content}])
        u = out.usage
        llm.USAGE["chiamate"] += 1
        llm.USAGE["input"] += u.input_tokens or 0
        llm.USAGE["output"] += u.output_tokens or 0
        text = "".join(b.text for b in out.content if b.type == "text")
        order = [i for i in json.loads(text)["ordine"] if 0 <= i < len(cands)]
        return order or list(range(len(cands)))
    except Exception as e:  # la scelta è un miglioramento: se fallisce usa l'ordine di ricerca
        print(f"Scelta clip con Claude fallita: {e}")
        return list(range(len(cands)))


_CLIP = {}


def clip_model():
    """Modello CLIP open source (gratuito, gira su GitHub). Caricato una volta sola."""
    if not _CLIP:
        from transformers import CLIPModel, CLIPProcessor
        name = "openai/clip-vit-base-patch32"
        _CLIP["m"], _CLIP["p"] = CLIPModel.from_pretrained(name).eval(), CLIPProcessor.from_pretrained(name)
    return _CLIP["m"], _CLIP["p"]


def _choose_free(visual_en: str, cands: list[dict]) -> list[int]:
    """Scelta gratuita: il modello open source CLIP confronta ogni anteprima con la
    descrizione dell'inquadratura e ordina per somiglianza. Gira su GitHub, 0 $."""
    try:
        import io
        import torch
        from PIL import Image
        model, proc = clip_model()
        imgs, idx = [], []
        for i, c in enumerate(cands):
            try:
                r = requests.get(c["thumb"], timeout=30)
                r.raise_for_status()
                imgs.append(Image.open(io.BytesIO(r.content)).convert("RGB"))
                idx.append(i)
            except Exception:
                pass
        if not imgs:
            return list(range(len(cands)))
        texts = [visual_en, f"cinematic historical footage: {visual_en}", "text, logo, watermark, modern office",
                 "modern city, cars, amusement park, neon lights, people in modern clothes"]
        with torch.no_grad():
            inp = proc(text=texts, images=imgs, return_tensors="pt", padding=True, truncation=True)
            sim = model(**inp).logits_per_image  # [immagini, testi]
        score = sim[:, 0] + sim[:, 1] - 0.5 * sim[:, 2] - 0.5 * sim[:, 3]
        ranked = [idx[k] for k in score.argsort(descending=True).tolist()]
        return ranked + [i for i in range(len(cands)) if i not in ranked]
    except Exception as e:
        print(f"Scelta clip gratuita fallita: {e}")
        return list(range(len(cands)))


# ---------------------------------------------------------------- download

def _download(url: str, path: Path) -> None:
    with requests.get(url, stream=True, timeout=120) as r:
        r.raise_for_status()
        with open(path, "wb") as fh:
            for chunk in r.iter_content(1 << 20):
                fh.write(chunk)


def download_for_scenes(scenes: list[dict], out: Path, provider: str = "pixabay",
                        cfg: dict | None = None) -> list[dict]:
    """Restituisce i segmenti {path, duration, clip_len} che coprono tutta la voce."""
    used_global = set(json.loads(USED.read_text()) if USED.exists() else [])
    used_now: set = set()
    segments = []
    for i, scene in enumerate(scenes):
        end = scenes[i + 1]["start"] if i + 1 < len(scenes) else scene["end"] + 0.6
        total = end - scene["start"]
        n = 2 if total > MAX_SEGMENT else 1
        seg_len = total / n

        queries = [scene["ricerca_video"]] + list(scene.get("ricerche_alternative", []))
        if " " in scene["ricerca_video"]:
            queries.append(" ".join(scene["ricerca_video"].split()[:2]))
        pool, seen, per_query = [], set(), []
        for q in queries:
            ok = []
            for v in _search(provider, q):
                if v["id"] in seen or v["id"] in used_global or v["id"] in used_now:
                    continue
                if v.get("duration", 0) < min(seg_len, 3) or not _best_file(v):
                    continue
                seen.add(v["id"])
                ok.append(v)
            per_query.append(ok)
        quota = [4] + [2] * (len(per_query) - 1)  # metà dalla ricerca principale, il resto dalle riserve
        for ok, qn in zip(per_query, quota):
            pool += ok[:qn]
        for ok in per_query:  # riempi se mancano candidati
            pool += [v for v in ok if v not in pool]
        if not pool:
            pool = [v for v in _search(provider, "ancient history") if _best_file(v)]
        if not pool:
            raise RuntimeError(f"Nessuna clip trovata per: {scene['ricerca_video']}")

        cands = pool[:CANDIDATES]
        if cfg and all(c.get("thumb") for c in cands) and len(cands) > 1:
            metodo = cfg.get("clip", {}).get("scelta", "clip")
            if metodo == "claude":
                order = _choose(cfg, scene["testo"], cands)
            else:
                order = _choose_free(scene.get("cosa_si_vede") or scene["ricerca_video"], cands)
            cands = [cands[k] for k in order] + [c for k, c in enumerate(cands) if k not in order]

        for k in range(n):
            video = cands[k % len(cands)]
            path = out / f"clip_{i:02d}_{k}.mp4"
            _download(_best_file(video)["link"], path)
            used_now.add(video["id"])
            segments.append({"path": path, "duration": seg_len, "clip_len": video.get("duration", seg_len)})
    USED.write_text(json.dumps(sorted(used_global | used_now)[-3000:]))
    return segments
