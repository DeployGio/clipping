"""Caricamento su YouTube (Data API v3)."""
from __future__ import annotations

from datetime import datetime, timezone
from pathlib import Path

from google.oauth2.credentials import Credentials
from googleapiclient.discovery import build
from googleapiclient.http import MediaFileUpload

from .config import DATA, env

SCOPES = [
    "https://www.googleapis.com/auth/youtube.upload",
    "https://www.googleapis.com/auth/youtube.readonly",
    "https://www.googleapis.com/auth/yt-analytics.readonly",
]


def _refresh_token() -> str:
    """Dal secret YT_REFRESH_TOKEN, oppure dal file cifrato creato da "Collega YouTube"."""
    token = env("YT_REFRESH_TOKEN", required=False)
    if token:
        return token
    enc = DATA / "yt_token.enc"
    if not enc.exists():
        raise RuntimeError("YouTube non collegato: esegui il workflow 'Collega YouTube'")
    from .secure import decrypt
    return decrypt(enc.read_text(), env("YT_CLIENT_SECRET"))


def credentials() -> Credentials:
    return Credentials(
        token=None,
        refresh_token=_refresh_token(),
        client_id=env("YT_CLIENT_ID"),
        client_secret=env("YT_CLIENT_SECRET"),
        token_uri="https://oauth2.googleapis.com/token",
        scopes=SCOPES,
    )


def upload(cfg: dict, video: Path, script: dict, publish_at: datetime | None, cover: Path | None = None,
           privacy: str = "") -> str:
    v = dict(cfg["video"], privacy=privacy or cfg["video"]["privacy"])
    tags = list(dict.fromkeys(v["tag_base"] + script.get("tag", [])))[:30]
    status = {
        "privacyStatus": v["privacy"],
        "selfDeclaredMadeForKids": False,
        "containsSyntheticMedia": bool(v.get("contenuto_sintetico", False)),
    }
    if publish_at and v["privacy"] == "public":
        status["privacyStatus"] = "private"
        status["publishAt"] = publish_at.astimezone(timezone.utc).strftime("%Y-%m-%dT%H:%M:%S.000Z")
    body = {
        "snippet": {
            "title": script["titolo"][:100],
            "description": script["descrizione"][:4900],
            "tags": tags,
            "categoryId": str(v["categoria_youtube"]),
            "defaultLanguage": cfg["canale"]["lingua"],
            "defaultAudioLanguage": cfg["canale"]["lingua"],
        },
        "status": status,
    }
    yt = build("youtube", "v3", credentials=credentials(), cache_discovery=False)
    req = yt.videos().insert(part="snippet,status", body=body,
                             media_body=MediaFileUpload(str(video), chunksize=-1, resumable=True,
                                                        mimetype="video/mp4"))
    resp = None
    while resp is None:
        _, resp = req.next_chunk()
    if cover and cover.exists():
        if not set_cover(resp["id"], cover, yt):
            print(f"ATTENZIONE: copertina non accettata per {resp['id']}: rimettila da YouTube Studio")
    return resp["id"]


def set_cover(video_id: str, cover: Path, yt=None, wait_s: int = 600) -> bool:
    """Gio 14/12: la copertina messa subito dopo il caricamento veniva ignorata (Studio mostrava un fotogramma).
    YouTube la sovrascrive quando finisce di elaborare il video: quindi aspettiamo la fine dell'elaborazione,
    poi la mettiamo, e la rimettiamo una seconda volta dopo un minuto."""
    import time
    yt = yt or build("youtube", "v3", credentials=credentials(), cache_discovery=False)
    t0 = time.time()
    while time.time() - t0 < wait_s:
        try:
            it = yt.videos().list(part="processingDetails,status", id=video_id).execute().get("items", [])
            st = (it[0].get("processingDetails") or {}).get("processingStatus") if it else None
            up = (it[0].get("status") or {}).get("uploadStatus") if it else None
        except Exception as e:
            print(f"Stato elaborazione non letto: {str(e)[:120]}")
            st = up = None
        print(f"Elaborazione YouTube: {st or '?'} / {up or '?'}")
        if st in ("succeeded", "failed", "terminated") or up == "processed":
            break
        time.sleep(20)
    ok = False
    for attempt in range(2):
        try:
            r = yt.thumbnails().set(videoId=video_id, media_body=MediaFileUpload(str(cover), mimetype="image/jpeg")).execute()
            url = ((r.get("items") or [{}])[0].get("maxres") or (r.get("items") or [{}])[0].get("high") or {}).get("url", "")
            print(f"Copertina impostata (tentativo {attempt + 1}) {url}")
            ok = True
        except Exception as e:
            print(f"Copertina non accettata da YouTube: {str(e)[:200]}")
            if "429" in str(e) or "too many" in str(e).lower():
                break  # limite YouTube: inutile insistere, la copertina va in attesa
        if attempt == 0:
            time.sleep(60)
    return ok
