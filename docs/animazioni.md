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
| corona | sala del trono con tende di velluto e raggi di luce; corona d'oro con gemme che scintillano scende su un cuscino; nome su nastro rosso (rifatta il 14/12). Solo re e regine europei | righe[0], sotto | CrownScene (Story2.tsx) |
| orologio, navi, fuoco, bandiera | animazioni Python pre-renderizzate | vari | animate.py |
| falena | falena disegnata che vola intorno a una lampadina accesa, polvere nella luce | righe | MothScene |
| giro | volo continuo sulla mappa in rilievo da un paese all'altro: paese acceso in colore vivo, nome grande sopra, nota pop-up, scia del volo | righe = "Paese: nota" (2-5) | TourScene |

Dal 14/12 tutte le mappe (mappa, mappa_immagine, rotta, giro) usano il rilievo ombreggiato Natural Earth II
(pubblico dominio, `video/public/relief.jpg`, rifatto con `scripts/rilievo_mappa.py`) e il paese in colore vivo con il nome scritto sopra (font Anton).

**Nuove a tappe (14/12 notte)** — "valore" = tappa, così lo stesso disegno torna in più scene e si trasforma con la voce:

| tipo nel copione | cosa si vede | campi usati | componente |
|---|---|---|---|
| statua | Statua della Libertà di rame sotto la pioggia del porto; macchie di verderame che si allargano, barra RAME -> VERDE | valore = % di verde a fine scena (0-100), righe[0] = anno, sotto | StatueScene (video/src/Story.tsx) |
| elmo | elmo vichingo di ferro (Gjermundbu): 0 = vero, al museo; 1 = a teatro gli crescono le corna; 2 = corna barrate con timbro | valore = tappa, righe[0], sotto, didascalia = timbro | HelmetScene |
| schieramento | battaglia in stile stampa giapponese: 3 file di archibugieri dietro la palizzata; 1 = pronti, 2 = salve a turno con fumo, 3 = carica di cavalleria che si infrange | valore = tappa, righe[0], sotto | BattleScene |

Suoni (clipping/sfx.py): statua = pioggia; elmo = colpo di ferro / colpo di teatro / timbro; schieramento = micce, salve, zoccoli.
| ingranaggi | ruote dentate di bronzo: 0 = blocco corroso dal mare; 1 = raggi X che rivelano le ruote; 2 = ruote che girano; 3 = quadrante con Sole e Luna (fasi) | valore = tappa, righe[0], sotto | GearsScene (video/src/Story2.tsx) |
| macchina_analitica | colonne di ruote numerate d'ottone (Babbage): 1 = girano; 2 = entra la catena di schede perforate; 3 = escono i risultati (note musicali se didascalia contiene "musica") | valore = tappa, righe[0], sotto, didascalia | EngineScene |
| calendario | pagina OTTOBRE 1582: 1 = mese normale; 2 = dal 5 al 14 barrati e cadono; 3 = giovedì 4 -> venerdì 15 | valore = tappa, righe[0], sotto | CalendarScene |

Suoni: ingranaggi/macchina = scatti di ruote; raggi X = salita; calendario = tratti di penna, giorni che cadono, pop.
| archibugio | bottega del fabbro con forgia e scintille: 0 = katana che luccica; 1 = l'archibugio spara (lampo, fumo, rinculo); 2 = il fabbro disegna la copia sotto l'originale; 3 = zoom sulla vite della canna; 4 = archibugi che si moltiplicano | valore = tappa, righe[0], sotto | MatchlockScene (Story.tsx) |

**Animazioni continue (14/12 notte, Gio: "un'animazione adattata all'idea per tutto il video, più fluida")** — un solo
componente per tutto il video (`video/src/Continuo.tsx`, registro `CONTINUOUS`): `Short.tsx` unisce le scene consecutive
dello stesso tipo in un unico blocco senza tagli, e camera, colori e numeri passano morbidi da una tappa all'altra.
Nel copione basta **1 visual per scena** dello stesso tipo, con "valore" = tappa; niente whoosh tra le tappe (sfx.py).

| tipo nel copione | cosa si vede | campi usati | componente |
|---|---|---|---|
| liberta | la Statua della Libertà nel porto dal 1886 a oggi: anno e barra RAME→VERDE fissi in basso; 0 fuochi 1886 · 1 griglia delle 300 lastre + 2 monete = 2,4 mm · 2 pioggia, piroscafo che fuma, PIOGGIA/SALE/CARBONE · 3 bruna, primo piano · 4 secchio di vernice + prezzo · 5 cartelli di protesta, secchio barrato · 6 buio e "?" · 7 lente: sezione rame + patina, gocce che rimbalzano, scudo · 8 tutta verde · 9 torna il rame (loop col primo fotogramma) | valore = tappa 0-9, righe[0] = testo del cartellino della tappa | LibertyStory |

Per una storia nuova: copia lo schema di `LibertyStory` (tabelle per tappa: colore, camera, anno, meteo + eventi
`stage === n`), aggiungi il tipo a `CONTINUOUS`, `TAPPE` in remotion_render.py, `CONTINUI` in valida_copione.py e sfx.py.
Copione campo `"voce": {"voce": "it-IT-DiegoNeural", "velocita": "+4%", "tono": "-2Hz"}` = voce scelta per la storia.
| torre_pisa | Torre di Pisa dal cantiere del 1173 a oggi: anno + goniometro con i gradi fissi in basso; 0 oggi "?" · 1 cantiere · 2 inclina, terra morbida · 3 guerra, lavori fermi (seppia) · 4 terreno che si assesta · 5 piani alti corretti (lato giallo) · 6 1372 campane · 7 1990 rosso, nastro CHIUSA · 8 piombo + trivelle · 9 −40 cm, 2001 · 10 oggi, turisti (loop) | valore = tappa 0-10, righe[0] = cartellino | PisaStory |
| muraglia | Grande Muraglia: una camera che sale dal muro (disegnato in metri, scala vera) fino all'orbita a 400 km; pannello ALTEZZA + "IL MURO SI VEDE? SÌ/NO" calcolato dalla larghezza vera; 0 orbita "si vede?" · 1 muro su montagne e deserti · 2 da vicino, auto per misura, quota "meno di 6 m" · 3 salita a 400 km · 4 lente cavo 2 cm a mezzo km · 5 oblò della capsula · 6 foglio 1932 "LEGGENDA" · 7 notte con luci delle città · 8 come 0 (loop) | valore = tappa 0-8, righe[0] = cartellino | MuragliaStory |
