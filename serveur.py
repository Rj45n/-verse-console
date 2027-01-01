"""Passerelle locale entre le navigateur, la télémétrie de Star Citizen (gRPC) et starcitizen-api.com.

Outil non officiel. N'écoute que sur 127.0.0.1, sauf si le joueur ouvre l'accès téléphone (mobile.py). Une action n'est envoyée au jeu que sur un clic du joueur.
"""
import argparse, base64, ctypes, json, os, re, sys, threading, time, urllib.error, urllib.request
from ctypes import wintypes
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import parse_qs, urlsplit

from chemins import DONNEES, ICI, VERSION
sys.path.insert(0, str(ICI / "gen"))
import grpc
from google.protobuf.json_format import MessageToDict
import donnees
import achats, historique, nouveautes, plans, prix, reglages_jeu, sessions
import dossier, poste, rapport, soute
import traces
from equipe import RELAIS, Equipe, Refus
import visuels
from bureau import prevenir, relier_usb
from langue import langue_jeu, message
from mobile import Mobile, page_mobile
from visuels import genre as genre_image
from sc.game.telemetry.v1 import api_pb2 as api, api_pb2_grpc as api_grpc

FICHIERS = {"/": ("index.html", "text/html"), "/app.js": ("app.js", "text/javascript"), "/style.css": ("style.css", "text/css"),
            "/trois.js": ("trois.js", "text/javascript"), "/visuels.js": ("visuels.js", "text/javascript"), "/modeles3d.js": ("modeles3d.js", "text/javascript"), "/vaisseau.js": ("vaisseau.js", "text/javascript"),
            "/ecran.js": ("ecran.js", "text/javascript"), "/ancien.js": ("ancien.js", "text/javascript"), "/achats.js": ("achats.js", "text/javascript"), "/soute.js": ("soute.js", "text/javascript"), "/confort.js": ("confort.js", "text/javascript"), "/poste.js": ("poste.js", "text/javascript"), "/histoire.js": ("histoire.js", "text/javascript"), "/sessions.js": ("sessions.js", "text/javascript"), "/langue.js": ("langue.js", "text/javascript"), "/langues.js": ("langues.js", "text/javascript"), "/jeu.js": ("jeu.js", "text/javascript"), "/veille.webm": ("veille.webm", "video/webm"), "/vol.js": ("vol.js", "text/javascript"), "/equipe.js": ("equipe.js", "text/javascript"), "/commerce.js": ("commerce.js", "text/javascript"), "/minage.js": ("minage.js", "text/javascript"), "/plans.js": ("plans.js", "text/javascript"), "/qr.js": ("qr.js", "text/javascript"), "/obs": ("obs.html", "text/html"), "/obs.js": ("obs.js", "text/javascript"), "/missions.js": ("missions.js", "text/javascript"), "/missions.json": ("missions.json", "application/json"),
            "/vaisseaux.json": ("vaisseaux.json", "application/json"), "/bio.js": ("bio.js", "text/javascript"), "/carte.js": ("carte.js", "text/javascript"), "/carte.json": ("carte.json", "application/json")}
BASE_DISTANTE = "https://api.starcitizen-api.com"
# Lecture seule : les seules routes d'écriture du service (DELETE /v2/me) suppriment le compte.
CHEMIN_DISTANT = re.compile(r"^/(v2/(me|versions|funding-goals|(users|organizations|ships|starmap|roadmap|progress-tracker|telemetry)(/[\w%.~-]+)*)|management/status)$")


# ---------- Secrets : chiffrés par Windows (DPAPI), lisibles seulement par ce compte utilisateur ----------
class Blob(ctypes.Structure):
    _fields_ = [("n", wintypes.DWORD), ("p", ctypes.POINTER(ctypes.c_char))]


def _dpapi(nom, donnees):
    tampon = ctypes.create_string_buffer(donnees, len(donnees))
    entree, sortie = Blob(len(donnees), ctypes.cast(tampon, ctypes.POINTER(ctypes.c_char))), Blob()
    if not getattr(ctypes.windll.crypt32, nom)(ctypes.byref(entree), None, None, None, None, 1, ctypes.byref(sortie)):
        raise OSError("DPAPI a refusé l'opération")
    try:
        return ctypes.string_at(sortie.p, sortie.n)
    finally:
        ctypes.windll.kernel32.LocalFree(sortie.p)


class Secrets:
    def __init__(self, fichier):
        self.fichier, self.valeurs, self.verrou = fichier, {}, threading.Lock()
        self.enregistres = set()
        if fichier and fichier.exists():
            try:
                self.valeurs = json.loads(_dpapi("CryptUnprotectData", base64.b64decode(fichier.read_bytes())))
                self.enregistres = set(self.valeurs)
            except (OSError, ValueError):
                print("Secrets enregistrés illisibles : il faudra les saisir à nouveau.")

    def lire(self, nom):
        return self.valeurs.get(nom, "")

    def definir(self, nom, valeur, garder):
        with self.verrou:
            self.valeurs[nom] = valeur
            (self.enregistres.add if garder and valeur else self.enregistres.discard)(nom)
            if not self.fichier:
                return
            a_garder = {n: self.valeurs[n] for n in self.enregistres}
            if a_garder:
                self.fichier.write_bytes(base64.b64encode(_dpapi("CryptProtectData", json.dumps(a_garder).encode())))
            else:
                self.fichier.unlink(missing_ok=True)


# ---------- Liaison avec le jeu ----------
SILENCE = 30


class Liaison:
    RELIRE = 5  # secondes entre deux lectures des réglages du jeu, après un refus

    def __init__(self, adresse):
        self.adresse, self.cond = adresse, threading.Condition()
        self.phase, self.code, self.trame, self.contrat = "arret", None, None, None
        self.version, self.generation, self.evenements, self.n_evt = 0, 0, [], 0
        self.phrase, self.canal, self.stub = "", None, None
        self.relire, self.garder, self.reprise = None, None, ""  # la phrase inscrite dans les réglages du jeu
        self.equipement, self.contrats, self.equipe = [], [], None
        self.carnet, self.plan, self.historique = plans.Carnet(), [0, ""], historique.Historique()
        self.recu, self.muet = time.time(), False
        self.vues, self.gestes = {"pc": 0, "tablette": 0}, []
        self.soute = soute.Soute(self, False)  # sans lecture de l'écran
        self.sessions = self.tenir()

    def tenir(self, fichier=None):
        """La base des sessions, en mémoire seulement si aucun fichier n'est donné."""
        return sessions.Sessions(fichier, self.historique, lambda: self.soute.vue())

    @property
    def meta(self):
        return (("authorization", "Bearer " + self.phrase),)

    def _etat(self, phase, code=None):
        if (phase, code) != (self.phase, self.code):
            traces.noter("liaison", phase + (f" ({code})" if code else ""))
        with self.cond:
            self.phase, self.code = phase, code
            if phase != "direct":
                self.trame = None
            self.recu = time.time()
            self.version += 1
            self.cond.notify_all()

    def reveiller(self):
        """L'équipe a changé : les pages ouvertes sont prévenues, même sans le jeu."""
        with self.cond:
            self.version += 1
            self.cond.notify_all()

    def equiper(self, liste):
        with self.cond:
            self.equipement = liste
            self.version += 1
            self.cond.notify_all()

    def noter_contrats(self, liste):
        self.sessions.contrats = liste
        with self.cond:
            self.contrats = liste
            self.version += 1
            self.cond.notify_all()

    def noter_plan(self, nom):
        self.sessions.plan(nom)
        with self.cond:
            self.plan = [self.plan[0] + 1, nom]
            self.version += 1
            self.cond.notify_all()

    def connecter(self, phrase):
        self.couper()
        with self.cond:
            self.phrase = phrase
            self.canal = grpc.insecure_channel(self.adresse, options=[("grpc.enable_http_proxy", 0), ("grpc.max_reconnect_backoff_ms", 3000)])
            self.stub = api_grpc.GameTelemetryServiceStub(self.canal)
            gen, stub, meta = self.generation, self.stub, self.meta
        self._etat("connexion")
        threading.Thread(target=self._boucle, args=(gen, stub, meta), daemon=True).start()

    def couper(self):
        with self.cond:
            self.generation += 1
            canal, self.canal, self.stub, self.contrat = self.canal, None, None, None
        if canal:
            canal.close()
        self._etat("arret")

    def _boucle(self, gen, stub, meta):
        attente = 1
        while gen == self.generation:
            code = "UNAVAILABLE"
            try:
                for msg in stub.TelemetryStream(api.TelemetryStreamRequest(), metadata=meta):
                    if gen != self.generation:
                        return
                    attente = 1
                    self._recevoir(msg)
            except grpc.RpcError as e:
                code = e.code().name
            except ValueError:  # canal fermé par une nouvelle connexion
                return
            if gen != self.generation:
                return
            if code in ("UNAUTHENTICATED", "UNIMPLEMENTED", "PERMISSION_DENIED"):
                self._etat("refus", code)  # réessayer avec la même phrase échouerait encore
                return self._reprendre(gen) if code == "UNAUTHENTICATED" and self.relire else None
            self._etat("attente", code)
            time.sleep(attente)
            attente = min(attente * 2, 5)

    def _reprendre(self, gen):
        """Le jeu a changé de phrase : on attend qu'il l'inscrive dans ses réglages. Une même phrase n'est essayée qu'une fois."""
        refusee = self.phrase
        while gen == self.generation:
            p = self.relire()
            if p and p != refusee and len(p) <= 128 and p.isascii() and p.isprintable() and gen == self.generation:
                traces.noter("liaison", "nouvelle phrase lue dans les réglages du jeu")
                self.reprise = p
                return self.connecter(p)
            time.sleep(self.RELIRE)

    def _recevoir(self, msg):
        t = MessageToDict(msg, preserving_proto_field_name=True, always_print_fields_with_no_presence=True)
        # Le jeu n'envoie les détails du contrat qu'une fois par révision : on garde les derniers.
        c = t.get("actor", {}).get("state", {}).get("tracked_contract")
        if self.phase != "direct":
            traces.noter("liaison", "direct")
            if self.reprise and self.reprise == self.phrase and self.garder:
                self.garder(self.phrase)
            self.reprise = ""
        traces.trame(t)
        rapport.suivre(t)
        self.historique.trame(t)
        self.sessions.trame(t)
        with self.cond:
            self.recu = time.time()
            if c:
                if "details" in c:
                    self.contrat = c
                elif self.contrat and self.contrat["revision"] == c["revision"]:
                    c["details"] = self.contrat["details"]
            for e in t.get("events", {}).get("events", []):
                self.n_evt += 1
                self.evenements = (self.evenements + [{"id": self.n_evt, "type": e["type"], "t": int(time.time() * 1000)}])[-50:]
            self.phase, self.code, self.trame = "direct", None, t
            self.version += 1
            self.cond.notify_all()

    def vue(self, appareil, n):
        with self.cond:
            self.vues[appareil] += n

    def geste(self, nom):
        """Raccourci clavier transmis aux pages ouvertes. L'appel à l'aide ne part que d'un genre d'appareil. Faux si rien n'est ouvert."""
        with self.cond:
            cible = "pc" if self.vues["pc"] else "tablette"
            if not self.vues[cible]:
                return False
            self.gestes = [*self.gestes[-4:], [max(int(time.time() * 1000), self.gestes[-1][0] + 1 if self.gestes else 0), nom, cible if nom == "aide" else ""]]
            self.version += 1
            self.cond.notify_all()
            return True

    def attendre(self, vue):
        with self.cond:
            self.cond.wait_for(lambda: self.version != vue, timeout=3)  # au plus 3 s de silence : la page sait ainsi que la liaison vit
            version = self.version
            muet = self.phase in ("connexion", "direct") and time.time() - self.recu > SILENCE  # relié, mais le jeu n'envoie plus rien
            if muet != self.muet:
                self.muet = muet
                traces.noter("liaison", "le jeu n'envoie plus rien" if muet else "le jeu envoie de nouveau")
        groupe = {"equipe": self.equipe.vue()} if self.equipe else {}  # hors du verrou : l'équipe prend le sien puis celui-ci
        groupe["soute"] = self.soute.vue()
        with self.cond:
            return version, {**groupe, "gestes": self.gestes, "phase": self.phase, "code": self.code, "adresse": self.adresse, "trame": self.trame, "evenements": self.evenements, "equipement": self.equipement, "contrats": self.contrats, "plan": self.plan, "histoire": self.historique.version, "sessions": self.sessions.version, "muet": self.muet}

    def _appel(self, methode, requete):
        stub = self.stub
        if not stub:
            return {"erreur": "DECONNECTE"}
        try:
            return MessageToDict(getattr(stub, methode)(requete, metadata=self.meta, timeout=5), preserving_proto_field_name=True, always_print_fields_with_no_presence=True)
        except grpc.RpcError as e:
            return {"erreur": e.code().name, "detail": e.details()}
        except ValueError:
            return {"erreur": "DECONNECTE"}

    def actions(self):
        return self._appel("ListTriggerableActions", api.ListTriggerableActionsRequest())

    def declencher(self, nom, maintien):
        r = api.TriggerGameActionRequest(action_name=nom)
        if maintien:
            r.hold_ms = maintien
        return self._appel("TriggerGameAction", r)


# ---------- Équipement porté, lu dans Game.log ----------
LIGNE = re.compile(rb"<AttachmentReceived> Player\[([^\]]+)\] Attachment\[[^,\]]+, ([^,\]]+), (\d+)\] Status\[(\w+)\] Port\[([^\]]+)\]")
PORT = re.compile(r"^(armor_(helmet|torso|arms|legs|undersuit)|backpack|wep_(sidearm|stocked_\d+)|weapon_attach_hand_(right|left)|(utility|gadget|medpen|oxypen|grenade|throwable|consumable)_attach_\d+)$")


CONTRAT = re.compile(rb'Added notification "(?P<texte>(?:(?!Added notification ").){1,600}?)" \[\d+\] to queue\.[^\n]{0,80}?MissionId: \[(?P<m1>[0-9a-f-]{36})\], ObjectiveId: \[(?P<o1>[0-9a-f-]*)\]'
                     rb'|<CLocalMissionPhaseMarker::CreateMarker>[^\n]*?missionId \[(?P<m2>[0-9a-f-]{36})\], generator name \[(?P<donneur>[^\]]*)\]'
                     rb'|<ObjectiveUpserted>[^\n]*?mission_id (?P<m3>[0-9a-f-]{36}) - objective_id (?P<o3>[0-9a-f-]{36}) - state MISSION_OBJECTIVE_STATE_(?P<etat3>\w+)'
                     rb'|<MissionEnded>[^\n]*?mission_id (?P<m4>[0-9a-f-]{36}) - mission_state MISSION_STATE_(?P<etat4>\w+)', re.S)
FAIT = re.compile(r"^[^:]*(termin|complet|erfüllt|abgeschlossen)", re.I)


class Contrats:
    """Contrats acceptés depuis le lancement du jeu, d'après les notifications de Game.log."""

    def __init__(self, signaler):
        self.signaler = signaler
        self.raz()

    def raz(self):
        self.tous = {}

    def lire(self, bloc):
        avant = json.dumps(self.tous)
        for x in CONTRAT.finditer(bloc):
            g = {k: v.decode("utf-8", "replace") for k, v in x.groupdict().items() if v is not None}
            ident = g.get("m1") or g.get("m2") or g.get("m3") or g.get("m4")
            if not ident.strip("0-"):
                continue
            c = self.tous.setdefault(ident, {"titre": "", "donneur": "", "etat": "", "objectifs": {}})
            if "texte" in g:
                texte = g["texte"].splitlines()[0]
                suite = re.match(r"[^:]{3,40}:\s+(\S.*)", texte)
                propre = (suite.group(1) if suite else texte).strip(" :")
                if g["o1"]:
                    o = c["objectifs"].setdefault(g["o1"], {"texte": "", "fait": False})
                    o["texte"], o["fait"] = propre, o["fait"] or bool(FAIT.match(texte))
                elif not c["titre"]:
                    c["titre"] = propre
            elif "donneur" in g:
                c["donneur"] = re.sub(r"(?<=[a-z])(?=[A-Z])", " ", g["donneur"].split("_")[0])
            elif "etat3" in g:
                o = c["objectifs"].setdefault(g["o3"], {"texte": "", "fait": False})
                o["fait"] = o["fait"] or g["etat3"] == "COMPLETED"
            else:
                c["etat"] = g["etat4"]
        if json.dumps(self.tous) != avant:
            self.signaler(self.liste())

    def liste(self):
        return [{"id": i, **c, "objectifs": [o for o in c["objectifs"].values() if o["texte"]]} for i, c in self.tous.items() if c["titre"]]


def contrats_dates(bloc):
    """Contrats d'un ancien journal, à l'heure de leur fin ou, à défaut, de leur acceptation."""
    lus, quand, l = Contrats(lambda l: None), {}, bloc.split(b"\n")
    utiles = [i for i, x in enumerate(l) if b'Added notification "' in x or b"<MissionEnded>" in x or b"<ObjectiveUpserted>" in x or b"PhaseMarker::CreateMarker>" in x]
    bloc = b"\n".join(l[i] for i in sorted({j for i in utiles for j in (i, i + 1) if j < len(l)}))  # une notification peut tenir sur deux lignes
    lus.lire(bloc)
    for x in CONTRAT.finditer(bloc):
        i, h = (x["m1"] or x["m2"] or x["m3"] or x["m4"]).decode(), re.match(historique.HEURE, bloc[bloc.rfind(b"\n<", 0, x.start()) + 1:][:60])
        if h and (i not in quand or x["etat4"]):
            quand[i] = historique.moment(h[1])
    return [{**c, "t": quand[c["id"]]} for c in lus.liste() if c["id"] in quand]


class Equipement:
    """Le jeu écrit chaque pièce qui se fixe au personnage, mais pas les retraits : une pièce ôtée reste affichée
    jusqu'à son remplacement ou la prochaine apparition du personnage."""

    def __init__(self, fichier, signaler, contrats=None, carnet=None, histoire=None):
        self.contrats, self.carnet, self.histoire = contrats, carnet, histoire
        self.fichier, self.signaler, self.noms = fichier, signaler, donnees.lire("equipement.json", {})
        self.generation = donnees.generation
        self.arrete = False
        self.raz()

    def raz(self):
        self.lu, self.joueur, self.pieces = 0, None, {}

    def lire(self):
        """Lit la suite du journal. Le fichier est refermé aussitôt : le tenir ouvert empêcherait le jeu de l'archiver."""
        try:
            taille = self.fichier.stat().st_size
            change = taille < self.lu
            if self.generation != donnees.generation:  # les noms viennent d'arriver
                self.noms, self.generation, change = donnees.lire("equipement.json", {}), donnees.generation, True
            if change:
                self.raz()
                if self.contrats:
                    self.contrats.raz()
                    self.contrats.signaler([])
            if taille > self.lu:
                with open(self.fichier, "rb") as f:
                    f.seek(self.lu)
                    bloc = f.read(taille - self.lu)
                bloc = bloc[:bloc.rfind(b"\n") + 1]  # une ligne en cours d'écriture attend la prochaine lecture
                debut = bloc.rfind(b'Added notification "')  # une notification peut tenir sur deux lignes
                if debut >= 0 and len(bloc) - debut < 2000 and b"ObjectiveId: [" not in bloc[debut:]:
                    bloc = bloc[:bloc.rfind(b"\n", 0, debut) + 1]
                self.lu += len(bloc)
                if self.contrats:
                    self.contrats.lire(bloc)
                if self.carnet:
                    self.carnet.lire(bloc)
                if self.histoire:
                    self.histoire.lire(bloc)
                for m in LIGNE.finditer(bloc):
                    change |= self.piece(*(x.decode("utf-8", "replace") for x in m.groups()))
        except OSError:
            return
        if change:
            self.signaler(self.liste())

    def piece(self, joueur, classe, ident, statut, port):
        self.joueur = self.joueur or joueur  # le premier est le personnage du menu, donc le vôtre
        port = port.lower()
        if joueur != self.joueur or statut != "persistent":
            return False
        if port == "body_itemport":
            self.pieces = {}
            return True
        self.pieces = {p: v for p, v in self.pieces.items() if v[1] != ident}
        if PORT.match(port):
            self.pieces[port] = (classe, ident)
        return True

    def liste(self):
        return [decrire(self.noms, p, c) for p, (c, _) in sorted(self.pieces.items())]

    def boucle(self):
        while not self.arrete:
            self.lire()
            time.sleep(1)


def decrire(noms, port, classe):
    nom, poids, degats, temp, genre = noms.get(classe.lower(), [classe.replace("_", " "), "", "", "", ""])
    return {"port": port, "nom": nom, "poids": poids, "degats": degats, "temp": temp, "genre": genre}


class Suivi:
    """Suit le Game.log trouvé ou choisi ; un autre choix remplace le premier sans relancer la console."""
    def __init__(self, liaison):
        self.liaison, self.log, self.lecteur = liaison, None, None

    def suivre(self, log):
        if not log or log == self.log:
            return
        if self.lecteur:
            self.lecteur.arrete = True
        liaison, self.log = self.liaison, log
        traces.noter("jeu", f"Game.log : {log}")
        liaison.carnet = plans.Carnet(donnees.DOSSIER / "mes_plans.json", log, liaison.noter_plan)
        liaison.historique.log = log

        def anciens():
            liaison.historique.archives()  # d'abord : les sessions reprennent ses morts et ses pertes
            liaison.sessions.archives(log, contrats_dates)
        self.lecteur = Equipement(log, liaison.equiper, Contrats(liaison.noter_contrats), liaison.carnet, liaison.historique)
        for lire in (liaison.carnet.archives, anciens, self.lecteur.boucle):
            threading.Thread(target=lire, daemon=True).start()

    def attendre(self, jeu):
        """Le jeu peut arriver plus tard : disque branché après coup, premier lancement."""
        while not self.log:
            self.suivre(jeu.journal())
            time.sleep(dossier.REPIT)


# ---------- starcitizen-api.com ----------
class SansRedirection(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *a):  # la clé ne doit pas suivre une redirection
        return None


OUVREUR = urllib.request.build_opener(SansRedirection)


def interroger_base(cible, cle):
    u = urlsplit(cible)
    if u.scheme or u.netloc or ".." in u.path or not CHEMIN_DISTANT.match(u.path):
        return 400, {"success": False, "message": "Chemin non autorisé", "code": 400}
    req = urllib.request.Request(BASE_DISTANTE + u.path + ("?" + u.query if u.query else ""),
                                 headers={"x-api-key": cle, "Accept": "application/json", "User-Agent": "console-cockpit/1.0"})
    try:
        with OUVREUR.open(req, timeout=30) as r:
            corps = json.loads(r.read())
            if isinstance(corps, dict):
                corps["_source"] = r.headers.get("X-Data-Source")
            return 200, corps
    except urllib.error.HTTPError as e:
        try:
            corps = json.loads(e.read())
        except ValueError:
            corps = {"success": False, "message": "Réponse illisible", "code": e.code}
        return e.code, corps
    except (OSError, ValueError) as e:
        return 502, {"success": False, "message": f"Service injoignable ({type(e).__name__})", "code": 502}


# ---------- Images libres téléchargées par visuels.py ----------
MIENNES = DONNEES / "mes_photos"  # photos choisies par le joueur, jamais envoyées ailleurs
CLASSE = re.compile(r"[A-Za-z0-9_]{1,80}")


def mes_photos():
    """Classe du vaisseau et date de sa photo, pour que la page sache quand la relire."""
    try:
        return {f.name: int(f.stat().st_mtime * 1000) for f in MIENNES.iterdir() if CLASSE.fullmatch(f.name)}
    except OSError:
        return {}


def ranger_photo(classe, image):
    """Garde la photo d'un vaisseau, ou la retire si l'image est vide."""
    if not isinstance(classe, str) or not CLASSE.fullmatch(classe) or not isinstance(image, str):
        raise ValueError
    if not image:
        (MIENNES / classe).unlink(missing_ok=True)
        return
    octets = base64.b64decode(image, validate=True)
    if not genre_image(octets):
        raise ValueError
    MIENNES.mkdir(exist_ok=True)
    provisoire = MIENNES / (classe + ".part")
    provisoire.write_bytes(octets)
    provisoire.replace(MIENNES / classe)


def bibliotheque():
    """Index limité aux images présentes sur ce PC, sans les adresses distantes."""
    try:
        index = json.loads((ICI / "web" / "visuels.json").read_text("utf-8"))
        la = {f.name for f in (DONNEES / "visuels").iterdir()}
    except (OSError, ValueError):
        return {"vaisseaux": {}, "equipement": {}, "images": {}}
    navires = {c: {v: i for v, i in vues.items() if i in la} for c, vues in index["vaisseaux"].items()}
    return {"vaisseaux": {c: v for c, v in navires.items() if v},
            "equipement": {n: i for n, i in index["equipement"].items() if i in la},
            "images": {i: x[1:] for i, x in index["images"].items() if i in la}}


# ---------- Serveur web ----------
def page(nom, langue):
    """La page porte la langue du jeu, pour s'afficher directement traduite."""
    b, l = (ICI / "web" / nom).read_bytes(), langue()
    return b.replace(b'<html lang="fr"', f'<html lang="fr" data-langue="{l}"'.encode(), 1) if l else b


def fabriquer(liaison, secrets, port, demo=False, mobile=None, langue=lambda: None, journal=lambda: None, jeu=None, suivi=None, bord=None):
    hotes = {f"127.0.0.1:{port}", f"localhost:{port}"}

    class Page(BaseHTTPRequestHandler):
        protocol_version = "HTTP/1.1"
        interdites, pause, appareil = frozenset(), 0, "pc"

        def vivant(self):
            return True

        def log_message(self, *a):
            pass

        def envoyer(self, code, corps, genre="application/json", cookie=None):
            if not isinstance(corps, bytes):
                corps = json.dumps(corps, ensure_ascii=False).encode()
            self.send_response(code)
            self.send_header("Content-Type", genre + "; charset=utf-8")
            self.send_header("Content-Length", str(len(corps)))
            self.send_header("Cache-Control", "no-store")
            if cookie:
                self.send_header("Set-Cookie", cookie)
            self.send_header("X-Content-Type-Options", "nosniff")
            self.send_header("Content-Security-Policy", "default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; frame-ancestors 'none'")
            self.end_headers()
            self.wfile.write(corps)

        def permis(self, stricte):
            """Empêche un autre site ouvert dans le navigateur de lire la télémétrie ou d'envoyer une action."""
            origine = self.headers.get("Origin")
            ok = self.headers.get("Host") in hotes and (not origine or origine in {"http://" + h for h in hotes})
            if ok and stricte:
                ok = self.headers.get("X-Console") == "1"
            if not ok:
                self.close_connection = True
                self.envoyer(403, {"erreur": "INTERDIT"})
            return ok

        def do_GET(self):
            u = urlsplit(self.path)
            if not self.permis(u.path.startswith("/api/") and u.path != "/api/flux"):
                return
            if u.path in FICHIERS:
                nom, genre = FICHIERS[u.path]
                if u.path == "/":
                    self.server.vue = True
                try:
                    self.envoyer(200, page(nom, langue) if nom.endswith(".html") else ((donnees.DOSSIER if nom in donnees.NOMS else ICI / "web") / nom).read_bytes(), genre)
                except FileNotFoundError:
                    self.envoyer(404, {"erreur": "A_TELECHARGER"})
            elif u.path == "/visuels.json":
                self.envoyer(200, bibliotheque())
            elif u.path == "/mes-photos.json":
                self.envoyer(200, mes_photos())
            elif re.fullmatch(r"/visuel/moi/[A-Za-z0-9_]{1,80}", u.path):
                try:
                    corps = (MIENNES / u.path[12:]).read_bytes()
                except OSError:
                    corps = b""
                type_image = genre_image(corps)
                self.envoyer(200, corps, type_image) if type_image else self.envoyer(404, {"erreur": "INCONNU"})
            elif re.fullmatch(r"/visuel/[0-9a-f]{16}", u.path):
                try:
                    corps = (DONNEES / "visuels" / u.path[8:]).read_bytes()
                except OSError:
                    corps = b""
                type_image = genre_image(corps)
                self.envoyer(200, corps, type_image) if type_image else self.envoyer(404, {"erreur": "INCONNU"})
            elif u.path == "/api/flux":
                self.flux(u.query != "obs")
            elif u.path == "/api/config":
                self.envoyer(200, {"demo": demo, "phrase": bool(secrets.lire("phrase")), "cle": bool(secrets.lire("cle")), "version": VERSION, "langue": langue()})
            elif u.path == "/api/donnees":
                self.envoyer(200, donnees.etat())
            elif u.path == "/api/prix":
                self.envoyer(200, prix.etat())
            elif u.path == "/api/version":
                self.envoyer(200, {"version": VERSION, "choix": False, "neuve": ""} if demo else nouveautes.etat())
            elif u.path == "/api/telemetrie":
                self.envoyer(200, reglages_jeu.etat(journal()))
            elif u.path == "/api/poste":
                self.envoyer(200, bord.etat() if bord else {})
            elif u.path == "/api/jeu":
                self.envoyer(200, jeu.etat() if jeu else {})
            elif u.path == "/api/achats":
                self.envoyer(200, achats.etat())
            elif u.path == "/api/plans":
                self.envoyer(200, liaison.carnet.etat())
            elif u.path == "/api/historique":
                self.envoyer(200, liaison.historique.etat())
            elif u.path == "/api/sessions":
                n = re.fullmatch(r"id=(\d{1,15})", u.query)
                r = liaison.sessions.detail(int(n[1])) if n else liaison.sessions.etat()
                self.envoyer(200, r) if r else self.envoyer(404, {"erreur": "INCONNU"})
            elif u.path == "/api/photos":
                self.envoyer(200, visuels.etat())
            elif u.path == "/api/mobile" and mobile:
                self.envoyer(200, mobile.etat())
            elif u.path == "/api/journal":
                self.envoyer(200, {"texte": traces.lire()})
            elif u.path == "/api/rapport":
                self.envoyer(200, {"texte": rapport.preparer(liaison, demo, langue(), jeu, (secrets.lire("phrase") if not demo else "", secrets.lire("cle")))})
            elif u.path == "/api/actions":
                self.envoyer(200, liaison.actions())
            elif u.path == "/api/base":
                if not secrets.lire("cle"):
                    self.envoyer(401, {"success": False, "message": "Aucune clé enregistrée", "code": 401})
                else:
                    self.envoyer(*interroger_base(parse_qs(u.query).get("cible", [""])[0], secrets.lire("cle")))
            else:
                self.envoyer(404, {"erreur": "INCONNU"})

        def flux(self, compte):
            """compte : une page de la console, et non l'affichage pour OBS."""
            self.send_response(200)
            self.send_header("Content-Type", "text/event-stream; charset=utf-8")
            self.send_header("Cache-Control", "no-store")
            self.send_header("Connection", "close")
            self.end_headers()
            self.close_connection, vue = True, -1
            if compte:
                liaison.vue(self.appareil, 1)
            try:
                while True:
                    vue, etat = liaison.attendre(vue)
                    if not self.vivant():
                        break  # accès fermé depuis le PC
                    self.wfile.write(b"data: " + json.dumps({**etat, "version": VERSION}, ensure_ascii=False).encode() + b"\n\n")
                    self.wfile.flush()
                    time.sleep(self.pause)
            except OSError:
                pass  # onglet fermé
            finally:
                if compte:
                    liaison.vue(self.appareil, -1)

        def vider(self):
            """Après un refus : fermer sans avoir lu la demande ferait couper la réponse par Windows."""
            try:
                self.connection.settimeout(1)
                self.rfile.read(min(max(int(self.headers.get("Content-Length") or 0), 0), 10000))
            except (OSError, ValueError):
                pass
            self.close_connection = True

        def corps(self):
            """Corps JSON de la requête, ou None s'il est invalide."""
            try:
                n = int(self.headers.get("Content-Length") or 0)
                if 0 <= n <= (4_000_000 if self.path == "/api/photo" else 10000):
                    return json.loads(self.rfile.read(n) or b"{}")
            except ValueError:
                pass
            self.close_connection = True

        def do_POST(self):
            if not self.permis(True):
                return self.vider()
            try:
                d = self.corps()
                if not isinstance(d, dict):
                    raise ValueError
                if self.path == "/api/connecter":
                    if d.get("du_jeu") is True:  # la phrase passe du fichier du jeu au serveur, jamais par la page
                        d["phrase"] = reglages_jeu.phrase(journal())
                        if not d["phrase"]:
                            return self.envoyer(400, {"erreur": "PHRASE_INVALIDE"})
                    phrase = str(d.get("phrase") or secrets.lire("phrase")).strip()
                    if not phrase or len(phrase) > 128 or not (phrase.isascii() and phrase.isprintable()):
                        return self.envoyer(400, {"erreur": "PHRASE_INVALIDE"})
                    if d.get("phrase"):
                        secrets.definir("phrase", phrase, bool(d.get("garder")))
                    liaison.connecter(phrase)
                elif self.path == "/api/deconnecter":
                    liaison.couper()
                elif self.path == "/api/oublier":
                    if d.get("nom") not in ("phrase", "cle"):
                        raise ValueError
                    secrets.definir(d["nom"], "", False)
                elif self.path == "/api/cle":
                    cle = str(d.get("cle") or "").strip()
                    if not cle or not (cle.isascii() and cle.isprintable()):
                        return self.envoyer(400, {"erreur": "CLE_INVALIDE"})
                    secrets.definir("cle", cle, bool(d.get("garder")))
                elif self.path == "/api/usb" and mobile:
                    return self.envoyer(200, relier_usb(mobile.port))
                elif self.path == "/api/donnees":
                    return self.envoyer(200, donnees.lancer())
                elif self.path == "/api/prix":
                    return self.envoyer(200, prix.actualiser())
                elif self.path == "/api/version":
                    if d.get("installer") is True:
                        if not demo:
                            nouveautes.installer(self.server.shutdown)
                        return self.envoyer(200, {"ok": True})
                    choix = d.get("prevenir"), d.get("auto")
                    if choix == (None, None) or not all(c is None or isinstance(c, bool) for c in choix):
                        raise ValueError
                    return self.envoyer(200, {"version": VERSION, "choix": False, "neuve": ""} if demo else nouveautes.etat(*choix))
                elif self.path == "/api/telemetrie":
                    if d.get("activer") is not True:
                        raise ValueError
                    faute = reglages_jeu.activer(journal(), d.get("actions") is True)
                    traces.noter("reglages", f"Game Telemetry : {faute or 'activée à la demande du joueur'}")
                    return self.envoyer(200, {**reglages_jeu.etat(journal()), **({"erreur": faute} if faute else {})})
                elif self.path == "/api/poste":
                    if not bord:
                        raise ValueError
                    faute = bord.regler(d)
                    return self.envoyer(200, {**bord.etat(), **({"erreur": faute} if faute else {})})
                elif self.path == "/api/jeu":
                    if not isinstance(d.get("dossier"), str) or not jeu or jeu.impose:
                        raise ValueError
                    faute = jeu.choisir(d["dossier"]) if not d.get("parcourir") else None
                    if d.get("parcourir") is True:
                        choisi = poste.parcourir(message("parcourir", langue()))
                        if not choisi:
                            return self.envoyer(200, {**jeu.etat(), "annule": True})
                        faute = jeu.choisir(choisi)
                    if suivi and faute in (None, "ECRITURE"):
                        suivi.suivre(jeu.journal())
                    return self.envoyer(200, {**jeu.etat(), **({"erreur": faute} if faute else {})})
                elif self.path == "/api/achats":
                    return self.envoyer(200, achats.actualiser())
                elif self.path == "/api/soute":
                    if d == {"zero": True}:
                        liaison.soute.zero()
                    elif self.appareil != "pc":  # lire l'écran du PC se décide sur le PC
                        return self.envoyer(403, {"erreur": "INTERDIT"})
                    elif isinstance(d.get("actif"), bool):
                        liaison.soute.activer(d["actif"])
                        traces.noter("reglages", f"lecture de la soute {'activée' if d['actif'] else 'arrêtée'} à la demande du joueur")
                    else:
                        raise ValueError
                elif self.path == "/api/plans":
                    erreur = None
                    if isinstance(d.get("id"), str):
                        liaison.carnet.cocher(d["id"], d.get("a"))
                    elif isinstance(d.get("retirer"), str):
                        liaison.carnet.retirer(d["retirer"])
                    else:
                        erreur = plans.actualiser()
                    return self.envoyer(200, {**liaison.carnet.etat(), **({"erreur": erreur} if erreur else {})})
                elif self.path == "/api/historique":
                    if d.get("effacer") is not True:
                        raise ValueError("demande inconnue")
                    liaison.historique.effacer()
                    return self.envoyer(200, liaison.historique.etat())
                elif self.path == "/api/sessions":
                    if d.get("nouvelle") is True:
                        liaison.sessions.fermer()
                    elif type(d.get("supprimer")) is int:
                        liaison.sessions.supprimer(d["supprimer"])
                    else:
                        raise ValueError("demande inconnue")
                    return self.envoyer(200, liaison.sessions.etat())
                elif self.path == "/api/photo":
                    ranger_photo(d.get("classe"), d.get("image"))
                    return self.envoyer(200, mes_photos())
                elif self.path == "/api/photos":
                    return self.envoyer(200, visuels.lancer())
                elif self.path == "/api/trace":
                    if not isinstance(d.get("texte"), str):
                        raise ValueError
                    traces.page(d["texte"], self.appareil)
                elif self.path == "/api/quitter":
                    self.close_connection = True
                    self.envoyer(200, {"ok": True})
                    threading.Thread(target=self.server.shutdown, daemon=True).start()
                    return
                elif self.path == "/api/mobile" and mobile:
                    if isinstance(d.get("garder"), bool):
                        return self.envoyer(200, mobile.memoriser(d["garder"]))
                    return self.envoyer(200, mobile.ouvrir() if d.get("ouvrir") else mobile.fermer())
                elif self.path == "/api/equipe" and liaison.equipe:
                    e, geste = liaison.equipe, d.get("geste")
                    if geste in ("entrer", "quitter") and self.appareil != "pc":
                        return self.envoyer(403, {"erreur": "INTERDIT"})
                    try:
                        if geste == "entrer":
                            e.entrer(d.get("code"), d.get("nom"), d.get("role", ""))
                        elif geste == "quitter":
                            e.quitter()
                        else:
                            e.agir(geste, d.get("d"))
                    except Refus as r:
                        return self.envoyer(409, {"erreur": str(r)})
                elif self.path == "/api/action":
                    m = int(d.get("maintien") or 0)
                    if not isinstance(d.get("nom"), str) or not 0 <= m <= 10000:
                        raise ValueError
                    if d["nom"] in self.interdites:
                        return self.envoyer(403, {"erreur": "INTERDIT"})
                    r = liaison.declencher(d["nom"], m)
                    traces.noter("commande", f"{d['nom']}{f' maintien {m} ms' if m else ''} depuis {self.appareil} : {r.get('erreur') or str(r.get('status', '')).replace('TRIGGER_GAME_ACTION_STATUS_', '')} {r.get('message') or r.get('detail') or ''}".strip())
                    return self.envoyer(200, r)
                else:
                    return self.envoyer(404, {"erreur": "INCONNU"})
                self.envoyer(200, {"ok": True})
            except (ValueError, AttributeError, TypeError):
                self.close_connection = True
                self.envoyer(400, {"erreur": "REQUETE_INVALIDE"})

    class Serveur(ThreadingHTTPServer):
        daemon_threads = True
        request_queue_size = 64  # une page demande une quinzaine de fichiers d'un coup
        allow_reuse_address = False  # sous Windows, True laisserait deux serveurs prendre le même port

        def handle_error(self, request, client_address):
            """Une page fermée ou rechargée coupe sa connexion : ce n'est pas une erreur à afficher."""
            e = sys.exc_info()[1]
            if not isinstance(e, ConnectionError):
                traces.noter("erreur", f"{type(e).__name__} : {e}")
                super().handle_error(request, client_address)

    if mobile:
        reduite = page_mobile(Page, mobile, liaison, demo, ICI / "web", lambda nom: page(nom, langue))
        mobile.fabrique = lambda ip, p: Serveur((ip, p), reduite)
    return Serveur(("127.0.0.1", port), Page)


def deja_lancee(port, demo):
    """Version de la console qui occupe déjà ce port, ou None si c'est un autre programme."""
    req = urllib.request.Request(f"http://127.0.0.1:{port}/api/config", headers={"X-Console": "1"})
    try:
        with urllib.request.build_opener(urllib.request.ProxyHandler({})).open(req, timeout=3) as r:
            c = json.loads(r.read())
            return c.get("version", "ancienne") if c.get("demo") is demo else None
    except (OSError, ValueError, AttributeError):
        return None


def fermer_autre(port):
    """Demande à l'autre console de s'arrêter, comme son bouton Quitter."""
    req = urllib.request.Request(f"http://127.0.0.1:{port}/api/quitter", b"{}", {"X-Console": "1", "Content-Type": "application/json"})
    try:
        with urllib.request.build_opener(urllib.request.ProxyHandler({})).open(req, timeout=5) as r:
            return r.status == 200
    except OSError:
        return False


def main():
    a = argparse.ArgumentParser(description=__doc__)
    a.add_argument("--port", type=int, default=8642, help="port de la page web")
    a.add_argument("--jeu", type=int, default=2942, help="port du service de télémétrie du jeu")
    a.add_argument("--demo", action="store_true", help="simule le jeu, sans Star Citizen")
    a.add_argument("--log", type=Path, help="chemin de Game.log, s'il n'est pas trouvé tout seul")
    a.add_argument("--sans-log", action="store_true", help="ne lit pas Game.log : ni équipement ni contrats affichés")
    a.add_argument("--wifi-adresse", help="adresse du PC pour l'accès téléphone, si celle trouvée ne convient pas")
    a.add_argument("--relais", default=RELAIS, help="serveur ntfy utilisé par l'équipe, le même pour tous")
    a.add_argument("--sans-navigateur", action="store_true")
    a.add_argument("--bavard", action="store_true", help="affiche aussi le journal technique dans la console")
    a.add_argument("--attendre", action="store_true", help="n'ouvre la fenêtre qu'au démarrage du jeu")
    a.add_argument("--apres-maj", action="store_true", help=argparse.SUPPRESS)
    a.add_argument("--verifier", metavar="VERSION", help=argparse.SUPPRESS)
    o = a.parse_args()
    if o.verifier:  # essai d'un programme qui vient d'être téléchargé : tout est chargé, rien n'est ouvert
        os._exit(0 if o.verifier == VERSION and (ICI / "chiffres.json").is_file() and all((ICI / "web" / n).is_file() for n, _ in FICHIERS.values() if n.endswith((".js", ".html", ".css"))) else 1)
    if sys.stdout:  # absente dans l'exécutable, qui n'a pas de console
        sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    else:
        sys.stdout = sys.stderr = open(os.devnull, "w", encoding="utf-8")
    traces.ouvrir(None if o.demo else DONNEES, o.bavard)
    traces.noter("demarrage", f"version {VERSION}, Windows {sys.getwindowsversion().build}, port {o.port}{', démo' if o.demo else ''}")
    secrets, port_jeu = Secrets(None if o.demo else DONNEES / "secrets.dat"), o.jeu
    if o.demo:
        from faux_jeu import demarrer
        faux, port_jeu = demarrer("demo")
        secrets.definir("phrase", "demo", False)
    liaison = Liaison(f"127.0.0.1:{port_jeu}")
    relais = o.relais
    if o.demo and relais == RELAIS:  # la démo ne contacte personne
        from faux_relais import demarrer as demarrer_relais
        relais = demarrer_relais()[1]
    liaison.equipe = Equipe(liaison.reveiller, secrets, relais)
    if o.demo:
        from faux_jeu import CONTRATS, EQUIPEMENT, histoire
        liaison.historique.d.update(histoire())
        liaison.soute.exemple()
        liaison.sessions.exemple()
        liaison.noter_contrats(CONTRATS)
        noms = donnees.lire("equipement.json", {})
        liaison.equiper([decrire(noms, p, c) for p, c in EQUIPEMENT])
    else:
        liaison.historique = historique.Historique(donnees.DOSSIER / "historique.json")
        liaison.soute = soute.Soute(liaison)
        liaison.sessions = liaison.tenir(donnees.DOSSIER / "sessions.db")
        liaison.soute.lancer()
    jeu, suivi = dossier.Dossier(o.log), None
    if not o.demo and not o.sans_log:
        suivi = Suivi(liaison)
        threading.Thread(target=suivi.attendre, args=(jeu,), daemon=True).start()
    bord = poste.Poste(None if o.demo else DONNEES / "windows.json", o.port, liaison, lambda: langue_jeu(jeu.journal()))
    mobile = Mobile(o.port + 8, o.wifi_adresse, secrets)
    def servir(essais):  # l'ancienne console met un instant à rendre le port
        while True:
            try:
                return fabriquer(liaison, secrets, o.port, o.demo, mobile, lambda: langue_jeu(jeu.journal()), lambda: None if o.demo else jeu.journal(), None if o.demo else jeu, suivi, bord)
            except OSError:
                essais -= 1
                if not essais:
                    raise
                time.sleep(.5)

    web = None
    try:
        web = servir(60 if o.apres_maj else 1)
    except OSError:
        autre = deja_lancee(o.port, o.demo)
        if autre and nouveautes.rang(autre) >= nouveautes.rang(VERSION):  # la même, ou une plus récente : elle reste en place
            print(f"La console tourne déjà : http://127.0.0.1:{o.port}")
            if not o.sans_navigateur and not o.attendre:
                bord.ouvrir()
            return
        langue = langue_jeu(jeu.journal())
        if autre:  # une version plus ancienne laisse sa place toute seule
            traces.noter("demarrage", f"ferme la version {autre}")
            try:
                web = servir(30) if fermer_autre(o.port) else None
            except OSError:
                pass
        if not web:
            prevenir(message("version", langue) if autre else message("port", langue, o.port, o.port + 1))
            sys.exit(1)
    if not o.demo:  # seulement si le joueur a demandé de retenir sa phrase sur ce PC
        liaison.relire = lambda: reglages_jeu.phrase(jeu.journal()) if "phrase" in secrets.enregistres else ""
        liaison.garder = lambda p: secrets.definir("phrase", p, True)
    if secrets.lire("phrase"):
        liaison.connecter(secrets.lire("phrase"))
    threading.Thread(target=mobile.reprendre, daemon=True).start()
    threading.Thread(target=liaison.equipe.reprendre, daemon=True).start()
    adresse = f"http://127.0.0.1:{o.port}"
    print(f"Console prête : {adresse}\nPour l'arrêter : bouton Quitter de l'interface.", flush=True)
    bord.arreter = web.shutdown
    if not o.sans_navigateur:
        bord.lancer(o.attendre)
    if o.sans_navigateur or o.attendre:
        pass
    elif o.apres_maj:  # la page déjà ouverte se recharge seule ; si elle a été fermée, on en ouvre une
        threading.Timer(20, lambda: getattr(web, "vue", False) or bord.ouvrir()).start()
    else:
        threading.Thread(target=bord.ouvrir, daemon=True).start()
    if not o.demo:
        threading.Thread(target=nouveautes.nettoyer, daemon=True).start()
        threading.Thread(target=nouveautes.au_lancement, args=(web.shutdown,), daemon=True).start()
    try:
        web.serve_forever()
    except KeyboardInterrupt:
        pass
    bord.fermer()
    liaison.couper()
    try:
        liaison.sessions.ecrire()
    except Exception as e:  # la fermeture passe avant tout
        print(f"Sessions : {e}")
    nouveautes.relancer()
    os._exit(0)  # les flux ouverts ne doivent pas retenir le programme


if __name__ == "__main__":
    main()
