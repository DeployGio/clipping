---
name: video-in-questa-citta
description: Fa un video roblox 3D "In questa città..." per il canale Story time (stile Pallone01), lo manda a Gio e lo mette in uscita alle 12:00. Usala per il video del giorno o quando Gio chiede un video nuovo del canale.
---

# Video "In questa città..." (canale Story time)

Il canale pubblica **1 video al giorno alle 12:00** (Zurigo, `config.yaml` → `video.orari`).
Il task del mattino parte **alle 8:30** (Gio accende il PC alle 8 prima di andare al lavoro): fa il video, lo
renderizza (sul PC se è acceso, se no su GitHub), **lo manda nella discussione "Clipping"** perché Gio lo guarda in pausa, e lo mette in lista per le 12.
Il codice 3D sta in `DeployGio/blox-serie` (`progetti/serie`). Questo repo tiene skill, lista e pubblicazione
(YouTube + TikTok via Buffer). **Non toccare il sistema di blox-serie** (workflow): aggiungi solo i file dei video.

## 0. C'è già un video per oggi?
Guarda `data/lista.json` (voce con `ora` = oggi 12:00, non in `errore`) e `data/storico.json` (`pubblicazione` di oggi).
Se c'è già (per esempio un video di Gio), **non farne un altro**.

## 1. Cosa vuole Gio (20/12, regole fisse)
- **Musica** di sottofondo SEMPRE `audio/in_this_town.mp3` ("In this town").
- **Voce del primo video (Pallone01)**: Edge TTS, `scripts/tts_pilota.py`, narratore `N` (it-IT-DiegoNeural +28% +12Hz),
  nonna `A`, compagno `Q`, prof `Y`, sindaco `S`. Verificato: stessi tempi del Pallone. Mai Kokoro.
- **Copioni e scene fatti bene** sono la cosa più importante: idee divertenti e strane, ogni storia diversa.
- **Inquadrature perfette**: si vede tutto, personaggi interi, niente muri o oggetti davanti, niente sotto i sottotitoli.
- **Grafica**: stessi modelli e stesso mondo (stile a blocchi), ma "renderizzati meglio" (`src/resa/resa.ts`).
  Adatta modelli e mondo a quello che chiede il copione (oggetti nuovi, posti nuovi, accessori).
- **Copertina seria**: un fotogramma bello del video + titolo grande (vedi punto 7).

## 2. Modello da copiare
- **Pallone01** è il virale: struttura e ritmo da copiare. Copione: `story/pallone01.txt`.
- Esempio più recente e completo: **Risata01** (`src/risata`, ramo `claude/project-thread-nhsnj8` finché non è unito):
  usa `resa.ts` (grafica), `inquadra.ts` (camera automatica) e `controllo.mjs` (controllo fotogrammi). Copia quello.
- Altri: `src/ritardo` (città e aula), `src/nuvola` (cambi scena sul beat).

## 3. L'idea
- Una regola della città capibile in 1 frase, legata a una cosa che tutti fanno ogni giorno (dire no, lamentarsi,
  ridere, arrivare tardi...). L'effetto deve essere **fisico, visibile e buffo** (testa che si gonfia, nuvola che piove,
  piedi che si staccano da terra).
- Mai ripetere una regola già usata: guarda `data/storico.json`, `data/lista.json` e le cartelle `src/` di blox-serie.
- Personaggi ricorrenti: bambino narratore (Nico), nonna Ada, sindaco, vicino, prof, barista.

## 4. Struttura della storia (~55 s, 17 frasi corte, come Pallone01)
1. **Gancio (0-4 s)**: "In questa città, ogni volta che [azione normale], [effetto fisico]." L'effetto si vede subito.
2. **Escalation in 3 esempi**: piccolo ("Una risatina? Dieci centimetri.") → medio (il vicino) → enorme (il sindaco).
3. **Conseguenza**: "Per questo, qui, nessuno..." + 2-3 scene veloci con la stessa battuta che ritorna ("Serissimi.").
4. **L'eccezione**: "Tranne mia nonna": l'unica che lo fa, e mostra il lato bello.
5. **Frase saggia** della nonna, breve e citabile.
6. **Svolta**: il bambino lo fa anche lui (pausa 0.9 s prima), con conseguenza esagerata e buffa.
7. **Chiusura**: frase calda/buffa + domanda allo spettatore ("E tu, quanto in alto saresti oggi?").

## 5. Come si fa, in blox-serie (`progetti/serie`), su un tuo ramo `claude/...`
1. Copione `story/<nome>01.txt` (`SC|sN` / `N#id|testo` / `PAUSE|s`).
2. Voce: `pip install edge-tts certifi librosa soundfile scipy`, poi
   `EDGE_CA=$HOME/.ccr/ca-bundle.crt python3 -I scripts/tts_pilota.py story/<nome>01.txt public/<nome>01/voice.wav src/<nome>/<nome>01.json`
3. Battiti: `python3 -I scripts/beat_citta.py src/<nome>/beats.json 60` (stacchi sul beat).
4. Scene: copia `src/risata` → `src/<nome>` (componente, `story.ts`, `props.ts`, `index.ts`), composizione in `src/Root.tsx`.
   In `story.ts`: SHOTS agganciati alle parole (`W(riga, parola)`), e per ogni inquadratura in `soggetti()` **chi deve
   stare intero** (personaggi, oggetti, o un `Box3` per una zona). La camera la mette `fitSafe()`: i keys dicono solo
   da che parte guardare. Inquadrature solo panoramiche (drone, salita al cielo) possono non avere soggetti.
5. Audio: `src/<nome>/effetti.json` (pop, boing, whoosh, plop, pioggia) e
   `python3 -I scripts/sfx_citta.py src/<nome>/<nome>01.json public/<nome>01/voice.wav public/<nome>01/ src/<nome>/effetti.json`.
6. **Controllo inquadrature (obbligatorio, finché è tutto pulito)**: `npm ci`, poi
   `REMOTION_BROWSER=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell COMP=<Nome>01 node controllo.mjs /tmp/st/a <fotogrammi> 0.3`
   con 1-2 fotogrammi per inquadratura. Stampa `CONTROLLO <f> <shot> ok` oppure chi è coperto/tagliato.
   Poi **guarda tu le immagini** (mettile in fila con ffmpeg hstack): nessuna camera dentro muri, alberi, lampioni o
   personaggi; nessun nero; facce visibili; personaggi interi. Se qualcosa non va: cambia la direzione dei keys, sposta
   i personaggi in un posto libero (attenzione a alberi, lampioni, vasi, fermata), riduci i soggetti, e ricontrolla.
7. **Copertina**: rendi un fotogramma a scala 1 (`node stills.mjs /tmp/c/c <f> 1` con `CLEAN=1`), scegli il momento più
   buffo con il protagonista ben visibile, aggiungi in alto "IN QUESTA CITTÀ" (bianco) + la regola corta in giallo
   `#ffd21f` con bordo nero spesso (DejaVu Sans Bold), senza coprire facce. Salvala in `copertine/<nome>01.jpg`.
8. `npx tsc --noEmit -p .` senza errori nei file nuovi. Commit e push del ramo.

## 6. Render, invio a Gio, uscita
1. Render sul PC: `gh api -X POST repos/DeployGio/blox-serie/actions/workflows/render.yml/dispatches -f ref=<ramo> -f inputs[dove]=pc -f inputs[progetto]=serie -f inputs[composizione]=<Nome>01 -f inputs[nome]=<nome>01`.
   **Il PC non è obbligatorio, serve solo ad andare più veloce.** Se dopo 10 minuti il render è ancora `queued`
   (PC spento): annullalo (`gh api -X POST repos/DeployGio/blox-serie/actions/runs/<ID>/cancel`) e rilancia lo stesso
   comando con `inputs[dove]=cloud` (server GitHub a pezzi, più lento, consuma minuti Actions). Il nome del file e
   l'artefatto sono uguali, quindi il resto non cambia. Anche la lista lo fa da sola (`PC_ATTESA_MIN` in lista.py).
2. Quando ha finito: `condividi.yml` (dispatch su main) carica l'ultimo video del PC nella release "anteprime";
   scaricalo con `gh api -H "Accept: application/octet-stream" repos/DeployGio/blox-serie/releases/assets/<id>`,
   copialo in `/mnt/project-files/blox-prove/` e **mandalo a Gio nella discussione "Clipping"** con la copertina.
3. Mettilo in lista per le 12 (con `inputs[run]=<ID del render>` non ne rifà un altro):
   `gh api -X POST repos/DeployGio/clipping/actions/workflows/lista.yml/dispatches -f ref=main -f inputs[azione]=aggiungi -f inputs[composizione]=<Nome>01 -f inputs[titolo]=... -f inputs[descrizione]=... -f inputs[tag]=... -f inputs[ramo]=<ramo> -f inputs[copertina]=progetti/serie/copertine/<nome>01.jpg -f inputs[run]=<ID render>`
   Il giro della lista (ogni 20 minuti) fa il resto: YouTube alle 12:00 + TikTok.

**Titolo**: corto, con la regola ("In questa città se ridi voli"). **Descrizione**: 1-2 frasi + la domanda finale.
**Tag**: shorts, roblox, in questa città, animazione.

## Video fatti da Gio
- Già renderizzato in blox-serie: lista `aggiungi` come sopra (prende le 12:00 se libero, se no il giorno dopo).
- File mp4 pronto: workflow "Carica un file dal ramo" (`carica-file.yml`) con `ora` = `AAAA-MM-GG 12:00`.
