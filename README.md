# Clipping

Da Gio 20/12 questo repo è **solo il collegamento al canale YouTube**. I video li fa `DeployGio/blox-serie`.
Nessuna regola, nessun copione, nessun video automatico.

## Come arriva un video
1. In blox-serie: Actions > **Pubblica su YouTube** > canale `clipping`.
2. Quel workflow mette il .mp4 (e la copertina) nella release `da-gio` di questo repo e lancia qui
   **Carica un video** (`carica-video.yml`).
3. Qui il video va su YouTube, finisce in `data/storico.json` e il file viene tolto dalla release.

`carica-video.yml` si può lanciare anche a mano (file nella release `da-gio` o in un ramo).

## Cosa c'è
- `clipping/carica.py`, `clipping/youtube.py`: caricamento e copertina.
- Secrets: `YT_CLIENT_ID`, `YT_CLIENT_SECRET`, `YT_REFRESH_TOKEN` (oppure `data/yt_token.enc`).
- `collega-youtube.yml` + `scripts/`: per ricollegare il canale se il token scade.
- Il codice vecchio (Storia automatico, TikTok, statistiche) è nella storia git.
