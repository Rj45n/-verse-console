"""Réglage « Game Telemetry » du jeu : le lire, et l'activer quand le joueur le demande, jeu fermé, après avoir gardé une copie."""
import html, os, re, shutil, subprocess

from chemins import DONNEES

NOMS = {"active": "GameTelemetryEnabled", "actions": "GameTelemetryTriggerActions", "phrase": "GameTelemetryPassphrase"}
PROFIL = "user/client/0/Profiles/default/attributes.xml"


def fichier(log):
    f = log and log.parent / PROFIL
    try:
        return f if f and f.is_file() else None
    except OSError:  # disque en panne ou débranché
        return None


def valeur(texte, nom):
    m = re.search(rf'<Attr\s+name="{nom}"\s+value="([^"]*)"', texte)
    return html.unescape(m[1]) if m else ""


def ouvert():
    """Le jeu réécrit ses réglages en se fermant : on n'y touche jamais pendant qu'il tourne. Dans le doute, il est ouvert."""
    try:
        r = subprocess.run(["tasklist", "/FI", "IMAGENAME eq StarCitizen.exe", "/NH", "/FO", "CSV"], capture_output=True, timeout=10, creationflags=getattr(subprocess, "CREATE_NO_WINDOW", 0))
        return r.returncode != 0 or b"starcitizen.exe" in r.stdout.lower()
    except (OSError, subprocess.SubprocessError):
        return True


def etat(log):
    """La phrase elle-même ne sort jamais d'ici vers la page."""
    f = fichier(log)
    try:
        t = f.read_text("utf-8") if f else None
    except (OSError, ValueError):
        t = None
    if t is None:
        return {"la": False}
    return {"la": True, "active": valeur(t, NOMS["active"]) == "1", "actions": valeur(t, NOMS["actions"]) == "1", "phrase": bool(valeur(t, NOMS["phrase"])), "ouvert": ouvert()}


def phrase(log):
    f = fichier(log)
    try:
        return valeur(f.read_text("utf-8"), NOMS["phrase"]).strip() if f else ""
    except (OSError, ValueError):
        return ""


def activer(log, actions):
    """Rend un code d'erreur, ou None si c'est fait."""
    f = fichier(log)
    if not f:
        return "INTROUVABLE"
    if ouvert():
        return "JEU_OUVERT"
    try:
        avant = f.read_bytes().decode("utf-8")  # en octets, pour garder les fins de ligne telles quelles
        t = avant
        for nom in [NOMS["active"]] + ([NOMS["actions"]] if actions else []):
            t, n = re.subn(rf'(<Attr\s+name="{nom}"\s+value=")[^"]*"', r'\g<1>1"', t)
            if not n:
                fin = t.rfind("</Attributes>")
                if fin < 0:
                    return "ILLISIBLE"
                t = t[:fin] + f' <Attr name="{nom}" value="1"/>\n' + t[fin:]
        if t != avant:
            DONNEES.mkdir(parents=True, exist_ok=True)
            shutil.copy2(f, DONNEES / "reglages-du-jeu.sauvegarde.xml")
            essai = f.with_suffix(".console")
            essai.write_bytes(t.encode("utf-8"))
            os.replace(essai, f)
        return None
    except (OSError, ValueError):
        return "ECRITURE"
