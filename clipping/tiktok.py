"""TikTok via Buffer (Gio 20/12): ogni video di blox che esce su YouTube esce anche su TikTok, in automatico.

TikTok non approva app "per uso personale", quindi si passa da Buffer (piano gratis: 3 canali, API inclusa).
- la lista e "Chiedi un video a blox", dopo YouTube, chiamano `python -m clipping.tiktok --file ... --titolo ...`: il video va su
  Buffer e viene pubblicato sul canale TikTok scritto in config.yaml (`tiktok_buffer_canale`), subito oppure
  alla stessa ora di YouTube se c'è --ora;
Serve il secret BUFFER_API_KEY. Se TikTok non va, YouTube non ne risente (il passo non blocca il workflow).
"""
from __future__ import annotations

import argparse
import base64
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
import time
from pathlib import Path
from zoneinfo import ZoneInfo

import requests

from .config import load_config

API = "https://api.buffer.com"
UPLOAD = "https://uploads.buffer.com/uploads"


def canale_scelto(cfg: dict) -> str:
    """Nome (o id) del canale TikTok su Buffer. Vuoto = TikTok spento."""
    return str(cfg.get("tiktok_buffer_canale") or "").strip()


MAX_HASHTAG = 5  # Gio 23/12: su TikTok MASSIMO 5 hashtag per video


def didascalia(titolo: str, tag: list[str]) -> str:
    """Titolo + al massimo MAX_HASHTAG hashtag: i primi 3 del canale (tag fissi) + gli ultimi 2 (a tema del video)."""
    titolo = re.sub(r"\s*#\S+", "", titolo).strip()  # niente hashtag nascosti nel titolo
    pul = []
    for t in tag:
        h = "#" + t.replace(" ", "").replace("#", "")
        if t.strip().lower() != "shorts" and h.lower() not in [x.lower() for x in pul]:
            pul.append(h)
    scelti = pul if len(pul) <= MAX_HASHTAG else pul[:3] + pul[-(MAX_HASHTAG - 3):]
    return f"{titolo} {' '.join(scelti[:MAX_HASHTAG])}".strip()[:2200]


def _key() -> str:
    return os.environ["BUFFER_API_KEY"].strip()


def _gql(query: str) -> dict:
    r = requests.post(API, timeout=60, json={"query": query},
                      headers={"Authorization": f"Bearer {_key()}", "Content-Type": "application/json"})
    try:
        j = r.json()
    except ValueError:
        raise RuntimeError(f"Buffer: HTTP {r.status_code} {r.text[:300]}") from None
    if j.get("errors"):
        raise RuntimeError(f"Buffer: {j['errors']}"[:400])
    return j["data"]


def organizzazione() -> str:
    return _gql("query { account { organizations { id } } }")["account"]["organizations"][0]["id"]


def canali(org: str) -> list[dict]:
    q = "query { channels(input: {organizationId: %s}) { id name displayName service } }" % json.dumps(org)
    return _gql(q)["channels"]


def trova_canale(org: str, voluto: str) -> str:
    v = voluto.lower()
    for c in canali(org):
        nomi = (c["id"].lower(), (c.get("name") or "").lower(), (c.get("displayName") or "").lower())
        if (c.get("service") or "").lower() == "tiktok" and v in nomi:
            return c["id"]
    raise RuntimeError(f"canale TikTok '{voluto}' non trovato su Buffer (controlla il nome in config.yaml)")


def carica_video(org: str, video: Path) -> str:
    meta = ",".join(f"{k} {base64.b64encode(v.encode()).decode()}" for k, v in
                    (("filename", video.name), ("organizationId", org)))
    data = video.read_bytes()
    r = requests.post(UPLOAD, data=data, timeout=900, headers={
        "Authorization": f"Bearer {_key()}", "Tus-Resumable": "1.0.0", "Content-Type": "application/offset+octet-stream",
        "Upload-Length": str(len(data)), "Upload-Metadata": meta})
    if r.status_code != 201:
        raise RuntimeError(f"Buffer upload: HTTP {r.status_code} {r.text[:300]}")
    asset = r.json()["id"]
    attesa = 5
    for _ in range(10):  # aspetta che Buffer abbia elaborato il video
        q = "query { assets(input: {organizationId: %s, ids: [%s]}) { edges { node { id status } } } }" % (
            json.dumps(org), json.dumps(asset))
        stato = _gql(q)["assets"]["edges"][0]["node"]["status"]
        if stato == "ready":
            return asset
        if stato == "failed":
            raise RuntimeError("Buffer non è riuscito a elaborare il video")
        time.sleep(attesa)
        attesa = min(attesa * 2, 60)
    return asset



def _ffmpeg() -> str:
    """ffmpeg di sistema; se il runner non lo ha usa imageio-ffmpeg (come in Mappamondo)."""
    if shutil.which("ffmpeg"):
        return "ffmpeg"
    try:
        import imageio_ffmpeg  # type: ignore
    except ImportError:
        subprocess.run([sys.executable, "-m", "pip", "install", "-q", "imageio-ffmpeg"], check=True, timeout=300)
        import imageio_ffmpeg  # type: ignore
    return imageio_ffmpeg.get_ffmpeg_exe()


def con_copertina(video: Path, cover: Path | None, out: Path) -> int | None:
    """Gio 22/12: Buffer non accetta un'immagine come copertina TikTok, solo un fotogramma (thumbnailOffset).
    Aggiunge la copertina in fondo al video per 0,6 s e restituisce il millisecondo da usare come copertina."""
    try:
        if not cover or not cover.is_file():
            return None
        ff = _ffmpeg()
        info = subprocess.run([ff, "-hide_banner", "-i", str(video)], capture_output=True, text=True, timeout=60).stderr
        hh, mm, ss = re.search(r"Duration: (\d+):(\d+):([\d.]+)", info).groups()
        dur = int(hh) * 3600 + int(mm) * 60 + float(ss)
        mv = re.search(r"Video:.*?, (\d{2,5})x(\d{2,5})", info)
        w, h = mv.group(1), mv.group(2)
        mf = re.search(r"([\d.]+) fps", info)
        fr = mf.group(1) if mf else "30"
        f = (f"[1:v]scale={w}:{h}:force_original_aspect_ratio=increase,crop={w}:{h},setsar=1,fps={fr},format=yuv420p[c];"
             f"[0:v]setsar=1,format=yuv420p[v];[v][0:a][c][2:a]concat=n=2:v=1:a=1[ov][oa]")
        r = subprocess.run([ff, "-y", "-loglevel", "error", "-i", str(video), "-loop", "1", "-t", "0.6", "-i", str(cover),
                            "-f", "lavfi", "-t", "0.6", "-i", "anullsrc=r=48000:cl=stereo", "-filter_complex", f,
                            "-map", "[ov]", "-map", "[oa]", "-c:v", "libx264", "-preset", "fast", "-crf", "18", "-c:a", "aac",
                            "-ar", "48000", "-movflags", "+faststart", str(out)], capture_output=True, text=True, timeout=900)
        if r.returncode != 0 or not out.exists():
            print(f"TikTok: copertina non aggiunta ({r.stderr[-200:]})")
            return None
        return int(dur * 1000) + 250
    except Exception as e:  # noqa: BLE001
        print(f"TikTok: copertina non aggiunta ({e})")
        return None


def pubblica(canale: str, asset: str, testo: str, quando: str | None = None, copertina_ms: int = 1500) -> str:
    modo = f"mode: customScheduled, dueAt: {json.dumps(quando)}" if quando else "mode: shareNow"
    m = ("mutation { createPost(input: {text: %s, channelId: %s, schedulingType: automatic, %s, "
         "assets: [{video: {id: %s, metadata: {thumbnailOffset: %d}}}]}) { ... on PostActionSuccess { post { id } } "
         "... on MutationError { message } } }") % (json.dumps(testo), json.dumps(canale), modo, json.dumps(asset),
                                                  int(copertina_ms))
    d = _gql(m)["createPost"]
    if d.get("message"):
        raise RuntimeError(f"Buffer createPost: {d['message']}")
    return d["post"]["id"]


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--file", default="")
    ap.add_argument("--titolo", default="")
    ap.add_argument("--tag", default="")
    ap.add_argument("--ora", default="")
    ap.add_argument("--copertina", default="")
    a = ap.parse_args()
    video = Path(a.file)
    if not video.is_file():
        raise SystemExit(f"Video non trovato: {a.file}")
    cfg = load_config()
    from .carica import _quando
    when = _quando(a.ora, ZoneInfo(cfg["video"].get("fuso_orario", "Europe/Zurich"))) if a.ora.strip() else None
    manda(video, a.titolo, a.tag, when, Path(a.copertina) if a.copertina else None)


def manda(video: Path, titolo: str, tag: str = "", when=None, copertina: Path | None = None) -> None:
    """Manda il video al canale TikTok su Buffer, subito o all'ora `when` (stessa di YouTube)."""
    voluto = canale_scelto(load_config())
    if not voluto:
        print("TikTok spento: manca tiktok_buffer_canale in config.yaml.")
        return
    if not os.environ.get("BUFFER_API_KEY"):
        print("TikTok spento: manca il secret BUFFER_API_KEY.")
        return
    tags = [t.strip() for t in tag.split(",") if t.strip()]
    org = organizzazione()
    ms = None
    with tempfile.TemporaryDirectory() as tmp:
        copia = Path(tmp) / "tiktok.mp4"
        ms = con_copertina(video, copertina, copia)
        da_mandare = copia if ms else video
        post = pubblica(trova_canale(org, voluto), carica_video(org, da_mandare), didascalia(titolo.strip(), tags),
                        when.isoformat() if when else None, ms or 1500)
    if ms:
        print(f"TikTok: copertina messa in fondo al video ({ms} ms)")
    print(f"TikTok: '{titolo}' mandato a Buffer (post {post}), " + (f"esce {when.isoformat()}" if when else "esce subito"))

if __name__ == "__main__":
    main()
