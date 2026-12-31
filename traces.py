"""Journal technique : ce que fait la console, pour comprendre un bug. Reste sur ce PC.

Jamais de phrase secrète, de clé, de solde ni de lieu ; le pseudo et le dossier personnel sont remplacés.
"""
import logging, logging.handlers, re, threading, time
from collections import deque
from pathlib import Path

MEMOIRE, verrou = deque(maxlen=500), threading.Lock()
_journal = logging.getLogger("console")
_journal.setLevel(logging.INFO)
_journal.propagate = False
_caches, _vu, _recentes = {}, None, deque(maxlen=60)


def ouvrir(dossier, bavard=False):
    """Fichier limité à deux fois 300 Ko. dossier=None : mémoire seulement (démo, tests)."""
    f = logging.Formatter("%(message)s")
    sorties = [logging.StreamHandler()] if bavard else []
    if dossier:
        try:
            sorties.append(logging.handlers.RotatingFileHandler(Path(dossier) / "journal.log", maxBytes=300_000, backupCount=1, encoding="utf-8"))
        except OSError:
            pass  # dossier protégé : la mémoire suffit
    for s in sorties:
        s.setFormatter(f)
        _journal.addHandler(s)


def cacher(texte, remplacant):
    if texte and len(texte) > 2:
        _caches[texte] = remplacant


for _maison in (str(Path.home()), Path.home().as_posix()):
    cacher(_maison, "%USERPROFILE%")


def masquer(texte):
    for a, b in list(_caches.items()):
        texte = re.sub(re.escape(a), lambda _: b, texte, flags=re.I)
    return texte


def noter(source, texte):
    texte = masquer(re.sub(r"[\x00-\x1f\x7f]+", " ", str(texte))[:600])
    ligne = f"{time.strftime('%Y-%m-%d %H:%M:%S')} {source:<9} {texte[:400]}"
    with verrou:
        MEMOIRE.append(ligne)
        try:
            _journal.info(ligne)
        except (OSError, ValueError):
            pass


def page(texte, appareil):
    """Ligne envoyée par une page. Au plus 60 par minute : une erreur en boucle ne doit pas remplir le journal."""
    m = time.monotonic()
    with verrou:
        if len(_recentes) == _recentes.maxlen and m - _recentes[0] < 60:
            return
        _recentes.append(m)
    noter(appareil, str(texte)[:400])


def trame(t):
    """Note les changements d'état utiles au diagnostic, une seule fois chacun."""
    global _vu
    acteur, v = t.get("actor", {}).get("state", {}), t.get("vehicle", {}).get("state", {})
    cacher(acteur.get("player_name"), "[pseudo]")
    vol = v.get("flight", {})
    bout = lambda x, p: (x or "").replace(p, "")
    etat = {"partie": bout(t.get("game", {}).get("state"), "GAME_STATE_"), "corps": bout(acteur.get("locomotion"), "ACTOR_LOCOMOTION_STATE_"), "siege": (acteur.get("seat_name") or "").rstrip("0123456789").rstrip("_"), "vaisseau": v.get("class_name", ""),
            "poste": bout(acteur.get("operator_mode"), "ACTOR_OPERATOR_MODE_"), "mode": bout(v.get("master_mode", {}).get("mode"), "VEHICLE_MASTER_MODE_"),
            "train": bout(vol.get("state", {}).get("gear"), "VEHICLE_COMPONENT_DEPLOYMENT_STATE_"), "pose": vol.get("state", {}).get("is_landed"),
            "couple": vol.get("settings", {}).get("ifcs_coupled", {}).get("active"), "quantum": bout(v.get("quantum_travel", {}).get("state"), "QUANTUM_TRAVEL_STATE_")}
    if etat != _vu:
        noter("jeu", ", ".join(f"{k}={x}" for k, x in etat.items() if x != (_vu or {}).get(k)))
        _vu = etat


def derniers(n):
    """Les dernières lignes, démarrages précédents compris : un plantage vide la mémoire, pas le fichier."""
    lignes = []
    for f in (h.baseFilename for h in _journal.handlers if isinstance(h, logging.FileHandler)):
        for nom in (f + ".1", f):
            try:
                lignes += Path(nom).read_text("utf-8", "replace").splitlines()
            except OSError:
                pass
    return (lignes or lire().split("\n"))[-n:]


def lire():
    with verrou:
        return "\n".join(MEMOIRE)
