"""Montaggio con Remotion (React -> video): mappe vettoriali, molle, transizioni e sottotitoli animati.

Python prepara i materiali (immagini d'epoca, clip stock, voce + musica + effetti) e un file di
proprietà; Remotion disegna ogni fotogramma. Se Remotion non è disponibile, main.py torna al
montaggio Python (animate + render).
"""
from __future__ import annotations

import json
import random
import re
import shutil
import subprocess
from pathlib import Path

from . import animate

ROOT = Path(__file__).resolve().parents[1]
VIDEO = ROOT / "video"

TAPPE = {"tordesillas": "tordesillas", "liberta": "liberty", "torre_pisa": "pisa", "guerra_emu": "emu", "statura": "height", "terracotta": "terracotta", "sfera": "sphere", "medico_egizio": "physician", "statua": "statue", "elmo": "helmet", "schieramento": "battle", "ingranaggi": "gears",
         "macchina_analitica": "engine", "calendario": "calendar", "archibugio": "matchlock"}
OMINI: list = [None]  # blocco "omini" del copione in montaggio (lo imposta render)
SIMPLE = {"orologio", "navi", "fuoco", "bandiera"}  # restano animazioni Python, passate come clip


def _hex(rgb) -> str:
    return "#%02X%02X%02X" % tuple(rgb)


def _theme() -> dict:
    t = animate.THEMES[animate.CURRENT_THEME]
    return {"ink": _hex(t["INK"]), "gold": _hex(t["GOLD"]), "red": _hex(t["RED"]), "sea": _hex(t["SEA"]),
            "land": _hex(t["LAND"]), "landEdge": _hex(t["LAND_EDGE"]), "bg": _hex(t["BG"])}


def _photo(v: dict, run: Path, name: str) -> tuple[str, str] | None:
    """Cerca un'immagine d'epoca su Commons e la salva come jpg. Restituisce (percorso relativo, crediti)."""
    for q in [v.get("cerca", "")] + v.get("alternative", []):
        if not q:
            continue
        found = animate.commons_image(q, check=f"{q} {v.get('didascalia', '')}")
        if found:
            p = run / f"{name}.jpg"
            found[0].convert("RGB").save(p, quality=92)
            return f"run/{run.name}/{p.name}", f"Immagine: Wikimedia Commons, {found[1]}"
    return None


def _aspect(path: Path) -> float:
    try:
        from PIL import Image
        with Image.open(path) as im:
            return im.width / max(1, im.height)
    except Exception:
        return 1.0


# Unità di tempo o misura: per queste gli "omini" non hanno senso (es. 2.999 ANNI FA, 38 MINUTI).
_MISURE = re.compile(
    r"^(ANN[IO]|SECOL[IO]|GIORN[IO]|MES[EI]|SETTIMAN[AE]|ORA|ORE|MINUT[IO]|SECOND[IO]|KM|CHILOMETR[IO]|METR[IO]|"
    r"CHIL[IO]|KG|TONNELLAT[AE]|LITR[IO]|GRAD[IO]|EURO|LIRE|DOLLAR[IO]|FRANCH[IO]|MONET[AE]|FIORIN[IO]|STERLIN[AE]|"
    r"DUCAT[IO]|LASTR[AE]|PASS[IO]|PIED[IE]|MIGLI[AO]|VOLT|CALORIE|%|PER)$")


def _countable(label: str) -> bool:
    words = label.strip().split()
    return bool(words) and not _MISURE.match(words[0]) and "%" not in label


def _stock(scene: dict, run: Path, name: str, dur: float, queries: list[str] | None, rng: random.Random,
           min_score: float = 0.08):
    clip = animate._stock(scene, run / f"{name}.mp4", dur + 0.6, queries, min_score)
    if not clip:
        return None
    length = clip[1]
    offset = rng.uniform(0.3, max(0.3, length - dur - 0.6)) if length > dur + 1.5 else 0.0  # salta intro nere
    return {"type": "video", "src": f"run/{run.name}/{clip[0].name}", "offset": round(offset, 2)}, "Video: Pixabay"


def _title_from(v: dict, scene: dict) -> dict:
    righe = [r for r in v.get("righe", []) if r] or [w.upper() for w in scene["testo"].split()[:2]]
    return {"type": "title", "lines": [r.upper() for r in righe[:2]], "sub": v.get("sotto", "")}


def _visual(raw: dict, scene: dict, run: Path, name: str, dur: float, seed: int, rng: random.Random):
    """Un visual del copione -> (segmento Remotion, crediti, tipo effettivo)."""
    t = raw.get("tipo")
    v = animate.from_script(raw) if "luogo1" in raw else raw
    l1, l2 = raw.get("luogo1") or {}, raw.get("luogo2") or {}
    if t in ("mappa", "mappa_immagine"):
        seg = {"type": "map", "lon": l1.get("lon", 0), "lat": l1.get("lat", 0), "label": (l1.get("nome") or "").upper()}
        cred = "Mappa: Natural Earth (pubblico dominio)"
        if t == "mappa_immagine":
            ph = _photo(v, run, name)
            if ph:
                seg.update(photo=ph[0], caption=raw.get("didascalia", ""))
                cred += " · " + ph[1]
        return seg, cred
    if t == "rotta":
        return {"type": "route",
                "a": {"lon": l1.get("lon", 0), "lat": l1.get("lat", 0), "label": (l1.get("nome") or "").upper()},
                "b": {"lon": l2.get("lon", 0), "lat": l2.get("lat", 0), "label": (l2.get("nome") or "").upper()}}, \
            "Mappa: Natural Earth (pubblico dominio)"
    if t == "giro":
        stops = []
        for r in [x for x in raw.get("righe", []) if x][:5]:
            nome, _, nota = r.partition(":")
            stops.append({"name": nome.strip(), "note": nota.strip().upper()})
        return {"type": "tour", "stops": stops, "seed": seed % 8}, "Mappa: Natural Earth (pubblico dominio)"
    if t == "dipinto":
        ph = _photo(v, run, name)
        if ph:
            aspect = _aspect(run / f"{name}.jpg")
            # immagini molto larghe (papiri, battaglie, panorami): scorrono a tutta altezza invece di restare una striscia
            variant = "panorama" if aspect >= 2.2 else "card"  # Gio 14/12: immagini solo come cartoline che saltano fuori
            return {"type": "photo", "src": ph[0], "caption": raw.get("didascalia", ""),
                    "variant": variant, "aspect": round(aspect, 3), "seed": seed}, ph[1]
        return None
    if t == "video":
        return _stock(scene, run, name, dur, [raw.get("cerca", "")], rng)
    if t == "contatore":
        val = int(raw.get("valore") or 0)
        label = (raw.get("sotto") or "").upper()
        return {"type": "counter", "value": val, "label": label, "icons": val >= 100 and _countable(label)}, ""
    if t == "telegramma":
        righe = [r for r in raw.get("righe", []) if r]
        return {"type": "telegram", "header": (raw.get("sotto") or "MESSAGGIO").upper(),
                "lines": [r.upper() for r in righe[:5]] or [raw.get("sotto", "")]}, ""
    if t == "linea_tempo":
        r = [x for x in raw.get("righe", []) if x] + ["", ""]
        return {"type": "timeline", "from": r[0], "to": r[1], "title": raw.get("sotto", "")}, ""
    if t == "confronto":
        r = [x for x in raw.get("righe", []) if x] + ["", ""]
        return {"type": "compare", "left": r[0].upper(), "right": r[1].upper(), "title": raw.get("sotto", "")}, ""
    if t == "corona":  # rifatta in Remotion (14/12, Gio: la vecchia corona piatta non piaceva)
        r = [x for x in raw.get("righe", []) if x]
        return {"type": "crown", "title": (r[0] if r else "").upper(), "sub": raw.get("sotto", "")}, ""
    if t == "omini":  # motore generico "omini" (15/12): la tappa viene dal blocco "omini" del copione
        tappe = (OMINI[0] or {}).get("tappe") or []
        k = max(0, min(len(tappe) - 1, int(raw.get("valore") or 0))) if tappe else 0
        return {"type": "omini", "stage": k, "spec": tappe[k] if tappe else {}, "cast": (OMINI[0] or {}).get("personaggi") or {},
                "stile": (OMINI[0] or {}).get("stile") or ""}, ""
    if t in TAPPE:  # animazioni a tappe (14/12): "valore" = tappa
        r = [x for x in raw.get("righe", []) if x]
        did = (raw.get("didascalia") or "")
        return {"type": TAPPE[t], "stage": int(raw.get("valore") or 0), "title": (r[0] if r else "").upper(),
                "sub": raw.get("sotto", ""), "stamp": did.upper(), "notes": "music" in did.lower()}, ""
    if t == "falena":
        r = [x for x in raw.get("righe", []) if x]
        return {"type": "moth", "title": " ".join(r[:2]).upper()}, ""
    if t == "pannello":
        r = [x for x in raw.get("righe", []) if x]
        bug = any(k in (raw.get("didascalia") or "").lower() for k in ("falena", "insetto", "moth", "bug"))
        return {"type": "panel", "title": (r[0] if r else "").upper(), "sub": raw.get("sotto", ""),
                "n": int(raw.get("valore") or 0), "bug": bug, "stopped": bug}, ""
    if t in ("dettaglio", "vetrina"):
        ph = _photo(v, run, name)
        if not ph:
            return None
        aspect = round(_aspect(run / f"{name}.jpg"), 3)
        r = [x for x in raw.get("righe", []) if x]
        if t == "dettaglio":
            return {"type": "detail", "src": ph[0], "aspect": aspect, "x": float(l1.get("lon") or 50),
                    "y": float(l1.get("lat") or 50), "label": (l1.get("nome") or (r[0] if r else "")).upper(),
                    "caption": raw.get("didascalia", "")}, ph[1]
        return {"type": "showcase", "src": ph[0], "aspect": aspect, "title": raw.get("didascalia") or (r[0] if r else ""),
                "sub": raw.get("sotto", ""), "museum": (r[0] if r else "").upper()}, ph[1]
    if t == "pergamena":
        return {"type": "scroll", "header": raw.get("sotto", ""), "lines": [x for x in raw.get("righe", []) if x][:5],
                "sign": raw.get("didascalia", ""), "seal": (raw.get("didascalia") or "★")[:1].upper()}, ""
    if t in SIMPLE:
        p = run / f"{name}.mp4"
        res = animate.make(v, p, dur + 0.6, seed)
        if res:
            return {"type": "video", "src": f"run/{run.name}/{p.name}", "offset": 0}, res[1]
        return None
    return _title_from(raw, scene), ""


def build_segments(timed: list[dict], run: Path) -> tuple[list[dict], list[str], list[dict], list[dict]]:
    """Prepara i visual di tutte le scene. Restituisce (segmenti Remotion, crediti, problemi, segmenti per anteprima)."""
    segs, credits, issues, plain = [], [], [], []
    rng = random.Random(len(timed) * 7 + int(timed[-1]["end"] * 10))
    for i, s in enumerate(timed):
        end = timed[i + 1]["start"] if i + 1 < len(timed) else s["end"] + 0.6
        visuals = s.get("visuals") or [{"tipo": "titolo", "righe": s["testo"].split()[:2]}]
        part = (end - s["start"]) / len(visuals)
        for j, raw in enumerate(visuals):
            name, seed = f"v{i:02d}_{j}", i * 10 + j
            res = None
            try:
                res = _visual(raw, s, run, name, part, seed, rng)
            except Exception as e:
                print(f"Visual '{raw.get('tipo')}' non riuscito: {e}")
            if raw.get("tipo") == "dipinto" and not res:
                issues.append({"tipo": "dipinto", "query": raw.get("cerca", ""), "scena": s["testo"][:80]})
            if not res and raw.get("tipo") == "video":
                # riserva: clip stock solo se CLIP la trova MOLTO coerente, altrimenti meglio una scritta giusta.
                # Un "dipinto" non trovato NON diventa mai una clip a caso (Gio 13/12: coerenza prima di tutto)
                res = _stock(s, run, name + "_r", part, [raw.get("cerca", "")], rng, min_score=0.13)
            if not res:
                fb = dict(raw)
                if not [r for r in raw.get("righe", []) if r] and raw.get("didascalia"):
                    fb["righe"] = [raw["didascalia"]]
                res = (_title_from(fb, s), "")
            seg, cred = res
            seg.update(start=round(s["start"] + j * part, 3), end=round(s["start"] + (j + 1) * part, 3))
            segs.append(seg)
            if cred:
                credits.append(cred)
            plain.append({"start": seg["start"], "end": seg["end"], "duration": part, "stops": seg.get("stops"), "stage": seg.get("stage"), "spec": seg.get("spec"),
                          "testo": f"[{raw.get('tipo')}] {s['testo']}" if j == 0 else f"[{raw.get('tipo')}]"})
            print(f"Scena {i + 1}.{j + 1}: {raw.get('tipo')} -> {seg['type']} {cred}")
    return segs, list(dict.fromkeys(credits)), issues, plain


def caption_groups(words: list[dict], max_words: int = 3, max_chars: int = 20) -> list[dict]:
    groups, cur = [], []
    for w in words:
        if cur and (len(cur) >= max_words or sum(len(x["word"]) + 1 for x in cur) + len(w["word"]) > max_chars):
            groups.append(cur)
            cur = []
        cur.append(w)
        if w["word"].rstrip("\"'»”)").endswith((".", ",", ":", ";", "?", "!", "…")):
            groups.append(cur)  # la riga si chiude con la frase: niente "VIOLA. LE"
            cur = []
    if cur:
        groups.append(cur)
    out = []
    for gi, g in enumerate(groups):
        e = g[-1]["end"]
        if gi + 1 < len(groups):
            e = min(groups[gi + 1][0]["start"], e + 0.4)
        out.append({"s": round(g[0]["start"], 3), "e": round(max(e, g[0]["start"] + 0.1), 3),
                    "words": [{"t": w["word"].upper(), "s": round(w["start"], 3), "e": round(w["end"], 3)} for w in g]})
    return out


_GENERIC = {"title", "counter", "compare", "timeline", "telegram", "video", "photo", "flag", "parchment"}


def _cover_frame(segs: list[dict], out: Path, browser: str | None) -> str:
    """Gio 14/12: la copertina deve mostrare il soggetto del titolo. Sfondo = un fotogramma dell'animazione
    principale della storia (la più lunga fra quelle su misura), senza sottotitoli."""
    story = [s for s in segs if s["type"] not in _GENERIC]
    if not story:
        return ""
    seg = max(story, key=lambda s: s["end"] - s["start"])
    # Gio 18/12: in copertina i protagonisti dell'animazione principale (es. Crips e Bloods), non una tappa qualsiasi:
    # il copione sceglie la tappa con "omini": {"copertina_tappa": N}
    want = (OMINI[0] or {}).get("copertina_tappa")
    if want is not None:
        seg = next((s for s in segs if s["type"] == "omini" and s.get("stage") == want), seg)
    t = seg["start"] + 0.75 * (seg["end"] - seg["start"])
    rel = f"run/{out.name}/cover_bg.jpg"  # dentro public/, così Cover la legge con staticFile
    props = json.loads((out / "props.json").read_text())
    props["captions"] = []
    pf = out / "cover_bg_props.json"
    pf.write_text(json.dumps(props, ensure_ascii=False))
    cmd = ["npx", "remotion", "still", "src/index.ts", "Short", str((VIDEO / "public" / rel).resolve()),
           f"--props={pf.resolve()}", f"--frame={int(t * 30)}", "--jpeg-quality=90", "--log=warn"]
    if browser:
        cmd.append(f"--browser-executable={browser}")
    try:
        subprocess.run(cmd, cwd=VIDEO, check=True, timeout=300)
        print(f"Sfondo copertina: {seg['type']} a {t:.1f} s")
        return rel
    except Exception as e:
        print(f"Sfondo copertina dall'animazione non riuscito: {e}")
        return ""


COVER_TAG = {"storia": "STORIA VERA", "crimine": "CASO VERO", "relax": "STORIA BUFFA"}


def cover(segs: list[dict], lines: list[str], out: Path, browser: str | None = None, stile: str = "storia") -> Path:
    """Copertina 9:16: la prima immagine d'epoca del video + 2 righe enormi. Salvata in out/copertina.jpg."""
    img = _cover_frame(segs, out, browser) or next((s["src"] for s in segs if s["type"] == "photo"), None) or \
        next((s["photo"] for s in segs if s.get("photo")), "")
    lines = [l for l in lines if l] or ["STORIA", "VERA"]
    if len(lines) > 2:  # parole sciolte (dal titolo): due righe bilanciate
        h = (len(lines) + 1) // 2
        lines = [" ".join(lines[:h]), " ".join(lines[h:])]
    stile = stile if stile in COVER_TAG else "storia"  # Gio 15/12 notte: una copertina diversa per ogni fascia
    props = {"image": img, "lines": lines, "tag": COVER_TAG[stile], "theme": _theme(), "stile": stile}
    pfile = out / "cover_props.json"
    pfile.write_text(json.dumps(props, ensure_ascii=False))
    path = out / "copertina.jpg"
    cmd = ["npx", "remotion", "still", "src/index.ts", "Cover", str(path.resolve()), f"--props={pfile.resolve()}",
           "--jpeg-quality=85", "--log=warn"]
    if browser:
        cmd.append(f"--browser-executable={browser}")
    subprocess.run(cmd, cwd=VIDEO, check=True, timeout=300)
    print(f"Copertina creata: {path}")
    return path


def available() -> bool:
    return (VIDEO / "node_modules" / "@remotion" / "cli").exists() and shutil.which("npx") is not None


def render(cfg: dict, timed: list[dict], words: list[dict], voice: Path, out: Path, browser: str | None = None,
           cover_lines: list[str] | None = None, omini: dict | None = None, fascia: str = "storia"):
    """Crea il video con Remotion. Restituisce (video, segmenti per anteprima, crediti, problemi)."""
    print(f"Tema colori: {animate.set_theme()}")
    animate._WM_WAITED[0] = 0.0
    OMINI[0] = omini
    run = VIDEO / "public" / "run" / out.name
    shutil.rmtree(run, ignore_errors=True)
    run.mkdir(parents=True)
    try:
        segs, credits, issues, plain = build_segments(timed, run)
        # Gio 18/12: finale che si riavvolge fino al primo fotogramma (copione: "omini": {"riavvolgi": true})
        rew = 2.2 if (omini or {}).get("riavvolgi") else 0.0
        fx = None
        try:
            from . import sfx
            fx = sfx.build(plain, timed[-1]["end"] + 0.6 + rew, out, riavvolgi=(timed[-1]["end"] + 0.45) if rew else None)
        except Exception as e:
            print(f"Effetti sonori non creati: {e}")
        from . import render as ff
        audio, total = ff.mix_audio(cfg, voice, out, fx, coda=rew)
        shutil.copy(audio, run / "audio.wav")
        props = {"duration": round(total, 2), "audio": f"run/{run.name}/audio.wav", "theme": _theme(),
                 "countries": "countries.json", "segments": segs, "captions": caption_groups(words)}
        if rew:
            segs[-1]["end"] = round(total, 2)
            props["riavvolgi"] = {"da": round(timed[-1]["end"] + 0.45, 2), "a": round(total, 2), "verso": 1.05}
        pfile = out / "props.json"
        pfile.write_text(json.dumps(props, ensure_ascii=False))
        video = out / "video.mp4"
        cmd = ["npx", "remotion", "render", "src/index.ts", "Short", str(video.resolve()),
               f"--props={pfile.resolve()}", "--log=warn"]
        conc = cfg.get("montaggio", {}).get("remotion_concorrenza")
        if conc:
            cmd.append(f"--concurrency={conc}")
        if browser:
            cmd.append(f"--browser-executable={browser}")
        subprocess.run(cmd, cwd=VIDEO, check=True, timeout=60 * 40)
        try:
            cover(segs, cover_lines or [], out, browser, fascia)
        except Exception as e:  # la copertina non deve mai bloccare il video
            print(f"Copertina non creata: {e}")
        return video, plain, credits, issues
    finally:
        shutil.rmtree(run, ignore_errors=True)
