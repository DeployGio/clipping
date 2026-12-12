"""Copione con Claude in tre passi: ricerca (web) -> scrittura narrativa -> revisione.

Prima si raccolgono i fatti veri, poi si scrive la storia SOLO su quei fatti:
così il racconto resta lineare invece di diventare un elenco di correzioni.
"""
from __future__ import annotations

import json

from .config import read_rules
from . import llm, quality

SCRIPT_SCHEMA = {
    "type": "object",
    "properties": {
        "filo_narrativo": {"type": "string"},
        "titolo": {"type": "string"},
        "descrizione": {"type": "string"},
        "tag": {"type": "array", "items": {"type": "string"}},
        "scene": {
            "type": "array",
            "items": {
                "type": "object",
                "properties": {
                    "testo": {"type": "string"},
                    "cosa_si_vede": {"type": "string"},
                    "ricerca_video": {"type": "string"},
                    "ricerche_alternative": {"type": "array", "items": {"type": "string"}},
                },
                "required": ["testo", "cosa_si_vede", "ricerca_video", "ricerche_alternative"],
                "additionalProperties": False,
            },
        },
    },
    "required": ["filo_narrativo", "titolo", "descrizione", "tag", "scene"],
    "additionalProperties": False,
}

REVIEW_SCHEMA = {
    "type": "object",
    "properties": {
        "voto": {"type": "integer"},
        "problemi": {"type": "array", "items": {"type": "string"}},
    },
    "required": ["voto", "problemi"],
    "additionalProperties": False,
}

WRITER = """Sei un narratore di Shorts di storia in italiano, bravissimo a raccontare.
Racconti UNA storia sola, come la racconteresti a un amico al bar: chi, dove, cosa è successo,
e perché è incredibile. Lo spettatore deve capire tutto al primo ascolto, senza rivedere il video.

Regole d'oro:
- Una sola idea centrale. Niente liste di curiosità, niente "inoltre", niente digressioni.
- Ogni frase segue logicamente la precedente (causa -> effetto, prima -> dopo).
- Frasi corte (max 15 parole), parole semplici, niente subordinate annidate.
- Dai sempre il contesto prima del dettaglio: chi era, quando, dove.
- Al massimo 2 date in tutto il video, scritte in cifre (es. 1209): troppe date confondono.
- Ogni causa va spiegata: se succede qualcosa, di' subito perché (chi, per quale motivo).
- Non smentire miti a metà: racconta direttamente la versione vera, in modo sorprendente.
- Mai nominare il canale, chi ha proposto l'idea o persone dietro le quinte.

Esempio di ritmo giusto (altro argomento):
"La guerra più corta della storia è durata trentotto minuti. / Agosto 1896, isola di Zanzibar.
Il vecchio sultano muore, e il cugino prende il trono... senza chiedere il permesso agli inglesi. /
Gli inglesi gli danno un ultimatum: vattene entro le nove del mattino. / Lui non se ne va.
Alle nove e due minuti, le navi britanniche aprono il fuoco sul palazzo. / Alle nove e
quaranta è già tutto finito. Il sultano scappa, e la guerra entra nei libri come la più breve
di sempre."
"""


def _wps(lang: str) -> float:
    return 2.1 if lang == "it" else 2.3  # misurato: la voce Edge con le pause parla ~2 parole/s


def research(cfg: dict, item: dict) -> dict:
    """Una sola chiamata con ricerca web: trova la storia VERA e i fatti utili."""
    prompt = f"""Argomento proposto per uno Short di storia: {item['argomento']}
Angolo suggerito: {item.get('angolo', '')}

Usa la ricerca web (fonti affidabili) per capire cosa è vero.
- Se la premessa è un mito, trova la storia vera dietro, se è comunque interessante.
- Raccogli 6-10 fatti precisi e verificati (date, luoghi, persone, numeri) che servono a raccontarla.
- Scegli il dettaglio più sorprendente e un aggancio iniziale onesto.
- "usabile" = false solo se non c'è nessuna storia vera interessante da raccontare.

Rispondi alla fine con un blocco ```json:
{{"premessa_vera": true, "storia_vera": "riassunto in 3-4 frasi",
  "fatti": ["..."], "dettaglio_wow": "...", "aggancio_onesto": "...",
  "usabile": true, "motivo": "..."}}"""
    text = llm.ask(cfg["copione"]["modello"], "Sei uno storico scrupoloso che verifica le fonti.",
                   prompt, web_search=True, effort="medium")
    return llm.extract_json_block(text)


def write(cfg: dict, item: dict, facts: dict, feedback: str = "") -> dict:
    ch, vid = cfg["canale"], cfg["video"]
    lo, hi = vid["durata_secondi"]
    wps = _wps(ch["lingua"])
    prompt = f"""Argomento: {item['argomento']}

FATTI VERIFICATI (usa SOLO questi, non aggiungere altro):
{json.dumps(facts, ensure_ascii=False, indent=2)}

Prima scrivi "filo_narrativo": la storia in una frase (chi -> cosa succede -> perché stupisce).
Poi il copione, in questa struttura:
1. AGGANCIO (1 scena, max 12 parole): il fatto più strano, detto in modo diretto. Niente "Lo sapevi che".
2. CONTESTO (1-2 scene): quando, dove, chi. Lo spettatore deve orientarsi subito.
3. SVILUPPO (2-3 scene): cosa succede, in ordine cronologico.
4. SVOLTA (1 scena): il dettaglio più sorprendente.
5. CHIUSURA (1 scena): una frase che chiude il cerchio con l'aggancio + "{ch['cta_finale']}".

- Totale parlato: {int(lo * wps)}-{int(hi * wps)} parole. È un limite rigido.
- Scrivi per la voce: punteggiatura che guida le pause (virgole, puntini...), numeri in lettere.
- "cosa_si_vede": descrivi IN INGLESE, in 6-12 parole, l'inquadratura ideale per quella scena
  (es. "close up of an old clay jar full of golden honey").
- "ricerca_video": 2-3 parole IN INGLESE, un SOGGETTO CONCRETO e fotografabile che esiste in
  video stock (es. "honey jar", "pyramids desert", "old sailing ship", "candle dark room",
  "ancient ruins"). Mai persone famose, mai concetti astratti, mai date.
  Mai nomi di città o luoghi famosi da soli (danno riprese moderne): descrivi invece
  come appariva all'epoca ("medieval stone college", "gothic church interior").
  "ricerche_alternative": 2 query più generiche ma coerenti con l'atmosfera (riserva).
- Titolo: max 60 caratteri, specifico, senza #. Descrizione: 2-3 frasi + 3 hashtag (incluso #shorts). Tag: 8-12.

Regole di stile del canale (aggiornate in base alle statistiche):
{read_rules()}
{quality.lessons()}
{('PROBLEMI DELLA VERSIONE PRECEDENTE DA CORREGGERE: ' + feedback) if feedback else ''}"""
    return llm.ask_json(cfg["copione"]["modello"], WRITER, prompt, SCRIPT_SCHEMA, effort="high")


def review(cfg: dict, script: dict, facts: dict) -> dict:
    """Revisione da spettatore: chiarezza, filo logico, fedeltà ai fatti (senza web)."""
    testo = "\n".join(f"{i+1}. {s['testo']}" for i, s in enumerate(script["scene"]))
    prompt = f"""Sei uno spettatore italiano di 25 anni che non sa nulla dell'argomento.
Ascolti questo Short una volta sola. Fatti verificati di riferimento:
{json.dumps(facts.get('fatti', []), ensure_ascii=False)}

Copione:
{testo}

Dai un voto 1-10 su: si capisce al primo ascolto? c'è UNA storia con un filo logico?
l'aggancio ti fa restare? il finale chiude bene? ci sono affermazioni non presenti nei fatti?
Elenca i problemi concreti (frase per frase). Voto 8+ solo se lo pubblicheresti così."""
    return llm.ask_json(cfg["copione"]["modello"], "Sei un critico severo ma giusto.",
                        prompt, REVIEW_SCHEMA, effort="low")


def _limit(cfg: dict) -> int:
    return int(cfg["video"]["durata_secondi"][1] * _wps(cfg["canale"]["lingua"]))


def generate(cfg: dict, item: dict) -> dict:
    facts = research(cfg, item) if cfg["copione"]["controllo_fatti"] else {"fatti": []}
    if facts and facts.get("usabile") is False:
        raise RuntimeError(f"Argomento non usabile: {facts.get('motivo', '')}")
    best, feedback = None, ""
    for _ in range(cfg["copione"]["max_tentativi"]):
        script = write(cfg, item, facts, feedback)
        rev = review(cfg, script, facts)
        n = sum(len(sc["testo"].split()) for sc in script["scene"])
        if n > _limit(cfg):  # troppo lungo: il video supererebbe la durata massima
            rev["voto"] = min(rev.get("voto", 0), 6)
            rev.setdefault("problemi", []).insert(
                0, f"TROPPO LUNGO: {n} parole, il massimo è {_limit(cfg)}. Taglia le parti che non servono alla storia.")
        script["voto_revisione"] = rev.get("voto", 0)
        script["problemi_corretti"] = rev.get("problemi", [])
        if best is None or script["voto_revisione"] > best["voto_revisione"]:
            best = script
        if script["voto_revisione"] >= 8:
            break
        feedback = "; ".join(rev.get("problemi", []))
    best["ricerca"] = facts
    best["affermazioni"] = facts.get("fatti", [])
    return best
