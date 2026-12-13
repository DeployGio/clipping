"""Campioni di voce gratis (Edge TTS) sullo stesso testo, per scegliere la voce senza toccare la pipeline.
Esce in prove_voci/*.mp3."""
import asyncio, pathlib, edge_tts

TESTO = ("Napoleone ha battuto mezza Europa. Ma un giorno... ha perso contro dei conigli. "
         "Luglio 1807: per festeggiare la pace, il maresciallo Berthier organizza una caccia. "
         "Solo che compra conigli d'allevamento. E quando aprono le gabbie... "
         "i conigli corrono tutti verso Napoleone. Pensavano che portasse da mangiare!")
# versione "umana": frasi spezzate, pause, una domanda, come uno che racconta a un amico
UMANO = ("Sai chi ha battuto mezza Europa? Napoleone. Eppure, un giorno... ha perso. Contro dei conigli. "
         "Luglio 1807. Per festeggiare la pace, il maresciallo Berthier organizza una caccia. "
         "Solo che... i conigli li compra da un allevamento. Aprono le gabbie, e... "
         "corrono tutti verso Napoleone. Sì, proprio verso di lui! Pensavano che portasse da mangiare.")
OUT = pathlib.Path("prove_voci"); OUT.mkdir(exist_ok=True)

async def one(voice, text, rate, pitch, name):
    await edge_tts.Communicate(text, voice, rate=rate, pitch=pitch).save(str(OUT / f"{name}.mp3"))
    print("ok", name)

async def main():
    voices = [v["ShortName"] for v in await edge_tts.list_voices() if v["Locale"] == "it-IT"]
    # voci "multilingue" di altri paesi: leggono anche l'italiano, spesso più espressive
    multi = [v["ShortName"] for v in await edge_tts.list_voices() if "Multilingual" in v["ShortName"] and v["Locale"] != "it-IT"]
    print("Voci italiane:", voices, "multilingue:", multi)
    jobs = []
    for v in voices:
        short = v.replace("it-IT-", "").replace("Neural", "")
        jobs.append(one(v, TESTO, "+5%", "+0Hz", f"{short}-normale"))
        jobs.append(one(v, UMANO, "+0%", "-2Hz", f"{short}-umana"))
    for v in multi:
        jobs.append(one(v, UMANO, "+0%", "+0Hz", "multi-" + v.replace("Neural", "") + "-umana"))
    for j in jobs:
        try:
            await j
        except Exception as e:
            print("errore", e)

asyncio.run(main())
