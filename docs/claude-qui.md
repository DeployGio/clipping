# Lavoro di notte di "Claude qui" (canale Storia: crimine vero)

> **CANALE STACCATO DAL MOTORE (Gio 20/12).** Non scrivere copioni, idee o video, non montare niente. Gio manda i
> video già fatti: si caricano con il workflow **Carica un video di Gio** (`carica-video.yml`). Passi: metti il .mp4
> (e la copertina .jpg se c'è) nel ramo `video-da-caricare` (mai su main; oppure Gio lo mette come asset nella release `da-gio`, che va creata dal sito), poi lancia il workflow con file, titolo, descrizione
> e `ora` (vuoto = pubblico subito, oppure `AAAA-MM-GG HH:MM` ora di Zurigo). Il motore non ha più questo canale in
> `canali.json` e `attivo: false` tiene fermi giornaliero e pubblica. Le regole qui sotto restano solo come archivio.

> **Ripartenza da zero (Gio 19/12).** Le vecchie regole, ricette ed esempi sono in `docs/archivio/` e
> `data/archivio/`: NON valgono più. Siamo in **fase di esplorazione**: ogni video si pensa da zero.

## La regola (una sola)
Ogni notte scrivi **un** video di crimine vero (fatti dagli anni 2000 a oggi, al massimo fine anni '90) che una persona
qualunque capisce al primo ascolto, e un'**animazione disegnata apposta per quel video** che mostra, secondo per
secondo, esattamente quello che dice la voce.

Come:
1. **Scegli la storia** (anche 20 minuti): deve far dire "non ci credo" e avere oggetti e azioni che si possono
   disegnare (una porta, un trucco, un errore). Fonti: almeno 3, nel campo `"ricerca": {"fonti": [...], "persone_vive": [...], "storia_vera": "...", "fatti": [...]}` (è un oggetto, non una lista).
2. **Scrivi il testo** come lo racconteresti a un amico: frasi semplici e complete, una cosa per frase, un filo
   dall'inizio alla fine, il colpo di scena dopo metà, l'ultima frase che riprende la prima. Leggilo ad alta voce:
   se una frase non si capisce senza vedere il video, riscrivila.
3. **Fai la regia**: per ogni frase decidi che cosa si VEDE e in quale parola succede (es. frase 9, parola "lacca"
   -> compare la bomboletta e spruzza). Niente mappe se la storia non è un viaggio. Niente scene ferme: in ogni
   secondo qualcosa si muove e ha un senso.
4. **Disegna l'animazione** in `video_su_misura/<nome>.tsx` (React/SVG, Remotion), libera: stile, colori, camera,
   personaggi scegli tu per QUESTA storia, ma sempre in **stile anime** (Gio 19/12: "molto meglio, andiamo così"; basta
   omini tondi tipo Paint). Personaggi: `AnimeBusto` di `video/src/su_misura/anime.tsx` del motore (proporzioni vere,
   ombre a zone, capelli a ciocche, occhi dettagliati, espressioni e pose che cambiano con la voce). Ambienti dipinti
   con prospettiva, luce che entra da una finestra o una lampada, tanti oggetti del posto. Attrezzi: `kit.tsx` (tempi
   delle parole) e `scena.tsx` (camera, piani, luci, materiali, particelle, ciglia, bocca che parla). Esempio da
   seguire per il livello: `prove/bangladesh-anime.tsx` nel motore. Se un personaggio o un oggetto che ti serve non
   c'è, disegnalo allo stesso livello e, se è riusabile, aggiungilo in `anime.tsx`.
   Formato del copione: `prove/20261220-1000-crimine-anversa-panino.json` nel motore.
5. **Nel copione**: `"su_misura": {"file": "video_su_misura/<nome>.tsx", "suoni": [{"frase": 9, "parola": "lacca", "suono": "riser"}], "copertina_secondo": 40}`
   e `"voce": {"voce": "it-IT-DiegoNeural", "velocita": "+8%", "controllo_pronuncia": true}` (la voce si riascolta
   e corregge da sola le parole dette male; nomi stranieri difficili mettili anche in `"pronuncia"`).
6. **Guarda la prova prima di consegnare**: in DeployGio/motore lancia "Monta i video" con
   `canale=storia` e `prova=data/copioni_pronti/<file>.json`, scarica il video dalla release `anteprime`, guardalo
   (1 fotogramma al secondo con Read) e leggi `motore-prova-<nome>-controllo.txt` nella stessa release (scene
   ferme, parti vuote, buio). Se in qualche secondo non si capisce cosa succede o sembra un disegno povero, correggi e rimonta.

Se all'animazione serve una capacità nuova del motore (non un disegno), aggiungila nel motore come attrezzo con un
interruttore (docs/regole-motore.md del motore), senza cambiare quello che c'è.

## Giro di miglioramento
Ogni 3 giorni, come scritto in `docs/giro-miglioramento.md` del motore (notte di giro se in `giro.json` del motore
`ultimo_giro` è null o sono passati `ogni_giorni` giorni): prima dei copioni lancia lo studio dei canali simili
(`gh api -X POST repos/DeployGio/motore/actions/workflows/studia.yml/dispatches -f ref=main`, una volta sola per notte).
Le notti senza giro: solo una riga in `data/prossima_notte.md`.

## Parte tecnica (invariata)
- Inizio: `git pull`, leggi `data/prossima_notte.md` e `data/views.json` (views vere).
- Il copione va in `data/copioni_pronti/AAAAMMGG-HHMM-crimine-<nome>.json` (orario: `config.yaml` -> `video.orari_pubblicazione`),
  campo `"fascia": "crimine"`, `"scritto_da": "claude_qui"`, poi `scripts/valida_copione.py` del motore.
- I video li monta il motore (DeployGio/motore, `dove_montare: "motore"` nel config). Qui NON modificare `clipping/`,
  `video/`, `scripts/`, `.github/`.
- Salvare: commit e `git push origin main` (se rifiutato: `git pull --rebase` e riprova, fino a 4 volte), poi
  `gh api -X POST repos/DeployGio/clipping/actions/workflows/giornaliero.yml/dispatches -f ref=main`.
- Alla fine: rapporto breve in `data/rapporti/AAAA-MM-GG.md` (cosa hai fatto, cosa non ti convince del video) e
  aggiorna `data/prossima_notte.md`.
