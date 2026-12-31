"""Accès depuis un téléphone ou une tablette du réseau local. Fermé tant que le joueur ne l'ouvre pas depuis le PC.

Serveur à part, sur l'adresse privée du PC (Wi-Fi) et sur 127.0.0.1 (tablette Android en USB, par « adb reverse ») : code à usage unique, puis cookie de session gardé en mémoire (empreinte seulement).
La phrase secrète, la clé d'accès et la connexion au jeu restent réservées au PC.
"""
import hashlib, hmac, ipaddress, json, secrets, socket, threading, time
from http.cookies import CookieError, SimpleCookie

import traces

DUREE_CODE, ESSAIS, APPAREILS = 300, 5, 5
SOUVENIR = 30 * 86400  # un appareil gardé en mémoire redemande un code au bout de 30 jours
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
    def __init__(self, port, adresse=None, coffre=None):
        self.port, self.voulue, self.fabrique, self.coffre, self.garde, self.visite = port, adresse, None, coffre, False, None
        self.verrou, self.serveurs, self.hotes, self.ip = threading.RLock(), [], set(), ""
        self.code, self.fin, self.essais, self.sessions = "", 0, 0, {}

    def voir(self, quoi):
        """Dernière trace d'un appareil, pour savoir s'il atteint le PC."""
        if not self.visite or self.visite[1] != quoi or time.time() - self.visite[0] > 5:
            traces.noter("tablette", {"contact": "un appareil atteint le PC", "https": "essai en https au lieu de http", "page": "page du code ouverte", "refuse": "code faux", "expire": "code expiré ou déjà utilisé", "trop": "trop d'appareils", "relie": "appareil relié"}[quoi])
        self.visite = time.time(), quoi

    def memoriser(self, garde=None):
        """Garde les empreintes des appareils, chiffrées par Windows, si le joueur l'a demandé."""
        with self.verrou:
            self.garde = self.garde if garde is None else garde
            if self.coffre:
                self.coffre.definir("mobile", json.dumps(self.sessions) if self.garde else "", self.garde)
        return self.etat()

    def reprendre(self, essais=6, pause=5):
        """Au démarrage, rouvre l'accès si le joueur a choisi de le garder. Le réseau peut tarder après l'allumage du PC."""
        try:
            garde = json.loads(self.coffre.lire("mobile") or "null")
            if not isinstance(garde, dict):
                return
            self.sessions = {h: t for h, t in garde.items() if len(h) == 64 and 0 <= time.time() - t < SOUVENIR}
        except (ValueError, TypeError):
            return
        self.garde = True
        for i in range(essais):
            if i:
                time.sleep(pause)
            if self.voulue or adresse_locale():
                break
        if self.garde and not self.serveurs:
            self.ouvrir(code=False)
            traces.noter("tablette", "accès rouvert, comme demandé")

    def ouvrir(self, code=True):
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
            if code:
                self.code, self.fin, self.essais = f"{secrets.randbelow(10**6):06d}", time.time() + DUREE_CODE, ESSAIS
            return self.etat()

    def fermer(self):
        with self.verrou:
            self.code = ""
            self.memoriser(False)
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
                    "code": self.code if reste else "", "reste": reste, "appareils": len(self.sessions), "garde": self.garde,
                    "visite": {"depuis": int(time.time() - self.visite[0]), "quoi": self.visite[1]} if self.visite else None}

    def entrer(self, code):
        """Rend un jeton si le code est bon. Le code disparaît après usage ou trop d'essais."""
        with self.verrou:
            if not self.serveurs:
                return None
            if not self.code or time.time() > self.fin:
                return self.voir("expire")
            self.essais -= 1
            bon = hmac.compare_digest(str(code).encode(), self.code.encode())
            if bon or self.essais <= 0:
                self.code = ""
            if not bon:
                return self.voir("refuse")
            if len(self.sessions) >= APPAREILS:
                return self.voir("trop")
            jeton = secrets.token_urlsafe(32)
            self.voir("relie")
            self.sessions[hashlib.sha256(jeton.encode()).hexdigest()] = time.time()
            self.memoriser()
            return jeton

    def connue(self, entete):
        try:
            c = SimpleCookie(entete or "").get("console")
        except CookieError:
            return False
        with self.verrou:
            return bool(c) and time.time() - self.sessions.get(hashlib.sha256(c.value.encode()).hexdigest(), 0) < SOUVENIR


def page_mobile(Page, mobile, liaison, demo, racine, page):
    """Même console, réduite à ce que le téléphone a le droit de lire et de faire."""
    class PageMobile(Page):
        timeout, protocol_version = 20, "HTTP/1.0"  # une connexion par demande : rien ne survit à la coupure
        appareil = "tablette"
        interdites, pause = INTERDITES, .12  # environ 8 images par seconde : une vieille tablette suit

        def setup(self):
            super().setup()
            if self.client_address[0] not in ("127.0.0.1", mobile.ip) and not mobile.visite:
                mobile.voir("contact")

        def parse_request(self):
            if self.raw_requestline.startswith(b"\x16\x03"):  # le navigateur tente une liaison chiffrée, que cet accès n'a pas
                mobile.voir("https")
                self.close_connection = True
                return False
            return super().parse_request()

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
                    if chemin == "/":
                        mobile.voir("page")
                    self.envoyer(200, page(nom) if nom == "code.html" else (racine / nom).read_bytes(), genre)
            elif chemin in ("/", "/api/config", "/api/actions", "/api/base", "/api/mobile", "/api/journal", "/api/rapport", "/api/jeu", "/api/poste", "/api/version", "/api/telemetrie"):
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
            if self.path in ("/api/action", "/api/trace", "/api/equipe", "/api/prix", "/api/plans", "/api/achats", "/api/soute"):
                return super().do_POST()
            if self.path != "/api/code":
                self.envoyer(403, {"erreur": "INTERDIT"})
                return self.vider()
            if not self.permis(True, code=True):
                return self.vider()
            d = self.corps()
            jeton = mobile.entrer(d.get("code")) if isinstance(d, dict) else None
            if jeton:
                self.envoyer(200, {"ok": True}, cookie=f"console={jeton}; Path=/; HttpOnly; SameSite=Strict; Max-Age={SOUVENIR}")
            else:
                time.sleep(.5)
                self.envoyer(403, {"erreur": {"expire": "CODE_EXPIRE", "trop": "TROP_APPAREILS"}.get((mobile.visite or (0, ""))[1], "CODE_REFUSE")})

    return PageMobile
