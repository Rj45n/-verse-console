"""Ce qui touche à Windows : fenêtre de l'interface, messages, liaison USB d'une tablette Android."""
import ctypes, os, subprocess, webbrowser, winreg
from pathlib import Path

from chemins import DONNEES, FIGE, PROGRAMME

SANS_FENETRE = 0x08000000


def prevenir(texte):
    """Message visible même sans console."""
    if FIGE:
        ctypes.windll.user32.MessageBoxW(None, texte, "Console de bord", 0x40)
    else:
        print(texte)


def _navigateur():
    """Edge, Chrome ou Brave s'il est le navigateur par défaut : lui seul garde les réglages déjà enregistrés."""
    try:
        with winreg.OpenKey(winreg.HKEY_CURRENT_USER, r"Software\Microsoft\Windows\Shell\Associations\UrlAssociations\http\UserChoice") as k:
            choix = winreg.QueryValueEx(k, "ProgId")[0]
        nom = "msedge.exe" if choix.startswith("MSEdge") else "chrome.exe" if choix.startswith("Chrome") else "brave.exe" if choix.startswith("Brave") else None
        if nom:
            for racine in (winreg.HKEY_CURRENT_USER, winreg.HKEY_LOCAL_MACHINE):
                try:
                    chemin = winreg.QueryValue(racine, "Software\\Microsoft\\Windows\\CurrentVersion\\App Paths\\" + nom).strip('"')
                except OSError:
                    continue
                if Path(chemin).is_file():
                    return chemin
    except OSError:
        pass


def ouvrir(adresse):
    """Fenêtre d'application, sans barre d'adresse, ou à défaut le navigateur habituel."""
    n = _navigateur()
    if n:
        try:
            subprocess.Popen([n, f"--app={adresse}"])
            return
        except OSError:
            pass
    webbrowser.open(adresse)


def _adb():
    dossiers = [PROGRAMME / "platform-tools", DONNEES / "platform-tools", Path(os.environ.get("LOCALAPPDATA", "")) / "Android/Sdk/platform-tools"]
    dossiers += [Path(d) for d in os.environ.get("PATH", "").split(os.pathsep) if d and Path(d).is_absolute()]
    return next((d / "adb.exe" for d in dossiers if (d / "adb.exe").is_file()), None)


def relier_usb(port):
    """La tablette voit alors la console à http://localhost:port, à travers le câble."""
    adb = _adb()
    if not adb:
        return {"erreur": "ADB_ABSENT", "dossier": str(PROGRAMME)}
    try:
        r = subprocess.run([str(adb), "reverse", f"tcp:{port}", f"tcp:{port}"], capture_output=True, stdin=subprocess.DEVNULL, timeout=20, creationflags=SANS_FENETRE)
    except (OSError, subprocess.TimeoutExpired):
        return {"erreur": "ADB_MUET"}
    if r.returncode == 0:
        return {"ok": True}
    return {"erreur": "NON_AUTORISEE" if b"unauthorized" in r.stderr else "TABLETTE_ABSENTE"}
