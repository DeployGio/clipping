"""Caricamento della configurazione e percorsi comuni."""
from __future__ import annotations

import os
from pathlib import Path

import yaml

ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / "data"
MUSIC = ROOT / "music"
FONTS = ROOT / "fonts"
OUTPUT = ROOT / "output"


def load_config() -> dict:
    with open(ROOT / "config.yaml", encoding="utf-8") as f:
        return yaml.safe_load(f)


def env(name: str, required: bool = True) -> str | None:
    value = os.environ.get(name)
    if required and not value:
        raise RuntimeError(f"Variabile d'ambiente mancante: {name}")
    return value


def read_rules() -> str:
    """Regole di stile aggiornate dall'agente settimanale."""
    path = DATA / "regole.md"
    return path.read_text(encoding="utf-8") if path.exists() else ""
