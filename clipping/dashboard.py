"""Genera DASHBOARD.md: stato, connessioni, video, tempi e ragionamenti di Claude.

GitHub mostra il file già formattato: apri il repo e clicca DASHBOARD.md
(anche dall'app GitHub sul telefono).
"""
from __future__ import annotations

import json
import os
from datetime import datetime
from statistics import mean
from zoneinfo import ZoneInfo

from .config import DATA, ROOT, load_config, read_rules


def _load(name: str) -> list:
    p = DATA / name
    return json.loads(p.read_text(encoding="utf-8")) if p.exists() else []


def _ok(flag: bool) -> str:
    return "✅" if flag else "❌"


def _fmt_time(iso: str | None, tz: ZoneInfo) -> str:
    if not iso:
        return "—"
    if iso == "subito":
        return "subito"
    try:
        return datetime.fromisoformat(iso).astimezone(tz).strftime("%d/%m %H:%M")
    except ValueError:
        return iso


def _cell(s: str) -> str:
    return str(s).replace("|", "/").replace("\n", " ")


def build() -> str:
    cfg = load_config()
    tz = ZoneInfo(cfg["video"]["fuso_orario"])
    runs = _load("esecuzioni.json")
    queue = _load("argomenti.json")
    now = datetime.now(tz).strftime("%d/%m/%Y %H:%M")
    has = lambda k: bool(os.environ.get(k))  # noqa: E731
    yt = has("YT_REFRESH_TOKEN") or (DATA / "yt_token.enc").exists()
    fonte = cfg.get("clip", {}).get("fonte", "pixabay")
    voce = cfg["voce"]["motore"]

    L = [f"# 📺 Dashboard Clipping", f"_Aggiornata: {now}_", ""]

    # ------------------------------------------------------------ stato
    L += ["## Stato", "",
          f"| | |", "|---|---|",
          f"| Interruttore | {'🟢 ACCESO' if cfg.get('attivo') else '🔴 SPENTO'} |",
          f"| Modalità | {'🧪 solo test (non carica)' if cfg.get('solo_test') else '🚀 pubblicazione automatica'} |",
          f"| Nicchia | {cfg['canale']['nicchia']} |",
          f"| Video al giorno | {cfg['video']['video_al_giorno']} — orari: {', '.join(cfg['video']['orari_pubblicazione'][:cfg['video']['video_al_giorno']])} |",
          f"| Voce | {voce} ({cfg['voce']['kokoro_voce'] if voce == 'kokoro' else cfg['voce']['elevenlabs_voice_id']}) |",
          f"| Argomenti in coda | {len(queue)} |", ""]

    # ------------------------------------------------------------ connessioni
    L += ["## Connessioni", "",
          "| Servizio | A cosa serve | Stato |", "|---|---|---|",
          f"| Claude (Anthropic) | copioni, controllo fatti, analisi | {_ok(has('ANTHROPIC_API_KEY'))} |",
          f"| {fonte.capitalize()} | clip video gratuite | {_ok(has(fonte.upper() + '_API_KEY'))} |",
          f"| Voce {voce} | narrazione | {_ok(voce == 'kokoro' or has('ELEVENLABS_API_KEY'))} |",
          f"| YouTube | upload + statistiche | {_ok(yt and has('YT_CLIENT_SECRET'))} |",
          "| GitHub Actions | esecuzione giornaliera e settimanale | ✅ |", ""]

    # ------------------------------------------------------------ numeri
    done = [r for r in runs if r.get("esito") == "caricato"]
    L += ["## In numeri", ""]
    if runs:
        cost = sum(r.get("claude", {}).get("costo_usd", 0) for r in runs)
        ok_runs = [r for r in runs if r.get("esito") in ("caricato", "generato (non caricato)")]
        L += ["| | |", "|---|---|",
              f"| Video caricati | {len(done)} |",
              f"| Esecuzioni totali | {len(runs)} (errori: {sum(r.get('esito') == 'errore' for r in runs)}, "
              f"scartati dal controllo fatti: {sum(r.get('esito', '').startswith('scartato') for r in runs)}) |",
              f"| Tempo medio per video | {mean(r['durata_totale_s'] for r in ok_runs) / 60:.1f} min |" if ok_runs else "| Tempo medio per video | — |",
              f"| Costo Claude stimato | {cost:.2f} $ totali — {cost / max(len(runs), 1):.2f} $ a video |", ""]
        if ok_runs:
            steps = ["copione", "voce", "sottotitoli", "clip", "montaggio", "upload"]
            L += ["**Tempo medio per fase (secondi)**", "",
                  "| " + " | ".join(steps) + " |", "|" + "---|" * len(steps),
                  "| " + " | ".join(
                      f"{mean([r['tempi_s'][s] for r in ok_runs if s in r.get('tempi_s', {})] or [0]):.0f}"
                      for s in steps) + " |", ""]
    else:
        L += ["_Nessuna esecuzione ancora._", ""]

    # ------------------------------------------------------------ ultimi video
    L += ["## Ultimi video", "",
          "| Data | Titolo | Formato | Durata | Esito | Uscita | Link |", "|---|---|---|---|---|---|---|"]
    for r in reversed(runs[-20:]):
        link = f"[▶️ guarda](https://youtube.com/shorts/{r['video_id']})" if r.get("video_id") else "—"
        L.append(f"| {_fmt_time(r['inizio'], tz)} | {_cell(r.get('titolo') or r['argomento'])} | {r.get('formato') or '—'} "
                 f"| {r.get('durata_video_s', '—')} s | {r['esito']} | {_fmt_time(r.get('pubblicazione'), tz)} | {link} |")
    L.append("")

    # ------------------------------------------------------------ dettaglio ultimo video
    if runs:
        r = runs[-1]
        L += ["## Dettaglio dell'ultimo video", "",
              f"**{r.get('titolo') or r['argomento']}**", "",
              f"- Argomento: {r['argomento']}",
              f"- Voce: {r.get('voce')} · Clip: {r.get('fonte_clip')} ({r.get('numero_clip', '—')} clip)",
              f"- Tempi: " + ", ".join(f"{k} {v}s" for k, v in r.get("tempi_s", {}).items()),
              f"- Claude: {r.get('claude', {}).get('chiamate', 0)} chiamate, "
              f"{r.get('claude', {}).get('ricerche_web', 0)} ricerche web, ~{r.get('claude', {}).get('costo_usd', 0):.2f} $", ""]
        if r.get("testo"):
            L += ["<details><summary>📝 Copione</summary>", "", r["testo"], "", "</details>", ""]
        if r.get("ricerche_clip"):
            L += ["<details><summary>🎬 Ricerche clip per scena</summary>", "",
                  *[f"{i + 1}. {q}" for i, q in enumerate(r["ricerche_clip"])], "", "</details>", ""]
        if r.get("correzioni_fatti"):
            L += ["<details><summary>🔎 Correzioni del controllo fatti</summary>", "",
                  *[f"- {c}" for c in r["correzioni_fatti"]], "", "</details>", ""]
        if r.get("errore"):
            L += [f"> ⚠️ Errore: `{_cell(r['errore'])[:400]}`", ""]

    # ------------------------------------------------------------ claude
    reports = sorted((DATA / "report").glob("*.md")) if (DATA / "report").exists() else []
    L += ["## 🧠 Cosa pensa Claude", "",
          "### Regole di stile attuali", "(usate per ogni copione; le riscrive ogni lunedì in base alle statistiche)", "",
          read_rules().strip(), ""]
    L += ["### Ultima analisi settimanale", ""]
    L += [reports[-1].read_text(encoding="utf-8").strip() if reports else "_Arriverà dopo i primi 5 video pubblicati._", ""]

    # ------------------------------------------------------------ coda
    L += ["## Prossimi argomenti", ""]
    L += [f"{i + 1}. {q['argomento']} _( {q.get('formato', '')} )_" for i, q in enumerate(queue[:10])] or ["_Coda vuota: verrà riempita alla prossima esecuzione._"]
    L += ["", "---", "Per fermare tutto: in `config.yaml` metti `attivo: false`."]
    return "\n".join(L) + "\n"


def main() -> None:
    md = build()
    (ROOT / "DASHBOARD.md").write_text(md, encoding="utf-8")
    summary = os.environ.get("GITHUB_STEP_SUMMARY")
    if summary:
        with open(summary, "a", encoding="utf-8") as f:
            f.write(md)


if __name__ == "__main__":
    main()
