# Clipping

Da Gio 20/12 questo repo è il **canale**: chiede i video a `DeployGio/blox-serie` (il motore 3D, che li
renderizza sul PC di Gio), li prende e li pubblica. Oggi su YouTube; TikTok si collega dopo.
Nessuna regola, nessun copione, nessun video automatico di Storia.

## Pubblicare un video
Actions > **Chiedi un video a blox** > Run workflow: composizione (es. `Serie`), episodio, titolo,
descrizione, tag, ora (vuoto = subito, oppure `AAAA-MM-GG HH:MM` di Zurigo), copertina (percorso in blox-serie).
1. clipping lancia "Render video" in blox-serie sul PC (il PC deve essere acceso);
2. aspetta il render (max 150 minuti), scarica il .mp4 e la copertina;
3. lo carica su YouTube e lo segna in `data/storico.json`.
Con `run` = ID di un render già fatto in blox-serie salta il render e pubblica quello.

## Secrets
- `BLOX_TOKEN`: token GitHub fine-grained solo per blox-serie (Actions: Read and write, Contents: Read).
- `YT_CLIENT_ID`, `YT_CLIENT_SECRET`, `YT_REFRESH_TOKEN` (oppure `data/yt_token.enc`).
- `collega-youtube.yml` + `scripts/`: per ricollegare il canale se il token scade.

Il codice vecchio (Storia automatico, TikTok, statistiche) è nella storia git.
