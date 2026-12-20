# Come si fa un video (per il Claude del mattino)

Ogni mattina: **2 video nuovi** "In questa città...", uno esce alle 12:00 e uno alle 18:00 (config `video.orari`).
Il codice 3D sta in `DeployGio/blox-serie` (render sul PC di Gio, acceso dalle 10). Questo repo (clipping) tiene
regole, lista e pubblicazione. Non toccare i workflow né il sistema di blox-serie: aggiungi solo i file dei video nuovi.

## 1. Scegli 2 idee
- Leggi `regole/formato.md` (struttura, grafica, cosa funziona) e `data/lista.json` + `data/storico.json`:
  mai una regola della città già usata.
- Modello: Pallone01 (virale). Esempi completi in blox-serie: `src/pallone`, `src/ritardo`, `src/nuvola`
  (Nuvola01 è il più recente e il più facile da copiare: usa la città e l'aula di Ritardo01 + oggetti suoi in `props.ts`).

## 2. Per ogni video, in blox-serie (`progetti/serie`), sul tuo ramo `claude/...`
1. Copione `story/<nome>01.txt` nel formato `SC|sN` / `N#id|testo` / `PAUSE|s`.
   15-17 frasi, ~55 s.
2. Voce: la stessa del Palloncino (Edge TTS, narratore it-IT-DiegoNeural +28% +12Hz, nonna, prof...):
   `pip install edge-tts certifi`, poi
   `EDGE_CA=$HOME/.ccr/ca-bundle.crt python3 -I scripts/tts_pilota.py story/<nome>01.txt public/<nome>01/voice.wav src/<nome>/<nome>01.json`
   (lettere dei personaggi in `VO` dentro tts_pilota.py: N narratore, A nonna, Y prof, Q compagno, S sindaco...).
3. Scene: cartella `src/<nome>/` (Componente .tsx, `story.ts` con SHOTS agganciati alle parole, `props.ts` per gli oggetti
   nuovi, `index.ts`), composizione `<Nome>01` in `src/Root.tsx`. Mondo e personaggi su misura per l'idea.
4. Audio: `src/<nome>/effetti.json` (pop, pioggia, boing, whoosh, plop) e
   `python3 -I scripts/sfx_citta.py src/<nome>/<nome>01.json public/<nome>01/voice.wav public/<nome>01/ src/<nome>/effetti.json`.
   La musica di sottofondo è SEMPRE `audio/in_this_town.mp3` (scelta di Gio 20/12).
5. Controllo: `npm ci`, poi fotogrammi con
   `COMP=<Nome>01 REMOTION_BROWSER=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell node stills.mjs /tmp/st/a <fotogrammi> 0.3`
   uno per inquadratura: niente camera dentro oggetti o personaggi, facce visibili, soggetto intero, scritte non tagliate.
   Correggi e ricontrolla finché sono tutti puliti.
6. `npx tsc --noEmit -p .` senza errori nei file nuovi. Commit e push del ramo.

## 3. Metti i video in lista (clipping)
Per ogni video lancia il workflow "Lista video roblox" con azione `aggiungi`:
`gh api -X POST repos/DeployGio/clipping/actions/workflows/lista.yml/dispatches -f ref=main -f inputs[azione]=aggiungi -f inputs[composizione]=<Nome>01 -f inputs[titolo]=... -f inputs[descrizione]=... -f inputs[tag]=... -f inputs[ramo]=<tuo ramo>`
Il primo libero prende le 12:00, il secondo le 18:00. Il giro della lista chiede il render al PC e pubblica da solo.

## Titolo e descrizione
Titolo corto con la regola della città ("In questa città se ti lamenti ti piove addosso"), descrizione 1-2 frasi +
domanda finale del video, tag: shorts, roblox, in questa città, animazione.
