# Lavoro quotidiano di "Claude qui" (0 crediti API)

> **GIRO DI MIGLIORAMENTO (Gio 18/12, vale sopra le parti statistiche, ricerca, autocontrollo, miglioramenti e rapporto di questo file):** il lavoro di miglioramento si fa solo **ogni 3 giorni**, nella "notte di giro", seguendo `docs/giro-miglioramento.md` del motore (DeployGio/motore). È notte di giro se in `giro.json` del motore `ultimo_giro` è null o sono passati almeno `ogni_giorni` giorni. Nella notte di giro, **prima dei copioni**, lancia una volta lo studio dei canali simili (`gh api -X POST repos/DeployGio/motore/actions/workflows/studia.yml/dispatches -f ref=main`; se stanotte è già stato lanciato per un altro canale, non rilanciarlo). Nelle notti senza giro: dopo i copioni solo una riga in `data/prossima_notte.md`, nient'altro. Le regole su copioni, qualità e validazione restano come sotto.

> **CANALE NUOVO (Gio 18/12, vale sopra TUTTO il resto del file, anche sopra "Motore unico" e "Tre fasce"):**
> - **Solo crimine vero**: mafie, gang, clan, cartelli, colpi famosi, in tutto il mondo e in ogni epoca (es. gang americane,
>   clan di Marsiglia e della Francia, yakuza, cartelli, mafia italiana, triadi). Niente più storia/relax.
> - **LOOP PERFETTO (Gio 18/12 18:09, ogni video):** l'ultimo fotogramma deve coincidere con il primo, così chi guarda non
>   si accorge che il video ricomincia. Il loop si pensa INSIEME all'idea, non si attacca in fondo: prima di scrivere le tappe
>   decidi come finisce l'animazione perché torni da sola all'inquadratura d'apertura (stessa scena/`sfondo`, stessi
>   personaggi nella stessa posizione e azione, stessa camera, stessi oggetti). L'ultima frase si aggancia alla prima
>   (letta di seguito, "...ultima frase" + "prima frase" deve suonare come un discorso unico). Niente frase finale del canale
>   se rompe l'aggancio. `"riavvolgi": true` (torna al primo fotogramma in ~2 s) SOLO come aiuto quando l'animazione non può
>   tornare da sola. Se serve un modo nuovo di chiudere il loop, aggiungilo nel motore come attrezzo con interruttore
>   (docs/regole-motore.md del motore), senza cambiare quello che c'è.
>   **Controllo di ogni video:** scarica l'mp4 dalla release anteprime e confronta primo e ultimo fotogramma:
>   `ffmpeg -i v.mp4 -vf "select=eq(n\,0)" -frames:v 1 a.png; ffmpeg -sseof -0.05 -i v.mp4 -frames:v 1 b.png;
>   ffmpeg -i a.png -i b.png -lavfi ssim -f null -` -> SSIM All >= 0.95 (quasi identici). Se no, correggi le tappe e rimonta.
> - **NIENTE INTRO DEL GLOBO (Gio 18/12 17:07):** in ogni copione `"omini": {..., "entrata": false}`: il video parte subito
>   dalla prima scena d'azione (si vede direttamente cosa succede). La tappa 0 deve già mostrare l'azione.
> - **ANIMAZIONE = QUELLO CHE DICE LA VOCE, PAROLA PER PAROLA (Gio 18/12 09:23, vale per OGNI video):** ogni frase si vede fare.
>   "L'FBI crea un telefono" = agenti FBI che montano un telefono; "l'hacker entra nei server" = hacker al PC che programma.
>   Nessuna azione in loop per più di ~3 s: ogni scena ha 2-3 tappe (`visuals` con più voci `omini`, il tempo si divide
>   in parti uguali, quindi spezza la frase a metà) con azioni diverse. Se l'azione o l'oggetto che serve NON esiste nel
>   motore, **crealo** (stanotte c'è tempo: si fa un solo video al giorno apposta per farlo bene) e annotalo in docs/omini.md.
>   Azioni da cartone aggiunte il 18/12: `programma` (scrivania con portatile e codice), `costruisce` (banco con telefono
>   aperto e scintille), `messaggia` (telefono in mano, fumetti di chat che salgono), `fotografa` (flash).
> - **SOLO STORIE MODERNE (Gio 18/12 01:41, vale sopra la riga qui sopra):** fatti dagli anni 2000 a oggi (al massimo fine anni '90).
>   NIENTE colpi del '900 (Nizza 1976, French Connection, Bonnot, Al Capone...). Storie "fighe" tipo "lo sapevi?": droga e spaccio,
>   gang che si scontrano, hacker, narcos, latitanti. Esempi di Gio: come un hacker ha bucato GTA, un hacker entrato nell'FBI,
>   il capo di un clan di Marsiglia latitante per 20 anni. Passa più tempo a SCEGLIERE la storia (deve far dire "non ci credo")
>   e fai animazioni che illustrano ESATTAMENTE ogni frase, nei dettagli.
> - **1 video al giorno fatto bene**, alle 10:00: ogni notte scrivi **UN solo copione** (fascia `crimine`), curato al massimo.
> - **Modello migliore (Gio 18/12 10:13, "va bene così"): `docs/esempio_crimine_anom.json`** (ANOM: 30 tappe, 2 per frase, azioni che mostrano ogni frase). Modello precedente: "tregua di Watts" (`docs/esempio_crimine_watts.json`; Gio lo vuole ancora PIÙ animato, con azioni vere):
>   omini con **scene disegnate** (`"sfondo"` nelle tappe: strada, case, sala, festa, citta, citta+fuoco, vedi docs/omini.md),
>   mappa solo quando serve davvero (un paese, un viaggio). Personaggi con `bandana`/colori che identificano i gruppi.
> - **Personaggi da cartone animato, non sticker (Gio 18/12 notte):** sempre `"omini": {"stile": "cartone", ...}` (persone intere
>   con braccia e gambe che si muovono, vedi docs/omini.md "Personaggi da cartone animato") e un'azione in ogni tappa.
> - **Storie come piacciono a Gio:** es. una gang americana cerca un ragazzo, trova uno che gli somiglia e lo accoltella; lui
>   corre fino all'ospedale ma muore davanti all'ingresso. Raccontare tutto con i dettagli veri, MA la violenza non si vede
>   (stacco, barcolla, sirena, ospedale).
> - **Racconto con un filo, dall'inizio alla fine** (Gio: "il testo deve spiegare la storia, avere un filo, e alla fine deve
>   sembrare che la storia finisce"): aggancio -> chi sono -> il conflitto -> la svolta -> il colpo di scena -> come va a finire ->
>   una frase che chiude il cerchio tornando all'aggancio. Niente frasi telegrafiche senza verbo.
> - **Regia del testo (Gio 18/12, prima di scrivere OGNI copione):** segui `docs/regia-testo.md` del motore.
>   `CANALE_DIR=$PWD python3 <motore>/scripts/regia_testo.py dossier --idea "<argomento>"`: usa la ricetta pronta
>   `data/regia/crimine-moderno.md` (niente ricerca); ricerca breve solo per un tipo di storia nuovo, salvata in
>   `data/regia/<tipo>.md`. Metti il campo `"regia"` nel copione e alla fine lancia `regia_testo.py controlla` (solo avvisi).
> - **Dialoghi (Gio 18/12): solo se servono e se la storia resta coerente.** Battute brevi nei fumetti degli omini (quello che
>   i personaggi si dicono in quel momento, verosimile, mai inventare citazioni attribuite a persone vere come se fossero
>   reali: frasi documentate tra virgolette, il resto come battuta generica del momento). Se non aggiungono niente, niente dialoghi.
> - **Durata (Gio 18/12): 1:30-2:00 va benissimo** ("per spiegare ci stanno"): 220-300 parole, 18-30 tappe. Spiega TUTTA la storia.
> - **Tipi di storia che Gio vuole** (18/12): un hacker di oggi che fa un colpo e poi si spiega tutta la storia; le gang di
>   Marsiglia (chi sono, come è iniziata la guerra, cosa succede oggi); un regolamento di conti finito male (es. una gang che
>   colpisce la persona sbagliata: raccontare chi, perché, l'errore e le conseguenze, senza mostrare la violenza esplicita);
>   come è nato uno dei più grandi boss (gang americane, cartelli, mafie): da ragazzo a capo, fino alla caduta.
> - **Voce più lenta**: nel copione `"voce": {"voce": "it-IT-DiegoNeural", "velocita": "+5%", "tono": "+0Hz"}` (ignora l'avviso
>   del validatore che chiede +20%).
> - **Finale riavvolto**: `"omini": {..., "riavvolgi": true}` = dopo l'ultima frase il video torna indietro fino al primo
>   fotogramma (suono di nastro). L'ultima tappa deve somigliare alla prima.
> - **Copertina** con i protagonisti dell'animazione: `"omini": {..., "copertina_tappa": N}` = la tappa più forte con i
>   personaggi (mai una tappa sulla mappa).
> - Il montaggio lo fa il motore (vedi "Motore unico" sotto: scene disegnate, personaggi da cartone, riavvolgi e copertina_tappa ci sono anche lì).
>   **Fatti specifici e dati reali** (Gio 18/12): niente racconto generico, ogni tappa = un episodio preciso trovato in rete
>   (date, luoghi, cifre, nomi di gruppi), e l'animazione lo MOSTRA con un'azione (vedi "Azioni degli omini" in docs/omini.md): ogni tappa almeno un omino che FA qualcosa (pugno, corsa, caduta,
>   arresto...), non omini fermi che parlano.
>   Regole crimine invariate: 3+ fonti, niente violenza esplicita né glorificazione, niente nomi di vivi non condannati.
> **MOTORE UNICO (Gio 17/12 e 18/12, vale sopra tutto il resto del file):** i video li monta il repo pubblico DeployGio/motore. Qui stanno solo regole, copioni, config e dati (`data/`): cosa esce e quando. **Animazioni, scene, personaggi, effetti e ogni capacità nuova di montaggio si scrivono direttamente nel motore** (aggiungi DeployGio/motore alla sessione), come attrezzo con un interruttore, seguendo `docs/regole-motore.md` del motore: solo aggiunte, mai cambiare quello che c'è, prova di ogni canale prima di andare su main, poi accendi l'interruttore qui nel copione o nel config. Qui NON modificare `clipping/`, `video/`, `scripts/`, `.github/`. Dopo il push dei copioni avvia il workflow giornaliero come sempre.


Questa sessione gira ogni giorno con l'abbonamento di Gio, **non con l'API**. Fa tutto il lavoro
"intelligente" della pipeline, così GitHub Actions deve solo montare e caricare.
L'API (`ANTHROPIC_API_KEY`) resta solo come riserva automatica se qui qualcosa non viene fatto.

## Regole fisse
- Mai usare chiavi API, mai lanciare `python -m clipping.main` (spende crediti), mai spendere soldi.
- Toccare solo il repo DeployGio/clipping. Lavorare su `main`, commit piccoli e chiari.
- Lingua dei video: italiano. Stile "story time" con gli omini, tre fasce al giorno (vedi sotto).

## TRE FASCE AL GIORNO (Gio 15/12 notte, vale sopra TUTTO il resto del file)
**Orari nuovi (Gio 16/12: "posta prima"): 08:00, 12:00, 17:00.** Dove più sotto trovi 12:30/18:30/21:00, leggi 08:00/12:00/17:00.
**Puntualità:** il primo video esce alle 08:00, quindi push dei copioni e avvio del workflow giornaliero (passo 6)
**entro le 05:30**, anche se il resto (statistiche, ricerca) non è finito: lo finisci dopo.
Gio: "fai uno la mattina una storia come fai mo, il pomeriggio roba illegale tipo mafia, scontri ecc, senza mostrare
scene eccessive, e uno la sera relax divertente". Tutti restano in stile omini (sezione sotto), con omini più curati e
animazioni più dettagliate che seguono il copione. Ogni orario usa SOLO copioni della sua fascia (`config video.fasce`):

| orario | `"fascia"` | cosa racconta |
|---|---|---|
| 08:00 | `storia` | una curiosità "assurda ma vera" da **tutta la storia della Terra**: formazione del pianeta, dinosauri, preistoria, antichità, Medioevo, età moderna, Novecento, fino agli anni 2000. Vedi la regola sotto |
| 12:00 | `crimine` | crimine **attuale** (Gio 16/12): fatti dagli anni '90 a oggi, meglio se degli ultimi 15 anni. Hacker, furti di cripto, truffe online e deepfake, ransomware, dark web, colpi e furti famosi, evasioni, cartelli, mafie di oggi, latitanti presi. Non serve un omicidio: qualsiasi cosa del mondo criminale purché sia vera e interessante |
| 17:00 | `relax` | storia leggera e divertente che fa sorridere: guerre buffe, confini strani, animali con un grado, errori innocui |

- **Epoche (Gio 16/12):** "puoi prendere qualsiasi anno, anche i dinosauri". Per `storia` non restare tra il 1500 e il 1900:
  gira su tutta la storia della Terra e non mettere mai due giorni di fila la stessa epoca (miliardi/milioni di anni fa,
  preistoria, antichità, Medioevo, 1500-1800, 1900-oggi). Scegli sempre l'idea più interessante, non quella più facile.
  Per la preistoria la mappa di oggi va bene (dove è successo, dove si trovano i fossili) con `anno` scritto come testo
  ("66 milioni di anni fa"); omini e oggetti per queste storie: `cavernicolo`, `scienziato`, `dinosauro`, `meteorite`, `osso`.
- **Crimine attuale (Gio 16/12):** i casi prima del 1980 (Al Capone, Lustig, Alcatraz, Gioconda...) NON vanno più nella
  fascia `crimine`: se sono belli diventano `storia`. Per i casi informatici usa `hacker`, `computer`, `bitcoin`,
  `telefono`, `soldi`, `manette`, `tribunale`. Le regole sulle persone vive qui sotto valgono ancora di più: tanti casi
  recenti hanno solo indagati, quindi niente nomi se non c'è una condanna o una dichiarazione di colpevolezza.
- **Il campo `"fascia"` va al primo livello del copione** (accanto ad `"argomento"`); il validatore dà errore se manca.
  Nel nome del file metti la fascia: `AAAAMMGG-HHMM-crimine-slug.json`. Gli argomenti in `data/argomenti.json` hanno
  già la loro `"fascia"`: prendi in ordine quelli della fascia che ti serve.
- **Scorta: 2 copioni per fascia** (6 in tutto: uno per domani e uno di riserva per ogni orario). Se una fascia è a 0,
  il montaggio usa il primo copione pronto di un'altra fascia: il video esce lo stesso ma nel tipo sbagliato, quindi
  non lasciare mai una fascia vuota.
- **Idee nuove (passo 4):** almeno 5 per fascia in coda. Per `crimine` cerca casi recenti che su YouTube hanno migliaia
  di video (es. furti di cripto, attacchi hacker, truffe deepfake, guerre tra clan a Marsiglia oggi, il furto al Louvre del
  2025, latitanti presi dopo decenni, colpi e evasioni recenti); per `relax` storie tenere o assurde senza morti.

- **Mai lo stesso video due volte (Gio 15/12 notte).** Prima di scegliere un argomento controlla `data/storico.json`,
  `data/copioni_pronti/` e `data/copioni_vecchio_stile/`. Si può tornare sulla stessa persona o entità (Napoleone,
  Cosa Nostra, Marsiglia...) solo con una storia diversa e interessante: un altro episodio, un altro colpo di scena,
  non lo stesso fatto detto con altre parole. Il validatore dà errore se argomento o titolo somigliano a un video già
  fatto e avvisa se ritornano gli stessi nomi: in quel caso scrivi in `problemi_corretti` perché la storia è nuova.

- **Copertina diversa per fascia (Gio 15/12 notte, automatica dal campo `"fascia"`):** storia (08:00) = stile di sempre con
  "STORIA VERA"; crimine (12:00) = fascicolo scuro con nastro della polizia, timbro "CASO VERO" e ultima riga rossa; relax (17:00) =
  colori allegri, stelline, adesivo "STORIA BUFFA" e ultima riga su un'etichetta bianca. Le 2 righe di `"copertina"`
  restano corte (max 12 caratteri): nel crimine il nome + la svolta ("AL CAPONE", "PRESO PER TASSE"), nel relax la
  cosa buffa ("UN GATTO", "SINDACO").

### Regole per la fascia `crimine` (12:00): YouTube deve restare monetizzabile
1. **Fatti veri e controllati:** almeno 3 fonti affidabili in `ricerca.fonti` (giornali seri, sentenze, libri,
   Wikipedia solo come punto di partenza). Numeri, date e condanne esattamente come nelle fonti. Se le fonti non
   sono d'accordo dillo ("secondo la polizia", "almeno").
2. **Persone vive:** nominale solo se sono personaggi pubblici e solo per fatti accertati (condanne definitive,
   fatti riportati da più giornali). Un indagato o imputato non è un colpevole: "accusato di", "secondo l'accusa".
   Membri di clan/gang non condannati: niente nomi, solo "un clan", "un boss", "un ragazzo del quartiere". Metti in
   `ricerca.persone_vive` la lista (nome + "condannato in via definitiva" / "solo fatti pubblici"), oppure `["nessuna"]`.
   Mai vittime private per nome, mai minorenni.
3. **Niente violenza esplicita:** si racconta CHE cosa è successo, non COME nel dettaglio. Niente sangue, cadaveri,
   torture, armi puntate contro qualcuno, parolacce (il validatore blocca le parole crude). Gli scontri si mostrano con
   simboli: `x` su un paese o un quartiere, `esplosione` piccola su una mappa lontana, `sirena`, `giornale` col titolo,
   `numeri` che contano, `sbarre`, `manette`, `tribunale`. Al massimo 2 omini con un'arma in mano in tutto il video.
4. **Mai glorificare:** il crimine non è figo. Il racconto segue la caccia, l'errore che li tradisce, il prezzo pagato,
   chi li ha fermati (poliziotti, giudici, giornalisti), le conseguenze su una città. Niente simboli o colori di gang
   mostrati come trofei, niente "come si fa" (droga, armi, truffe passo per passo).
5. **Titolo e copertina** curiosi ma puliti: "Al Capone tradito dalle tasse", non "Il massacro di...". Niente
   "uccide", "sparatoria", "omicidio" in copertina; nel testo si possono dire una volta, senza dettagli.
6. **Aggancio:** il paradosso o la svolta ("Il boss più temuto d'America cade per le tasse."), poi la caccia in 3-4
   tappe e la chiusura che torna all'inizio. Tono da racconto serio con un pizzico di ironia, mai sulle vittime.
7. Musica tesa ma non horror; colori più scuri (notte, città, grigio) sono ok, ma i paesi restano colori vivi.

### Regole per la fascia `relax` (17:00)
- Storie leggere: niente morti, niente guerre vere sanguinose (le guerre "buffe" senza vittime vanno bene).
- Più battute e reazioni degli omini (almeno 4 fumetti buffi), animali e oggetti simpatici (`maiale`, `cane`,
  `gatto`), finale con un sorriso. Ritmo un filo più morbido ma sempre 40-50 s e un evento ogni 2 secondi.
- Voce Diego come gli altri; musica leggera.

### Omini più curati e animazioni più ricche (tutte le fasce)
- Ogni personaggio ha il **tipo giusto** (lista in `docs/omini.md`: ora anche mafioso, poliziotto, giudice, politico,
  detective, carcerato, ragazzo, giornalista) e un **oggetto in mano** che racconta chi è (valigetta, manette,
  giornale, microfono, telefono, lente, martelletto, pizza...). Gli omini ora hanno scarpe che camminano: falli muovere
  con `verso` in almeno 1 tappa su 3.
- **Ogni tappa illustra la frase**: se la voce dice "la polizia arriva", entra un omino `poliziotto` con la `sirena`;
  se dice "i giornali ne parlano", c'è un `giornale` con il titolo; se dice "condannato", `tribunale` + `martelletto`.
  Almeno 2 elementi in movimento per tappa (omino che cammina, numero che conta, rotta, oggetto che entra).
- Oggetti nuovi: `auto` (colori = carrozzeria, le ruote girano), `sirena` (lampeggia), `sbarre`, `tribunale`,
  `palazzo` (testo = nome), `giornale` (sopra = testata, testo = titolo), `valigetta`, `diamante`, `manette`, `pizza`,
  `maiale`, `cane`, `gatto` (colori = pelo). Se serve altro, aggiungilo a `video/src/Omini.tsx` per tutti.

## SOLO STORIE CON GLI OMINI (Gio 15/12, vale sopra TUTTE le regole qui sotto)
Gio: "voglio tutte le storie così". Da oggi i 3 video al giorno sono **solo** nello stile del video
"Perché in Brasile si parla portoghese?" (https://youtube.com/shorts/ezdZiepTDag): mappa su rilievo, paesi colorati con
una faccia che reagisce, omini cartoon con fumetti scritti a mano, anni che scorrono in alto, frasi brevissime con
battute dei personaggi, voce Diego +20%. Tutto il resto di questo file vale solo dove non contraddice questa sezione.

1. **Scegli storie raccontabili con gli omini:** succedono su una mappa e hanno personaggi che vogliono qualcosa
   (re, papi, esploratori, soldati, zar, mercanti...). Ottime: "perché qui si parla X", confini strani, vendite e scambi
   di terre (Alaska), trattati, guerre buffe, esplorazioni, calendari e misure diversi tra paesi, miti nati da un paese
   rivale (Napoleone basso). Scarta le storie senza luogo o senza personaggi (invenzioni in laboratorio, oggetti singoli).
2. **Formato:** ogni scena ha UN visual `{"tipo": "omini", "valore": N}` (N = tappa) e il copione ha il blocco `"omini"`
   con personaggi e tappe: tutto descritto in **`docs/omini.md`**. Niente codice nuovo per ogni storia: il motore
   `video/src/Omini.tsx` fa camera, paesi, facce, omini, fumetti, righe/rotte/frecce, anni, numeri, cartelli, oggetti.
   Se una storia ha davvero bisogno di un pezzo nuovo (un nuovo tipo di omino o oggetto), aggiungilo a `Omini.tsx`
   per tutti (repertorio), non un componente per una storia sola.
3. **Scrittura e durata (Gio 15/12 sera, vale sopra ogni altra regola di durata): 40-50 secondi, MAI di più.**
   I nostri video migliori duravano 50-53 s; quelli da 66-79 s (Pisa, Brasile, calendario, Alaska) non sono andati
   meglio. Su YouTube non serve arrivare a 60 s per guadagnare. Gio: "sulle parole non per forza, mantieni la durata
   che ci vuole, aumenta un po' la velocità": quindi la voce va a **+20%** e il copione ha **90-110 parole** (~2,3
   parole al secondo con +20%; il validatore dà errore sopra 115). Non tagliare ciò che serve a capire: togli prima
   gli anni e i numeri letti per esteso ("milleottocentosessantasette" sono 7 sillabe), le ripetizioni e i passaggi
   secondari. 12-16 frasi corte, una tappa per frase, almeno 3 battute dei personaggi nei fumetti (brevi, buffe, al
   massimo 2 righe).
   **Aggancio nei primi 2 secondi:** la PRIMA frase (4-7 parole, il validatore dà errore sopra 9) contiene già la
   sorpresa o la domanda ("La Russia ha venduto l'Alaska. Perché?"), mai una data o un contesto prima. Niente
   "Oggi...", "Ciao", "Ti sei mai chiesto", "C'era una volta". Anche la prima tappa mostra subito tutto (paese colorato,
   faccia, fumetto con `ritardo` al massimo 0,5): nessuno schermo vuoto o lento all'inizio. Risposta a passi, chiusura
   che torna all'inizio (loop). Voce `{"voce": "it-IT-DiegoNeural", "velocita": "+20%", "tono": "+0Hz"}`.
   Il rapporto della notte riporta la durata vera dei video montati (`durata_video_s` in `data/esecuzioni.json`):
   se un video supera 52 s, la notte dopo scrivi i copioni più corti.
4. **Colori:** mai blu per un paese (sparisce sul mare). Ogni paese/parte ha un colore vivo diverso.
5. **Prova sempre a fotogrammi** (comando in `docs/omini.md`) e guarda il foglio: niente fumetti tagliati in alto,
   niente omini sopra le facce, la mappa inquadra bene ciò di cui parla la voce.
6. **Scorta:** 6 copioni omini in `data/copioni_pronti/` (2 per fascia: storia, crimine, relax; vedi la sezione in cima). Il montaggio usa SOLO copioni
   con il blocco `"omini"` (`config claude_qui.solo_omini`); quelli vecchio stile finiscono in
   `data/copioni_vecchio_stile/` (non cancellarli). L'API non scrive più copioni (`api_se_mancano: false`).
7. **Copione di esempio completo:** `docs/omini_esempio.json` (Alaska, 15/12).
8. **Più interessanti (Gio 15/12 sera: "3 ma fatti bene, più interessanti, più movimento dall'inizio").**
   - **Scelta della storia, "test del bar":** la tieni solo se la racconteresti a un amico al bar e lui direbbe
     "ma davvero?". Serve almeno UNA di queste: posta in gioco assurda (una guerra per un maiale, un secchio, un'isola),
     un ribaltamento (chi doveva vincere perde, un errore di una parola cambia un confine), un personaggio fuori di
     testa (l'imperatore Norton), una conseguenza che chi guarda vede ancora oggi. Scarta i fatti da libro di scuola
     ("la scoperta di X nel 19XX") se non hanno un colpo di scena. I video più visti finora (Einstein, guerra di 38
     minuti, pipì dei romani: 1.000-1.250 views) sono tutti "assurdi ma veri". In cima alla coda ci sono idee così.
   - **Movimento dal fotogramma 0:** la tappa 0 non è mai una mappa ferma. Al primo fotogramma c'è già qualcosa che
     succede: la camera parte larga e vola sul luogo (camera della tappa 0 diversa da quella "di riposo"), un omino entra
     camminando (`verso`), un oggetto `esplosione`/`!`/`?` o un fumetto con `ritardo` 0. Il codice aggiunge anche uno
     zoom indietro nel primo secondo (Short.tsx) per tutti i video.
   - **Prima frase = il conflitto, non il contesto:** "Nel 1859 un maiale quasi fa scoppiare una guerra." e NON
     "Nel 1859, sulle isole San Juan, tra Canada e Stati Uniti...". Il contesto arriva dopo, nella tappa 1.
   - **Un evento ogni 2 secondi:** ogni tappa aggiunge qualcosa che si muove (omino che cammina, numero che conta,
     freccia, paese che si colora, fumetto). Se due tappe di fila hanno solo un fumetto nuovo, aggiungi un'azione.

## Novità Gio 14/12 notte (valgono sopra le regole più vecchie)
**Ogni giorno: 1 video "ricercato" + 2 video come prima.** Dei 3 copioni del giorno, UNO è fatto con un'animazione
principale continua costruita apposta per quella storia (`video/src/Continuo.tsx`: un solo mondo per tutto il video,
tabelle per tappa per camera/colori/numeri, eventi `stage === n`, intestazione fissa con un numero che scorre, finale
che torna al primo fotogramma; esempi `liberta` e `torre_pisa`, vedi docs/animazioni.md). Prova a fotogrammi come al 3c.
Gli altri 2 seguono le regole di prima (animazione su misura a tappe + pop-up). Nel nome del file del copione
ricercato metti `-ricercato` così si riconosce nel rapporto.
**Risparmio (Gio: "senza usare troppi token per la fase miglioramento"):** il grosso dello sforzo va nel video
ricercato. Per i passi 2, 3a, 5, 5b: al massimo UN miglioramento generale per notte, scelto fra quelli che rendono
migliori tutti i video, niente analisi lunghe; l'autocontrollo 1 fps solo sull'ultimo video, foglio unico.
**Scrivere per l'orecchio (Gio: "migliora dizione, cadenza e parole, sennò non si capisce"):**
- Frasi di 5-12 parole, UNA idea per frase, soggetto + verbo + cosa. Mai due subordinate di fila.
- Parole comuni e facili da pronunciare; evita parole lunghe o rare quando ne esiste una semplice
  ("salsedine" -> "sale del mare", "riverniciarla" -> "dipingerla di nuovo"), sigle, nomi stranieri difficili (se
  servono, una volta sola e poi "lui", "la città").
- Numeri: al massimo uno per frase; anni scritti in cifre (1173), altri numeri grandi in lettere arrotondati
  ("quasi quaranta centimetri", non "38,7 cm"). Niente due numeri vicini.
- Punteggiatura per respirare: punto dove la voce deve fermarsi, due punti prima della sorpresa. Niente frasi
  con 3 virgole. Ogni scena = 1-2 frasi (la voce ora legge scena per scena con una pausa vera tra le scene).
- Prima di salvare: rileggi il testo ad alta voce "nella testa" a velocità normale; se una frase si inciampa, riscrivila.
**Italiano corretto (Gio 14/12: "il testo ha sempre errori di grammatica e di dizione").** Le cause trovate: frasi
"telegramma" senza verbo ("Ferro, calotta tonda, maschera per gli occhi.", "Un teatro: Bayreuth, 1876."), articoli
mancanti ("Lo trovano pescatori di spugne"), tempi mescolati (presente e imperfetto nella stessa storia), modi di dire
forzati ("la cresce a numeri", "il porto è pioggia"), e nomi stranieri letti all'italiana dalla voce. Regole:
- Ogni frase è una frase completa con soggetto e verbo, come la direbbe un italiano a voce. Niente elenchi di nomi.
- Un solo tempo per tutto il racconto: il presente storico. Passato prossimo solo per ciò che vale ancora oggi.
- Articoli sempre ("dei pescatori", "una nave"). Niente espressioni inventate: se non la diresti a un amico, cambiala.
- Nomi stranieri: il meno possibile. Per ognuno che resta, aggiungi nel copione `"pronuncia": {"Bayreuth": "Bàiroit"}`
  (solo la voce lo legge così, i sottotitoli restano giusti); se il nome tornerà, mettilo in `data/pronuncia.json`.
  Numeri romani dopo i nomi ("Gregorio XIII") e sigle (a.C., %, km) li converte già il codice.
- Il validatore ora avvisa per frasi senza verbo e parole straniere senza pronuncia: correggi ogni avviso prima di salvare.

## Passi (in quest'ordine)

### 1. Aggiornarsi
`git pull`, poi leggere per prima cosa `data/prossima_notte.md` (lavoro preparato dalla notte prima) e l'ultimo rapporto in `data/rapporti/`; poi: `data/regole.md`, `data/ispirazione.md`, `data/query_deboli.json`,
le ultime 6 voci di `data/esecuzioni.json` (campo `qualita`), `data/views.json` (views vere; `data/statistiche.json` solo per la ritenzione, è in ritardo),
e **guardare con Read le anteprime più recenti** in `data/anteprime/*.jpg` (fotogramma + frase per scena).

### 2. Imparare dalle anteprime (coerenza testo-immagine)
Per ogni anteprima nuova chiediti, scena per scena: l'immagine mostra **esattamente** ciò che dice
la frase? Annota gli errori concreti (es. "frase su Eiffel -> parabola moderna: clip di riserva fuori
tema", "Madrid mostrata ma la frase parla di messaggi tedeschi senza dire dove").
Aggiungi in fondo a `data/regole.md`, sezione `## Lezioni dalle anteprime`, al massimo 3 lezioni
nuove e generali (non ripetere quelle già scritte; tieni il file sotto 70 righe, unisci le simili).

**Autocontrollo sul video vero (Gio 14/12: "dimmi se riesci a migliorarti da solo"):** ogni notte scarica l'ultimo
mp4 montato dalla release "anteprime" (`gh api repos/DeployGio/clipping/releases/tags/anteprime`, poi l'asset con
`Accept: application/octet-stream`), estrai 1 fotogramma al secondo (`ffmpeg -i v.mp4 -vf fps=1,scale=270:-1 f%02d.jpg`,
poi un foglio unico con PIL) e guardalo con Read. Dai un voto 1-5 a ogni secondo (si muove? si capisce il soggetto?
è piatto?). Ogni secondo con voto ≤2 è un difetto da correggere nel codice quella notte stessa, senza aspettare Gio.
Scrivi i voti nel rapporto.

### 3. Copioni pronti
Obiettivo: in `data/copioni_pronti/` ci devono essere almeno `video_al_giorno × 2` copioni
(scorta di 2 giorni). Scrivi quelli che mancano, prendendo gli argomenti **in ordine** da
`data/argomenti.json` (salta quelli che hanno già un copione pronto o sono in `data/storico.json`).

Per ogni argomento:
1. **Ricerca** con la ricerca web: 6-10 fatti precisi e verificati (date, luoghi, persone, numeri)
   con gli URL delle fonti. Se la premessa è un mito, racconta la storia vera. Se non c'è una storia
   vera interessante, salta l'argomento e toglilo dalla coda.
2. **Scrittura**: segui alla lettera `WRITER` e il prompt di `write()` in `clipping/script.py`
   (struttura aggancio -> contesto -> sviluppo -> svolta -> chiusura, limite parole, regole dei visuals),
   più `data/regole.md`. Lo schema esatto è `SCRIPT_SCHEMA`/`VISUAL` nello stesso file: ogni visual ha
   **tutti** i campi (quelli non usati: "" / 0 / [] / luogo con nome "" e coordinate 0).
3. **Coerenza visiva** (il punto più importante):
   - ogni visual deve illustrare la frase della sua scena, non l'argomento in generale;
   - `dipinto` / `mappa_immagine`: `cerca` in inglese con nome proprio + anno + tipo
     ("Gustave Eiffel 1888 photograph", "Exposition Universelle 1889 engraving"): scegli soggetti
     che esistono davvero su Wikimedia Commons con immagini prima del 1950;
   - `video` (stock Pixabay): soggetto concreto e fotografabile, niente nomi propri, niente cose
     moderne se la scena è antica;
   - `mappa`/`rotta`: il luogo nominato nella frase, coordinate vere;
   - nei campi `righe` metti 1-2 parole di riserva che hanno senso con la frase (se l'immagine non
     si trova, il video mostra quelle parole invece di una clip a caso).
4. **Revisione**: rileggi come uno spettatore di 25 anni che ascolta una volta sola. Voto 1-10;
   riscrivi finché è almeno 8. Metti voto e problemi corretti nel file.
5. **Salva** come `data/copioni_pronti/AAAAMMGG-HHMM-slug.json`:
   ```json
   {"argomento": "...stesso testo della coda...", "angolo": "...", "formato": "...",
    "scritto_da": "claude_qui", "data": "AAAA-MM-GG",
    "copione": {"filo_narrativo": "...", "titolo": "...", "descrizione": "...", "tag": ["..."],
                "scene": [{"testo": "...", "cosa_si_vede": "...", "ricerca_video": "...",
                           "ricerche_alternative": ["...", "..."], "visuals": [{...}, {...}]}],
                "voto_revisione": 8, "problemi_corretti": ["..."],
                "ricerca": {"storia_vera": "...", "fatti": ["..."], "fonti": ["https://..."]}}}
   ```
6. **Controllo**: `python3 scripts/valida_copione.py data/copioni_pronti/*.json`
   (se manca: `pip install pyyaml`). Correggi tutti gli ERRORI e quasi tutti gli avvisi.

**Modello da seguire (Gio, 14/12: "un capolavoro"):** `docs/copione_modello.json` (il primo bug, versione rifatta).
Ogni copione nuovo deve avere la stessa cura: zero clip a caso, il documento o l'oggetto vero mostrato con "dettaglio"
(cerchio e freccia), una macchina o un luogo ricostruiti con un'animazione su misura, la data come "titolo",
la citazione su "pergamena", l'oggetto al museo in "vetrina", e un finale animato che riprende l'aggancio.
Leggilo prima di scrivere e confronta ogni copione con lui prima di salvarlo.

**Secondo modello, per la coerenza visiva (Gio, 14/12):** lo Short "Pourquoi ton nombre d'ancêtres est impossible"
(youtube.com/shorts/zAMKLg2iOKw, 1,2 milioni di visualizzazioni, 79 s; fotogrammi in `data/riferimenti/gio-zAMKLg2iOKw.jpg`).
Cosa fa e cosa dobbiamo fare anche noi:
- **Un solo mondo visivo per tutto il video:** stesso sfondo, stessi colori, stessi elementi (lì: puntini e linee di un
  albero genealogico) dall'inizio alla fine. Da noi: scegli per ogni copione 1 filo visivo (l'oggetto o lo schema
  centrale della storia) e fallo tornare in almeno metà delle scene, invece di saltare tra 8 tipi diversi.
- **L'animazione È la spiegazione:** lo schema si costruisce passo dopo passo insieme alla voce (2 genitori, poi 4,
  poi l'albero che si richiude su se stesso). Ogni frase aggiunge un pezzo allo stesso disegno. Da noi: quando la
  storia ha un meccanismo (come funziona, perché è successo), crea un'animazione a tappe che lo mostra, e riusala
  in più scene con stati diversi (campo "valore" o "righe" per la tappa).
- **Spiega bene, non solo racconta:** una domanda chiara all'inizio, la risposta costruita in 3-4 passaggi logici,
  e alla fine un nome o un'idea da portarsi a casa ("si chiama implesso"). Ogni copione deve rispondere a un "perché".
- **Poche parole a schermo, grandi, che dicono il concetto della frase** (non la ripetono parola per parola).
- Visto per intero il 14/12 (80 fotogrammi, uno al secondo, senza audio: `data/riferimenti/gio-zAMKLg2iOKw-fotogrammi-1.jpg`
  e `-2.jpg`, guardali con Read). Dettagli da copiare come metodo, non come contenuto:
  1. **Una sola animazione continua** per tutto il video: l'omino "tu" resta in basso e l'albero cresce sopra di lui
     (2, 4, 8... poi archi, poi una cupola piena). Nessun taglio su immagini diverse: la scena si trasforma.
  2. **Intestazione fissa**: titolo della serie in alto con barra di avanzamento, e un pannello che si aggiorna
     ("generazione 30 · 750 anni fa · 1 073 741 824 antenati").
  3. **Il colore racconta**: quando il numero diventa impossibile, cifre e bordo della cupola diventano rossi.
  4. **Etichette di contesto** sotto lo schema ("Rinascimento", "Tempo dei castelli") che ancorano i numeri alla storia.
  5. **Aggancio di tenuta a un terzo** ("Resta fino alla fine: la soluzione ti darà un po' fastidio") e
     **domanda di svolta** a metà su schermo quasi vuoto ("Allora... dov'è l'errore?").
  6. **La soluzione riusa lo stesso schema**: i rami dell'albero si ricongiungono in alto, poi diventa un rombo
     ("la stessa persona appare ×999"), nome del concetto in grande ("l'implesso").
  7. **Conseguenza sorprendente** ("discendi da Carlo Magno") e **finale che torna al primo fotogramma**
     ("Perché tu esista..."), così il video riparte in loop senza stacco.
  Per noi: ogni copione ha una **animazione principale a tappe costruita apposta** (un componente React con un campo
  `tappa`/`valore` che avanza scena dopo scena) che occupa almeno metà del video; immagini d'epoca e mappe entrano solo
  dove servono davvero. Se costruirla bene richiede tempo, meglio 2-3 video così che 5 normali (vedi 3c).
- Durata: 40-50 s per tutti i video (Gio 15/12 sera; la vecchia eccezione 60-75 s non vale più).

### 3a. Un reel simile fa meglio? (ogni copione, richiesta di Gio 13/12)
Per ogni copione pronto, prima che venga usato, guarda un video simile che funziona:
- `data/riferimenti/indice.json` (chiave = argomento): gli Shorts più visti sullo stesso tema, con titolo,
  visualizzazioni, durata, e `foglio` = immagine in `data/riferimenti/` con copertina + 3 fotogrammi (aprila con Read).
  Li riempie da solo il workflow giornaliero (passo "Riferimenti da YouTube"), per i copioni ancora in scorta.
- Se per un copione non c'è ancora niente, cerca con la ricerca web "<argomento> shorts" e guarda titolo e miniatura.

Trova **una cosa** che quel reel fa meglio del nostro (aggancio, titolo, ritmo, durata, copertina, tipo di immagini,
testo a schermo, finale) e **applicala**: nel copione se riguarda solo lui, nel codice o in `data/regole.md` se vale per
tutti (es. "quando si dice una data non usare il contatore con gli omini"). Annota in `data/miglioramenti.md` una riga:
data, copione, video di riferimento (link), cosa fa meglio, cosa hai cambiato. Non copiare testi o immagini altrui.

### 3b. Animazioni su misura e coerenza (OGNI copione, Gio 13/12)
Rileggi ogni copione visual per visual e chiediti: "questa immagine mostra proprio ciò che la voce dice in quel momento?"
Se il soggetto è un oggetto, una macchina, un luogo o un evento preciso (il calcolatore Mark II, il museo Smithsonian,
la carrozza di Napoleone) e non c'è un dipinto/foto d'epoca sicuro, **non usare stock**: crea un'animazione fatta
apposta (es. armadio di relè che si accende e una falena dentro il relè 70; vetrina di museo con l'oggetto).
Ogni copione deve avere **almeno 1 animazione nata per la sua storia** (nuova o un'esistente adattata), e ogni notte
nasce almeno 1 animazione nuova nel repertorio. Le clip stock "video" sono ammesse solo per atmosfere senza tempo
(massimo 2 per copione): il validatore ora lo blocca come errore. Aggiungi il nuovo tipo a `NUOVE` in
`scripts/valida_copione.py`.
Guarda il repertorio in `docs/animazioni.md`; crea le animazioni che servono davvero a quelle storie
(es. assedio, albero genealogico, mappa che si colora, statua che si costruisce, moneta che gira, bilancia).
Per ognuna:
1. componente React in `video/src/Scenes.tsx` (stile come gli altri: `Backdrop`, `spring`, colori `theme`,
   1080×1920, niente immagini esterne) e `case` in `video/src/Short.tsx`;
2. nuovo tipo in `VISUAL_TYPES` e descrizione nel prompt di `write()` in `clipping/script.py`, mappa in
   `_visual()` di `clipping/remotion_render.py`, riserva in `animate.from_script` (un "titolo" va bene),
   tipo in `TYPES` di `scripts/valida_copione.py`, riga in `docs/animazioni.md`;
3. prova: `cd video && npm ci` (se serve) e
   `npx remotion still src/index.ts Short /tmp/prova.jpg --frame=60 --props=/tmp/props.json --browser-executable=$(ls /opt/pw-browsers/chromium_headless_shell-*/chrome-headless-shell-linux64/chrome-headless-shell | head -1)`
   con un props.json di prova; guarda l'immagine con Read e correggi finché è bella;
4. usala in almeno uno dei copioni pronti, dove la frase la giustifica.
Puoi anche migliorare un'animazione esistente invece di crearne una (se le anteprime mostrano un difetto).

**Come è scritto il testo del modello** (trascrizione in `data/riferimenti/gio-zAMKLg2iOKw.txt`; Gio: "scritto meglio e
più intrattenente"). Regole di scrittura per ogni copione, da applicare alle nostre storie di fatti storici:
1. **Parla di chi guarda, col "tu":** "Perché TU esista ci sono voluti due genitori...". Il fatto storico va agganciato
   a chi guarda (tu, la tua città, quello che fai ogni giorno, quello che avresti fatto tu al posto loro).
2. **Si parte da una cosa ovvia e la si spinge finché si rompe:** 2, 4, 8... "ma se continui, arrivi a un problema
   impossibile". L'aggancio non è un titolo: è una tensione che nasce nei primi 7 secondi.
3. **Promessa esplicita subito dopo l'aggancio:** "Resta fino alla fine. La soluzione rischia di metterti un po' a disagio."
4. **Scalata a gradini regolari, ogni gradino con un numero concreto e un'immagine:** "250 anni fa... 500 anni fa,
   nel Rinascimento... 750 anni fa, al tempo dei castelli...". Stessa costruzione ripetuta, numeri sempre più grandi.
5. **Il confronto che fa scattare l'assurdo:** "Solo che a quell'epoca non c'erano nemmeno 400 milioni di umani."
6. **Domanda di svolta, cortissima:** "Allora, dov'è l'errore?" Poi la risposta in una frase semplice.
7. **Un nome da portarsi a casa:** "Si chiama implesso."
8. **Una conseguenza che tocca chi guarda:** "Se hai origini europee, discendi quasi certamente da Carlo Magno."
9. **Chiusura che allarga e include:** "Tu, io e tutti quelli che guardano questo video siamo della stessa famiglia",
   e l'ultima frase ricomincia la prima (loop).
Stile: frasi di 6-12 parole, verbi al presente, zero aggettivi inutili, connettivi parlati ("solo che", "e se",
"allora"), una sola idea per frase. Circa 190 parole in 79 secondi. Niente "Seguimi per..." appiccicato in fondo se
rompe il loop: la chiamata può stare nel pannello o nella descrizione.
**ATTENZIONE (Gio, 14/12): NON è uno stampo da applicare a ogni storia** ("fare ogni idea così sarebbe rovinarla").
Questi 9 punti sono una cassetta degli attrezzi: per ogni storia scegli solo quelli che le stanno bene (di solito 3-5)
e lascia che sia la storia a decidere la forma. Una storia con un colpo di scena si racconta come un racconto
(Napoleone e i conigli, il bug); una con un meccanismo o un numero che cresce può usare la scalata. Quello che vale
SEMPRE è solo: testo chiaro e intrattenente, frasi corte, una tensione nei primi secondi, e niente formule ripetute
uguali da un video all'altro (mai due video di fila con la stessa struttura o la stessa frase tipo "resta fino alla fine").

**Indicazione di Gio (14/12, notte), vale per tutti i video:** restiamo sulle **storie e i fatti storici** (non
spiegazioni di matematica), ma il lavoro di ogni video si concentra sulla **complessità delle animazioni**: una
animazione principale ricca e a tappe fatta per quella storia. Le **immagini d'epoca entrano solo come pop-up**
(cartolina che salta fuori per 1-2 secondi sopra l'animazione o tra due tappe), mai come sfondo o come scena lunga:
al massimo 3 "dipinto"/"mappa_immagine" per copione. **Effetti sonori:** `clipping/sfx.py` dà un suono a ogni tipo
(colpo per i titoli, battitura per telegramma/pergamena, ticchettio per contatori, campanellino per dettaglio/vetrina,
scatti di relè per pannello); quando crei un'animazione nuova aggiungi lì il suo suono.

**Ogni video curato in ogni aspetto (Gio, 14/12):** 3 video al giorno, fatti come si deve. Per ciascun copione:
- **Animazioni** costruite attorno a QUELLA storia, esatte e coerenti, e poi **salvate nel repertorio**
  (`docs/animazioni.md`, tipo nuovo in tutti i punti del passo 3b) per riusarle quando servono davvero.
- **Musica adatta alla storia:** ascoltare non si può, ma si sceglie per carattere. Campo `"musica"` nel copione
  (accanto a "titolo") = parte del nome di un file in `music/`: es. "Danse-macabre" o "Bald-Mountain" per storie cupe
  o di paura, "Mountain-King" per inseguimenti e suspense, "Gymnopedie"/"Gnossienne"/"Nocturne" per storie intime o
  malinconiche, "Morning-Mood" per scoperte e inizi, "Sarabande"/"Albinoni" per storie solenni o tragiche, "Air-on-the-G"
  per storie eleganti. Se manca il pezzo giusto, aggiungine uno libero (PD/CC0) con `scripts/musiche_commons.py`
  (workflow "Aggiungi musiche") e annotalo in `music/CREDITI.md`.
- **Suoni adatti:** ogni animazione nuova ha il suo effetto in `clipping/sfx.py`, pensato per ciò che si vede
  (zoccoli, onde, campana, folla, vento...), sintetizzato col codice.
- **Voce:** la rotazione resta, ma se una voce sta chiaramente meglio a una storia si può scambiare l'ordine.

**Iniziativa propria (Gio: "non devo sempre darti input io, ma tutti e due"):** ogni notte, oltre ad applicare le
regole più aggiornate, proponi e realizza TU almeno un miglioramento che Gio non ha chiesto (un difetto visto nelle
anteprime, un'idea presa da un reel, un suono, una transizione, un modo di scrivere), provalo a fotogrammi, e scrivilo
in `data/miglioramenti.md` con data e motivo. Le regole valide sono sempre quelle più recenti di questo file e di
`data/regole.md`: se due si contraddicono vince la più nuova, e la vecchia va tolta.

### 3c. Qualità prima della quantità (Gio 13/12: "passa più tempo a perfezionare")
Meglio 1 video curatissimo che 3 approssimativi. Per ogni copione e ogni animazione:
- **Animazioni dettagliate:** almeno 3 livelli che si muovono (sfondo con texture o luce, soggetto principale,
  dettagli: particelle, ombre, etichette, freccia o cerchio che indica il punto di cui parla la voce). Movimenti con
  `spring`, entrate scaglionate, niente forme piatte e vuote. Il soggetto si riconosce al primo sguardo, senza leggere.
- **Prova sempre a fotogrammi:** per ogni animazione nuova o usata in un copione, render di 3 still (inizio, metà,
  fine: `--frame=5`, `--frame=45`, `--frame=85`) con i props di quel copione; guardali con Read e correggi finché sono
  belli e coerenti con la frase. Al massimo 3 giri di correzioni per animazione.
- **Revisione finale del copione:** rileggi tutte le coppie frase-visual come se fossi lo spettatore; ogni visual
  deve mostrare il soggetto esatto della frase (persona, oggetto, luogo, numero detto dalla voce).
- **Se il tempo non basta:** finisci bene i copioni dei prossimi orari e lascia gli altri alla notte dopo (la
  pipeline usa l'API solo se la scorta è vuota). Non consegnare mai un copione con avvisi di coerenza non risolti.

### 3d. Montaggio "banger": flusso continuo (Gio 14/12, secondo modello @LeCartographe_Fr)
Gio: "fai sempre meglio degli esempi, non copiarli". Il nostro vantaggio è animazione + contenuto vero.
Cosa rende quel montaggio incredibile, da applicare (e superare) dove la storia lo permette:
- **Una sola camera che non si stacca:** passare da un luogo all'altro con un volo continuo, non con un taglio.
  Per storie con più paesi usare `giro` (righe "Paese: nota", 2-5 tappe, ≥2 s ciascuna): mappa in rilievo vera,
  paese acceso in colore vivo, nome scritto grande sul paese, nota che salta fuori, scia del volo.
- **Le cose compaiono sul posto:** nome, data, numero, oggetto escono SOPRA il luogo di cui parla la voce, nel
  momento esatto in cui la voce lo dice, uno alla volta (non tutto insieme).
- **Ritmo:** un cambio visivo ogni 1,5-2,5 s; ogni cambio ha il suo suono (volo = whoosh, comparsa = pop).
- **Una parola chiave ferma in basso** per tutta la sequenza (i sottotitoli fanno già questo: non coprirli).
- **Dove facciamo meglio di loro:** loro mostrano solo loghi su una mappa; noi raccontiamo una storia vera con
  immagini d'epoca a pop-up, un perché, una chiusura che sorprende. Ogni notte nel rapporto: cosa abbiamo fatto
  meglio del modello e cosa ancora no.
Fotogrammi del modello: `data/riferimenti/gio-cartografo-fotogrammi-1/2.jpg`.

### 3e. Zero errori in ciò che diciamo e mostriamo (Gio 14/12: "cerca di non fare errori")
Prima di consegnare ogni copione e dopo l'autocontrollo a 1 fps del video:
- **Fatti:** ogni data, numero, nome e citazione detti dalla voce va controllato su almeno 2 fonti serie (enciclopedie,
  musei, università). Se le fonti non concordano, dire la versione prudente ("circa", "secondo la tradizione") o togliere.
- **Immagini:** ogni pop-up deve mostrare davvero chi/cosa dice la didascalia, e dell'epoca giusta. Prima del 1839 mai
  fotografie (solo dipinti, stampe, rotoli). Niente ritratti "di fantasia" spacciati per veri. Nel foglio 1 fps
  controllare che ogni volto, mappa e oggetto corrisponda alla frase. Gio 14/12, persone, in quest'ordine:
  1) foto vera della persona, se esiste (vissuta dopo il 1839); 2) se non c'è foto, o serve, ritratto dipinto
  d'epoca ("<nome> portrait painting"); 3) se non c'è nemmeno quello, animazione. Avere sempre più opzioni:
  cercare 2-3 candidati su Commons, scegliere il più fedele e lasciare gli altri come riserva.
- **Mappe:** confini e nomi di oggi vanno bene solo se la frase parla di un luogo, non di uno stato storico diverso.
- Annotare ogni errore trovato (anche corretto) nel rapporto della notte, sezione "Errori evitati".

### 3f. Voce veloce, racconto vivo, animazione piena (Gio 15/12: "la catena è noiosa")
- **Ritmo:** voce più veloce (config), pause corte. Frasi brevi e parlate, come un amico italiano che racconta una
  storia incredibile al bar: verbi al presente, domande allo spettatore, niente frasi da enciclopedia, niente
  riempitivi. Ogni frase aggiunge un fatto o una svolta; se una frase si può togliere senza perdere niente, toglila.
- **Animazione principale PIENA:** mai un soggetto da solo su uno sfondo vuoto. In ogni fotogramma almeno 8 elementi
  vivi: ambiente (cielo che si muove, fumo, polvere, luce, acqua, folla sullo sfondo), 2-3 personaggi o oggetti che
  agiscono, dettagli (scintille, ombre, schegge, foglie, carte che volano), scritte e numeri che entrano sul posto.
  Qualcosa di nuovo entra o cambia almeno ogni secondo. Usare tutto lo schermo (300-1150 px), non solo una striscia.
- **Prova:** sul foglio a 1 fps, se un fotogramma sembra "vuoto" o uguale al precedente, aggiungere elementi o movimento.
  Un video che annoia è un errore come un fatto sbagliato.

### 4. Idee nuove
Se in `data/argomenti.json` restano meno di 15 argomenti, aggiungine fino ad averne 25:
fatti specifici, sorprendenti e verificabili, epoche e luoghi vari, formati alternati
(fatto singolo, mito da sfatare, storia di una scoperta, confronto di scale, "cosa succederebbe se"),
al livello di `data/ispirazione.md`. Niente doppioni con coda e storico.
Formato: `{"argomento": "...", "angolo": "...", "formato": "...", "aggiunto": "ISO data"}`.

### 5. Statistiche (ogni notte)
**Le views vere sono in `data/views.json`** (Gio 15/12: usare sempre queste). Si aggiorna a ogni pubblicazione e a
ogni giornaliero con le visualizzazioni pubbliche di YouTube (le stesse che vede chiunque sotto il video): per ogni
video `views`, `like`, `commenti`, `durata_s`, `ore_online` e `views_ora`; `letto_il` dice quando sono state lette.
`storico` tiene le letture passate (per vedere quanto cresce un video in un giorno). Se `letto_il` ha più di 12 ore,
leggile tu: `python -m clipping.views` non funziona qui (serve il token YouTube), quindi apri
`https://www.youtube.com/shorts/ID` nel browser o lancia il workflow giornaliero.
`data/statistiche.json` (YouTube Analytics) arriva con **2-3 giorni di ritardo e sottostima molto**: il 15/12 diceva
Oxford 225 e gli altri sotto 15, mentre le views vere erano 483 e 200-1250. Usalo SOLO per la ritenzione
(`averageViewPercentage`) dei video vecchi di almeno 3 giorni, mai per i numeri di views né per dire che un video va male.
Leggi insieme a `data/storico.json` e ai voti `qualita` di `data/esecuzioni.json`. Confronta views per ora a pari età
(un video di 3 ore non si confronta con uno di 3 giorni). Con dati veri: confronta i 3 migliori e i 3 peggiori
(aggancio, durata, storia, orario), aggiorna `data/regole.md` (max 3 regole nuove, togli quelle smentite) e scegli
le prossime idee in base a ciò che funziona. Nel rapporto metti la tabella delle views vere, non quelle di Analytics.

### 5b. Ricerca per migliorarsi (ogni notte, 10 minuti)
Una ricerca web mirata su UN tema alla volta, a rotazione (aggancio nei primi 2 secondi, retention degli Shorts,
titoli e copertine, uso del suono, ritmo del montaggio, cosa pubblicano i canali di storia che crescono). Cerca fonti
recenti, tieni 1-2 consigli concreti e applicabili, provali su un copione della notte e annotali nel rapporto con la fonte.

### 5c. Rapporto della notte e lavoro per la notte dopo
Alla fine scrivi `data/rapporti/AAAA-MM-GG.md` (breve, in italiano semplice: lo legge Gio):
- **Fatto stanotte:** copioni scritti (titoli), animazioni e suoni nuovi, musica scelta per ognuno.
- **Aggiunto di mia iniziativa:** il miglioramento non richiesto e perché.
- **Punti deboli che vedo:** 3-5 cose ancora da migliorare secondo te, in ordine di importanza, con l'anteprima
  o il dato che lo mostra.
- **Statistiche:** tabella delle views vere da `data/views.json` (views, views/ora, durata) e cosa (non) si può ancora concludere.
- **Dalla ricerca:** il consiglio trovato e la fonte.
Poi aggiorna `data/prossima_notte.md`: la lista di lavoro per la sessione successiva (punti deboli da attaccare per
primi, animazioni da costruire, idee da sviluppare, prove lasciate a metà). La sessione successiva la legge al passo 1
e parte da lì; togli dalla lista ciò che è stato fatto.

### 6. Salvare
Commit ("Claude qui: N copioni pronti, M idee, lezioni") e `git push origin main`
(se rifiutato: `git pull --rebase` e riprova, fino a 4 volte).
Poi fai partire il workflow dei video (riempie solo gli orari ancora liberi, quindi è sicuro):
`gh api -X POST repos/DeployGio/clipping/actions/workflows/giornaliero.yml/dispatches -f ref=main`
Controlla dopo un minuto che sia partito (`gh api "repos/DeployGio/clipping/actions/runs?per_page=1"`).
Alla fine scrivi un riassunto di 3-4 righe: copioni scritti, idee aggiunte, lezioni imparate.

## Promemoria qualità (dalle prove del 13/12)
- Le clip stock "video" sbagliano spesso (cimitero per "antique wooden camera", lampada del genio, cucina moderna):
  usale solo per atmosfere senza tempo e preferisci sempre "dipinto"/"mappa_immagine" quando la frase parla di
  una persona, un oggetto o un luogo preciso. Per le query Commons usa opere famose e specifiche
  ("Boulevard du Temple Daguerre 1838", "Pieter Bruegel The Harvesters 1565").
- Animazioni nuove (13/12): "linea_tempo" (righe = inizio, fine), "confronto" (righe = sinistra, destra, con VS),
  "pergamena" (sotto = intestazione, righe = testo scritto a mano, didascalia = firma). Usale quando la frase parla
  di un salto nel tempo, di un prima/dopo o di una lettera/decreto: sono più belle di un "titolo".
- Copertina (13/12): ogni copione ha "copertina" = 2 righe brevissime (max 12 caratteri) che fanno venire voglia
  di guardare (paradosso/promessa, mai uguali al titolo). Il montaggio crea la copertina con la prima immagine
  d'epoca del video; YouTube la usa solo se il canale è verificato col telefono.
