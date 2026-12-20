# Clipping

Da Gio 20/12 questo repo è il **canale Story time**: pubblica e contiene la skill per fare i video del canale.
I video roblox 3D "In questa città..." li renderizza `DeployGio/blox-serie` sul PC di Gio; clipping li prende e li
pubblica su YouTube e TikTok (Buffer).

## Un video al giorno, alle 12:00
- Skill: `.claude/skills/video-in-questa-citta/SKILL.md` (come rifare un video tipo Pallone01).
- Lista: `data/lista.json` + workflow **Lista video roblox** (`lista.yml`): `aggiungi` mette un video alle 12:00
  del primo giorno libero; il giro ogni 20 minuti chiede il render al PC e pubblica all'orario.
- Orario in `config.yaml` → `video.orari` (oggi solo `"12:00"`).
- Video mp4 già pronto: **Carica un file dal ramo** (`carica-file.yml`).

## Pubblicare un video
Actions > **Chiedi un video a blox** > Run workflow: composizione (es. `Serie`), episodio, titolo,
descrizione, tag, ora (vuoto = subito, oppure `AAAA-MM-GG HH:MM` di Zurigo), copertina (percorso in blox-serie).
1. clipping lancia "Render video" in blox-serie sul PC (il PC deve essere acceso);
2. aspetta il render (max 150 minuti), scarica il .mp4 e la copertina;
3. lo carica su YouTube e lo segna in `data/storico.json`.
Con `run` = ID di un render già fatto in blox-serie salta il render e pubblica quello.

## Secrets
- `BLOX_TOKEN`: token GitHub fine-grained solo per blox-serie (Actions: Read and write, Contents: Read).
- `YT_CLIENT_ID`, `YT_CLIENT_SECRET`, `YT_REFRESH_TOKEN` (oppure `data/yt_token.enc`).
- `collega-youtube.yml` + `scripts/`: per ricollegare il canale se il token scade.

Il codice vecchio (Storia automatico, TikTok, statistiche) è nella storia git.
