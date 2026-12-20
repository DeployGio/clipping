# Formato del canale: "In questa città..."

Modello: **Pallone01** ("la testa a palloncino", il video andato virale). Codice: blox-serie
`progetti/serie/src/pallone/` + `story/pallone01.txt`. Altri esempi dello stesso formato: Ritardo01 (il secondo uscito), Nuvola01 (prova 20/12), Cappello01.
Ogni video nuovo deve uscire come Pallone01: stessa grafica, stesso ritmo, stessa struttura. Cambia solo l'idea.

## Struttura della storia (~50 s, 15-18 frasi corte)
1. **Gancio (0-4 s)**: "In questa città, ogni volta che [azione normale], [effetto fisico assurdo e visibile]."
   L'effetto si vede subito sul primo personaggio.
2. **Escalation (3 esempi)**: piccolo -> medio -> enorme e ridicolo (es. testa un po' grande -> entra in casa di lato
   -> il sindaco legato a un lampione). Ogni esempio = una scena, una frase.
3. **Conseguenza sulla città**: "Per questo, qui, nessuno..." + 3 scene veloci di vita quotidiana (dentista, capo,
   torta della zia) con la stessa battuta che ritorna.
4. **L'eccezione**: "Tranne [un personaggio]" (la nonna): l'unico che fa il contrario, e mostra il lato bello.
5. **Frase saggia** detta dall'eccezione, breve e citabile.
6. **Svolta del protagonista** (bambino, prima persona): fa anche lui la cosa vietata, con una pausa di 0.9 s prima.
7. **Chiusura**: una frase calda + domanda diretta allo spettatore ("E tu, quante volte hai detto no oggi?").

## Grafica e regia (dal template hat-town, MIT)
- Un solo mondo three.js (piazza della città + pochi interni), personaggi a blocchi con facce disegnate (`chars.ts`),
  stile toon a due toni con contorni neri, cielo chiaro con nebbia, ombre morbide.
- La voce è l'orologio: ogni stacco e ogni effetto è agganciato all'inizio di una parola (json dei tempi).
- Camera: passaggi morbidi tra chiavi, ogni inquadratura si avvicina piano, scossoni sugli impatti; un flash bianco
  sul momento clou. Una scena = 1-2 inquadrature.
- Sottotitoli: 3 parole alla volta, maiuscolo, bianco con bordo nero spesso, parola detta in giallo `#ffd21f`, y=1330.
- Audio: voce del Palloncino (Edge TTS, `scripts/tts_pilota.py`, narratore DiegoNeural veloce), effetti sonori per ogni impatto, musica di sottofondo SEMPRE
  `audio/in_this_town.mp3` ("In this town", scelta di Gio 20/12) abbassata sotto la voce (`scripts/sfx_citta.py`);
  fade nero finale. 1080x1920, 30 fps.

## Idee: cosa funziona
- Regola della città semplice da capire in 1 frase, legata a qualcosa che tutti fanno ogni giorno (dire no, mentire,
  pensare, arrabbiarsi...). L'effetto deve essere **fisico e disegnabile** (testa che si gonfia, scritta sul cappello).
- Personaggi ricorrenti: nonna, bambino narratore, sindaco, vicino, mamma.
- Morale positiva alla fine, mai cattiva.
- Mai ripetere una regola già usata (vedi `data/storico.json`).
