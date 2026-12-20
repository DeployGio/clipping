---
name: video-in-questa-citta
description: Fa un video roblox 3D "In questa città..." per il canale Story time (stile Pallone01) e lo mette in uscita alle 12:00. Usala per il video del giorno o quando Gio chiede un video nuovo del canale.
---

# Video "In questa città..." (canale Story time)

Il canale pubblica **1 video al giorno alle 12:00** (ora di Zurigo, `config.yaml` → `video.orari`).
Il codice 3D sta in `DeployGio/blox-serie` (`progetti/serie`), il render gira sul PC di Gio (acceso dalle 10).
Questo repo tiene la skill, la lista (`data/lista.json`) e la pubblicazione (YouTube + TikTok via Buffer).

**Non toccare il sistema di blox-serie** (workflow, render.yml, condividi.yml): aggiungi solo i file dei video nuovi.

## 0. C'è già un video per oggi?
Guarda `data/lista.json` (voci con `ora` = oggi 12:00 non in `errore`) e `data/storico.json` (`pubblicazione` di oggi).
Se Gio ha già messo un video suo per oggi, **non farne un altro**: un solo video al giorno.

## 1. Modello da copiare
- **Pallone01** ("la testa a palloncino") è il video virale: ogni video nuovo deve uscire come lui. Stessa grafica,
  stesso ritmo, stessa struttura. Cambia solo l'idea.
- Esempi completi in blox-serie `progetti/serie/src/`: `pallone` (modello), `ritardo` (secondo uscito), `cappello`,
  e `nuvola` (il più recente e il più facile da copiare: città e aula di Ritardo01, oggetti in `props.ts`,
  cambi scena sul beat con `beats.json`).
- Finché il ramo `claude/project-thread-3ayv65` di blox-serie non è unito, **parti da quel ramo**: lì ci sono
  `src/nuvola`, `scripts/sfx_citta.py`, `scripts/beat_citta.py` e la musica `audio/in_this_town.mp3`.

## 2. L'idea
- Una regola della città semplice da capire in 1 frase, legata a una cosa che tutti fanno ogni giorno
  (dire no, mentire, lamentarsi, arrivare in ritardo...). L'effetto deve essere **fisico e disegnabile**
  (testa che si gonfia, nuvola che piove addosso, scritta sul cappello).
- Personaggi ricorrenti: nonna, bambino narratore, sindaco, vicino, mamma, prof.
- Morale positiva alla fine, mai cattiva.
- **Mai ripetere** una regola già usata: controlla `data/lista.json`, `data/storico.json` e le cartelle `src/` di blox-serie.

## 3. Struttura della storia (~50-57 s, 15-18 frasi corte)
1. **Gancio (0-4 s)**: "In questa città, ogni volta che [azione normale], [effetto fisico assurdo e visibile]."
   L'effetto si vede subito sul primo personaggio.
2. **Escalation (3 esempi)**: piccolo → medio → enorme e ridicolo. Ogni esempio = una scena, una frase.
3. **Conseguenza sulla città**: "Per questo, qui, nessuno..." + 3 scene veloci di vita quotidiana con la stessa battuta.
4. **L'eccezione**: "Tranne [la nonna]": l'unica che fa il contrario e mostra il lato bello.
5. **Frase saggia** dell'eccezione, breve e citabile.
6. **Svolta del protagonista** (bambino, prima persona): fa anche lui la cosa vietata, con una pausa di 0.9 s prima.
7. **Chiusura**: frase calda + domanda diretta allo spettatore ("E tu, quante volte hai detto no oggi?").

## 4. Grafica, regia e audio (scelte di Gio, 20/12)
- Un solo mondo three.js (piazza della città + pochi interni), personaggi a blocchi con facce disegnate (`chars.ts`),
  stile toon a due toni con contorni neri, cielo chiaro con nebbia, ombre morbide. Pezzi dal template
  roblox-reels di playlikemen (MIT, `LICENSE-roblox-reels` in blox-serie).
- **Inquadrature larghe come Pallone01, "ma non esagerato"**: corpo intero del personaggio + l'effetto (es. la nuvola).
  Primi piani rari, solo sul momento clou.
- **Cambi scena a tempo col beat** della musica: `python3 -I scripts/beat_citta.py src/<nome>/beats.json`
  (serve `pip install librosa`; "In this town" ~0.32 s per battito, primo a 0.14 s). Ogni stacco cade sul battito
  più vicino all'inizio della parola.
- La voce è l'orologio: ogni effetto è agganciato all'inizio di una parola (json dei tempi). Camera con passaggi
  morbidi, si avvicina piano, scossoni sugli impatti, flash bianco sul momento clou.
- Sottotitoli: 3 parole alla volta, maiuscolo, bianco con bordo nero spesso, parola detta in giallo `#ffd21f`, y=1330.
  Mai sopra le facce dei personaggi.
- **Voce = quella del Palloncino** (Edge TTS, `scripts/tts_pilota.py`, narratore it-IT-DiegoNeural +28% +12Hz). Non Kokoro.
- **Musica di sottofondo SEMPRE `audio/in_this_town.mp3`** ("In this town - Dreamcore Roblox Nostalgia"),
  abbassata sotto la voce (`scripts/sfx_citta.py`). Fade nero finale. 1080x1920, 30 fps.

## 5. Come si fa, in blox-serie (`progetti/serie`), su un tuo ramo `claude/...`
1. Copione `story/<nome>01.txt` nel formato `SC|sN` / `N#id|testo` / `PAUSE|s`.
2. Voce: `pip install edge-tts certifi`, poi
   `EDGE_CA=$HOME/.ccr/ca-bundle.crt python3 -I scripts/tts_pilota.py story/<nome>01.txt public/<nome>01/voice.wav src/<nome>/<nome>01.json`
   (lettere dei personaggi in `VO` dentro tts_pilota.py: N narratore, A nonna, Y prof, Q compagno, S sindaco...).
3. Battiti: `beat_citta.py` come sopra → `src/<nome>/beats.json`.
4. Scene: cartella `src/<nome>/` (componente .tsx, `story.ts` con gli SHOTS agganciati alle parole e al beat,
   `props.ts` per gli oggetti nuovi, `index.ts`), composizione `<Nome>01` in `src/Root.tsx`.
5. Audio: `src/<nome>/effetti.json` (pop, pioggia, boing, whoosh, plop) e
   `python3 -I scripts/sfx_citta.py src/<nome>/<nome>01.json public/<nome>01/voice.wav public/<nome>01/ src/<nome>/effetti.json`.
6. Controllo: `npm ci`, poi un fotogramma per inquadratura con
   `COMP=<Nome>01 REMOTION_BROWSER=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell node stills.mjs /tmp/st/a <fotogrammi> 0.3`.
   Guardali tutti: niente camera dentro oggetti o personaggi, facce visibili, soggetto intero, scritte non tagliate,
   sottotitoli non sopra le facce. Correggi e ricontrolla finché sono puliti.
7. `npx tsc --noEmit -p .` senza errori nei file nuovi. Commit e push del ramo.

## 6. Mettilo in uscita (questo repo)
`gh api -X POST repos/DeployGio/clipping/actions/workflows/lista.yml/dispatches -f ref=main -f inputs[azione]=aggiungi -f inputs[composizione]=<Nome>01 -f inputs[titolo]=... -f inputs[descrizione]=... -f inputs[tag]=... -f inputs[ramo]=<tuo ramo>`

Prende il primo orario libero (le 12:00). Il giro della lista (ogni 20 minuti) chiede il render al PC, aspetta,
carica su YouTube con uscita alle 12:00 e manda lo stesso video a TikTok (Buffer). Se il render finisce dopo le 12,
il video esce appena pronto.

**Titolo**: corto, con la regola della città ("In questa città se ti lamenti ti piove addosso").
**Descrizione**: 1-2 frasi + la domanda finale del video. **Tag**: shorts, roblox, in questa città, animazione.
Copertina: Gio preferisce farla lui con Gemini; se la manda, va in blox-serie e nel campo `copertina`.

## Video fatti da Gio (dalla discussione Clipping)
- Già renderizzato in blox-serie: lista `aggiungi` come sopra (prende le 12:00 se libero, se no il giorno dopo).
- File mp4 pronto: workflow "Carica un file dal ramo" (`carica-file.yml`) con `ora` = `AAAA-MM-GG 12:00`;
  va anche su TikTok e viene segnato nello storico, così il video automatico di quel giorno non si fa.
