# Motore "omini" (video/src/Omini.tsx) — formato del copione

Stile scelto da Gio il 15/12 per TUTTI i video. Esempio completo: `docs/omini_esempio.json`.

Ogni scena: `"visuals": [{"tipo": "omini", "valore": N, ...}]` con N = indice della tappa (di solito = indice scena).
Scene consecutive "omini" diventano un'unica animazione senza tagli: la camera vola da una tappa all'altra.

```json
"omini": {
  "personaggi": {
    "zar":    {"tipo": "zar", "baffi": true, "colori": ["#1F3A68", "#E8C14A"]},
    "seward": {"tipo": "mercante", "capelli": "#BBBBBB"}
  },
  "tappe": [ { ...tappa 0... }, { ...tappa 1... } ]
}
```

**Tipi di omino:** re, regina, papa, imperatore (bicorno), zar, soldato, navigatore, esploratore, contadino, colono,
scienziato, mercante (cilindro), monaco, cercatore, faraone, samurai, romano (alloro), generico, donna,
mafioso (gessato + borsalino), poliziotto (berretto + stella), giudice (toga), politico (giacca e cravatta),
detective (impermeabile + cappello), carcerato (righe), ragazzo (cappellino), giornalista.
Tutti hanno scarpe che si muovono quando l'omino cammina (`verso`).
Opzioni: `colori` [veste, dettaglio], `pelle`, `capelli`, `barba`, `baffi`.

**Umori** (omini e facce dei paesi): happy, angry, shock, sly, sad, calm.

## Una tappa (tutti i campi sono facoltativi)
| campo | cosa fa |
|---|---|
| `camera: [lon, lat, ampiezza]` | centro e larghezza in gradi di longitudine (8 = stretto, 70 = continente). Se manca resta quella di prima |
| `anno: 1867` o `"45 a.C."` | grande in alto; tra due numeri gli anni scorrono. `null` = nascosto |
| `paesi: {"Italia": "#E0352B"}` | paese colorato (nomi italiani di `video/public/countries.json`). Oggetto: `{colore, faccia, fumetto, dove, scala, taglio}` |
| `taglio: [lonMin, latMin, lonMax, latMax]` | colora solo quella parte (es. Alaska: `"Stati Uniti d'America#alaska"` con taglio `[-180,50,-141,73]`; il testo dopo `#` è solo un'etichetta). Se cambia tra tappe, il bordo avanza piano |
| `omini: [{chi, dove/schermo, umore, fumetto, oggetto, verso, scala, gira, ritardo}]` | `chi` = chiave in personaggi. Se lo stesso `chi` c'è nella tappa dopo, cammina fin lì. `verso` = cammina durante la tappa. `gira` = guarda a sinistra |
| oggetti in mano | penna, bandiera, pergamena, soldi, spada, fucile, cannocchiale, libro, piccone, valigetta, manette, giornale, microfono, telefono, lente, martelletto, pizza |
| `fumetti: [{dove/schermo, testo, ritardo}]` | fumetti liberi (città, folla, giornali) |
| `linee: [{tipo, punti, colore, nave, etichetta, id}]` | tipo `rotta` (tratteggio dorato che si disegna per tutta la tappa; `nave` = colore della vela), `freccia` (avanzata, esercito), `riga` (confine luminoso), `confine` (tratteggiato) |
| `zone: {lon, ovest, est}` | metà del mondo tratteggiate di due colori (stile Tordesillas) |
| `etichette: [{dove, testo}]` | scritte a mano sulla mappa |
| `numeri: [{id, a, da, testo, dove/schermo}]` | pillola che conta (decimali come in `a`: 7.2, 1.57). Stesso `id` nella tappa dopo = continua a contare |
| `cartello: {sopra, testo, dove/schermo, colore}` | cartello tipo "LINGUA UFFICIALE / PORTOGHESE" |
| `oggetti: [{tipo, dove/schermo, testo, sopra, colori, scala, id}]` | calendario (sopra=mese, testo=giorno; stesso `id` = i numeri scorrono), soldi, oro, corona, bandiera (colori, testo "h" = righe orizzontali), nave, esplosione, cuore, x, spunta, ghiaccio, fuoco, isola (testo = nome), ?, !, auto (colori = carrozzeria), sirena, sbarre, tribunale, palazzo (testo), giornale (sopra = testata, testo = titolo), valigetta, diamante, manette, pizza, maiale, cane, gatto (colori = pelo), torre (Torre Eiffel; testo = cartellino), moneta (gira; sopra = anno, testo = scritta; colori = metallo) |

`dove` = [lon, lat] sulla mappa; `schermo` = [x, y] in pixel (1080x1920). Le facce stanno sul punto dell'etichetta del
paese se manca `dove`.

### Ogni cosa ha il suo posto (zone dello schermo, Gio 16/12)
Su YouTube Shorts una parte dello schermo è coperta: barra in alto, colonna di pulsanti a destra (like, commenti,
condividi), titolo/canale/iscriviti in basso. Il motore ora tiene tutto dentro queste zone:

| zona | y (px) | cosa ci va |
|---|---|---|
| barra YouTube | 0-230 | niente di importante (solo mappa) |
| anno | 235-375 | l'anno grande, centrato sul palco |
| PALCO | 380-1160, x 40-900 | omini, fumetti, facce, oggetti, etichette |
| appoggio | ~1160 | `numeri` e `cartello`, appena sopra i sottotitoli |
| sottotitoli | 1250-1460, x 50-890 | solo le parole della voce |
| fondo YouTube | > 1480 | niente (solo mappa) |

- Il centro della scena è a x 470, non 540: mappa e coordinate `schermo` sono spostate di 70 px a sinistra in automatico,
  quindi continua a scrivere `schermo` pensando a 1080 di larghezza (centro 540).
- Quello che esce dal palco viene riportato dentro: omini con i piedi tra y 860 e 1150 (testa e fumetto sopra devono
  starci), fumetti mai sopra y 380 né oltre x 900. Meglio sceglierlo già giusto nel copione che farlo spostare.
- Gerarchia come nel riferimento: in alto l'anno (contesto), al centro chi parla e cosa succede, sotto la pillola
  del dato, in fondo i sottotitoli. Un elemento per zona: se due cose stanno sulla stessa zona, spostane una.
- Lo spazio vuoto tra y 900 e 1150 va usato (omini e oggetti in basso nel palco), non lasciare tutto in alto.

### Il fumetto si scrive (Gio 16/12)
Il fumetto non "salta fuori" più: il pennarello traccia il contorno partendo dalla codina, poi la battuta si scrive
da sinistra a destra (con suono di pennarello). Dura 0,4-1,15 s secondo la lunghezza (`fumettoDur` in Geo.tsx):
battute corte (max ~18 caratteri per riga, 2 righe) si leggono prima che la voce vada avanti. Quando sparisce si
accartoccia verso l'alto. `ritardo` = quando inizia a scriversi.
Le isole piccole (Sant'Elena, Diomede) non ci sono nella mappa: usare l'oggetto `isola`.

Suoni: automatici da cosa cambia tra le tappe (`sfx._omini`): whoosh se la camera si sposta, pop per omini e facce,
pennarello per i fumetti, tic per anni e numeri, fruscio+colpo per righe e frecce, onde per le navi, monete per soldi/oro.

## Prova a fotogrammi (0 crediti)
`cd video && npm ci` (una volta), poi `python3 scripts/prova_omini.py data/copioni_pronti/COPIONE.json` e guarda
`/tmp/omini-foglio.jpg` (un fotogramma per tappa, ~30 s di render).

## Trappole viste nelle prove (16/12)
- `verso` è sempre [lon, lat], anche se l'omino usa `schermo`: con `schermo` + `verso` in pixel l'omino sparisce dallo
  schermo. Per farlo camminare usa `dove` + `verso` in gradi.
- Pillole `numeri` e `cartello` in basso (`schermo` [540, 1150]): a metà schermo coprono i fumetti degli omini.
- La faccia di un paese sta su `dove`: mettila lontana dagli omini (y ~1000) e dagli oggetti grandi, se no si sovrappone.
- Le scritte di `isola`/`torre` stanno sotto l'oggetto: tienilo sopra y ~500 se in basso ci sono omini.
- Zoom stretto su un solo paese (camera 5-12) = schermo tutto di un colore: preferisci un'inquadratura con un po' di mare o un vicino.
