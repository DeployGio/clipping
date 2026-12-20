"""TikTok via Buffer (Gio 20/12): ogni video di blox che esce su YouTube esce anche su TikTok, in automatico.

TikTok non approva app "per uso personale", quindi si passa da Buffer (piano gratis: 3 canali, API inclusa).
- "Chiedi un video a blox", dopo YouTube, chiama `python -m clipping.tiktok --file ... --titolo ...`: il video va su
  Buffer e viene pubblicato sul canale TikTok scritto in config.yaml (`tiktok_buffer_canale`), subito oppure
  alla stessa ora di YouTube se c'è --ora;
- `python -m clipping.tiktok controlla` (workflow "TikTok via Buffer") scrive in data/buffer_canali.json i canali
  collegati a Buffer.
Serve il secret BUFFER_API_KEY. Se TikTok non va, YouTube non ne risente (il passo non blocca il workflow).
"""
from __future__ import annotations

import argparse
import base64
import json
import os
import time
from pathlib import Path
from zoneinfo import ZoneInfo

import requests

from .config import DATA, load_config

API = "https://api.buffer.com"
UPLOAD = "https://uploads.buffer.com/uploads"
CANALI = DATA / "buffer_canali.json"


def canale_scelto(cfg: dict) -> str:
    """Nome (o id) del canale TikTok su Buffer. Vuoto = TikTok spento."""
    return str(cfg.get("tiktok_buffer_canale") or "").strip()


def didascalia(titolo: str, tag: list[str]) -> str:
    hashtag = " ".join("#" + t.replace(" ", "").replace("#", "") for t in tag[:5] if t.lower() != "shorts")
    return f"{titolo} {hashtag}".strip()[:2200]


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
    raise RuntimeError(f"canale TikTok '{voluto}' non trovato su Buffer (lancia 'TikTok via Buffer' con controlla)")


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


def pubblica(canale: str, asset: str, testo: str, quando: str | None = None) -> str:
    modo = f"mode: customScheduled, dueAt: {json.dumps(quando)}" if quando else "mode: shareNow"
    m = ("mutation { createPost(input: {text: %s, channelId: %s, schedulingType: automatic, %s, "
         "assets: [{video: {id: %s, metadata: {thumbnailOffset: 1500}}}]}) { ... on PostActionSuccess { post { id } } "
         "... on MutationError { message } } }") % (json.dumps(testo), json.dumps(canale), modo, json.dumps(asset))
    d = _gql(m)["createPost"]
    if d.get("message"):
        raise RuntimeError(f"Buffer createPost: {d['message']}")
    return d["post"]["id"]


def controlla() -> None:
    cfg = load_config()
    cs = canali(organizzazione())
    CANALI.write_text(json.dumps(cs, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    print("Canali su Buffer:", ", ".join(f"{c.get('service')}: {c.get('name')} ({c['id']})" for c in cs))
    print("Canale scelto in config.yaml:", canale_scelto(cfg) or "(nessuno: TikTok spento)")


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("azione", nargs="?", default="")
    ap.add_argument("--file", default="")
    ap.add_argument("--titolo", default="")
    ap.add_argument("--tag", default="")
    ap.add_argument("--ora", default="")
    a = ap.parse_args()
    if a.azione == "controlla":
        controlla()
        return
    video = Path(a.file)
    if not video.is_file():
        raise SystemExit(f"Video non trovato: {a.file}")
    cfg = load_config()
    from .carica import _quando  # qui dentro: "controlla" non ha le librerie di YouTube
    when = _quando(a.ora, ZoneInfo(cfg["video"].get("fuso_orario", "Europe/Zurich"))) if a.ora.strip() else None
    manda(video, a.titolo, a.tag, when)


def manda(video: Path, titolo: str, tag: str = "", when=None) -> None:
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
    post = pubblica(trova_canale(org, voluto), carica_video(org, video), didascalia(titolo.strip(), tags),
                    when.isoformat() if when else None)
    print(f"TikTok: '{titolo}' mandato a Buffer (post {post}), " + (f"esce {when.isoformat()}" if when else "esce subito"))

if __name__ == "__main__":
    main()
