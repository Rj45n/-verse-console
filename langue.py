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
    "m_ouvrir": {"fr": "Ouvrir la console", "en": "Open the console", "de": "Konsole öffnen", "es": "Abrir la consola"},
    "m_jeu": {"fr": "Démarrer avec le jeu", "en": "Start with the game", "de": "Mit dem Spiel starten", "es": "Iniciar con el juego"},
    "m_maj": {"fr": "Mettre à jour", "en": "Update", "de": "Aktualisieren", "es": "Actualizar"},
    "m_quitter": {"fr": "Quitter", "en": "Quit", "de": "Beenden", "es": "Salir"},
    "tourne": {"fr": "La console tourne toujours. Cliquez sur cette icône pour la rouvrir, clic droit pour quitter.", "en": "The console is still running. Click this icon to reopen it, right-click to quit.",
               "de": "Die Konsole läuft weiter. Klicke auf dieses Symbol, um sie zu öffnen, Rechtsklick zum Beenden.", "es": "La consola sigue en marcha. Haz clic en este icono para abrirla, clic derecho para salir."},
    "sans_page": {"fr": "Appel à l'aide non envoyé : ouvrez d'abord la console.", "en": "Call for help not sent: open the console first.", "de": "Hilferuf nicht gesendet: Öffne zuerst die Konsole.", "es": "Petición de ayuda no enviada: abre primero la consola."},
    "maj_reseau": {"fr": "GitHub ne répond pas. Réessayez plus tard.", "en": "GitHub is not responding. Try again later.", "de": "GitHub antwortet nicht. Versuche es später erneut.", "es": "GitHub no responde. Inténtalo más tarde."},
    "maj_derniere": {"fr": "Vous avez la dernière version, la {0}.", "en": "You have the latest version, {0}.", "de": "Du hast die neueste Version, {0}.", "es": "Tienes la última versión, la {0}."},
    "maj_cours": {"fr": "Installation de la version {0}. La console va redémarrer.", "en": "Installing version {0}. The console will restart.", "de": "Version {0} wird installiert. Die Konsole startet neu.", "es": "Instalando la versión {0}. La consola se reiniciará."},
    "parcourir": {"fr": "Choisissez le dossier de Star Citizen", "en": "Choose the Star Citizen folder", "de": "Wähle den Star-Citizen-Ordner", "es": "Elige la carpeta de Star Citizen"},
    "version": {"fr": "Une autre version de la console est déjà ouverte. Cliquez sur Quitter dans sa page, puis relancez celle-ci.", "en": "Another version of the console is already open. Click Quit on its page, then start this one again.",
                "de": "Eine andere Version der Konsole ist bereits geöffnet. Klicke auf ihrer Seite auf Beenden und starte diese erneut.", "es": "Ya hay otra versión de la consola abierta. Haz clic en Salir en su página y vuelve a iniciar esta."},
    "port": {"fr": "Le port {0} est pris par un autre programme. Fermez-le, ou ajoutez --port {1} au lancement.", "en": "Port {0} is used by another program. Close it, or start with --port {1}.",
             "de": "Port {0} wird von einem anderen Programm verwendet. Schließe es oder starte mit --port {1}.", "es": "Otro programa usa el puerto {0}. Ciérralo o inicia con --port {1}."},
}


def message(cle, langue, *valeurs):
    return MESSAGES[cle][langue or "en"].format(*valeurs)
