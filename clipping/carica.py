"""Carica su YouTube un video già fatto (di solito mandato da blox-serie).

Il file sta nella release "da-gio" di questo repo (ce lo mette il workflow "Pubblica su YouTube" di blox-serie)
oppure in un ramo (input "ramo" del workflow). Dopo il caricamento l'asset viene tolto dalla release.
  python -m clipping.carica --file nome.mp4 --titolo "..." [--descrizione ...] [--tag a,b] [--ora ...]
                            [--privacy public|unlisted|private] [--copertina nome.jpg]
--ora: vuoto = subito; "AAAA-MM-GG HH:MM" (ora di Zurigo) oppure ISO con fuso (2026-12-21T18:00+01:00).
"""
from __future__ import annotations

import argparse
import json
import os
import subprocess
import tempfile
from datetime import datetime, timezone
from pathlib import Path
from zoneinfo import ZoneInfo

from . import youtube
from .config import DATA, load_config

TAG = "da-gio"


def _gh(*args: str) -> subprocess.CompletedProcess:
    return subprocess.run(["gh", *args], capture_output=True, text=True, timeout=900, env=os.environ.copy())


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

    with tempfile.TemporaryDirectory() as d:
        def trova(f: str) -> Path:
            if Path(f).is_file():  # già preso dal ramo
                return Path(f)
            r = _gh("release", "download", TAG, "-p", f, "-D", d, "--clobber")
            if r.returncode or not (Path(d) / f).exists():
                raise SystemExit(f"File {f} non trovato né nel ramo né nella release {TAG}: {r.stderr.strip()}")
            return Path(d) / f
        video = trova(a.file)
        cover = trova(a.copertina) if a.copertina else None
        script = {"titolo": a.titolo.strip(), "descrizione": (a.descrizione or a.titolo).strip(),
                  "tag": [t.strip() for t in a.tag.split(",") if t.strip()]}
        vid = youtube.upload(cfg, video, script, when, cover, privacy=privacy)
    print(f"Caricato: https://youtube.com/shorts/{vid}" + (f" (esce {when.isoformat()})" if when else ""))
    _storico(a.titolo.strip(), vid, when)
    for f in [a.file] + ([a.copertina] if a.copertina else []):
        if not Path(f).is_file():
            _gh("release", "delete-asset", TAG, f, "-y")


if __name__ == "__main__":
    main()
