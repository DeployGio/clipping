"""Carica su YouTube un video già scaricato da blox-serie (vedi clipping/blox.py e "Chiedi un video a blox").
  python -m clipping.carica --file output/video.mp4 --titolo "..." [--descrizione ...] [--tag a,b] [--ora ...]
                            [--privacy public|unlisted|private] [--copertina nome.jpg]
--ora: vuoto = subito; "AAAA-MM-GG HH:MM" (ora di Zurigo) oppure ISO con fuso (2026-12-21T18:00+01:00).
"""
from __future__ import annotations

import argparse
import json
from datetime import datetime, timezone
from pathlib import Path
from zoneinfo import ZoneInfo

from . import youtube
from .config import DATA, load_config


def _quando(ora: str, tz: ZoneInfo) -> datetime | None:
    ora = ora.strip()
    if not ora:
        return None
    try:
        when = datetime.strptime(ora, "%Y-%m-%d %H:%M").replace(tzinfo=tz)
    except ValueError:
        when = datetime.fromisoformat(ora)
        when = when if when.tzinfo else when.replace(tzinfo=tz)
    if when <= datetime.now(tz):
        raise SystemExit(f"L'ora {ora} è già passata: lascia vuoto per pubblicare subito.")
    return when


def _storico(titolo: str, video_id: str, quando: datetime | None) -> None:
    path = DATA / "storico.json"
    hist = json.loads(path.read_text(encoding="utf-8")) if path.exists() else []
    hist.append({"titolo": titolo, "video_id": video_id,
                 "pubblicazione": (quando or datetime.now(timezone.utc)).isoformat(),
                 "creato": datetime.now(timezone.utc).isoformat()})
    path.write_text(json.dumps(hist, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--file", required=True)
    ap.add_argument("--titolo", required=True)
    ap.add_argument("--descrizione", default="")
    ap.add_argument("--tag", default="")
    ap.add_argument("--ora", default="")
    ap.add_argument("--privacy", default="")
    ap.add_argument("--copertina", default="")
    a = ap.parse_args()

    cfg = load_config()
    when = _quando(a.ora, ZoneInfo(cfg["video"].get("fuso_orario", "Europe/Zurich")))
    if a.privacy and a.privacy not in ("public", "unlisted", "private"):
        raise SystemExit(f"privacy non valida: {a.privacy}")
    privacy = "public" if when else a.privacy  # con un orario: privato fino all'ora, poi pubblico

    pubblica(Path(a.file), a.titolo, a.descrizione, a.tag, when, privacy, Path(a.copertina) if a.copertina else None)


def pubblica(video: Path, titolo: str, descrizione: str = "", tag: str = "", when: datetime | None = None,
             privacy: str = "", cover: Path | None = None) -> str:
    """Carica il video su YouTube (subito o all'ora `when`), lo segna nello storico e ritorna l'ID."""
    if not video.is_file():
        raise SystemExit(f"Video non trovato: {video}")
    script = {"titolo": titolo.strip(), "descrizione": (descrizione or titolo).strip(),
              "tag": [t.strip() for t in tag.split(",") if t.strip()]}
    vid = youtube.upload(load_config(), video, script, when, cover, privacy=privacy)
    print(f"Caricato: https://youtube.com/shorts/{vid}" + (f" (esce {when.isoformat()})" if when else ""))
    _storico(titolo.strip(), vid, when)
    return vid


if __name__ == "__main__":
    main()
