"""Prévient quand une nouvelle version est sortie, si le joueur l'a demandé : une question par jour à GitHub, sans rien télécharger."""
import json, re, threading, time, urllib.request

import donnees
from chemins import VERSION

ADRESSE = "https://api.github.com/repos/Rj45n/-verse-console/releases/latest"
JOUR = 86400
verrou = threading.Lock()


def rang(v):
    m = re.fullmatch(r"v?(\d{1,4})\.(\d{1,4})\.(\d{1,4})", str(v))
    return tuple(map(int, m.groups())) if m else (0, 0, 0)


def demander():
    req = urllib.request.Request(ADRESSE, headers={"User-Agent": "console-locale/1.0", "Accept": "application/vnd.github+json"})
    with urllib.request.urlopen(req, timeout=6) as r:
        return json.loads(r.read(2_000_000))["tag_name"]


def garder(d):
    try:
        donnees.DOSSIER.mkdir(parents=True, exist_ok=True)
        (donnees.DOSSIER / "nouveautes.json").write_text(json.dumps(d), "utf-8")
    except OSError:
        pass


def etat(choix=None):
    """choix : None tant que le joueur n'a pas répondu. neuve : numéro d'une version plus récente, ou vide."""
    with verrou:
        d = donnees.lire("nouveautes.json", {})
        d = d if isinstance(d, dict) else {}
        if choix is not None:
            d["choix"] = bool(choix)
            garder(d)
        if d.get("choix") and not 0 <= time.time() - d.get("vu", 0) < JOUR:
            d["vu"] = int(time.time())  # même en cas d'échec : pas plus d'une demande par jour
            try:
                d["version"] = ".".join(map(str, rang(demander())))
            except (OSError, ValueError, KeyError, TypeError):
                pass
            garder(d)
        neuve = d.get("version", "")
        return {"version": VERSION, "choix": d.get("choix"), "neuve": neuve if d.get("choix") and rang(neuve) > rang(VERSION) else ""}
