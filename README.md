# Clipping

Da Gio 20/12 questo repo serve solo come **connessione al canale YouTube** (token e workflow per caricare).
Nessuna regola, nessun copione, nessun video automatico: non è più collegato al motore.

## Caricare un video
Gio manda il video nella discussione di Claude. Claude:
1. mette il .mp4 (e la copertina .jpg se c'è) nel suo ramo di lavoro, mai su main;
2. lancia **Carica un video di Gio** (`carica-video.yml`) con `file`, `titolo`, `descrizione`, `ora`
   (vuoto = pubblico subito, oppure `AAAA-MM-GG HH:MM` ora di Zurigo) e `ramo`.

Il workflow carica su YouTube, segna il video in `data/storico.json` e toglie il file dal ramo.

## Cosa c'è ancora
- `clipping/`: caricamento YouTube (`youtube.py`, `carica.py`), storico (`topics.py`), views, TikTok.
- `data/yt_token.enc`, `data/tiktok_token.enc`: token cifrati. `collega-youtube.yml` per ricollegare il canale.
- Le vecchie regole e il codice tolto sono nella storia git.
