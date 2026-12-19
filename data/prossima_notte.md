# Lavoro per la prossima notte
- **19/12 notte:** scritto Bangladesh (20/12 10:00, animazione `video_su_misura/bangladesh.tsx`). Il validatore del motore dà errori 'vecchi omini' sui copioni su_misura (parole, visual, aggancio): ignorarli finché il motore non ha il controllo su_misura. Prossime storie dalla coda: fuga di Rédoine Faïd in elicottero (2018), narcosottomarini in Galizia (2019), tunnel di El Chapo (2015). Giro fatto il 19/12, prossimo il 22/12.
- **18/12 notte:** scritto il copione del 19/12 (hacker GTA 6, 255 parole, 25 tappe, tutte su scene disegnate tranne 2 mappe). Oggetti in scene disegnate: la scala 1 è piccola, servono 1.5-2 (palazzo, sbarre, soldi, sirena, tribunale). Manca uno sfondo 'stanza d'albergo/cameretta' (TV, letto): da aggiungere nel motore.
- **Gio 18/12: CANALE NUOVO, leggi il riquadro in cima a docs/claude-qui.md.** Stanotte UN solo copione `crimine` per OGGI 18/12 alle 10:00
  (il video di Watts non è uscito: Gio l'ha scartato, è solo un esempio in docs/esempio_crimine_watts.json), in stile "tregua di Watts" (scene disegnate, racconto con un filo, voce +5%, riavvolgi, copertina_tappa).
  La vecchia scorta (dinosauri, bitcoin nei popcorn, whisky) è in data/copioni_vecchio_stile/: non usarla.
  Gio 18/12 01:09: video anche da 1:30-2:00; storie tipo hacker di oggi, gang di Marsiglia, colpo alla persona sbagliata,
  ascesa di un grande boss (vedi riquadro in claude-qui.md). **Gio 18/12 01:41: SOLO storie moderne (2000-oggi), niente '900: la vecchia coda (Nizza 1976, French Connection, Bonnot...) è SCARTATA.**
  Coda nuova (verificare tutto con 3+ fonti; niente nomi di vivi non condannati: in quel caso "un ragazzo di 18 anni"):
  1) FATTO 18/12 notte (esce il 19/12): hacker di GTA 6 (Kurtaj, condannato nov 2026: si può nominare);
  2) l'hacker entrato nei server dell'FBI e che ha mandato email false da un indirizzo vero dell'FBI (2021);
  3) un boss di un clan di Marsiglia/Corsica latitante per ~20 anni e come l'hanno preso (trovare il caso vero);
  4) la guerra della DZ Mafia e dei Yoda a Marsiglia; 5) la fuga di Mohamed Amra (2024) e la cattura in Romania;
  6) Sky ECC / EncroChat (dopo ANOM, che è la prova del 18/12); 7) il tunnel di El Chapo 2015; 8) Bangladesh Bank 2016;
  9) Ross Ulbricht e Silk Road; 10) narcosottomarini in Galizia (2019);
  11) il colpo ai diamanti di Anversa (2003, al limite della regola 'moderne'); 12) la fuga di Rédoine Faïd in elicottero (2018);
  13) il 'Lupin' dei Rolex di Parigi / furti di gioielli al Louvre ottobre 2025 (verificare condanne); 14) i ragazzini di Lapsus che hanno bucato Uber (2022) -> NO, troppo simile a GTA, almeno tra 2 settimane.
- **17/12 notte: scorta piena fino al 19/12 (6 copioni, 2 per fascia). Stanotte scrivi i 3 copioni per il 20/12 (uno per fascia).** Prossimi dalla coda: storia = epoca diversa da dinosauri (19/12) e anni '30 (18/12), es. Grande Incendio di Londra o antichità; crimine = Banca del Bangladesh 2016, Colonial Pipeline, Bitfinex; relax = epidemia di ballo 1518 (attenzione: ci furono forse morti, verificare), guerra del secchio, imperatore Norton.
- Difetto da correggere nel codice (autocontrollo 17/12): secondi vuoti ai cambi tappa quando gli omini della tappa nuova entrano camminando da fuori o con ritardo (sec 26 e 41 del deepfake); e tappe di 4 s con una sola azione (dare 2 azioni alle tappe con frasi lunghe).
- Oggetti nuovi 17/12: bottiglia, pesce, popcorn; bandiera con testo "croce"/"acero". Trucco per gli zoom stretti: un `taglio` di un altro colore sulla regione di cui si parla (Nord Dakota nel copione dinosauri).
- Difetti visti nel video Lustig (16/12 12:00): nei primi 0,3 s l'oblò dell'entrata inquadra solo il colore del paese (metti omini o oggetto vicino al centro schermo ~[540, 860] nella tappa 0); un fotogramma di solo mare su un cambio di mappa; anni fuori ordine (1935 poi 1934).
- Prossimi dalla coda: storia = Grande Incendio di Londra / Terracotta / Stele di Rosetta (Napoleone basso già fatto); crimine = colpo di Anversa 2003, French Connection; relax = Llívia, guerra del whisky, guerra del secchio.
- Prima di scrivere leggi la sezione "Trappole" in docs/omini.md (verso in gradi, numeri e cartelli in basso).
- **Gio 15/12 notte: TRE FASCE (vedi docs/claude-qui.md, sezione in cima). Stanotte la scorta va rifatta così: 2 copioni `storia` (08:00), 2 `crimine` (12:00), 2 `relax` (17:00) — orari nuovi da 16/12; push e avvio del workflow entro le 05:30, ognuno con `"fascia"` al primo livello. Per il crimine: 3+ fonti, niente violenza esplicita, niente nomi di vivi non condannati. Usa i nuovi omini/oggetti (mafioso, poliziotto, giudice, sirena, giornale, tribunale, animali) e prova a fotogrammi ogni copione.**
- **Gio 15/12 sera: da stanotte copioni omini da 90-110 parole con voce Diego +20% (40-50 s), prima frase di 4-7 parole con la sorpresa o la domanda. Statistiche: usare data/views.json (views vere), non statistiche.json.**

(La sessione notturna aggiorna questo file alla fine; quella dopo parte da qui.)

- 4 video al giorno: Gio l'ha chiesto (15/12 00:50) ed è già preparato nella PR 4 (thread "Pubblicare un video nuovo subito"), in attesa del suo ok. Non toccare il config qui; quando la PR è dentro, la scorta sale a 8 copioni.
- Guardare le prime anteprime di stanotte: Emù (animazione continua nuova), Napoleone (statura), Terracotta, Terra rotonda, Medico egizio. Controllare a 1 fps l'Emù: secondi fermi? cartellini coperti dai sottotitoli (sottotitoli a ~1300 px, pannello fisso a 1500)?
- Controllo automatico dei "secondi fermi": nello script di autocontrollo, confrontare fotogrammi consecutivi e segnalare 3 secondi quasi uguali (la Muraglia del 14/12 ne aveva molti).
- Calendario 1582 (copione del 14/12): ha 8 schede (titolo, contatore, confronto, linea_tempo); se non è ancora uscito, rifarlo con l'animazione "calendario" più presente e al massimo 2 schede.
- Provare due copioni sotto i 45 s (ricerca del 15/12) e confrontare la ritenzione quando ci sono dati.
- Proposta ancora aperta per Gio: togliere "Seguimi per una curiosità al giorno" dalla voce (rompe il loop).
- Prossimi copioni dalla coda: Mansa Musa, Stele di Rosetta, tassa sulla barba di Pietro il Grande. Idee di animazione: "oro" (carovana di Mansa Musa con il prezzo dell'oro che crolla), "stele" (tre scritture che si accendono), "barba" (forbici e gettone della tassa).
- Wikimedia non raggiungibile da qui: i pop-up Hesy-Ra e "Edwin Smith Papyrus plate vi vii" vanno controllati nell'anteprima.
