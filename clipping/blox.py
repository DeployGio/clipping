"""Chiede un video a blox-serie (il motore dei video 3D, render sul PC di Gio) e lo scarica.

1. lancia "Render video" (render.yml) di DeployGio/blox-serie con dove=pc;
2. aspetta che il PC finisca;
3. scarica il .mp4 (artefatto del render) e, se c'è, la copertina dal repo blox-serie;
poi il workflow "Chiedi un video a blox" lo passa a clipping.carica, che lo mette su YouTube.
Serve BLOX_TOKEN: token GitHub fine-grained solo per blox-serie (Actions: scrittura, Contents: lettura).
  python -m clipping.blox --composizione Serie [--progetto serie] [--episodio 2] [--copertina progetti/serie/copertine/x.jpg]
"""
from __future__ import annotations

import argparse
import os
import sys
import time
import zipfile
from datetime import datetime, timedelta, timezone
from pathlib import Path

import requests

from .config import ROOT

REPO = os.environ.get("BLOX_REPO", "DeployGio/Motore-3D")  # ex blox-serie (rinominato da Gio il 21/12)
API = f"https://api.github.com/repos/{REPO}"
OUT = ROOT / "output"


def _h() -> dict:
    tok = os.environ.get("BLOX_TOKEN")
    if not tok:
        raise SystemExit("Manca il secret BLOX_TOKEN in clipping (token GitHub con accesso a blox-serie)")
    return {"Authorization": f"Bearer {tok}", "Accept": "application/vnd.github+json"}


def _ok(r: requests.Response) -> requests.Response:
    if r.status_code >= 300:
        raise SystemExit(f"GitHub {r.status_code} su {r.url}: {r.text[:300]}")
    return r


def lancia_render(progetto: str, composizione: str, episodio: str, nome: str, ramo: str = "main",
                  dove: str = "pc") -> int:
    """Lancia "Render video" (dove=pc: PC di Gio; dove=cloud: server GitHub, consuma minuti Actions) e ritorna
    l'ID dell'esecuzione. Se il PC è spento il render pc resta in coda: lista.py dopo un po' lo sposta sul cloud."""
    prima = datetime.now(timezone.utc) - timedelta(seconds=10)
    _ok(requests.post(f"{API}/actions/workflows/render.yml/dispatches", headers=_h(), timeout=30, json={
        "ref": ramo or "main", "inputs": {"dove": dove, "progetto": progetto, "composizione": composizione,
                                          "episodio": episodio, "nome": nome}}))
    print(f"Chiesto a blox-serie: {progetto}/{composizione}" + (f" episodio {episodio}" if episodio else "")
          + (f" (ramo {ramo})" if ramo and ramo != "main" else "") + f" [{dove}]")
    for _ in range(12):
        time.sleep(5)
        runs = _ok(requests.get(f"{API}/actions/workflows/render.yml/runs", headers=_h(), timeout=30,
                                params={"event": "workflow_dispatch", "per_page": 10})).json()["workflow_runs"]
        nuovi = [r for r in runs if datetime.fromisoformat(r["created_at"].replace("Z", "+00:00")) >= prima]
        if nuovi:
            run = min(nuovi, key=lambda r: r["created_at"])
            print(f"Render: {run['html_url']}")
            return run["id"]
    raise SystemExit("Il render in blox-serie non è partito")


def stato_render(run_id: int) -> dict:
    return _ok(requests.get(f"{API}/actions/runs/{run_id}", headers=_h(), timeout=30)).json()


def ferma_render(run_id: int) -> None:
    """Annulla un render (es. quello in coda per il PC spento)."""
    r = requests.post(f"{API}/actions/runs/{run_id}/cancel", headers=_h(), timeout=30)
    if r.status_code not in (202, 409):  # 409 = già finito
        _ok(r)


def chiedi(progetto: str, composizione: str, episodio: str, nome: str, attesa_min: int) -> int:
    run_id = lancia_render(progetto, composizione, episodio, nome)
    fine = time.time() + attesa_min * 60
    while time.time() < fine:
        run = stato_render(run_id)
        if run["status"] == "completed":
            if run["conclusion"] != "success":
                raise SystemExit(f"Render non riuscito ({run['conclusion']}): {run['html_url']}")
            print(f"Render finito: {run['html_url']}")
            return run_id
        print(f"Render: {run['status']}")
        time.sleep(30)
    raise SystemExit(f"Il render non ha finito in {attesa_min} minuti (il PC è acceso?)")


def scarica_video(run_id: int, nome: str) -> Path:
    arts = _ok(requests.get(f"{API}/actions/runs/{run_id}/artifacts", headers=_h(), timeout=30)).json()["artifacts"]
    arts = [a for a in arts if not a.get("expired")]
    art = next((a for a in arts if a["name"] == nome), arts[0] if len(arts) == 1 else None)
    if not art:
        raise SystemExit(f"Nel render {run_id} non trovo il video (artefatti: {[a['name'] for a in arts]})")
    OUT.mkdir(exist_ok=True)
    zpath = OUT / "render.zip"
    with requests.get(art["archive_download_url"], headers=_h(), timeout=900, stream=True) as r:
        _ok(r)
        with open(zpath, "wb") as f:
            for chunk in r.iter_content(1 << 20):
                f.write(chunk)
    with zipfile.ZipFile(zpath) as zf:
        mp4 = next(n for n in zf.namelist() if n.endswith(".mp4"))
        zf.extract(mp4, OUT)
    zpath.unlink()
    p = OUT / mp4
    print(f"Video scaricato: {p} ({p.stat().st_size // 1_000_000} MB)")
    return p


def scarica_file(percorso: str, ramo: str = "main") -> Path:
    r = _ok(requests.get(f"{API}/contents/{percorso}", timeout=60, params={"ref": ramo or "main"},
                         headers={**_h(), "Accept": "application/vnd.github.raw"}))
    OUT.mkdir(exist_ok=True)
    p = OUT / Path(percorso).name
    p.write_bytes(r.content)
    return p


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--progetto", default="serie")
    ap.add_argument("--composizione", required=True)
    ap.add_argument("--episodio", default="")
    ap.add_argument("--copertina", default="", help="percorso della copertina nel repo blox-serie")
    ap.add_argument("--run", default="", help="usa un render già fatto (ID esecuzione) invece di chiederne uno")
    ap.add_argument("--attesa", type=int, default=150, help="minuti massimi di attesa del render")
    ap.add_argument("--nome", default="", help="nome del file del render (vuoto = composizione+episodio)")
    a = ap.parse_args()
    nome = a.nome.strip() or (a.composizione + (f"-ep{a.episodio}" if a.episodio.strip() else "")).lower()
    run_id = int(a.run) if a.run.strip() else chiedi(a.progetto, a.composizione, a.episodio, nome, a.attesa)
    video = scarica_video(run_id, nome)
    cover = scarica_file(a.copertina) if a.copertina else None
    gh_out = os.environ.get("GITHUB_OUTPUT")
    if gh_out:
        with open(gh_out, "a") as f:
            f.write(f"video={video.relative_to(ROOT)}\ncopertina={cover.relative_to(ROOT) if cover else ''}\n")


if __name__ == "__main__":
    sys.exit(main())
