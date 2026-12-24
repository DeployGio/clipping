# Clipping

Da Gio 20/12 questo repo è il **canale Story time**: pubblica e contiene la skill per fare i video del canale.
I video roblox 3D "In questa città..." li renderizza `DeployGio/Motore-3D` (ex blox-serie) sul PC di Gio; clipping li prende e li
pubblica su YouTube e TikTok (Buffer).

## Niente automatico (Gio 21/12)
Nessun video del giorno e nessuna uscita fissa: Gio gestisce il canale a mano. I video si fanno quando li chiede
nella discussione "Clipping" e si pubblicano solo col suo sì.
- Skill: `.claude/skills/video-in-questa-citta/SKILL.md` (come rifare un video tipo Pallone01).
- Lista: `data/lista.json` + workflow **Lista video roblox** (`lista.yml`): `aggiungi` mette un video in lista
  (all'`ora` data, se no il primo 12:00 libero); il giro parte SOLO a mano, chiede il render al PC e pubblica all'orario.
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

Il codice vecchio (Storia automatico, statistiche) è nella storia git.

## File che fanno partire un invio (regola 21/12, dopo i doppioni su TikTok)
`da-caricare/carica.json` (carica su YouTube + TikTok), `tiktok-adesso.json`, `annulla/richiesta.json`, `anteprima/run.txt`.
- Partono solo quando il file viene AGGIUNTO o CAMBIATO in un ramo che esiste già; un ramo nuovo non fa partire niente.
- Se il file manca non succede niente (anche cancellarlo è sicuro).
- **Il video NON si mette in questo repo** (Gio 24/12: è pubblico, lo vedrebbero tutti prima dell'uscita). mp4 e copertina vanno in un ramo
  di `DeployGio/Motore-3D` (privato), cartella `da-pubblicare/`, e in `carica.json` / `tiktok-adesso.json` si scrive
  `"file": "3d:<ramo di Motore-3D>:da-pubblicare/<nome>.mp4"` (uguale per `copertina`). Lo scarica `clipping/prendi.py`.
- Dopo ogni invio il file va CANCELLATO nel commit successivo, e non deve mai arrivare su main: su main non ci sono file di invio.
