# Grafica e animazione dei video su misura (Gio 19/12: "migliora ancora di più grafica e animazioni")

Leggilo PRIMA di disegnare `video_su_misura/<nome>.tsx`. Il livello è quello di un bel cartone animato: ogni
fotogramma, messo in pausa, deve sembrare un'illustrazione finita, e chi guarda senza audio deve capire cosa succede.
Gli attrezzi citati sono in `video/src/su_misura/scena.tsx` del motore (si importano con `from './scena'`);
esempio tecnico che li usa tutti: `prove/scena-esempio.tsx` del motore.

## 1. Il quadro (1080x1920)
- **Zona dell'azione: y 170-1120** (`ZONA`). Sotto ci sono i sottotitoli (y 1150-1610), sopra e a destra
  l'interfaccia di YouTube. Lì metti solo l'ambiente (pavimento, strada, tavolo), mai la cosa importante.
- **Tutto il quadro è pieno**: l'ambiente continua anche dietro ai sottotitoli. Mai fondi a tinta unita, mai
  oggetti che galleggiano nel vuoto: ogni cosa sta SU qualcosa (tavolo, pavimento, mano) con la sua ombra.
- **Il soggetto è grande**: la cosa di cui parla la voce in quel momento occupa almeno un terzo della larghezza,
  è la più luminosa e la più nitida. Il resto è più scuro, più piccolo o sfocato.
- **Un'idea per inquadratura**. Se servono 5 fogli, se ne vede bene uno e gli altri dietro. Nessun timbro, testo o
  oggetto copre l'informazione chiave (cifre, nomi, facce).

## 2. La camera (`Camera`, `Piano`, `transizione`)
- **Cambia inquadratura ogni 2-4 secondi**, mai più di 6 s uguale: campo largo per mostrare il posto, poi medio,
  poi primo piano sul dettaglio della parola chiave. Aggancia le chiavi della camera alle parole con `quando(...)`.
- **Almeno 3 piani di profondità** per scena: lontano (`Piano profondita={0.8} sfoca`), medio (0.4), vicino (0).
  Quando la camera si muove i piani scorrono a velocità diverse: è questo che dà spazio.
- La camera **respira sempre** (default di `Camera`); `scosse` sui colpi (porta sfondata, arresto, esplosione).
- Tra due luoghi diversi usa `transizione` ('spinta', 'zoom' per entrare dentro un oggetto, 'dissolvenza'), non uno
  scatto secco. Il taglio netto solo per un effetto voluto (colpo di scena).

## 3. Luce e colore (`Luce`, `Cono`, `Ombra`, `Atmosfera`)
- **Ogni scena ha una sorgente di luce chiara** (lampada, finestra, sole, schermo, sirena): gli oggetti sono più
  chiari dal suo lato e hanno l'ombra dall'altro (una fascia `opacity` 0.12-0.3 basta).
- **Ombra di contatto** (`Ombra`) sotto ogni persona e oggetto appoggiato; se l'oggetto salta, l'ombra si stringe.
- **Notte non vuol dire nero**: blu scuro con luci calde (lampioni, finestre accese). Luminosità media mai sotto il
  45/255: sul telefono il buio diventa una macchia.
- **Tavolozza di 3-5 colori per scena**, scelta per l'umore: `Atmosfera tono` ('notte', 'tensione', 'ricordo',
  'caldo') + vignetta + grana come ultimo strato. Il colore cambia quando cambia l'umore della storia.
- Il colpo di scena si VEDE: cambio di luce o di tono, `Lampo`, scossa, e un suono nel copione.

## 4. Materiali e dettagli (`Materiali`)
- Ogni superficie grande ha un materiale: `k-legno`, `k-parquet`, `k-mattoni`, `k-piastrelle`, `k-moquette`,
  `k-cemento`, `k-erba`, `k-carta`; metallo, oro e vetro con riflesso (`k-metallo`, `k-oro`, `k-vetro`).
- 3-5 **dettagli che raccontano il posto** per scena: prese, cartelli, cavi, crepe, macchie, quadri, piante, tazze,
  targhe, insegne. Sono loro che fanno dire "è un cartone vero" e non "è uno schema".
- Contorni morbidi di colore scuro (non nero puro sugli sfondi lontani), angoli arrotondati, nessun rettangolo
  piatto vuoto più grande di una mano.

## 5. Movimento (`anticipa`, `schiaccia`, `oscilla`, `arco`)
- **In ogni secondo qualcosa si muove e ha un senso**: l'azione principale + almeno un movimento secondario
  (polvere nel cono di luce, pioggia, `Particelle`, luci che tremolano, insegna che dondola).
- I movimenti seguono i principi del cartone: **anticipazione** prima di un'azione importante (si carica, poi
  parte), **schiaccia e allunga** quando qualcosa atterra o urta, **oscillazione** che si smorza dopo un colpo,
  **traiettorie ad arco** per lanci e salti, mai movimenti lineari (usa `tra`, `molla`, gli easing).
- Le cose entrano con un motivo (cadono, scivolano, vengono portate da una mano) e non compaiono dal nulla.

## 6. Personaggi (`ciglia`, `parla`, `respira`)
- Mai statue: sbattono le palpebre, respirano, muovono la bocca quando parlano (citazioni nel testo).
- La faccia recita la storia: calma all'inizio, sorpresa o paura sul colpo di scena, soddisfazione alla fine.
- Pose che fanno l'azione detta dalla voce (corre, spinge, digita, nasconde), con la silhouette leggibile:
  braccia staccate dal corpo, oggetto in mano ben visibile.

## 7. Testo sullo schermo
- Al massimo **un'etichetta per volta, 4 parole**, numeri grandi (almeno 80 px), dentro la zona dell'azione.
- Non ripetere i sottotitoli: il testo serve solo per cifre, date, nomi di posti, e sta su un oggetto del mondo
  (un cartello, uno schermo, un foglio) quando si può.
- Il **primo secondo** è un'immagine forte già in movimento che fa venire una domanda; niente titoli fermi.

## 8. Controllo prima di consegnare
1. Ogni prova del motore ("Monta i video" con `prova=`) mette nella release `anteprime` anche
   `motore-prova-<nome>-controllo.txt` (script `scripts/controlla_animazione.py` del motore): segnala SCENA FERMA,
   VUOTO PIATTO, INQUADRATURA FISSA, TROPPO BUIO, POCO CONTRASTO. Correggi ogni segnalazione e rimonta.
2. Guarda 1 fotogramma al secondo e per ognuno rispondi: si capisce cosa dice la voce senza audio? il soggetto è
   grande e illuminato? c'è luce, ombra, materiale e almeno un dettaglio del posto? qualcosa copre l'informazione?
3. Nel rapporto della notte scrivi il voto del controllo e cosa hai migliorato rispetto al video precedente.

## 9. Varietà
Ogni video ha il suo stile, scelto per la storia (es. noir con pioggia e neon, ufficio freddo con luce al neon,
spiaggia calda al tramonto, archivio color seppia). Non copiare palette e ambienti del video del giorno prima:
guarda gli ultimi 3 file in `video_su_misura/` e fai qualcosa di diverso.
