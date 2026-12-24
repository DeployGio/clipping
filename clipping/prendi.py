"""Prende un file da pubblicare senza che passi da questo repo, che è pubblico (Gio 24/12: nessuno deve vedere i video prima).

Il video (e la copertina) si mettono in un ramo di Motore-3D, che è privato, e qui si scrive solo l'indirizzo:
  "file": "3d:<ramo di Motore-3D>:<percorso>"   es. "3d:claude/water:da-pubblicare/water02.mp4"
Un percorso normale (senza "3d:") resta un file di questo repo, come prima.
  python -m clipping.prendi "3d:claude/water:da-pubblicare/water02.mp4"   -> stampa il percorso del file scaricato
Serve BLOX_TOKEN (Contents: lettura su Motore-3D). Massimo 100 MB per file, come per ogni file su GitHub.
"""
from __future__ import annotations

import sys

from . import blox


def prendi(indirizzo: str) -> str:
    if not indirizzo.startswith("3d:"):
        return indirizzo
    try:
        _, ramo, percorso = indirizzo.split(":", 2)
    except ValueError:
        raise SystemExit(f'Indirizzo non valido: {indirizzo} (serve "3d:<ramo>:<percorso>")') from None
    p = blox.scarica_file(percorso, ramo)
    if not p.stat().st_size:
        raise SystemExit(f"File vuoto: {indirizzo}")
    return str(p)


if __name__ == "__main__":
    print(prendi(sys.argv[1] if len(sys.argv) > 1 else ""))
