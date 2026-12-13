"""Riferimenti da YouTube (gratis, 0 crediti Claude): per i prossimi copioni pronti cerca gli Shorts più visti
sullo stesso argomento e salva titolo, visualizzazioni, durata e un foglio con copertina + 3 fotogrammi
in data/riferimenti/. La sessione notturna "Claude qui" li guarda e applica UNA cosa che il reel fa meglio
(Gio, 13/12). Costo quota YouTube: ~101 unità per argomento, massimo 3 argomenti per partenza."""
from __future__ import annotations
import io, json, re
import requests
from PIL import Image
from googleapiclient.discovery import build
from .config import DATA
from .youtube import credentials

DIR = DATA / "riferimenti"
INDEX = DIR / "indice.json"


def _iso_s(d: str) -> int:
    m = re.match(r"PT(?:(\d+)M)?(?:(\d+)S)?", d or "")
    return int(m.group(1) or 0) * 60 + int(m.group(2) or 0) if m else 0


def _sheet(vid: str, out):
    ims = []
    for n in ("oardefault", "hq1", "hq2", "hq3"):
        try:
            r = requests.get(f"https://i.ytimg.com/vi/{vid}/{n}.jpg", timeout=20)
            if r.ok:
                im = Image.open(io.BytesIO(r.content)).convert("RGB")
                ims.append(im.resize((int(im.width * 360 / im.height), 360)))
        except Exception:
            pass
    if not ims:
        return False
    sheet = Image.new("RGB", (sum(i.width for i in ims), 360))
    x = 0
    for i in ims:
        sheet.paste(i, (x, 0)); x += i.width
    sheet.save(out, quality=80)
    return True


def update(max_topics: int = 3, extra: str = "") -> int:
    DIR.mkdir(parents=True, exist_ok=True)
    index = json.loads(INDEX.read_text(encoding="utf-8")) if INDEX.exists() else {}
    todo = []
    for f in sorted((DATA / "copioni_pronti").glob("*.json")):
        d = json.loads(f.read_text(encoding="utf-8"))
        arg = d.get("argomento") or d.get("copione", {}).get("titolo")
        if arg and arg not in index:
            todo.append((f.stem, arg, d.get("copione", {}).get("titolo", "")))
    if extra and extra not in index:
        todo.insert(0, ("prova-" + re.sub(r"\W+", "-", extra.lower())[:30], extra, extra))
    if not todo:
        return 0
    yt = build("youtube", "v3", credentials=credentials(), cache_discovery=False)
    done = 0
    for stem, arg, title in todo[:max_topics]:
        q = " ".join(re.findall(r"\w+", title or arg)[:8]) + " #shorts"
        res = yt.search().list(part="id", q=q, type="video", videoDuration="short", maxResults=10,
                               order="relevance").execute()
        ids = [i["id"]["videoId"] for i in res.get("items", [])]
        vids = yt.videos().list(part="snippet,statistics,contentDetails", id=",".join(ids)).execute().get("items", []) if ids else []
        vids.sort(key=lambda v: -int(v.get("statistics", {}).get("viewCount", 0)))
        refs = []
        for v in vids[:3]:
            vid = v["id"]
            img = DIR / f"{stem[:40]}-{vid}.jpg"
            ok = _sheet(vid, img)
            refs.append({"id": vid, "url": f"https://youtube.com/shorts/{vid}", "titolo": v["snippet"]["title"],
                         "canale": v["snippet"]["channelTitle"], "lingua": v["snippet"].get("defaultAudioLanguage"),
                         "visualizzazioni": int(v["statistics"].get("viewCount", 0)),
                         "like": int(v["statistics"].get("likeCount", 0) or 0),
                         "durata_s": _iso_s(v["contentDetails"]["duration"]),
                         "descrizione": v["snippet"]["description"][:300],
                         "foglio": img.name if ok else None})
        index[arg] = {"copione": stem, "ricerca": q, "riferimenti": refs}
        print(f"Riferimenti per '{title or arg}': {[r['visualizzazioni'] for r in refs]}")
        done += 1
    INDEX.write_text(json.dumps(index, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    return done


if __name__ == "__main__":
    import sys
    update(extra=" ".join(sys.argv[1:]))
