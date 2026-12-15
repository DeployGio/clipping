"""Pipeline completa: argomento -> copione -> voce -> sottotitoli -> clip -> montaggio -> upload."""
from __future__ import annotations

import argparse
import json
import re
import sys
import traceback
from datetime import datetime

from .config import DATA, OUTPUT, load_config
from . import captions, llm, render, runlog, script, topics, tts, uscita


def slug(s: str) -> str:
    return re.sub(r"[^a-z0-9]+", "-", s.lower()).strip("-")[:50]


def _hashtag(t: str) -> str:
    t = re.sub(r"[^\w]", "", t.replace(" ", ""), flags=re.UNICODE)
    return f"#{t}" if t else ""


def _with_hashtags(sc: dict) -> str:
    """Descrizione + 5-8 hashtag (fissi del canale + dai tag del video) + crediti in fondo."""
    desc = re.sub(r"(\s*#\w+)+\s*$", "", sc["descrizione"].strip())  # toglie hashtag finali già presenti
    tags = ["shorts", "storia", "curiosità"] + [t for t in sc.get("tag", []) if len(t) <= 25]
    seen, hs = set(), []
    for t in tags:
        h = _hashtag(t)
        if h and h.lower() not in seen:
            seen.add(h.lower())
            hs.append(h)
    out = desc + "\n\n" + " ".join(hs[:8])
    if sc.get("credits"):
        out += "\n\nCrediti immagini:\n" + "\n".join(sc["credits"])
    return out[:4900]


def _month_spend(cfg: dict) -> float:
    """Spesa Claude del mese corrente (video + analisi), dai registri in data/."""
    from zoneinfo import ZoneInfo
    tz = ZoneInfo(cfg["video"]["fuso_orario"])
    key = datetime.now(tz).strftime("%Y-%m")
    total = 0.0
    for name, date_key in (("esecuzioni.json", "inizio"), ("costi_extra.json", "data")):
        f = DATA / name
        for r in (json.loads(f.read_text()) if f.exists() else []):
            try:
                if datetime.fromisoformat(r[date_key]).astimezone(tz).strftime("%Y-%m") == key:
                    total += r.get("claude", {}).get("costo_usd", 0) if name == "esecuzioni.json" else r.get("costo_usd", 0)
            except (KeyError, ValueError):
                pass
    return total


def _fascia(cfg: dict, slot: int, at=None) -> str:
    """Gio 15/12: ogni orario ha il suo tipo di storia (config video.fasce, es. 18:30 -> "crimine")."""
    from zoneinfo import ZoneInfo
    fasce = cfg["video"].get("fasce") or {}
    if not fasce:
        return ""
    if at is not None:
        ora = at.astimezone(ZoneInfo(cfg["video"]["fuso_orario"])).strftime("%H:%M")
    else:
        orari = cfg["video"]["orari_pubblicazione"]
        ora = orari[slot % len(orari)]
    return fasce.get(ora, "")


def make_one(cfg: dict, slot: int, upload: bool, publish_now: bool = False, at=None, hold: bool = False) -> str:
    ready = topics.next_ready(cfg.get("_solo_copione", ""), _fascia(cfg, slot, at)) if cfg.get("claude_qui", {}).get("copioni", True) else None
    if ready:
        ready_path, ready_doc = ready
        if cfg.get("claude_qui", {}).get("solo_omini") and not ready_doc.get("copione", {}).get("omini"):
            # Gio 15/12: i 3 video al giorno sono solo storie con gli omini; un copione vecchio stile resta da parte
            print(f"Copione senza omini, messo da parte: {ready_path.name}")
            dest = ready_path.parent.parent / "copioni_vecchio_stile"
            dest.mkdir(exist_ok=True)
            ready_path.rename(dest / ready_path.name)
            return make_one(cfg, slot, upload, publish_now, at, hold)
        item = topics.take(ready_doc["argomento"]) or {k: ready_doc.get(k, "") for k in ("argomento", "angolo", "formato")}
        print(f"Copione pronto scritto da Claude qui (0 crediti API): {ready_path.name}")
    elif not cfg.get("claude_qui", {}).get("api_se_mancano", True):
        print("Nessun copione pronto e API disattivata per i copioni: salto questo video")
        return
    else:
        ready_path = None
        item = topics.pop()
    print(f"\n=== Argomento: {item['argomento']}")
    out = OUTPUT / f"{datetime.now():%Y%m%d-%H%M}-{slug(item['argomento'])}"
    out.mkdir(parents=True, exist_ok=True)
    llm.reset_usage()
    run = runlog.Run(item, cfg)
    try:
        with run.step("copione"):
            if ready_path:
                sc = ready_doc["copione"]
                sc.setdefault("affermazioni", sc.get("ricerca", {}).get("fatti", []))
            else:
                sc = script.generate(cfg, item)
        run.set(fonte_copione="claude_qui" if ready_path else "api")
    except RuntimeError as e:  # copione bocciato dal controllo fatti: scarta l'argomento
        print(f"Argomento scartato: {e}")
        topics.record(item, {"titolo": f"[SCARTATO] {e}"[:200]}, None, None)
        run.set(errore=str(e)[:500])
        run.save("scartato dal controllo fatti")
        return
    except Exception as e:  # errore tecnico nel copione: l'argomento torna in coda
        topics.push_front(item)
        run.set(errore=str(e)[:500])
        run.save("errore")
        raise
    run.set(titolo=sc["titolo"], descrizione=sc["descrizione"], tag=sc["tag"],
            testo=" ".join(s["testo"] for s in sc["scene"]),
            ricerche_clip=[s["ricerca_video"] for s in sc["scene"]],
            correzioni_fatti=sc.get("problemi_corretti", []))
    try:
        (out / "copione.json").write_text(json.dumps(sc, ensure_ascii=False, indent=2))
        print(f"Titolo: {sc['titolo']}")

        render.WANTED[0] = sc.get("musica", "") or ""  # musica adatta alla storia, scelta da chi scrive il copione
        voce = tts.pick_voice(cfg)
        cfg["_pronuncia"] = sc.get("pronuncia") or {}  # parole straniere scritte come si dicono (solo per la voce)
        if isinstance(sc.get("voce"), dict) and sc["voce"].get("voce"):  # il copione può scegliere la voce adatta alla storia
            cfg["voce"].update(edge_voce=sc["voce"]["voce"], edge_velocita=sc["voce"].get("velocita", "+0%"),
                               edge_tono=sc["voce"].get("tono", "+0Hz"))
            voce = cfg["voce"]["edge_voce"]
        run.set(voce_edge=voce)
        print(f"Voce: {voce}")
        with run.step("voce"):
            voice, timed = tts.synthesize(cfg, sc["scene"], out)
        run.set(durata_video_s=round(timed[-1]["end"] + 0.6, 1))
        with run.step("sottotitoli"):
            words = tts.word_timestamps(cfg, voice, timed)
            ass = captions.build_ass(cfg, words, out)
        problemi_visual = []
        video = None
        if cfg["montaggio"].get("motore") == "remotion":
            from . import remotion_render
            if remotion_render.available():
                try:
                    with run.step("remotion"):
                        video, segs, crediti, problemi_visual = remotion_render.render(cfg, timed, words, voice, out, cover_lines=sc.get("copertina") or sc["titolo"].upper().split(":")[0].split()[:4], omini=sc.get("omini"), fascia=topics.fascia_of(ready_doc) if ready_path else "storia")
                    run.set(tema=remotion_render.animate.CURRENT_THEME, motore="remotion")
                    if crediti:
                        sc["credits"] = crediti
                except Exception as e:
                    print(f"Remotion non riuscito, uso il montaggio Python: {e}")
                    video = None
            else:
                print("Remotion non installato: uso il montaggio Python")
        if video is None:
            with run.step("clip"):
                from . import animate
                cfg["montaggio"]["zoom_finale"] = 1.04  # spinta leggera e continua: niente fermi immagine
                segs, crediti, problemi_visual = animate.build_segments(timed, out)
                run.set(tema=animate.CURRENT_THEME)
                if crediti:
                    sc["credits"] = crediti
            with run.step("montaggio"):
                fx = None
                try:
                    from . import sfx
                    fx = sfx.build(segs, timed[-1]["end"] + 0.6, out)
                except Exception as e:
                    print(f"Effetti sonori non creati: {e}")
                video = render.render(cfg, segs, voice, ass, out, fx)
        run.set(numero_clip=len(segs), tipi_visual=[s["testo"].split("]")[0][1:] for s in segs])
        print(f"Video pronto: {video}")
        try:
            from . import preview
            prev = preview.build(video, segs, out.name)
            run.set(anteprima=str(prev.relative_to(prev.parents[2])))
        except Exception as e:  # l'anteprima non deve mai bloccare la pubblicazione
            print(f"Anteprima non creata: {e}")
        with run.step("controllo qualità"):
            try:
                from . import quality
                qc = quality.check(cfg, video, timed, sc, segs, problemi_visual)
                run.set(qualita=qc)
                print(f"Qualità: {qc['voto_qualita']}/100 · problemi: {qc['problemi']}")
            except Exception as e:
                print(f"Controllo qualità non riuscito: {e}")

        sc["descrizione"] = _with_hashtags(sc)
        video_id, when = None, None
        if upload and not publish_now and uscita.diretta(cfg):
            # Gio 14/12: niente programmazione su YouTube; il video aspetta montato e esce pubblico all'ora giusta
            from . import youtube
            when = at or youtube.next_publish_time(cfg, slot)
            if not uscita.hold(video, item, sc, when):
                raise RuntimeError("video non messo da parte per l'orario")
            if ready_path:
                ready_path.unlink(missing_ok=True)  # il copione ora vive nel video in attesa
            run.set(pubblicazione=when.isoformat())
            run.save("in uscita " + when.strftime("%d/%m %H:%M"))
            return "ok"
        if upload:
            from . import pending, youtube
            when = None if publish_now else (at or youtube.next_publish_time(cfg, slot))
            try:
                if hold:
                    raise RuntimeError("uploadLimitExceeded (già raggiunto in questa partenza)")
                with run.step("upload"):
                    video_id = youtube.upload(cfg, video, sc, when)
            except Exception as e:
                if not (pending.is_limit(e) and pending.add(video, item, sc)):
                    raise
                if ready_path:
                    ready_path.unlink(missing_ok=True)  # il copione ora vive nel video messo da parte
                run.set(errore="limite YouTube: video messo da parte")
                run.save("da caricare")
                return "limite"
            print(f"Caricato: https://youtube.com/shorts/{video_id} (uscita: {when or 'subito'})")
        if video_id:
            topics.record(item, sc, video_id, when.isoformat() if when else None)
            if ready_path:
                ready_path.unlink(missing_ok=True)  # copione usato
        else:
            topics.push_front(item)  # video di prova: l'argomento resta disponibile per la pubblicazione
        run.set(video_id=video_id, pubblicazione=when.isoformat() if when else ("subito" if video_id else None))
        run.save("caricato" if video_id else "generato (non caricato)")
        return "ok"
    except Exception as e:
        topics.push_front(item)  # errore tecnico: riprova lo stesso argomento la prossima volta
        run.set(errore=f"{type(e).__name__}: {e}"[:800])
        run.save("errore")
        raise


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--n", type=int, help="quanti video (default: config)")
    ap.add_argument("--no-upload", action="store_true", help="genera senza caricare")
    ap.add_argument("--subito", action="store_true", help="pubblica subito invece che all'orario")
    ap.add_argument("--copione", default="", help="usa solo il copione pronto il cui nome contiene questo testo")
    ap.add_argument("--privato", action="store_true", help="carica subito come video privato (prova)")
    ap.add_argument("--pubblica-ora", action="store_true", help="pubblica i video montati il cui orario è arrivato")
    args = ap.parse_args()

    cfg = load_config()
    if not cfg.get("attivo", False):
        print("Interruttore spento (attivo: false). Nessuna azione.")
        return 0
    if args.pubblica_ora:
        uscita.publish_due(cfg)
        return 0
    cfg["_solo_copione"] = args.copione
    upload = not (args.no_upload or cfg.get("solo_test"))
    if upload:
        try:  # Gio 15/12: copertina sempre; quelle rifiutate da YouTube si riprovano a ogni partenza
            from . import youtube as _yt
            _yt.retry_covers()
        except Exception as e:
            print(f"Copertine in attesa non riprovate: {e}")
    n = args.n or (1 if args.copione else cfg["video"]["video_al_giorno"])  # prova di un copione = 1 solo video
    slots: list = []
    limit = False
    if upload and not (args.subito or args.privato):
        from . import youtube
        slots = youtube.free_slots(cfg)  # solo gli orari ancora liberi: niente doppioni se il workflow parte più volte
        print(f"Orari liberi da riempire: {[s.strftime('%d/%m %H:%M') for s in slots] or 'nessuno'}")
        from . import pending
        slots, limit = pending.upload_pending(cfg, slots)  # prima i video già pronti e messi da parte
        waiting = len(pending.load())  # i video già da parte sono destinati a questi orari
        n = max(0, min(len(slots) - waiting, pending.MAX - waiting, args.n or 99))
        if not n:
            return 0

    llm.reset_usage()
    added = topics.refill(cfg)
    if added:
        print(f"Aggiunti {added} argomenti alla coda")
        runlog.log_cost("nuovi argomenti")

    errors = 0
    for slot in range(n):
        spent = _month_spend(cfg)
        if spent + 1.5 > cfg.get("budget", {}).get("mensile_usd", 100):  # 1,5 $ = margine per un video
            print(f"Budget del mese quasi finito ({spent:.2f} $): niente altri video fino al mese prossimo.")
            break
        try:
            if args.privato:
                cfg["video"]["privacy"] = "private"
            res = make_one(cfg, slot, upload, args.subito or args.privato,
                           slots[slot] if slot < len(slots) else None, hold=limit)
            if res == "limite":
                limit = True  # i prossimi si montano comunque e si mettono da parte
        except Exception as e:
            errors += 1
            traceback.print_exc()
    return 1 if errors else 0


if __name__ == "__main__":
    sys.exit(main())
