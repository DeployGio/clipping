"""Prova: video con animazioni fatte col codice e immagini d'epoca (0 crediti API).

Uso: python scripts/prova_animata.py prove/zanzibar.json [--upload]
Con --upload il video va su YouTube come PRIVATO (lo vedi solo tu in YouTube Studio).
"""
from __future__ import annotations

import json
import sys
from datetime import datetime
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from clipping import animate, captions, preview, render, tts  # noqa: E402
from clipping.config import DATA, OUTPUT, load_config  # noqa: E402


def main() -> int:
    plan_path = Path(sys.argv[1])
    plan = json.loads(plan_path.read_text())
    cfg = load_config()
    cfg["montaggio"]["zoom_lento"] = False  # le animazioni hanno già il loro movimento
    out = OUTPUT / f"prova-{datetime.now():%Y%m%d-%H%M}-{plan_path.stem}"
    out.mkdir(parents=True, exist_ok=True)

    voice, timed = tts.synthesize(cfg, plan["scene"], out)
    words = tts.word_timestamps(cfg, voice, timed)
    ass = captions.build_ass(cfg, words, out)

    segs, crediti = [], []
    for i, s in enumerate(timed):
        end = timed[i + 1]["start"] if i + 1 < len(timed) else s["end"] + 0.6
        dur = end - s["start"]
        visuals = s.get("visuals") or [s["visual"]]
        part = dur / len(visuals)  # più visual per scena: si dividono il tempo
        for j, v in enumerate(visuals):
            p = out / f"anim_{i:02d}_{j}.mp4"
            res = animate.make(v, p, part + 0.1, seed=i * 10 + j)
            if not res:
                res = animate.make({"tipo": "titolo", "righe": [s["testo"].split()[0].upper()]}, p, part + 0.1, seed=i)
            print(f"Scena {i + 1}.{j + 1}: {v.get('tipo')} -> {res[1] or 'animazione'}")
            if res[1]:
                crediti.append(res[1])
            segs.append({"path": res[0], "duration": part, "clip_len": part + 0.1})

    video = render.render(cfg, segs, voice, ass, out)
    sheet = preview.build(video, timed, out.name)
    print(f"Video: {video}\nAnteprima: {sheet}")

    if "--upload" in sys.argv:
        from clipping import youtube
        cfg["video"]["privacy"] = "private"
        meta = dict(plan)
        if crediti:
            meta["descrizione"] = plan["descrizione"] + "\n\nCrediti:\n" + "\n".join(dict.fromkeys(crediti))
        vid = youtube.upload(cfg, video, meta, None)
        print(f"Caricato come PRIVATO: https://youtube.com/shorts/{vid}")
        (DATA / "ultima_prova.json").write_text(json.dumps(
            {"video_id": vid, "anteprima": str(sheet.name), "crediti": crediti,
             "creato": datetime.now().isoformat()}, ensure_ascii=False, indent=1))
    return 0


if __name__ == "__main__":
    sys.exit(main())
