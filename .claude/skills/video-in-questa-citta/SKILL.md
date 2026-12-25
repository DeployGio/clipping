---
name: video-in-questa-citta
description: Fa un video roblox 3D "In questa città..." per il canale Story time (stile Pallone01) e lo manda a Gio. Usala quando Gio chiede un video nuovo del canale (niente video automatici).
---

# Video "In questa città..." (canale Story time)

**Gio 21/12: NIENTE AUTOMATICO.** Nessun video del giorno, nessun task del mattino, nessuna uscita fissa alle 12.
Il canale lo gestisce Gio a mano: i video si fanno SOLO quando li chiede lui nella discussione "Clipping",
sono PROVE, e si pubblicano solo se lo dice lui (all'ora che dice lui). Si automatizzerà solo quando i video
verranno belli da soli.
Il codice 3D sta in `DeployGio/Motore-3D` (`progetti/serie`). Questo repo tiene skill, lista e pubblicazione
(YouTube + TikTok via Buffer). **Non toccare il sistema di blox-serie** (workflow): aggiungi solo i file dei video.

## 0. Solo su richiesta di Gio
Fai il video solo se Gio l'ha chiesto. Non metterlo in lista e non pubblicarlo senza il suo sì.

## 1. Cosa vuole Gio (20-21/12, regole fisse)
- **OGNI VIDEO DIVERSO** (sennò non si può automatizzare): regola, zona, personaggi e FINALE nuovi ogni volta.
  Prima di scrivere leggi **`progetti/serie/lore/LORE.md`** in blox-serie (personaggi, luoghi, registro dei video);
  dopo il video AGGIORNALO (personaggi nuovi, zona nuova, riga nel registro). Mai un finale già usato di recente
  (la nonna che vola è vietata per un po': Gio 21/12 "c'è sempre la nonna che vola, non va bene").
- **Il mondo cresce**: ogni storia aggiunge una zona (es. la città dell'amico Leo sul mare, un luna park, la montagna...)
  o un pretesto nuovo ("nella città del mio amico...", "a casa di mio cugino..."). I personaggi possono tornare.
- **Musica** di sottofondo SEMPRE `audio/in_this_town.mp3` ("In this town").
- **Voce del primo video (Pallone01)**: Edge TTS, `scripts/tts_pilota.py`, narratore `N` (it-IT-DiegoNeural +28% +12Hz),
  nonna `A`, compagno `Q`, prof `Y`, sindaco `S`, uomo `U`. Verificato: stessi tempi del Pallone. Mai Kokoro.
- **Copioni e scene fatti bene** sono la cosa più importante: idee divertenti e strane.
- **Inquadrature perfette**: si vede tutto, personaggi interi, niente muri o oggetti davanti, niente sotto i sottotitoli.
- **Fisica**: i personaggi non entrano negli oggetti (mani sul volante, piedi sui gradini, niente braccia nei muri).
  Si muovono bene: camminano, corrono, gesticolano, reagiscono (sobbalzo, faccia sorpresa).
  Il controllo (`controllo.mjs`) scrive `<nome> DENTRO ...` quando petto, pancia o testa di un personaggio finiscono
  dentro un oggetto solido (metodo `collisioni()` in `src/mare/story.ts`, copialo): deve uscire ZERO collisioni.
  Una persona seduta ha SEMPRE la sedia/panca sotto.
- **Grafica = QUELLA DEL PRIMO VIDEO (Pallone01)**, Gio 21/12: "ritorna alla grafica del palloncino". Materiali toon del
  Palloncino, `gl.toneMapping = NeutralToneMapping`, NIENTE `<Resa>`, niente sfocature/zoom sui tagli, niente vignetta.
  La resa nuova (Risata01/Starnuto v1) faceva scene confuse e piene di bug: non usarla. Si migliora AGGIUNGENDO mondo e
  modelli nuovi nello stesso stile, non cambiando la resa.
- **Scene chiare** (Gio 21/12: "le scene sono fatte male, non si capisce"): pochi personaggi per inquadratura (folla
  solo lontana, posti liberi intorno al protagonista), camera un po' dall'alto (mai rasoterra), personaggi GRANDI
  appena sopra i sottotitoli (`riempi()` dopo `fitSafe`), comparse e giocatori fuori dalle inquadrature strette, oggetti
  di altre scene nascosti (es. il podio). Il cartello/oggetto di cui parla la voce deve vedersi.
- **Copertina seria**: un fotogramma bello del video + titolo grande (vedi punto 7).

## 1b. Regia: skill migliori e scene che si vedono bene (Gio 23/12, regola fissa)
- **Usa SEMPRE le skill migliori che abbiamo**: `regia-video` e `suoni-video` di Motore-3D (inquadrature, movimenti,
  effetti, suoni), `retention-playbook` (gancio, ritmo, zone sicure dei sottotitoli), `remotion-markup` (animazioni).
  Se per una scena serve qualcosa che queste non coprono, **cercalo** (skill disponibili, esempi su GitHub) e
  **aggiungilo** alla skill giusta, così il video dopo lo trova già.
- **Ogni scena si deve VEDERE bene, non basta "mostrarla"**. Prima del codice, per ogni frase la scheda di regia dice
  cosa deve capire chi guarda (chi, cosa fa, l'oggetto chiave) e con quante inquadrature.
- **Scene complicate = 2-3 inquadrature**: prima dove/chi (campo largo), poi l'azione da vicino (la mano che taglia,
  l'oggetto che cade), poi la reazione (faccia). Causa ed effetto sempre tutti e due in camera.
- Il soggetto deve **staccare dallo sfondo**: niente scuro su scuro (di notte: controluce con luna, faro, finestra
  accesa dietro), niente personaggi piccoli o tagliati, faccia visibile, niente davanti.
- Oggetti o figure piatte (ombre, cartelli) sempre **girati verso la camera**, mai di profilo.
- Controllo: foglio con 3 fotogrammi per inquadratura (inizio, metà, fine) + foglio di tutto il video; se una frase
  non si capisce senza audio, la scena va rifatta prima del render.

## 2. Modello da copiare
- **Pallone01** è il virale: ritmo da copiare. Copione: `story/pallone01.txt`.
- Esempio più recente e completo: **Starnuto01 v2** (grafica Pallone) (`src/mare`, ramo `claude/project-thread-nhsnj8` finché non è unito):
  mondo nuovo (`world3.ts`), oggetti (`props.ts`), regia (`story.ts`) con starnuto/scambio, `inquadra.ts` (camera
  automatica) e `controllo.mjs` (controllo fotogrammi). Copia quello. Altri: `src/risata`, `src/ritardo`, `src/nuvola`.

## 3. L'idea
- Una regola capibile in 1 frase, legata a una cosa che tutti fanno ogni giorno. L'effetto deve essere **fisico,
  visibile e buffo**. Controlla il registro in `lore/LORE.md` e `data/storico.json`: mai ripetere.

## 4. Struttura della storia (~55 s, 17 frasi corte)
1. **Gancio (0-4 s)**: la regola + l'effetto che si vede subito.
2. **Escalation in 3 esempi** (piccolo → medio → enorme, spesso il sindaco/la sindaca).
3. **Conseguenza**: "Per questo, qui/lì, nessuno..." + 2 scene veloci.
4. **Svolta**: il narratore (o un personaggio della lore) finisce dentro la regola, in un posto nuovo. VARIA ogni volta
   (non sempre nonna + scuola): stadio, festa, gita, matrimonio, gara, ecc.
5. **Colpo di scena finale** buffo e nuovo.
6. **Chiusura**: domanda allo spettatore.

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

## 5b. Piedi e pavimento (Gio 25/12: "i personaggi sembra che entrano nel pavimento")
- Errore di Palla01: un disco della base sporgeva 1,5 sopra la neve e copriva i piedi di tutti in tutto il video.
  Il controllo lo segnalava (`DENTRO oggetto` all'altezza dei piedi) ma era stato preso per un falso allarme.
- Ogni pavimento, base, piazza, tappeto o disco nuovo deve avere la cima a y <= 0 (dove poggiano i piedi).
- Un `DENTRO oggetto` NON si scarta mai senza guardare: rendi quel fotogramma a figura intera e controlla che
  le SCARPE si vedano appoggiate sopra. Se più personaggi finiscono "dentro" lo stesso oggetto basso, è il pavimento.
- Prima del render: almeno 3 fotogrammi a figura intera in posti diversi, guardando solo i piedi.
- Colore del terreno nelle foto = quello voluto? (qui la neve bianca era sparita sotto il disco dorato).

## 6. Render, invio a Gio, uscita
1. Render sul PC: `gh api -X POST repos/DeployGio/Motore-3D/actions/workflows/render.yml/dispatches -f ref=<ramo> -f inputs[dove]=pc -f inputs[progetto]=serie -f inputs[composizione]=<Nome>01 -f inputs[nome]=<nome>01`.
   **Il PC non è obbligatorio, serve solo ad andare più veloce.** Se dopo 10 minuti il render è ancora `queued`
   (PC spento): annullalo (`gh api -X POST repos/DeployGio/Motore-3D/actions/runs/<ID>/cancel`) e rilancia lo stesso
   comando con `inputs[dove]=cloud` (server GitHub a pezzi, più lento, consuma minuti Actions). Il nome del file e
   l'artefatto sono uguali, quindi il resto non cambia. Anche la lista lo fa da sola (`PC_ATTESA_MIN` in lista.py).
2. Quando ha finito: se è un render del PC, `condividi.yml` di blox-serie (dispatch su main) carica l'ultimo video
   del PC nella release "anteprime" di blox-serie; scaricalo con
   `gh api -H "Accept: application/octet-stream" repos/DeployGio/Motore-3D/releases/assets/<id>`.
   Se è un render **cloud** (gli artefatti non si scaricano dalla sessione): workflow `anteprima.yml` di clipping
   (a mano con `inputs[run]=<ID>`, oppure push di `anteprima/run.txt` con l'ID in un ramo) lo mette nella release
   in bozza "anteprime-nascoste" di clipping (nascosta: cercala nell'elenco `repos/DeployGio/clipping/releases`, non con `releases/tags`);
   scaricalo da lì allo stesso modo (`repos/DeployGio/clipping/releases/assets/<id>`).
   copialo in `/mnt/project-files/blox-prove/` e **mandalo a Gio nella discussione "Clipping"** con la copertina.
3. SOLO se Gio dice di pubblicarlo: mettilo in lista all'ora che dice lui (`inputs[ora]`; con `inputs[run]=<ID del render>` non ne rifà un altro):
   `gh api -X POST repos/DeployGio/clipping/actions/workflows/lista.yml/dispatches -f ref=main -f inputs[azione]=aggiungi -f inputs[composizione]=<Nome>01 -f inputs[titolo]=... -f inputs[descrizione]=... -f inputs[tag]=... -f inputs[ramo]=<ramo> -f inputs[copertina]=progetti/serie/copertine/<nome>01.jpg -f inputs[run]=<ID render>`
   Poi lancia a mano il giro (`inputs[azione]=giro`): non c'è più il giro automatico. Fa YouTube all'ora + TikTok.

**Titolo**: corto, con la regola ("In questa città se ridi voli"). **Descrizione**: 1-2 frasi + la domanda finale.
**Tag**: shorts, roblox, in questa città, animazione.
**TikTok (Gio 23/12): MASSIMO 5 hashtag per video.** La didascalia TikTok = titolo + 5 hashtag presi dal campo `tag` (i primi 3 fissi del canale + gli ultimi 2 a tema): lo fa da solo `clipping/tiktok.py` (`didascalia`, `MAX_HASHTAG`). Metti quindi i 2 tag a tema IN FONDO al campo `tag`. La descrizione YouTube resta con tutti gli hashtag.

## Pubblicare (solo col sì di Gio)
- Video mp4 e copertina in un ramo di **Motore-3D** (privato), cartella `da-pubblicare/` (max 100 MB: ricomprimi con crf 21), MAI in questo repo
  che è pubblico (Gio 24/12: nessuno deve vedere i video prima). Poi, nel proprio ramo di clipping, un commit con `da-caricare/carica.json`
  dove `"file"` è `"3d:<ramo di Motore-3D>:da-pubblicare/<nome>.mp4"` e `"copertina"` è `"3d:<ramo>:da-pubblicare/<nome>.jpg"`.
- Appena caricato, CANCELLA `carica.json` nel commit dopo (e l'mp4 dal ramo di Motore-3D). Su main non devono mai arrivare file di invio
  (21/12: un vecchio `tiktok-adesso.json` ha ripubblicato MrBeast su TikTok due volte). Vedi README.

## Video fatti da Gio
- Già renderizzato in blox-serie: lista `aggiungi` come sopra (prende le 12:00 se libero, se no il giorno dopo).
- File mp4 pronto: workflow "Carica un file dal ramo" (`carica-file.yml`) con `ora` = `AAAA-MM-GG 12:00`.
