"""Nouvelles versions, seulement si le joueur l'a demandé : les annoncer, ou les installer.

Un programme téléchargé n'est installé qu'après trois contrôles : il vient de la page officielle du projet, son empreinte SHA-256
est celle annoncée par GitHub, et il démarre correctement à l'essai. L'ancien programme est gardé jusqu'au démarrage du nouveau.
"""
import ctypes, hashlib, json, os, re, subprocess, sys, threading, time, urllib.request
from pathlib import Path
from urllib.parse import urlsplit

import donnees, traces
from chemins import FIGE, MAGASIN, VERSION

DEPOT = "https://github.com/Rj45n/-verse-console/releases/download/"
ADRESSE = "https://api.github.com/repos/Rj45n/-verse-console/releases/latest"
FICHIER, TAILLE = "ConsoleDeBord.exe", 100_000_000
JOUR, HEURE = 86400, 3600
PROGRAMME = Path(sys.executable)
POSSIBLE = FIGE and not MAGASIN
verrou = threading.Lock()
suivi = {"etape": "", "part": 0, "erreur": ""}
relance = []  # commande à lancer une fois cette console arrêtée


class Echec(Exception):
    """RESEAU, FICHIER, ESSAI ou ECRITURE"""


def rang(v):
    m = re.fullmatch(r"v?(\d{1,4})\.(\d{1,4})\.(\d{1,4})", str(v))
    return tuple(map(int, m.groups())) if m else (0, 0, 0)


def demander():
    """Description de la dernière version publiée."""
    req = urllib.request.Request(ADRESSE, headers={"User-Agent": "console-locale/1.0", "Accept": "application/vnd.github+json"})
    with urllib.request.urlopen(req, timeout=6) as r:
        return json.loads(r.read(2_000_000))


def garder(d):
    try:
        donnees.DOSSIER.mkdir(parents=True, exist_ok=True)
        (donnees.DOSSIER / "nouveautes.json").write_text(json.dumps(d), "utf-8")
    except OSError:
        pass


def lire():
    d = donnees.lire("nouveautes.json", {})
    return d if isinstance(d, dict) else {}


def automatique(d):
    """Qui accepte les nouvelles versions les reçoit installées, sauf s'il a décoché la case."""
    return d["auto"] if isinstance(d.get("auto"), bool) else True if d.get("choix") else None


def etat(choix=None, auto=None, delai=None):
    """choix : None tant que le joueur n'a pas répondu. neuve : numéro d'une version plus récente, ou vide."""
    with verrou:
        d = lire()
        if choix is not None:
            d["choix"] = bool(choix)
            if not choix:
                d["auto"] = False
        if auto is not None:
            d["auto"] = bool(auto)
            if auto:
                d["choix"] = True
        if choix is not None or auto is not None:
            garder(d)
        if d.get("choix") and not 0 <= time.time() - d.get("vu", 0) < (JOUR if delai is None else delai):
            d["vu"] = int(time.time())  # même en cas d'échec : on n'insiste pas
            try:
                d["version"] = ".".join(map(str, rang(demander()["tag_name"])))
            except (OSError, ValueError, KeyError, TypeError):
                pass
            garder(d)
        neuve = d.get("version", "")
        return {"version": VERSION, "choix": d.get("choix"), "auto": automatique(d), "possible": POSSIBLE, "magasin": MAGASIN, "maj": dict(suivi),
                "neuve": neuve if d.get("choix") and rang(neuve) > rang(VERSION) else ""}


def paquet(r):
    """(version, adresse, taille, empreinte) du programme publié ; Echec si la description n'est pas celle attendue."""
    try:
        a = next(a for a in r["assets"] if a["name"] == FICHIER)
        v, adresse, taille, m = rang(r["tag_name"]), a["browser_download_url"], a["size"], re.fullmatch(r"sha256:([0-9a-f]{64})", a["digest"] or "")
        if v <= rang(VERSION) or not adresse.startswith(DEPOT) or not 0 < taille <= TAILLE or not m:
            raise ValueError
    except (StopIteration, KeyError, TypeError, ValueError, AttributeError):
        raise Echec("FICHIER") from None
    return ".".join(map(str, v)), adresse, taille, m[1]


def telecharger(adresse, taille, empreinte, cible):
    h, recu = hashlib.sha256(), 0
    with urllib.request.urlopen(urllib.request.Request(adresse, headers={"User-Agent": "console-locale/1.0"}), timeout=20) as r, cible.open("wb") as f:
        fin = urlsplit(r.geturl())
        if fin.scheme != "https" or not re.search(r"(^|\.)(github\.com|githubusercontent\.com)$", fin.hostname or ""):
            raise Echec("FICHIER")
        while bloc := r.read(1 << 18):
            recu += len(bloc)
            if recu > taille:
                raise Echec("FICHIER")
            h.update(bloc)
            f.write(bloc)
            suivi["part"] = recu / taille
    if recu != taille or h.hexdigest() != empreinte:
        raise Echec("FICHIER")


def lancer(commande, **o):
    """Un programme autonome ne doit rien hériter de celui-ci, sinon il chercherait ses fichiers au mauvais endroit."""
    env = {k: v for k, v in os.environ.items() if not k.startswith(("_PYI", "_MEI"))}
    ctypes.windll.kernel32.SetDllDirectoryW(None)
    return subprocess.Popen(commande, env={**env, "PYINSTALLER_RESET_ENVIRONMENT": "1"}, stdin=subprocess.DEVNULL, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, close_fds=True, **o)


def essayer(neuf, version):
    p = lancer([str(neuf), "--verifier", version])
    try:
        bon = p.wait(90) == 0
    except subprocess.TimeoutExpired:
        subprocess.run(["taskkill", "/F", "/T", "/PID", str(p.pid)], capture_output=True, creationflags=0x08000000)
        bon = False
    if not bon:
        raise Echec("ESSAI")


def a_cote(quoi):
    return PROGRAMME.with_name(f"{PROGRAMME.stem}.{quoi}.exe")


def _installer(arreter):
    neuf, ancien, version = a_cote("nouveau"), a_cote("ancien"), ""
    try:
        try:
            version, adresse, taille, empreinte = paquet(demander())
            suivi.update(etape="telechargement", version=version)
            telecharger(adresse, taille, empreinte, neuf)
        except (OSError, ValueError) as e:
            raise Echec("ECRITURE" if isinstance(e, PermissionError) else "RESEAU") from e
        suivi["etape"] = "essai"
        try:
            essayer(neuf, version)
            ancien.unlink(missing_ok=True)
            PROGRAMME.rename(ancien)  # Windows laisse renommer un programme ouvert, pas l'effacer
            try:
                neuf.rename(PROGRAMME)
            except OSError:
                ancien.rename(PROGRAMME)
                raise
        except OSError as e:
            raise Echec("ECRITURE") from e
    except Echec as e:
        traces.noter("maj", f"échec {e} pour la version {version or 'inconnue'}")
        try:
            neuf.unlink(missing_ok=True)
        except OSError:
            pass
        if str(e) in ("FICHIER", "ESSAI") and version:
            with verrou:
                garder({**lire(), "refusee": version})  # pas de nouvel essai à chaque lancement
        suivi.update(etape="", erreur=str(e))
        return
    traces.noter("maj", f"version {version} installée")
    suivi["etape"] = "redemarrage"
    relance[:] = [str(PROGRAMME), *(a for a in sys.argv[1:] if a != "--apres-maj"), "--apres-maj"]
    time.sleep(1.5)  # la page a le temps de lire cette étape
    arreter()


def installer(arreter):
    with verrou:
        if not POSSIBLE or suivi["etape"]:
            return
        suivi.update(etape="recherche", part=0, erreur="")
    threading.Thread(target=_installer, args=(arreter,), daemon=True).start()


def au_lancement(arreter):
    """Le seul moment où l'installation se fait sans clic : la partie n'a pas encore commencé à l'écran."""
    if POSSIBLE and automatique(lire()):
        e = etat(delai=HEURE)
        if e["neuve"] and lire().get("refusee") != e["neuve"]:
            installer(arreter)


def relancer():
    """Dernier geste de l'ancienne console."""
    if not relance:
        return
    try:
        lancer(relance)
    except OSError:  # par exemple bloqué par l'antivirus : l'ancien programme reprend sa place
        try:
            PROGRAMME.unlink(missing_ok=True)
            a_cote("ancien").rename(PROGRAMME)
            lancer(relance)
        except OSError:
            pass


def nettoyer():
    """Efface les restes d'une mise à jour, une fois l'ancienne console arrêtée."""
    if not POSSIBLE:
        return
    restes = [a_cote("ancien"), a_cote("nouveau")]
    for _ in range(30):
        for r in restes:
            try:
                r.unlink(missing_ok=True)
            except OSError:
                pass
        if not any(r.exists() for r in restes):
            return
        time.sleep(2)
