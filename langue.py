"""Langue réglée dans le jeu, lue dans user.cfg (jamais modifié)."""
import re

LANGUES = {"french": "fr", "german": "de", "spanish": "es"}  # l'interface est en anglais pour toutes les autres
REGLAGE = re.compile(r'^\s*g_language\s*=\s*"?([a-z]+)', re.I | re.M)


def langue_jeu(log):
    """fr, en, de ou es ; None si le jeu est introuvable : la page suit alors le navigateur."""
    if not log:
        return None
    try:
        reglages = REGLAGE.findall((log.parent / "user.cfg").read_text("utf-8", "replace"))
    except OSError:
        reglages = []
    return LANGUES.get(reglages[-1].lower(), "en") if reglages else "en"  # sans réglage, le jeu est en anglais


MESSAGES = {
    "version": {"fr": "Une autre version de la console est déjà ouverte. Cliquez sur Quitter dans sa page, puis relancez celle-ci.", "en": "Another version of the console is already open. Click Quit on its page, then start this one again.",
                "de": "Eine andere Version der Konsole ist bereits geöffnet. Klicke auf ihrer Seite auf Beenden und starte diese erneut.", "es": "Ya hay otra versión de la consola abierta. Haz clic en Salir en su página y vuelve a iniciar esta."},
    "port": {"fr": "Le port {0} est pris par un autre programme. Fermez-le, ou ajoutez --port {1} au lancement.", "en": "Port {0} is used by another program. Close it, or start with --port {1}.",
             "de": "Port {0} wird von einem anderen Programm verwendet. Schließe es oder starte mit --port {1}.", "es": "Otro programa usa el puerto {0}. Ciérralo o inicia con --port {1}."},
}


def message(cle, langue, *valeurs):
    return MESSAGES[cle][langue or "en"].format(*valeurs)
