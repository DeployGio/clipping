"""Carica su YouTube un video già fatto, mandato da Gio (Gio 20/12).

Da quando il canale è staccato dal motore, i video di Storia li prepara Gio: questo repo li carica e basta.
Il file sta nel ramo "video-da-caricare" del repo (lo pusha Claude; mai su main, per non appesantirlo), oppure
come asset nella release "da-gio" se Gio lo mette lì dal sito. Uso: workflow "Carica un video di Gio"
(carica-video.yml), oppure
  python -m clipping.carica --file percorso/o/nome.mp4 --titolo "..." [--descrizione "..."] [--ora "AAAA-MM-GG HH:MM"] [--copertina nome.jpg]
Non guarda l'interruttore `attivo` né gli orari del config: lo lanci solo quando vuoi davvero caricare.
"""
from __future__ import annotations

import argparse
import os
import subprocess
import tempfile
from datetime import datetime, timezone
from pathlib import Path
from zoneinfo import ZoneInfo

from . import topics, youtube
from .config import load_config

TAG = "da-gio"


def _gh(*args: str) -> subprocess.CompletedProcess:
    return subprocess.run(["gh", *args], capture_output=True, text=True, timeout=900, env=os.environ.copy())


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--file", required=True)
    ap.add_argument("--titolo", required=True)
    ap.add_argument("--descrizione", default="")
    ap.add_argument("--ora", default="", help="AAAA-MM-GG HH:MM ora di Zurigo; vuoto = pubblico subito")
    ap.add_argument("--copertina", default="")
    a = ap.parse_args()

    cfg = load_config()
    tz = ZoneInfo(cfg["video"].get("fuso_orario", "Europe/Rome"))
    when = datetime.strptime(a.ora.strip(), "%Y-%m-%d %H:%M").replace(tzinfo=tz) if a.ora.strip() else None
    if when and when <= datetime.now(tz):
        raise SystemExit(f"L'ora {a.ora} è già passata: lascia vuoto per pubblicare subito.")

    with tempfile.TemporaryDirectory() as d:
        def trova(f: str) -> Path:
            if Path(f).is_file():  # già scaricato dal ramo video-da-caricare
                return Path(f)
            r = _gh("release", "download", TAG, "-p", f, "-D", d, "--clobber")
            if r.returncode or not (Path(d) / f).exists():
                raise SystemExit(f"File {f} non trovato né nel ramo né nella release {TAG}: {r.stderr.strip()}")
            return Path(d) / f
        video = trova(a.file)
        cover = trova(a.copertina) if a.copertina else None
        script = {"titolo": a.titolo.strip(), "descrizione": (a.descrizione or a.titolo).strip(), "tag": []}
        vid = youtube.upload(cfg, video, script, when, cover)
    print(f"Caricato: https://youtube.com/shorts/{vid}" + (f" (esce {a.ora})" if when else " (pubblico subito)"))
    topics.record({"argomento": a.titolo.strip(), "formato": "video di Gio"}, script, vid,
                  (when or datetime.now(timezone.utc)).isoformat())
    for f in [a.file] + ([a.copertina] if a.copertina else []):
        if not Path(f).is_file():
            _gh("release", "delete-asset", TAG, f, "-y")


if __name__ == "__main__":
    main()
