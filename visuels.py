"""Télécharge une fois pour toutes les images libres (CC BY-SA, CC BY, CC0) listées dans web/visuels.json.

Toute la bibliothèque est prise d'un bloc : le wiki n'apprend donc jamais ce que vous pilotez ou portez.
Relancez ce script pour reprendre un téléchargement interrompu.
"""
import json, sys, threading, time, urllib.error, urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from urllib.parse import quote, urlsplit

from chemins import DONNEES, ICI

INDEX, DOSSIER = ICI / "web" / "visuels.json", DONNEES / "visuels"
avance = {"en_cours": False, "echecs": 0}
verrou = threading.Lock()
pause = 0.0


def genre(b):
    """Type réel du fichier d'après ses premiers octets, ou None si ce n'est pas une image."""
    if b[:4] == b"RIFF" and b[8:12] == b"WEBP":
        return "image/webp"
    if b[:8] == b"\x89PNG\r\n\x1a\n":
        return "image/png"
    if b[:3] == b"\xff\xd8\xff":
        return "image/jpeg"


def prendre(cle, adresse):
    global pause
    cible = DOSSIER / cle
    if cible.exists():
        return True
    if urlsplit(adresse).scheme != "https" or urlsplit(adresse).hostname != "media.starcitizen.tools":
        return False
    demande = urllib.request.Request(quote(adresse, safe=":/?=&%"), headers={"User-Agent": "console-locale/1.0"})
    for _ in range(5):
        time.sleep(max(0, pause - time.time()) + 0.1)
        try:
            with urllib.request.urlopen(demande, timeout=30) as r:
                corps = r.read(4_000_001)
        except urllib.error.HTTPError as e:
            if e.code not in (429, 503):
                return False
            attente = e.headers.get("Retry-After") or "10"
            pause = time.time() + min(int(attente) if attente.isdigit() else 10, 60)
            continue
        except OSError:
            continue
        if len(corps) > 4_000_000 or not genre(corps):
            return False
        provisoire = cible.with_suffix(".part")
        provisoire.write_bytes(corps)
        provisoire.replace(cible)
        return True
    return False


def etat():
    try:
        images = json.loads(INDEX.read_text("utf-8"))["images"]
        total, la = len(images), sum(f.name in images for f in DOSSIER.iterdir()) if DOSSIER.is_dir() else 0
    except (OSError, ValueError):
        total = la = 0
    return {**avance, "total": total, "presentes": la}


def lancer():
    """Téléchargement en arrière-plan, sur demande du joueur."""
    def tache():
        try:
            avance["echecs"] = main()
        finally:
            avance["en_cours"] = False
    with verrou:
        if not avance["en_cours"]:
            avance["en_cours"] = True
            threading.Thread(target=tache, daemon=True).start()
    return etat()


def main():
    DOSSIER.mkdir(exist_ok=True)
    index = json.loads(INDEX.read_text("utf-8"))
    # les vaisseaux d'abord
    ordre = list(dict.fromkeys([i for v in index["vaisseaux"].values() for i in v.values()] + list(index["images"])))
    faits = rates = 0
    with ThreadPoolExecutor(3) as groupe:
        for ok in groupe.map(lambda c: prendre(c, index["images"][c][0]), ordre):
            faits, rates = faits + ok, rates + (not ok)
            if (faits + rates) % 100 == 0:
                print(f"{faits + rates} / {len(ordre)}", flush=True)
    print(f"{faits} images prêtes, {rates} échecs.")
    return rates


if __name__ == "__main__":
    sys.exit(bool(main()))
