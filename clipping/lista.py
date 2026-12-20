"""Lista dei video roblox da pubblicare (data/lista.json) e giro automatico.

Ogni voce: composizione, progetto, ramo (di blox-serie), titolo, descrizione, tag, copertina, ora, stato.
Stati: da_renderizzare -> in_render -> pubblicato (oppure errore).
  python -m clipping.lista aggiungi --composizione Pallone02 --titolo "..." [--ramo ...] [--ora "AAAA-MM-GG HH:MM"]
      se --ora manca prende il primo orario libero di config video.orari (oggi: 1 al giorno alle 12:00).
  python -m clipping.lista giro
      lancia i render che mancano (il PC li fa appena è acceso), e i render finiti li carica su YouTube
      con uscita all'orario (se l'orario è già passato, escono subito), e li manda anche a TikTok (Buffer).
"""
from __future__ import annotations

import argparse
import json
from datetime import datetime, timedelta, timezone
from zoneinfo import ZoneInfo

from . import blox
from .carica import pubblica
from .config import DATA, load_config

LISTA = DATA / "lista.json"
FMT = "%Y-%m-%d %H:%M"
PC_ATTESA_MIN = 10  # render in coda da più di così = PC spento -> lo fa il cloud GitHub


def carica_lista() -> list[dict]:
    return json.loads(LISTA.read_text(encoding="utf-8")) if LISTA.exists() else []


def salva(lista: list[dict]) -> None:
    LISTA.write_text(json.dumps(lista, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


def _tz() -> ZoneInfo:
    return ZoneInfo(load_config()["video"].get("fuso_orario", "Europe/Zurich"))


def prossimo_orario(lista: list[dict], adesso: datetime) -> str:
    orari = load_config()["video"]["orari"]
    presi = {v["ora"] for v in lista if v.get("stato") != "errore"}
    giorno = adesso.date()
    for _ in range(60):
        for hhmm in sorted(orari):
            h, m = map(int, hhmm.split(":"))
            quando = datetime(giorno.year, giorno.month, giorno.day, h, m, tzinfo=adesso.tzinfo)
            s = quando.strftime(FMT)
            if quando > adesso + timedelta(minutes=30) and s not in presi:
                return s
        giorno += timedelta(days=1)
    raise SystemExit("Nessun orario libero nei prossimi 60 giorni")


def aggiungi(a: argparse.Namespace) -> None:
    lista = carica_lista()
    adesso = datetime.now(_tz())
    ora = a.ora.strip() or prossimo_orario(lista, adesso)
    datetime.strptime(ora, FMT)  # controlla il formato
    voce = {"composizione": a.composizione, "progetto": a.progetto, "episodio": a.episodio, "ramo": a.ramo,
            "titolo": a.titolo, "descrizione": a.descrizione, "tag": a.tag, "copertina": a.copertina,
            "ora": ora, "stato": "da_renderizzare", "aggiunto": adesso.strftime(FMT)}
    if a.run.strip():  # render già fatto (es. quello mandato a Gio): niente secondo render
        voce["render"], voce["stato"] = int(a.run), "in_render"
    lista.append(voce)
    salva(lista)
    print(f"In lista: {a.titolo} -> esce {ora}")


def giro() -> None:
    lista = carica_lista()
    tz = _tz()
    for v in lista:
        if v["stato"] == "da_renderizzare":
            nome = v["composizione"].lower() + (f"-ep{v['episodio']}" if v.get("episodio") else "")
            v["render"] = blox.lancia_render(v.get("progetto") or "serie", v["composizione"], v.get("episodio", ""),
                                             nome, v.get("ramo") or "main")
            v["stato"] = "in_render"
            salva(lista)
        elif v["stato"] == "in_render":
            run = blox.stato_render(v["render"])
            if run["status"] != "completed":
                creato = datetime.fromisoformat(run["created_at"].replace("Z", "+00:00"))
                fermo = datetime.now(timezone.utc) - creato > timedelta(minutes=PC_ATTESA_MIN)
                if run["status"] in ("queued", "waiting", "pending") and fermo and v.get("dove") != "cloud":
                    # PC spento: il render resta in coda -> lo fa GitHub (cloud, consuma minuti Actions)
                    print(f"{v['titolo']}: PC spento da {PC_ATTESA_MIN} minuti, render spostato sul cloud GitHub")
                    blox.ferma_render(v["render"])
                    nome = v["composizione"].lower() + (f"-ep{v['episodio']}" if v.get("episodio") else "")
                    v["render"] = blox.lancia_render(v.get("progetto") or "serie", v["composizione"],
                                                     v.get("episodio", ""), nome, v.get("ramo") or "main", "cloud")
                    v["dove"] = "cloud"
                    salva(lista)
                    continue
                print(f"{v['titolo']}: render {run['status']} ({v.get('dove', 'pc')}) {run['html_url']}")
                continue
            if run["conclusion"] != "success":
                v["stato"], v["nota"] = "errore", f"render {run['conclusion']}: {run['html_url']}"
                print(f"ERRORE {v['titolo']}: {v['nota']}")
                salva(lista)
                continue
            nome = v["composizione"].lower() + (f"-ep{v['episodio']}" if v.get("episodio") else "")
            video = blox.scarica_video(v["render"], nome)
            cover = blox.scarica_file(v["copertina"], v.get("ramo") or "main") if v.get("copertina") else None
            quando = datetime.strptime(v["ora"], FMT).replace(tzinfo=tz)
            if quando < datetime.now(tz) + timedelta(minutes=20):
                print(f"{v['titolo']}: l'orario {v['ora']} è passato o troppo vicino, esce subito")
                quando = None
            v["video_id"] = pubblica(video, v["titolo"], v.get("descrizione", ""), v.get("tag", ""), quando,
                                     "", cover)
            v["stato"] = "pubblicato"
            salva(lista)
            try:  # stesso video anche su TikTok (Buffer); se non va, YouTube resta com'è
                from .tiktok import manda
                manda(video, v["titolo"], v.get("tag", ""), quando)
                v["tiktok"] = "ok"
            except BaseException as e:  # noqa: BLE001
                print(f"TikTok non riuscito: {e}")
                v["tiktok"] = f"errore: {e}"
            salva(lista)
            video.unlink(missing_ok=True)


def main() -> None:
    ap = argparse.ArgumentParser()
    sub = ap.add_subparsers(dest="cmd", required=True)
    ag = sub.add_parser("aggiungi")
    ag.add_argument("--composizione", required=True)
    ag.add_argument("--titolo", required=True)
    ag.add_argument("--progetto", default="serie")
    ag.add_argument("--episodio", default="")
    ag.add_argument("--ramo", default="main", help="ramo di blox-serie dove sta il video")
    ag.add_argument("--descrizione", default="")
    ag.add_argument("--tag", default="")
    ag.add_argument("--copertina", default="", help="percorso della copertina in blox-serie")
    ag.add_argument("--ora", default="")
    ag.add_argument("--run", default="", help="ID di un render già fatto in blox-serie")
    sub.add_parser("giro")
    a = ap.parse_args()
    aggiungi(a) if a.cmd == "aggiungi" else giro()


if __name__ == "__main__":
    main()
