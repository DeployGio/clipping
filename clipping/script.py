"""Generazione del copione con Claude: aggancio iniziale + controllo dei fatti."""
from __future__ import annotations

import json

from .config import read_rules
from . import llm

SCRIPT_SCHEMA = {
    "type": "object",
    "properties": {
        "titolo": {"type": "string"},
        "descrizione": {"type": "string"},
        "tag": {"type": "array", "items": {"type": "string"}},
        "scene": {
            "type": "array",
            "items": {
                "type": "object",
                "properties": {
                    "testo": {"type": "string"},
                    "ricerca_video": {"type": "string"},
                    "ricerche_alternative": {"type": "array", "items": {"type": "string"}},
                },
                "required": ["testo", "ricerca_video", "ricerche_alternative"],
                "additionalProperties": False,
            },
        },
        "affermazioni": {"type": "array", "items": {"type": "string"}},
    },
    "required": ["titolo", "descrizione", "tag", "scene", "affermazioni"],
    "additionalProperties": False,
}

SYSTEM = """Sei l'autore di un canale YouTube Shorts educativo e faceless.
Scrivi copioni parlati, naturali, che tengono l'attenzione fino all'ultimo secondo.
Mai inventare fatti: se non sei sicuro di un dettaglio, toglilo."""


def _words_per_second(lang: str) -> float:
    return 2.6 if lang == "it" else 2.7


def write(cfg: dict, item: dict, feedback: str = "") -> dict:
    ch, vid = cfg["canale"], cfg["video"]
    lo, hi = vid["durata_secondi"]
    wps = _words_per_second(ch["lingua"])
    prompt = f"""Argomento: {item['argomento']}
Angolo: {item.get('angolo', '')}
Formato: {item.get('formato', '')}
Lingua: {ch['lingua']}. Pubblico: {ch['pubblico']}. Tono: {ch['tono']}.

Scrivi il copione di uno Short verticale.
- Lunghezza parlato: {int(lo * wps)}-{int(hi * wps)} parole in totale.
- Scena 1 = AGGANCIO: massimo 12 parole, crea curiosità immediata o contraddice un'idea comune.
  Niente "Lo sapevi che", niente saluti.
- 5-9 scene in totale, una o due frasi ciascuna. Ogni scena aggiunge un'informazione nuova.
- Penultima scena: il dettaglio più sorprendente (payoff). Ultima scena: chiusura breve + "{ch['cta_finale']}".
- "ricerca_video": 2-4 parole IN INGLESE per cercare una clip stock (Pixabay) che mostri
  ESATTAMENTE ciò di cui parla la frase, in modo concreto: oggetti, luoghi, paesaggi, rovine,
  ricostruzioni d'epoca (es. "honey jar close up", "egyptian pyramids desert", "viking ship sea").
  Niente concetti astratti. "ricerche_alternative": altre 2 query diverse, sempre concrete, come riserva.
- Scrivi per la VOCE, stile "story time": come un narratore che racconta a un amico un segreto incredibile.
  Frasi brevi e ritmate, domande retoriche, punti esclamativi dove serve enfasi, pause con i puntini (...).
  Numeri scritti in lettere se aiutano la pronuncia ("tremila anni").
- Parla direttamente allo spettatore ("tu"). Non nominare MAI chi ha proposto l'idea, il canale o persone
  dietro le quinte, e non scrivere frasi come "mi hanno chiesto".
- Rispetta il limite di parole: è il vincolo più importante dopo la verità dei fatti.
- Titolo: max 60 caratteri, specifico, senza clickbait ingannevole, senza #.
- Descrizione: 2-3 frasi + 3 hashtag pertinenti (incluso #shorts).
- Tag: 8-12 tag.
- "affermazioni": elenca ogni fatto verificabile citato nel copione.

Regole di stile del canale (aggiornate in base alle statistiche):
{read_rules()}
{('Correzioni richieste dal controllo fatti: ' + feedback) if feedback else ''}"""
    return llm.ask_json(cfg["copione"]["modello"], SYSTEM, prompt, SCRIPT_SCHEMA, effort="high")


def fact_check(cfg: dict, script: dict) -> dict:
    """Verifica le affermazioni con la ricerca web. Restituisce
    {"approvato": bool, "problemi": [...], "scene": [...] (eventualmente corrette)}."""
    prompt = f"""Controlla i fatti di questo copione per uno Short educativo.
Usa la ricerca web per verificare ogni affermazione su fonti affidabili.

Copione (JSON):
{json.dumps(script, ensure_ascii=False, indent=2)}

Regole:
- Se un'affermazione è falsa, esagerata o non verificabile, correggi il testo della scena
  (stessa lingua, stessa lunghezza circa) oppure rimuovi il dettaglio.
- "approvato" è false solo se il cuore del video è falso e non si può salvare.
- Non cambiare stile né aggancio se non serve. Se l'aggancio si basa su una leggenda, riformulalo
  in modo vero ma ancora sorprendente (non trasformare il video in un elenco di dubbi).
- Il testo totale deve restare entro {int(cfg['video']['durata_secondi'][1] * 2.6)} parole: se aggiungi precisazioni, togli altro.
- Non nominare mai chi ha proposto l'idea o persone dietro le quinte.

Rispondi alla fine con un blocco ```json con questa forma:
{{"approvato": true, "problemi": ["..."], "scene": [{{"testo": "...", "ricerca_video": "..."}}]}}"""
    text = llm.ask(cfg["copione"]["modello"], "Sei un fact-checker scrupoloso.", prompt,
                   web_search=True, effort="high")
    return llm.extract_json_block(text)


def generate(cfg: dict, item: dict) -> dict:
    feedback = ""
    for _ in range(cfg["copione"]["max_tentativi"]):
        script = write(cfg, item, feedback)
        if not cfg["copione"]["controllo_fatti"]:
            return script
        check = fact_check(cfg, script)
        if check.get("approvato"):
            if check.get("scene"):
                fixed = check["scene"]
                if len(fixed) == len(script["scene"]):  # conserva le query di riserva
                    for new, old in zip(fixed, script["scene"]):
                        new.setdefault("ricerche_alternative", old.get("ricerche_alternative", []))
                script["scene"] = fixed
            script["problemi_corretti"] = check.get("problemi", [])
            return script
        feedback = "; ".join(check.get("problemi", [])) or "fatti non verificabili"
    raise RuntimeError(f"Copione non approvato dopo i tentativi: {feedback}")
