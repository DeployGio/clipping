"""Annulla l'uscita programmata di un video: su YouTube lo lascia PRIVATO senza orario (non lo cancella),
e su TikTok toglie da Buffer i post programmati che hanno quel titolo.
  python -m clipping.annulla --video-id ID --titolo "..."
"""
from __future__ import annotations

import argparse
import json

from googleapiclient.discovery import build

from .config import DATA
from .youtube import credentials


def youtube_privato(video_id: str) -> None:
    yt = build("youtube", "v3", credentials=credentials(), cache_discovery=False)
    yt.videos().update(part="status", body={"id": video_id, "status": {"privacyStatus": "private", "selfDeclaredMadeForKids": False}}).execute()
    st = yt.videos().list(part="status", id=video_id).execute()["items"][0]["status"]
    print("YouTube:", st.get("privacyStatus"), "publishAt:", st.get("publishAt"))


def tiktok_togli(titolo: str) -> None:
    from . import tiktok
    org = tiktok.organizzazione()
    q = ("query { posts(input: {organizationId: %s, filter: {status: [scheduled]}}, first: 50) "
         "{ edges { node { id text dueAt } } } }") % json.dumps(org)
    try:
        posts = [e["node"] for e in tiktok._gql(q)["posts"]["edges"]]
    except Exception:
        # schema diverso: stampa come è fatta la query posts, per correggere
        t = tiktok._gql('query { __type(name: "Query") { fields { name args { name type { name kind ofType { name } } } } } }')
        print("Buffer Query.posts:", [f for f in t["__type"]["fields"] if f["name"] in ("posts", "post")])
        raise
    for p in posts:
        if titolo.split(" ")[0:4] == (p.get("text") or "").split(" ")[0:4]:
            r = tiktok._gql("mutation { deletePost(input: {id: %s}) { __typename } }" % json.dumps(p["id"]))
            print("Buffer: tolto", p["id"], p.get("dueAt"), r)
    if not posts:
        print("Buffer: nessun post programmato")


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--video-id", required=True)
    ap.add_argument("--titolo", default="")
    a = ap.parse_args()
    fallito = False
    try:
        youtube_privato(a.video_id)
    except Exception as e:  # noqa: BLE001  (il token di solo caricamento non basta: va fatto da YouTube Studio)
        print("YouTube: non riuscito:", str(e)[:300])
        fallito = True
    if a.titolo:
        try:
            tiktok_togli(a.titolo)
        except Exception as e:  # noqa: BLE001
            print("Buffer: non riuscito:", e)
            fallito = True
    # segna nella lista che non esce
    p = DATA / "lista.json"
    if p.exists():
        lista = json.loads(p.read_text(encoding="utf-8"))
        for v in lista:
            if v.get("video_id") == a.video_id:
                v["stato"], v["nota"] = "annullato", "privato su YouTube, tolto da Buffer"
        p.write_text(json.dumps(lista, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    if fallito:
        raise SystemExit(1)


if __name__ == "__main__":
    main()
