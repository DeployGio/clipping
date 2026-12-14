# Repertorio animazioni

Tutte gratis (Remotion in `video/src`, Python di riserva in `clipping/animate.py`).
Ogni notte "Claude qui" ne aggiunge di nuove quando i copioni ne hanno bisogno (vedi docs/claude-qui.md).

| tipo nel copione | cosa si vede | campi usati | componente |
|---|---|---|---|
| dipinto | foto/dipinto d'epoca (Commons), zoom lento o cartolina; se l'immagine è molto larga (≥1,6:1, es. papiri, battaglie) scorre a tutta altezza (panorama) | cerca, didascalia | PhotoScene / PanoramaPhoto |
| mappa | zoom su un luogo, paese evidenziato, puntina | luogo1 | MapScene |
| mappa_immagine | mappa + foto d'epoca che salta fuori | luogo1, cerca, didascalia | MapScene |
| rotta | linea animata da luogo1 a luogo2 | luogo1, luogo2 | RouteScene |
| titolo | 1-2 parole grandi + sottotitolo | righe, sotto | TitleScene |
| contatore | numero che sale; omini se ≥100 persone/animali/oggetti, quadrante che si riempie per tempo e misure (anni, minuti, km, monete...) | valore, sotto | CounterScene |
| telegramma | foglio scritto a macchina | sotto, righe | TelegramScene |
| linea_tempo | linea del tempo da una data all'altra | righe[0..1], sotto | TimelineScene |
| confronto | due riquadri con VS | righe[0..1], sotto | CompareScene |
| pergamena | pergamena che si srotola, scrittura a mano, sigillo | sotto, righe, didascalia | ScrollScene |
| pannello | armadio di calcolatore antico: relè, lampadine, cavi; zoom su un pezzo, insetto opzionale | righe[0], sotto, valore, didascalia | PanelScene |
| dettaglio | foto d'epoca con cerchio rosso, freccia ed etichetta su un punto (x,y in %) | cerca, luogo1{nome,lon=x,lat=y} | DetailScene |
| vetrina | oggetto in teca da museo con faretto e targhetta | cerca, righe[0]=museo, didascalia, sotto | ShowcaseScene |
| video | clip stock (solo atmosfere senza tempo) | cerca | VideoScene |
| orologio, corona, navi, fuoco, bandiera | animazioni Python pre-renderizzate | vari | animate.py |
| falena | falena disegnata che vola intorno a una lampadina accesa, polvere nella luce | righe | MothScene |
| giro | volo continuo sulla mappa in rilievo da un paese all'altro: paese acceso in colore vivo, nome grande sopra, nota pop-up, scia del volo | righe = "Paese: nota" (2-5) | TourScene |

Dal 14/12 tutte le mappe (mappa, mappa_immagine, rotta, giro) usano il rilievo ombreggiato Natural Earth II
(pubblico dominio, `video/public/relief.jpg`, rifatto con `scripts/rilievo_mappa.py`) e il paese in colore vivo con il nome scritto sopra (font Anton).
