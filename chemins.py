"""Où se trouvent les fichiers, en version Python comme en exécutable unique."""
import ctypes, os, sys
from pathlib import Path

VERSION = "1.15.0"
FIGE = getattr(sys, "frozen", False)
# Fichiers livrés avec l'application, en lecture seule
ICI = Path(sys._MEIPASS) if FIGE else Path(__file__).resolve().parent
PROGRAMME = Path(sys.executable).resolve().parent if FIGE else ICI


def _donnees():
    """Secrets et photos : à côté du programme s'ils y sont déjà, sinon dans le dossier personnel de Windows."""
    if not FIGE or (PROGRAMME / "secrets.dat").exists() or (PROGRAMME / "visuels").is_dir():
        return PROGRAMME
    d = Path(os.environ.get("LOCALAPPDATA") or Path.home()) / "ConsoleDeBord"
    d.mkdir(parents=True, exist_ok=True)
    return d


def _magasin():
    """Installée par le Microsoft Store : c'est lui qui met à jour, et le dossier du programme est en lecture seule."""
    try:
        return ctypes.windll.kernel32.GetCurrentPackageFullName(ctypes.byref(ctypes.c_uint32(0)), None) == 122
    except AttributeError:
        return False


MAGASIN = _magasin()
DONNEES = _donnees()
