"""Visual animati fatti col codice (gratis): mappe, orologi, titoli e immagini d'epoca
da Wikimedia Commons con movimento lento stile documentario.

Ogni funzione crea un mp4 1080x1920 della durata richiesta. Le scene del copione possono
avere un campo "visual", ad esempio:
  {"tipo": "mappa", "lon": 39.2, "lat": -6.16, "etichetta": "ZANZIBAR"}
  {"tipo": "orologio", "da": "09:00", "a": "09:40", "titolo": "38 MINUTI"}
  {"tipo": "titolo", "righe": ["AGOSTO", "1896"], "sotto": "Africa orientale"}
  {"tipo": "dipinto", "cerca": "Bombardment of Zanzibar 1896", "didascalia": "..."}
"""
from __future__ import annotations

import io
import json
import math
import random
import subprocess
from pathlib import Path

import requests
from PIL import Image, ImageDraw, ImageFilter, ImageFont, ImageOps

from .config import DATA, FONTS

W, H, FPS = 1080, 1920, 30
UA = {"User-Agent": "clipping-shorts-bot/1.0 (educational history shorts)"}
INK = (245, 233, 210)
GOLD = (232, 178, 74)
RED = (214, 58, 46)
SEA = (14, 27, 42)
LAND = (196, 164, 108)
LAND_EDGE = (120, 92, 52)


def _font(size: int) -> ImageFont.FreeTypeFont:
    f = list(FONTS.glob("*.ttf"))
    return ImageFont.truetype(str(f[0]), size) if f else ImageFont.load_default()


def _ease(x: float) -> float:
    x = max(0.0, min(1.0, x))
    return x * x * (3 - 2 * x)


class _Writer:
    """Riceve fotogrammi PIL e li passa a ffmpeg."""

    def __init__(self, path: Path):
        self.p = subprocess.Popen(
            ["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}",
             "-r", str(FPS), "-i", "-", "-c:v", "libx264", "-preset", "veryfast", "-crf", "18",
             "-pix_fmt", "yuv420p", str(path)], stdin=subprocess.PIPE)

    def add(self, img: Image.Image) -> None:
        self.p.stdin.write(img.convert("RGB").tobytes())

    def close(self) -> None:
        self.p.stdin.close()
        if self.p.wait() != 0:
            raise RuntimeError("ffmpeg non è riuscito a creare l'animazione")


def _grain_bg(seed: int = 0) -> Image.Image:
    """Sfondo scuro con vignetta e grana, stile documentario."""
    rnd = random.Random(seed)
    base = Image.new("RGB", (W // 4, H // 4), (24, 20, 17))
    d = ImageDraw.Draw(base)
    for _ in range(900):
        x, y = rnd.randrange(W // 4), rnd.randrange(H // 4)
        c = rnd.randrange(18, 40)
        d.point((x, y), (c + 6, c, c - 6))
    base = base.resize((W, H), Image.BICUBIC).filter(ImageFilter.GaussianBlur(3))
    return _vignette(base)


def _vignette(img: Image.Image, strength: float = 0.75) -> Image.Image:
    mask = Image.new("L", (W // 8, H // 8), 0)
    md = ImageDraw.Draw(mask)
    md.ellipse((-W // 16, -H // 32, W // 8 + W // 16, H // 8 + H // 32), fill=255)
    mask = mask.filter(ImageFilter.GaussianBlur(18)).resize((W, H), Image.BICUBIC)
    dark = Image.new("RGB", (W, H), (0, 0, 0))
    return Image.composite(img, Image.blend(img, dark, strength), mask)


def _text_center(d: ImageDraw.ImageDraw, y: int, text: str, font, fill, alpha: float = 1.0,
                 stroke: int = 0) -> None:
    bbox = d.textbbox((0, 0), text, font=font, stroke_width=stroke)
    x = (W - (bbox[2] - bbox[0])) // 2
    col = tuple(int(c * alpha) for c in fill)
    d.text((x, y), text, font=font, fill=col, stroke_width=stroke, stroke_fill=(0, 0, 0))


# ------------------------------------------------------------------ titolo

def title(path: Path, dur: float, righe: list[str], sotto: str = "", seed: int = 0) -> Path:
    bg = _grain_bg(seed)
    big = _font(150 if max(len(r) for r in righe) <= 9 else 110)
    small = _font(52)
    w = _Writer(path)
    n = int(dur * FPS)
    for f in range(n):
        t = f / FPS
        img = bg.copy()
        d = ImageDraw.Draw(img)
        y0 = 520 - 90 * (len(righe) - 1)
        for i, r in enumerate(righe):
            a = _ease((t - 0.25 * i) / 0.5)
            dy = int(40 * (1 - a))
            _text_center(d, y0 + i * 180 + dy, r, big, GOLD if i == len(righe) - 1 else INK, a)
        if sotto:
            a = _ease((t - 0.25 * len(righe)) / 0.5)
            _text_center(d, y0 + len(righe) * 180 + 30, sotto, small, INK, a * 0.85)
            lw = int(260 * a)
            d.line((W // 2 - lw, y0 + len(righe) * 180 + 5, W // 2 + lw, y0 + len(righe) * 180 + 5),
                   fill=GOLD, width=4)
        w.add(img)
    w.close()
    return path


# ------------------------------------------------------------------ orologio

def clock(path: Path, dur: float, da: str = "09:00", a: str = "09:40", titolo: str = "") -> Path:
    h0, m0 = map(int, da.split(":"))
    h1, m1 = map(int, a.split(":"))
    start, end = h0 * 60 + m0, h1 * 60 + m1
    bg = _grain_bg(3)
    digital = _font(140)
    tfont = _font(88)
    cx, cy, R = W // 2, 800, 300
    w = _Writer(path)
    n = int(dur * FPS)
    for f in range(n):
        p = _ease(f / max(n * 0.8, 1))
        mins = start + (end - start) * p
        img = bg.copy()
        d = ImageDraw.Draw(img)
        if titolo:
            _text_center(d, 120, titolo, tfont, GOLD, _ease(f / 12))
        d.ellipse((cx - R, cy - R, cx + R, cy + R), fill=(236, 224, 196), outline=GOLD, width=14)
        # spicchio rosso del tempo trascorso
        a0 = (start % 60) * 6 - 90
        a1 = (mins % 60) * 6 - 90 + (360 if mins - start >= 60 else 0)
        if mins > start:
            d.pieslice((cx - R + 20, cy - R + 20, cx + R - 20, cy + R - 20), a0, a1 if a1 > a0 else a1 + 360,
                       fill=(226, 120, 100))
        for k in range(60):
            ang = math.radians(k * 6 - 90)
            r1 = R - (48 if k % 5 == 0 else 28)
            d.line((cx + r1 * math.cos(ang), cy + r1 * math.sin(ang),
                    cx + (R - 16) * math.cos(ang), cy + (R - 16) * math.sin(ang)),
                   fill=(40, 30, 22), width=8 if k % 5 == 0 else 3)
        hh = math.radians(((mins / 60) % 12) * 30 - 90)
        mm = math.radians((mins % 60) * 6 - 90)
        d.line((cx, cy, cx + R * 0.5 * math.cos(hh), cy + R * 0.5 * math.sin(hh)), fill=(30, 22, 16), width=22)
        d.line((cx, cy, cx + R * 0.8 * math.cos(mm), cy + R * 0.8 * math.sin(mm)), fill=(30, 22, 16), width=12)
        d.ellipse((cx - 22, cy - 22, cx + 22, cy + 22), fill=RED)
        hm = int(round(mins))
        _text_center(d, cy - R - 190, f"{hm // 60:02d}:{hm % 60:02d}", digital, INK, stroke=4)
        w.add(img)
    w.close()
    return path


# ------------------------------------------------------------------ mappa

_LAND_CACHE = DATA.parent / ".cache" / "ne_50m_land.geojson"
_LAND_URL = ("https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/"
             "ne_50m_land.geojson")


def _land() -> list[list[tuple[float, float]]]:
    if not _LAND_CACHE.exists():
        _LAND_CACHE.parent.mkdir(parents=True, exist_ok=True)
        r = requests.get(_LAND_URL, timeout=120)
        r.raise_for_status()
        _LAND_CACHE.write_bytes(r.content)
    gj = json.loads(_LAND_CACHE.read_text())
    rings = []
    for feat in gj["features"]:
        g = feat["geometry"]
        polys = g["coordinates"] if g["type"] == "MultiPolygon" else [g["coordinates"]]
        for poly in polys:
            rings.append([tuple(p) for p in poly[0]])
    return rings


def map_zoom(path: Path, dur: float, lon: float, lat: float, etichetta: str,
             span_start: float = 70.0, span_end: float = 4.0) -> Path:
    """Zoom dalla regione al punto, con cerchio pulsante ed etichetta."""
    rings = _land()
    w = _Writer(path)
    n = int(dur * FPS)
    lab = _font(86)
    cy_screen = 760  # il punto sta nella metà alta (sotto ci sono i sottotitoli)
    k_lat = 1 / math.cos(math.radians(lat))
    for f in range(n):
        p = _ease(f / max(n * 0.75, 1))
        span = span_start * (span_end / span_start) ** p  # gradi di longitudine visibili
        scale = W / span
        img = Image.new("RGB", (W, H), SEA)
        d = ImageDraw.Draw(img)
        lon_min, lon_max = lon - span / 2, lon + span / 2
        lat_span = H / scale / k_lat
        lat_top = lat + (cy_screen / H) * lat_span
        lat_bot = lat_top - lat_span
        for ring in rings:
            xs = [q[0] for q in ring]
            ys = [q[1] for q in ring]
            if max(xs) < lon_min or min(xs) > lon_max or max(ys) < lat_bot or min(ys) > lat_top:
                continue
            pts = [((x - lon) * scale + W / 2, cy_screen - (y - lat) * scale * k_lat) for x, y in ring]
            d.polygon(pts, fill=LAND, outline=LAND_EDGE)
        # griglia leggera
        img = _vignette(img, 0.6)
        d = ImageDraw.Draw(img)
        t = f / FPS
        a = _ease((f - n * 0.55) / (FPS * 0.6))
        if a > 0:
            puls = 26 + 18 * (0.5 + 0.5 * math.sin(t * 6))
            d.ellipse((W / 2 - puls - 18, cy_screen - puls - 18, W / 2 + puls + 18, cy_screen + puls + 18),
                      outline=RED, width=6)
            d.ellipse((W / 2 - 16, cy_screen - 16, W / 2 + 16, cy_screen + 16), fill=RED)
            _text_center(d, cy_screen - 220, etichetta, lab, INK, a, stroke=5)
        w.add(img)
    w.close()
    return path


# ------------------------------------------------------------------ dipinti / foto d'epoca

def _year(meta: dict) -> int | None:
    import re
    raw = (meta.get("DateTimeOriginal", {}) or {}).get("value", "")
    m = re.search(r"\b(1[0-9]{3})\b", re.sub(r"<[^>]+>", "", raw))
    return int(m.group(1)) if m else None


def commons_image(query: str, max_year: int = 1950) -> tuple[Image.Image, str] | None:
    """Cerca su Wikimedia Commons un'immagine D'EPOCA (dipinto, incisione, foto storica):
    scarta le foto moderne guardando la data dell'opera."""
    try:
        r = requests.get("https://commons.wikimedia.org/w/api.php", headers=UA, timeout=30, params={
            "action": "query", "format": "json", "generator": "search", "gsrnamespace": 6,
            "gsrsearch": query, "gsrlimit": 12, "prop": "imageinfo",
            "iiprop": "url|size|mime|extmetadata", "iiurlwidth": 1600})
        r.raise_for_status()
        pages = sorted(r.json().get("query", {}).get("pages", {}).values(), key=lambda p: p.get("index", 99))
        for pg in pages:
            ii = (pg.get("imageinfo") or [{}])[0]
            if ii.get("mime") not in ("image/jpeg", "image/png") or ii.get("width", 0) < 700:
                continue
            y = _year(ii.get("extmetadata", {}))
            if y is None or y > max_year:
                continue
            lic = (ii.get("extmetadata", {}).get("LicenseShortName", {}) or {}).get("value", "")
            img = requests.get(ii.get("thumburl") or ii["url"], headers=UA, timeout=60)
            img.raise_for_status()
            return Image.open(io.BytesIO(img.content)).convert("RGB"), f"{pg['title']} ({lic})"
    except Exception as e:
        print(f"Wikimedia Commons: ricerca '{query}' fallita: {e}")
    return None


def painting(path: Path, dur: float, img: Image.Image, didascalia: str = "", seed: int = 0) -> Path:
    """Immagine d'epoca con zoom lento: sfondo sfocato + immagine intera, tono seppia leggero."""
    rnd = random.Random(seed)
    img = ImageOps.autocontrast(img, cutoff=1)
    sep = ImageOps.colorize(ImageOps.grayscale(img), (30, 22, 14), (246, 232, 200))
    img = Image.blend(img, sep, 0.35)
    bg = ImageOps.fit(img, (W, H)).filter(ImageFilter.GaussianBlur(40))
    bg = Image.blend(bg, Image.new("RGB", (W, H), (0, 0, 0)), 0.45)
    # l'immagine occupa tutta la larghezza; se è verticale riempie lo schermo
    fw = W + 60
    fh = int(img.height * fw / img.width)
    if fh > H * 0.9:
        fh = int(H * 0.9)
        fw = int(img.width * fh / img.height)
    fg = img.resize((int(fw * 1.15), int(fh * 1.15)), Image.LANCZOS)
    cap = _font(46)
    zoom_in = rnd.random() < 0.7
    pan = rnd.choice([-1, 1]) * 30
    w = _Writer(path)
    n = int(dur * FPS)
    for f in range(n):
        p = f / max(n - 1, 1)
        z = 1.0 + 0.12 * (p if zoom_in else 1 - p)
        cw, ch = int(fw * z), int(fh * z)
        frame = bg.copy()
        piece = fg.resize((cw, ch), Image.BILINEAR)
        x = (W - cw) // 2 + int(pan * (p - 0.5))
        y = int(H * 0.40 - ch / 2) if fh < H * 0.7 else (H - ch) // 2
        frame.paste(piece, (x, y))
        frame = _vignette(frame, 0.55)
        if didascalia:
            d = ImageDraw.Draw(frame)
            _text_center(d, max(y - 90, 140), didascalia, cap, GOLD, _ease(f / 15), stroke=3)
        w.add(frame)
    w.close()
    return path


# ------------------------------------------------------------------ dispatcher

def make(visual: dict, path: Path, dur: float, seed: int = 0) -> tuple[Path, str] | None:
    """Crea il visual di una scena. Restituisce (percorso, crediti) oppure None se non riesce."""
    tipo = visual.get("tipo")
    try:
        if tipo == "titolo":
            return title(path, dur, visual["righe"], visual.get("sotto", ""), seed), ""
        if tipo == "orologio":
            return clock(path, dur, visual.get("da", "09:00"), visual.get("a", "09:40"), visual.get("titolo", "")), ""
        if tipo == "mappa":
            return map_zoom(path, dur, visual["lon"], visual["lat"], visual.get("etichetta", ""),
                            visual.get("ampiezza_iniziale", 70.0), visual.get("ampiezza_finale", 4.0)), \
                "Mappa: Natural Earth (pubblico dominio)"
        if tipo == "dipinto":
            for q in [visual["cerca"]] + visual.get("alternative", []):
                found = commons_image(q)
                if found:
                    return painting(path, dur, found[0], visual.get("didascalia", ""), seed), \
                        f"Immagine: Wikimedia Commons, {found[1]}"
            if visual.get("riserva"):
                return make(visual["riserva"], path, dur, seed)
    except Exception as e:
        print(f"Visual '{tipo}' non riuscito: {e}")
    return None
