# Lavoro per la prossima notte

(La sessione notturna aggiorna questo file alla fine; quella dopo parte da qui.)

- Primo compito: autocontrollo del video dei samurai (passo 2 di claude-qui.md, 1 fotogramma al secondo dalla release "anteprime"), voti per secondo, correggere le scene piatte.
- Gio (14/12 mattina): "ci siamo quasi" ma vuole animazioni più dettagliate in OGNI video. Nei copioni nuovi: al massimo 2 schede (titolo/contatore/confronto/linea_tempo) per video, il resto animazione a tappe della storia, mappe e pop-up. Corona solo per re e regine europei (rifatta in Remotion).
- Guardare le anteprime dei primi video con le animazioni nuove (schieramento, statua, elmo) e correggere quello che non va
  (tempi delle tappe, scritte coperte dai sottotitoli, ritmo). Poi le altre tre (ingranaggi, macchina_analitica, calendario).
- macchina_analitica: schede perforate più grandi e più visibili; ingranaggi tappa 1: il blocco corroso si vede poco dietro la scansione.
- Animazione "dettaglio": la didascalia piccola si sovrappone alla scritta della foto; spostarla sotto la foto.
- "mappa_immagine": preferire foto in bianco e nero / prima del 1950 (Harvard aveva preso una foto moderna a colori).
- Intestazione fissa con barra di avanzamento (come nel modello "ancêtres"): provarla in `video/src/Short.tsx`.
- Proposta a Gio nel rapporto del 14/12: togliere "Seguimi per una curiosità al giorno" dalla voce (rompe il loop). Se Gio dice sì:
  config `cta_finale`, controllo nel validatore e prompt di `write()`.
- Prossimi copioni dalla coda: Napoleone non era basso, Oxford più antica degli Aztechi, Guerra degli Emù. Idee di animazione a tappe:
  "metro" (statura in pollici francesi vs inglesi), "linea dei secoli" a confronto, "emù" che corrono e mitragliatrici.
- Usare "giro" quando la storia tocca più paesi e provare passaggi senza stacco (zoom dentro una foto che diventa la scena dopo).
