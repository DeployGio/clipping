# Clipping

> **19/12:** i video li monta DeployGio/motore. Qui restano regole, copioni, dati, musiche e pubblicazione (YouTube, TikTok, statistiche). Le parti di questo file sul montaggio descrivono il codice che ora sta nel motore.

Canale YouTube Shorts "faceless" automatico: curiosità di storia raccontate in stile "story time",
con animazioni fatte apposta e immagini d'epoca. 3 video al giorno: 08:00 storia, 12:00 crimine vero, 17:00 storia buffa.

## Come funziona

1. **Di notte (04:41), Claude in abbonamento** (0 crediti API) segue `docs/claude-qui.md`: guarda le anteprime
   dei video del giorno, impara (`data/regole.md`), confronta con reel simili (`data/riferimenti/`,
   `data/miglioramenti.md`), scrive i copioni in `data/copioni_pronti/` sul modello `docs/copione_modello.json`,
   crea le animazioni che servono (`video/src/Scenes.tsx`, catalogo in `docs/animazioni.md`), aggiunge idee
   (`data/argomenti.json`) e fa partire il workflow.
2. **GitHub Actions ("Video giornaliero")** per ogni orario libero: prende un copione pronto, genera la voce
   (Edge, 3 voci a rotazione), i tempi delle parole (Whisper), cerca le immagini d'epoca su Wikimedia Commons,
   monta con Remotion (`video/`), crea la copertina, lo mette da parte nella release privata `in-uscita`; il workflow
   "Pubblica all'orario" (`clipping/uscita.py`) lo carica su YouTube già pubblico all'orario esatto
   (niente programmazione su YouTube, così nessuno lo vede prima: Gio 14/12; `video.pubblicazione` nel config).
3. Se YouTube rifiuta (limite di caricamenti) il video resta da parte (release `da-caricare`) e parte al primo
   orario libero. Tutti i video montati si possono guardare nella release `anteprime`.

Riserve: se manca un copione pronto lo scrive l'API di Claude (~1 $, tetto mensile in `config.yaml`);
se Remotion non funziona, monta il vecchio motore Python (`clipping/animate.py` + `render.py`).

## Comandi principali

| Cosa | Dove |
|---|---|
| **Fermare tutto** | `config.yaml` → `attivo: false` |
| Orari, video al giorno, voci, budget | `config.yaml` |
| Provare un copione senza caricare | Actions → "Video giornaliero" → Run workflow → "no_upload" + "copione" |
| Stato, spesa, ultimi video | `DASHBOARD.md` |
| Regole di stile | `data/regole.md` |
| Musiche | `music/` (workflow "Aggiungi musiche") |
| Ricollegare YouTube | workflow "Collega YouTube" |

## Cartelle

- `clipping/` pipeline Python · `video/` animazioni Remotion (React) · `scripts/` strumenti (validatore copioni, musiche)
- `data/` coda argomenti, storico, copioni pronti, regole, statistiche, anteprime · `docs/` istruzioni per la sessione notturna

## Secrets (Settings → Secrets and variables → Actions)

`ANTHROPIC_API_KEY` (solo riserva), `PIXABAY_API_KEY`, `YT_CLIENT_ID`, `YT_CLIENT_SECRET`.
