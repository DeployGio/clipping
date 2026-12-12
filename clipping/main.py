"""Pipeline completa: argomento -> copione -> voce -> sottotitoli -> clip -> montaggio -> upload."""
from __future__ import annotations

import argparse
import json
import re
import sys
import traceback
from datetime import datetime

from .config import OUTPUT, load_config
from . import captions, footage, render, script, topics, tts


def slug(s: str) -> str:
    return re.sub(r"[^a-z0-9]+", "-", s.lower()).strip("-")[:50]


def make_one(cfg: dict, slot: int, upload: bool) -> None:
    item = topics.pop()
    print(f"\n=== Argomento: {item['argomento']}")
    out = OUTPUT / f"{datetime.now():%Y%m%d-%H%M}-{slug(item['argomento'])}"
    out.mkdir(parents=True, exist_ok=True)
    try:
        sc = script.generate(cfg, item)
    except RuntimeError as e:  # copione bocciato dal controllo fatti: scarta l'argomento
        print(f"Argomento scartato: {e}")
        topics.record(item, {"titolo": f"[SCARTATO] {e}"[:200]}, None, None)
        return
    try:
        (out / "copione.json").write_text(json.dumps(sc, ensure_ascii=False, indent=2))
        print(f"Titolo: {sc['titolo']}")

        voice, timed = tts.synthesize(cfg, sc["scene"], out)
        words = tts.word_timestamps(cfg, voice, timed)
        ass = captions.build_ass(cfg, words, out)
        segs = footage.download_for_scenes(timed, out, cfg.get("clip", {}).get("fonte", "pixabay"))
        video = render.render(cfg, segs, voice, ass, out)
        print(f"Video pronto: {video}")

        video_id, when = None, None
        if upload:
            from . import youtube
            when = youtube.next_publish_time(cfg, slot)
            video_id = youtube.upload(cfg, video, sc, when)
            print(f"Caricato: https://youtube.com/shorts/{video_id} (uscita: {when})")
        topics.record(item, sc, video_id, when.isoformat() if when else None)
    except Exception:
        topics.push_front(item)  # errore tecnico: riprova lo stesso argomento la prossima volta
        raise


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--n", type=int, help="quanti video (default: config)")
    ap.add_argument("--no-upload", action="store_true", help="genera senza caricare")
    args = ap.parse_args()

    cfg = load_config()
    if not cfg.get("attivo", False):
        print("Interruttore spento (attivo: false). Nessuna azione.")
        return 0
    upload = not (args.no_upload or cfg.get("solo_test"))
    n = args.n or cfg["video"]["video_al_giorno"]

    added = topics.refill(cfg)
    if added:
        print(f"Aggiunti {added} argomenti alla coda")

    errors = 0
    for slot in range(n):
        try:
            make_one(cfg, slot, upload)
        except Exception:
            errors += 1
            traceback.print_exc()
    return 1 if errors else 0


if __name__ == "__main__":
    sys.exit(main())
