"""Accès depuis un téléphone ou une tablette du réseau local. Fermé tant que le joueur ne l'ouvre pas depuis le PC.

Serveur à part, sur l'adresse privée du PC (Wi-Fi) et sur 127.0.0.1 (tablette Android en USB, par « adb reverse ») : code à usage unique, puis cookie de session gardé en mémoire (empreinte seulement).
La phrase secrète, la clé d'accès et la connexion au jeu restent réservées au PC.
"""
import hashlib, hmac, ipaddress, secrets, socket, threading, time
from http.cookies import CookieError, SimpleCookie

import traces

DUREE_CODE, ESSAIS, APPAREILS = 300, 5, 5
# Irréversibles : seulement depuis le PC
INTERDITES = frozenset({"v_self_destruct", "v_eject", "v_emergency_exit"})


def adresse_locale():
    """Adresse du PC sur sa carte réseau principale. Aucun paquet n'est envoyé."""
    with socket.socket(socket.AF_INET, socket.SOCK_DGRAM) as s:
        try:
            s.connect(("192.0.2.1", 9))
            return s.getsockname()[0]
        except OSError:
            return ""


def privee(ip):
    try:
        return ipaddress.ip_address(ip).is_private
    except ValueError:
        return False


class Mobile:
    def __init__(self, port, adresse=None):
        self.port, self.voulue, self.fabrique = port, adresse, None
        self.verrou, self.serveurs, self.hotes, self.ip = threading.RLock(), [], set(), ""
        self.code, self.fin, self.essais, self.sessions = "", 0, 0, set()

    def ouvrir(self):
        with self.verrou:
            if not self.serveurs:
                ip = self.voulue or adresse_locale()
                self.ip = ip if ip != "127.0.0.1" and privee(ip) else ""  # sans réseau, l'USB reste possible
                prets = []
                try:
                    for a in filter(None, ("127.0.0.1", self.ip)):
                        prets.append(self.fabrique(a, self.port))
                except OSError:
                    for s in prets:
                        s.server_close()
                    return {**self.etat(), "erreur": "PORT"}
                self.serveurs = prets
                self.hotes = {f"{h}:{self.port}" for h in ("127.0.0.1", "localhost", self.ip) if h}
                for s in prets:
                    threading.Thread(target=s.serve_forever, args=(.1,), daemon=True).start()
            self.code, self.fin, self.essais = f"{secrets.randbelow(10**6):06d}", time.time() + DUREE_CODE, ESSAIS
            return self.etat()

    def fermer(self):
        with self.verrou:
            self.code = ""
            self.sessions.clear()  # plus aucun appareil n'est reconnu, avant même l'arrêt des serveurs
            for s in self.serveurs:
                s.shutdown()
                s.server_close()
            self.serveurs, self.hotes = [], set()
        return self.etat()

    def etat(self):
        with self.verrou:
            reste = max(0, int(self.fin - time.time())) if self.code else 0
            return {"actif": bool(self.serveurs), "adresse": f"http://{self.ip}:{self.port}" if self.serveurs and self.ip else "", "port": self.port,
                    "code": self.code if reste else "", "reste": reste, "appareils": len(self.sessions)}

    def entrer(self, code):
        """Rend un jeton si le code est bon. Le code disparaît après usage ou trop d'essais."""
        with self.verrou:
            if not self.serveurs or not self.code or time.time() > self.fin:
                return None
            self.essais -= 1
            bon = hmac.compare_digest(str(code).encode(), self.code.encode())
            if bon or self.essais <= 0:
                self.code = ""
            if not bon or len(self.sessions) >= APPAREILS:
                return None
            jeton = secrets.token_urlsafe(32)
            traces.noter("tablette", "appareil relié")
            self.sessions.add(hashlib.sha256(jeton.encode()).hexdigest())
            return jeton

    def connue(self, entete):
        try:
            c = SimpleCookie(entete or "").get("console")
        except CookieError:
            return False
        with self.verrou:
            return bool(c) and hashlib.sha256(c.value.encode()).hexdigest() in self.sessions


def page_mobile(Page, mobile, liaison, demo, racine, page):
    """Même console, réduite à ce que le téléphone a le droit de lire et de faire."""
    class PageMobile(Page):
        timeout, protocol_version = 20, "HTTP/1.0"  # une connexion par demande : rien ne survit à la coupure
        appareil = "tablette"
        interdites, pause = INTERDITES, .12  # environ 8 images par seconde : une vieille tablette suit

        def vivant(self):
            return mobile.connue(self.headers.get("Cookie"))

        def permis(self, stricte, code=False):
            if not mobile.hotes:
                self.close_connection = True  # accès coupé : aucune réponse
                return False
            hote, origine = self.headers.get("Host"), self.headers.get("Origin")
            if hote not in mobile.hotes or origine not in (None, "http://" + hote) or not privee(self.client_address[0]) or (stricte and self.headers.get("X-Console") != "1"):
                erreur = 403, "INTERDIT"
            elif not code and not self.vivant():
                erreur = 401, "CODE_REQUIS"
            else:
                return True
            self.close_connection = True
            self.envoyer(erreur[0], {"erreur": erreur[1]})
            return False

        def do_GET(self):
            chemin = self.path.split("?")[0]
            if chemin in ("/", "/code.js", "/langue.js", "/langues.js", "/style.css") and not self.vivant():
                if self.permis(False, code=True):
                    nom, genre = {"/": ("code.html", "text/html"), "/code.js": ("code.js", "text/javascript"), "/langue.js": ("langue.js", "text/javascript"), "/langues.js": ("langues.js", "text/javascript"), "/style.css": ("style.css", "text/css")}[chemin]
                    self.envoyer(200, page(nom) if nom == "code.html" else (racine / nom).read_bytes(), genre)
            elif chemin in ("/", "/api/config", "/api/actions", "/api/base", "/api/mobile", "/api/journal"):
                if not self.permis(chemin != "/"):
                    return
                if chemin == "/":
                    self.envoyer(200, page("index.html").replace(b"<body>", b'<body class="mobile">', 1), "text/html")
                elif chemin == "/api/config":
                    self.envoyer(200, {"demo": demo, "phrase": True, "cle": False})
                elif chemin == "/api/actions":
                    r = liaison.actions()
                    self.envoyer(200, {**r, "actions": [a for a in r.get("actions") or [] if a["action_name"] not in INTERDITES]})
                else:
                    self.envoyer(403, {"erreur": "INTERDIT"})
            else:
                super().do_GET()

        def do_POST(self):
            if self.path in ("/api/action", "/api/trace"):
                return super().do_POST()
            if self.path != "/api/code":
                self.close_connection = True
                return self.envoyer(403, {"erreur": "INTERDIT"})
            if not self.permis(True, code=True):
                return
            d = self.corps()
            jeton = mobile.entrer(d.get("code")) if isinstance(d, dict) else None
            if jeton:
                self.envoyer(200, {"ok": True}, cookie=f"console={jeton}; Path=/; HttpOnly; SameSite=Strict")
            else:
                time.sleep(.5)
                self.envoyer(403, {"erreur": "CODE_REFUSE"})

    return PageMobile
