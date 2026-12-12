"""Coda degli argomenti e storico anti-ripetizioni."""
from __future__ import annotations

import json
import re
import unicodedata
from datetime import datetime, timezone
from difflib import SequenceMatcher

from .config import DATA, read_rules
from . import llm

QUEUE = DATA / "argomenti.json"
HISTORY = DATA / "storico.json"


def _load(path) -> list:
    return json.loads(path.read_text(encoding="utf-8")) if path.exists() else []


def _save(path, items: list) -> None:
    path.write_text(json.dumps(items, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


def _norm(s: str) -> str:
    s = unicodedata.normalize("NFKD", s.lower())
    s = "".join(c for c in s if not unicodedata.combining(c))
    return re.sub(r"[^a-z0-9 ]", "", s).strip()


def is_duplicate(topic: str, seen: list[str], threshold: float = 0.72) -> bool:
    t = _norm(topic)
    return any(SequenceMatcher(None, t, _norm(s)).ratio() >= threshold for s in seen)


def history() -> list:
    return _load(HISTORY)


def seen_topics() -> list[str]:
    return [h["argomento"] for h in history()] + [q["argomento"] for q in _load(QUEUE)]


TOPICS_SCHEMA = {
    "type": "object",
    "properties": {
        "argomenti": {
            "type": "array",
            "items": {
                "type": "object",
                "properties": {
                    "argomento": {"type": "string"},
                    "angolo": {"type": "string"},
                    "formato": {"type": "string"},
                },
                "required": ["argomento", "angolo", "formato"],
                "additionalProperties": False,
            },
        }
    },
    "required": ["argomenti"],
    "additionalProperties": False,
}


def refill(cfg: dict) -> int:
    """Se la coda è corta, chiede a Claude nuovi argomenti non ancora trattati."""
    queue = _load(QUEUE)
    if len(queue) >= cfg["coda_argomenti"]["minimo_in_coda"]:
        return 0
    seen = seen_topics()
    ch = cfg["canale"]
    prompt = f"""Genera {cfg['coda_argomenti']['nuovi_per_volta']} argomenti per YouTube Shorts.
Nicchia: {ch['nicchia']}. Lingua: {ch['lingua']}. Pubblico: {ch['pubblico']}.

Requisiti:
- Ogni argomento è un fatto specifico, verificabile e sorprendente (non generico).
- Varia molto: sotto-temi diversi, epoche/luoghi diversi, e alterna i formati
  (fatto singolo, "cosa succederebbe se", mito da sfatare, confronto di scale, storia di una scoperta).
- "angolo" = il dettaglio che rende il video unico. "formato" = uno dei formati sopra.
- NON ripetere né parafrasare questi argomenti già usati:
{json.dumps(seen[-300:], ensure_ascii=False)}

Regole di stile attuali del canale:
{read_rules()}

Esempi di idee che piacciono a Gio (ispirati a questo livello e tono, senza copiarli né ripeterli):
{(DATA / "ispirazione.md").read_text(encoding="utf-8") if (DATA / "ispirazione.md").exists() else ""}"""
    out = llm.ask_json(cfg["copione"]["modello"], "Sei l'editor di un canale educativo di Shorts.",
                       prompt, TOPICS_SCHEMA)
    added = 0
    for item in out["argomenti"]:
        if not is_duplicate(item["argomento"], seen):
            item["aggiunto"] = datetime.now(timezone.utc).isoformat()
            queue.append(item)
            seen.append(item["argomento"])
            added += 1
    _save(QUEUE, queue)
    return added


def pop() -> dict:
    queue = _load(QUEUE)
    if not queue:
        raise RuntimeError("Coda argomenti vuota")
    item = queue.pop(0)
    _save(QUEUE, queue)
    return item


def push_front(item: dict) -> None:
    queue = _load(QUEUE)
    queue.insert(0, item)
    _save(QUEUE, queue)


def record(item: dict, script: dict, video_id: str | None, publish_at: str | None) -> None:
    hist = history()
    hist.append({
        "argomento": item["argomento"],
        "titolo": script["titolo"],
        "formato": item.get("formato"),
        "video_id": video_id,
        "pubblicazione": publish_at,
        "creato": datetime.now(timezone.utc).isoformat(),
    })
    _save(HISTORY, hist)
