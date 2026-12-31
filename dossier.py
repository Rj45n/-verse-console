"""Où est installé Star Citizen : cherché sur les disques du PC, ou indiqué par le joueur. Lecture seule."""
import ctypes, json, re, threading, time
from pathlib import Path

import traces
from chemins import DONNEES

FICHIER, REPIT = DONNEES / "jeu.json", 30  # secondes avant de chercher à nouveau
CHEZ = ("Program Files", "Program Files (x86)", "", "Games", "Jeux")


def _disques():
    """Disques du PC, sans les lecteurs réseau ni les CD, qui peuvent faire attendre longtemps."""
    k = ctypes.windll.kernel32
    presents = k.GetLogicalDrives()
    return [f"{l}:/" for i, l in enumerate("ABCDEFGHIJKLMNOPQRSTUVWXYZ") if i > 1 and presents >> i & 1 and k.GetDriveTypeW(f"{l}:\\") in (2, 3)]


def journaux(base, fautes=None):
    """Les Game.log d'un dossier « StarCitizen » : (date, chemin). Un disque en panne ou débranché est ignoré, jamais fatal."""
    r = []
    try:
        for c in [base, *base.iterdir()]:
            try:
                r.append(((c / "Game.log").stat().st_mtime, c / "Game.log"))
            except (FileNotFoundError, NotADirectoryError):
                pass
    except (FileNotFoundError, NotADirectoryError):
        pass
    except OSError as e:
        if fautes is not None:
            fautes.append(f"{base.drive} illisible ({getattr(e, 'winerror', None) or e.errno})")
    return r


def chercher(disques=None):
    fautes, r = [], []
    for d in _disques() if disques is None else disques:
        for s in CHEZ:
            r += journaux(Path(d) / s / "Roberts Space Industries/StarCitizen", fautes)
            if fautes and fautes[-1].startswith(Path(d).drive):
                break  # ce disque ne répond pas : inutile d'insister
    return max(r, default=(0, None))[1], fautes


def dans(texte):
    """Le Game.log du dossier donné par le joueur : LIVE, StarCitizen, Roberts Space Industries, ou celui qui les contient."""
    texte = str(texte).strip().strip('"').strip()
    if len(texte) > 400 or not re.match(r"[A-Za-z]:[\\/]", texte):  # jamais une adresse réseau
        return None, "CHEMIN"
    p, fautes, r = Path(texte), [], []
    if p.suffix.lower() in (".log", ".exe"):
        p = p.parent
    if p.name.lower() == "bin64":
        p = p.parent
    for s in ("", "StarCitizen", "Roberts Space Industries/StarCitizen"):
        r += journaux(p / s, fautes)
    log = max(r, default=(0, None))[1]
    return log, None if log else "DISQUE" if fautes else "INTROUVABLE"


class Dossier:
    def __init__(self, impose=None, fichier=FICHIER):
        self.impose, self.fichier, self.verrou = impose, fichier, threading.Lock()
        self.log, self.fautes, self.vu, self.choisi = None, [], 0, ""
        try:
            self.choisi = str(json.loads(fichier.read_text("utf-8"))["dossier"])
        except (OSError, ValueError, KeyError, TypeError):
            pass

    def journal(self):
        """Chemin de Game.log, ou None. Gardé une fois trouvé : la page le demande souvent."""
        if self.impose:
            return self.impose
        with self.verrou:
            if not self.log and (not self.vu or time.monotonic() - self.vu > REPIT):
                fautes = []
                if self.choisi:
                    self.log, faute = dans(self.choisi)
                    fautes = [f"dossier choisi : {faute}"] if faute else []
                if not self.log:
                    self.log, autres = chercher()
                    fautes += autres
                if fautes != self.fautes:
                    traces.noter("jeu", "recherche du jeu : " + (", ".join(fautes) or "disques lisibles"))
                self.fautes, self.vu = fautes, time.monotonic()
            return self.log

    def etat(self):
        log = self.journal()
        return {"dossier": str(log.parent) if log else "", "choisi": self.choisi, "fixe": bool(self.impose), "illisibles": bool(self.fautes)}

    def choisir(self, texte):
        """Garde le dossier donné par le joueur ; vide : recherche automatique. Rend un code d'erreur, ou None."""
        if texte.strip():
            log, faute = dans(texte)
            if faute:
                return faute
        else:
            log = None
        with self.verrou:
            self.choisi, self.log, self.vu = str(log.parent) if log else "", log, 0
            try:
                self.fichier.parent.mkdir(parents=True, exist_ok=True)
                self.fichier.write_text(json.dumps({"dossier": self.choisi}), "utf-8")
            except OSError:
                return "ECRITURE"  # utilisé quand même, jusqu'à la fermeture
