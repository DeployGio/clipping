# Clipping

Canale YouTube Shorts "faceless" completamente automatico.

Ogni giorno GitHub Actions:
1. prende un argomento dalla coda (`data/argomenti.json`), e se la coda è corta ne fa generare altri a Claude evitando quelli già usati (`data/storico.json`);
2. scrive il copione con Claude (aggancio iniziale, scene, titolo, descrizione, tag);
3. controlla i fatti con una seconda passata di Claude con ricerca web e corregge o scarta;
4. genera la voce (Kokoro gratis, oppure ElevenLabs) e i tempi di ogni parola;
5. scarica clip gratuite da Pixabay (o Pexels), monta in 9:16 con ffmpeg, aggiunge sottotitoli animati e musica;
6. carica su YouTube con orario di pubblicazione programmato;
7. salva storico e coda nel repo.

Ogni lunedì un secondo workflow legge le statistiche di YouTube Analytics e riscrive `data/regole.md`, le regole di stile usate per i copioni successivi. Il report finisce in `data/report/`.

## Comandi principali

| Cosa | Dove |
|---|---|
| **Fermare tutto** | `config.yaml` → `attivo: false` |
| Generare senza caricare | `config.yaml` → `solo_test: true`, oppure Actions → "Video giornaliero" → Run workflow → spunta "Solo test" |
| Nicchia, tono, durata, voce, orari, video al giorno | `config.yaml` |
| Aggiungere argomenti a mano | `data/argomenti.json` |
| Regole di stile | `data/regole.md` |
| Musica | file mp3 in `music/` |
| Video generati | Actions → esecuzione → Artifacts (7 giorni) |

## Secrets da impostare (Settings → Secrets and variables → Actions)

| Nome | Da dove |
|---|---|
| `ANTHROPIC_API_KEY` | console.anthropic.com → API Keys |
| `PIXABAY_API_KEY` | pixabay.com/api/docs (dopo l'accesso) |
| `PEXELS_API_KEY` | opzionale, se `clip.fonte: pexels` |
| `ELEVENLABS_API_KEY` | solo se `voce.motore: elevenlabs` |
| `YT_CLIENT_ID`, `YT_CLIENT_SECRET`, `YT_REFRESH_TOKEN` | `python scripts/ottieni_refresh_token.py` (vedi sotto) |

## Autorizzazione YouTube (una volta)

1. Google Cloud Console → nuovo progetto → abilita **YouTube Data API v3** e **YouTube Analytics API**.
2. Schermata consenso OAuth: tipo "Esterno", aggiungi la tua email come utente di test, poi **Pubblica l'app** (in modalità "Test" il token scade dopo 7 giorni).
3. Credenziali → Crea ID client OAuth → tipo **App desktop** → scarica il JSON come `scripts/client_secret.json`.
4. Sul tuo computer: `pip install google-auth-oauthlib` e `python scripts/ottieni_refresh_token.py`, accedi con l'account del canale, copia i tre valori nei Secrets.

**Importante:** i progetti API non verificati caricano i video solo come *privati*. Per la pubblicazione automatica pubblica serve l'audit gratuito di Google: modulo https://support.google.com/youtube/contact/yt_api_form . Finché non è approvato, i video arrivano privati e vanno resi pubblici a mano da YouTube Studio.

## Test in locale

```bash
sudo apt install ffmpeg espeak-ng
pip install -r requirements.txt
export ANTHROPIC_API_KEY=... PIXABAY_API_KEY=...
python -m clipping.main --no-upload --n 1
```
