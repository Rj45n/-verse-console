"""Équipe : les consoles d'un même groupe s'échangent ce que les joueurs saisissent.

Les messages passent par un relais public (ntfy.sh), chiffrés avec une clé tirée du code d'équipe : le relais ne voit
ni les textes, ni les noms, ni le code. Aucune donnée du jeu n'entre ici : la licence du SDK interdit de l'envoyer.
Ce module ne reçoit donc jamais la télémétrie, seulement des textes et des nombres tapés par le joueur.
"""
import base64, ctypes, hashlib, json, os, re, secrets, threading, time, urllib.error, urllib.request

import traces

RELAIS = "https://ntfy.sh"
ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789"  # sans I, L, O, 0, 1
DUREE = 12 * 3600  # le relais garde les messages 12 h
MEMBRES, TACHES = 20, 40
IDENT = re.compile(r"[0-9a-f]{12}")
ROLES = ("", "pilote", "tireur", "soigneur", "ingenieur", "mineur", "transporteur", "infanterie", "eclaireur")


# ---------- Chiffrement : AES-256-GCM de Windows (CNG) ----------
class _Mode(ctypes.Structure):
    _fields_ = [("cbSize", ctypes.c_ulong), ("dwInfoVersion", ctypes.c_ulong), ("pbNonce", ctypes.c_void_p), ("cbNonce", ctypes.c_ulong),
                ("pbAuthData", ctypes.c_void_p), ("cbAuthData", ctypes.c_ulong), ("pbTag", ctypes.c_void_p), ("cbTag", ctypes.c_ulong),
                ("pbMacContext", ctypes.c_void_p), ("cbMacContext", ctypes.c_ulong), ("cbAAD", ctypes.c_ulong), ("cbData", ctypes.c_ulonglong), ("dwFlags", ctypes.c_ulong)]


def _gcm(nom, cle, nonce, donnees, lie, sceau):
    """Rend (données, sceau). Lève ValueError si Windows refuse, par exemple quand le sceau est faux."""
    b, P, L = ctypes.windll.bcrypt, ctypes.c_void_p, ctypes.c_ulong
    alg, k = P(), P()

    def ok(r):
        if r:
            raise ValueError("chiffrement refusé")
    ok(b.BCryptOpenAlgorithmProvider(ctypes.byref(alg), ctypes.c_wchar_p("AES"), None, L(0)))
    try:
        mode = ctypes.create_unicode_buffer("ChainingModeGCM")
        ok(b.BCryptSetProperty(alg, ctypes.c_wchar_p("ChainingMode"), mode, L(ctypes.sizeof(mode)), L(0)))
        ok(b.BCryptGenerateSymmetricKey(alg, ctypes.byref(k), None, L(0), cle, L(len(cle)), L(0)))
        n, a, s = (ctypes.create_string_buffer(x, len(x)) for x in (nonce, lie, sceau))
        i = _Mode(cbSize=ctypes.sizeof(_Mode), dwInfoVersion=1, pbNonce=ctypes.addressof(n), cbNonce=len(nonce), pbAuthData=ctypes.addressof(a), cbAuthData=len(lie),
                  pbTag=ctypes.addressof(s), cbTag=len(sceau))
        sortie, lus = ctypes.create_string_buffer(max(1, len(donnees))), L()
        ok(getattr(b, nom)(k, donnees, L(len(donnees)), ctypes.byref(i), None, L(0), sortie, L(len(donnees)), ctypes.byref(lus), L(0)))
        return sortie.raw[:lus.value], s.raw
    finally:
        if k:
            b.BCryptDestroyKey(k)
        b.BCryptCloseAlgorithmProvider(alg, L(0))


def chiffrer(cle, clair, lie):
    nonce = os.urandom(12)
    corps, sceau = _gcm("BCryptEncrypt", cle, nonce, clair, lie, bytes(16))
    return base64.b64encode(nonce + corps + sceau).decode()


def dechiffrer(cle, texte, lie):
    b = base64.b64decode(texte, validate=True)
    if len(b) < 28:
        raise ValueError("message trop court")
    return _gcm("BCryptDecrypt", cle, b[:12], b[12:-16], lie, b[-16:])[0]


# ---------- Code d'équipe ----------
def nouveau_code():
    c = "".join(secrets.choice(ALPHABET) for _ in range(16))  # environ 79 bits
    return "-".join(c[i:i + 4] for i in range(0, 16, 4))


def lire_code(texte):
    c = re.sub(r"[\s-]", "", str(texte)).upper()
    if len(c) != 16 or set(c) - set(ALPHABET):
        raise Refus("CODE_INVALIDE")
    return "-".join(c[i:i + 4] for i in range(0, 16, 4))


class Refus(Exception):
    pass


# ---------- Contrôle de ce qui est saisi ou reçu ----------
def texte(v, n, vide=True):
    if not isinstance(v, str):
        raise ValueError
    v = " ".join("".join(c if c.isprintable() else " " for c in v).split())[:n]
    if not v and not vide:
        raise ValueError
    return v


def entier(v, a, b):
    if isinstance(v, bool) or not isinstance(v, (int, float)) or not a <= v <= b:
        raise ValueError
    return int(v)


def ident(v):
    if not isinstance(v, str) or not IDENT.fullmatch(v):
        raise ValueError
    return v


def controler(genre, d):
    """Garde seulement les champs connus, bornés. Une autre console n'est pas crue sur parole."""
    if not isinstance(d, dict):
        raise ValueError
    if genre == "moi":
        if d.get("role") not in ROLES:
            raise ValueError
        return {"nom": texte(d.get("nom"), 24, False), "role": d["role"], "pret": d.get("pret") is True}
    if genre == "parti":
        return {}
    if genre in ("rdv", "sos"):  # lieu choisi par le joueur ; vide : annulé
        return {"lieu": texte(d.get("lieu"), 60), "sys": texte(d.get("sys", ""), 20), "note": texte(d.get("note", ""), 140)}
    if genre == "secours":
        return {"pour": ident(d["pour"]) if d.get("pour") else ""}
    if genre == "titre":
        return {"texte": texte(d.get("texte"), 60)}
    if genre == "tache":
        return {"id": ident(d.get("id")), "texte": texte(d.get("texte"), 80, False), "fait": d.get("fait") is True, "ote": d.get("ote") is True, "ordre": entier(d.get("ordre"), 0, 10**14)}
    if genre == "depart":
        return {"a": entier(d.get("a"), 0, 10**14)}
    if genre == "butin":
        return {"gain": entier(d.get("gain"), 0, 10**12), "frais": entier(d.get("frais"), 0, 10**12), "parts": entier(d.get("parts"), 1, 100)}
    raise ValueError


class SansRedirection(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *a):
        return None


class Equipe:
    """Chaque élément garde sa version la plus récente : l'ordre d'arrivée des messages n'a pas d'importance."""

    def __init__(self, signaler, coffre=None, relais=RELAIS):
        if not re.fullmatch(r"https://[\w.-]+(:\d+)?|http://127\.0\.0\.1:\d+", relais):
            raise ValueError("Le relais doit être une adresse https://")
        self.signaler, self.coffre, self.relais = signaler, coffre, relais
        self.verrou, self.envoi, self.gen, self.flux = threading.RLock(), threading.Lock(), 0, None
        self.ouvreur = urllib.request.build_opener(SansRedirection)
        self.raz()

    def raz(self):
        self.code, self.moi, self.etat, self.erreur = "", "", "arret", ""
        self.cle, self.sujet, self.elements = b"", "", {}
        self.decalage, self.dernier_ts, self.dernier_id, self.pour_nom = 0, 0, "", {}

    # -- horloge commune : celle du relais, pour que le compte à rebours soit le même partout
    def heure(self):
        return int((time.time() + self.decalage) * 1000)

    def regler(self, t):
        """Le relais donne l'heure à la seconde : un petit écart n'est pas une horloge fausse."""
        ecart = t + .5 - time.time()
        if abs(ecart - self.decalage) > 1.5:
            self.decalage = ecart if abs(ecart) > 1.5 else 0

    def vue(self):
        with self.verrou:
            if not self.code:
                return {"etat": "arret", "relais": self.relais.split("//")[1]}
            e, un = self.elements, lambda k: (self.elements.get(k) or {}).get("d")
            membres = [{"id": k[1], **v["d"], "moi": k[1] == self.moi} for k, v in e.items() if k[0] == "moi" and self.present(k[1])]
            la = {m["id"] for m in membres}
            secours = [(k[1], v["d"]["pour"]) for k, v in e.items() if k[0] == "secours" and v["d"]["pour"] and k[1] in la]
            return {"etat": self.etat, "erreur": self.erreur, "relais": self.relais.split("//")[1], "code": self.code, "moi": self.moi, "heure": self.heure(),
                    "membres": sorted(membres, key=lambda m: (not m["moi"], m["nom"].lower())),
                    "rdv": {**un(("rdv",)), "par": e[("rdv",)]["de"], "t": e[("rdv",)]["t"]} if (un(("rdv",)) or {}).get("lieu") else None,
                    "sos": [{**v["d"], "de": k[1], "t": v["t"], "secours": [s for s, p in secours if p == k[1]]} for k, v in sorted(e.items(), key=lambda x: x[1]["t"]) if k[0] == "sos" and v["d"]["lieu"] and k[1] in la],
                    "titre": (un(("titre",)) or {}).get("texte", ""),
                    "taches": sorted((v["d"] for k, v in e.items() if k[0] == "tache" and not v["d"]["ote"]), key=lambda t: (t["ordre"], t["id"])),
                    "depart": (un(("depart",)) or {}).get("a", 0), "butin": un(("butin",))}

    def present(self, m):
        la, parti = self.elements.get(("moi", m)), self.elements.get(("parti", m))
        return bool(la) and (not parti or la["t"] > parti["t"])

    # -- entrer, sortir
    def entrer(self, code, nom, role="", moi=None):
        code, d = lire_code(code) if code else nouveau_code(), controler("moi", {"nom": nom, "role": role})
        self.fermer()
        with self.verrou:
            self.raz()
            self.code, self.moi, self.etat = code, moi or secrets.token_hex(6), "connexion"
            brut = code.replace("-", "").encode()
            self.cle = hashlib.sha256(b"verse-console equipe cle 1:" + brut).digest()
            self.sujet = "vc" + hashlib.sha256(b"verse-console equipe sujet 1:" + brut).hexdigest()[:40]
            self.gen += 1
            gen = self.gen
        traces.cacher(code, "[code]")
        traces.cacher(self.sujet, "[sujet]")
        try:
            self.publier("moi", d)
            if self.decalage:  # horloge du PC fausse : on repart avec l'heure du relais
                self.dernier_ts = 0
                self.elements.clear()
                self.publier("moi", d)
        except Refus:
            with self.verrou:
                if gen == self.gen:
                    self.gen += 1
                    self.raz()
            self.signaler()
            raise
        self.garder()
        threading.Thread(target=self.ecouter, args=(gen,), daemon=True).start()

    def reprendre(self):
        """Après un redémarrage, revient dans l'équipe quittée depuis moins de 12 h."""
        try:
            s = json.loads(self.coffre.lire("equipe") or "{}")
            if not s:
                return
            if not 0 <= time.time() - s["t"] < DUREE:
                return self.coffre.definir("equipe", "", False)
            self.entrer(s["code"], s["nom"], s["role"], ident(s["moi"]))
        except (Refus, ValueError, KeyError, TypeError):
            traces.noter("equipe", "reprise impossible")

    def garder(self):
        if self.coffre and self.code:
            m = self.elements[("moi", self.moi)]["d"]
            self.coffre.definir("equipe", json.dumps({"code": self.code, "nom": m["nom"], "role": m["role"], "moi": self.moi, "t": time.time()}), True)

    def quitter(self):
        if self.code:
            try:
                self.publier("parti", {})
            except Refus:
                pass  # sans réseau, on sort quand même
        self.fermer()
        with self.verrou:
            self.raz()
        if self.coffre:
            self.coffre.definir("equipe", "", False)
        self.signaler()

    def fermer(self):
        with self.verrou:
            self.gen += 1
            flux, self.flux = self.flux, None
        if flux:
            threading.Thread(target=flux.close, daemon=True).start()  # la fermeture peut attendre la lecture en cours

    # -- envoyer
    def agir(self, genre, d):
        if not self.code:
            raise Refus("SANS_EQUIPE")
        if genre in ("parti",):
            raise ValueError
        d = controler(genre, d)
        if genre == "tache" and ("tache", d["id"]) not in self.elements and len(self.vue()["taches"]) >= TACHES:
            raise Refus("TROP")
        self.publier(genre, d)
        if genre == "moi":
            self.garder()

    def publier(self, genre, d):
        with self.envoi:
            with self.verrou:
                self.dernier_ts = t = max(self.heure(), self.dernier_ts + 1)
                cle, sujet, de, gen = self.cle, self.sujet, self.moi, self.gen
            clair = json.dumps({"g": genre, "de": de, "t": t, "d": d}, ensure_ascii=False).encode()
            # Firebase: no : le relais ne transmet pas le message aux serveurs de notification de Google
            req = urllib.request.Request(f"{self.relais}/{sujet}", chiffrer(cle, clair, sujet.encode()).encode(), {"Firebase": "no", "Content-Type": "text/plain", "User-Agent": "console-cockpit/1.0"})
            try:
                with self.ouvreur.open(req, timeout=10) as r:
                    self.regler(json.loads(r.read(20000))["time"])
            except urllib.error.HTTPError as e:
                traces.noter("equipe", f"envoi refusé ({e.code})")
                raise Refus("RELAIS_SATURE" if e.code in (429, 507) else "RELAIS_REFUS") from None
            except (OSError, ValueError, KeyError, TypeError) as e:
                traces.noter("equipe", f"envoi impossible ({type(e).__name__})")
                raise Refus("RELAIS_INJOIGNABLE") from None
            if gen == self.gen:
                self.appliquer(genre, de, t, d)
        traces.noter("equipe", f"envoi {genre}")
        self.signaler()

    # -- recevoir
    def appliquer(self, genre, de, t, d):
        k = (genre,) if genre in ("rdv", "titre", "depart", "butin") else (genre, d["id"]) if genre == "tache" else (genre, de)
        with self.verrou:
            ancien = self.elements.get(k)
            if ancien and (ancien["t"], ancien["de"]) >= (t, de):
                return False
            if not ancien and sum(x[0] == genre for x in self.elements) >= {"tache": 200}.get(genre, MEMBRES * 3):
                return False
            self.elements[k] = {"t": t, "de": de, "d": d}
            return True

    def recevoir(self, ligne):
        """Une ligne du relais. Rend vrai si l'affichage doit changer."""
        m = json.loads(ligne)
        if m.get("event") == "open":
            self.regler(m["time"])
            return False
        if m.get("event") != "message":
            return False
        self.dernier_id = m["id"] if re.fullmatch(r"\w{1,40}", m["id"]) else self.dernier_id
        c = json.loads(dechiffrer(self.cle, m["message"], self.sujet.encode()))
        t = entier(c["t"], 1, self.heure() + 60_000)
        if t < self.heure() - 2 * DUREE * 1000:
            return False
        with self.verrou:
            self.dernier_ts = max(self.dernier_ts, t)
        return self.appliquer(c["g"], ident(c["de"]), t, controler(c["g"], c["d"]))

    def ecouter(self, gen):
        attente = 1
        while gen == self.gen:
            code = "RELAIS_INJOIGNABLE"
            try:
                req = urllib.request.Request(f"{self.relais}/{self.sujet}/json?since={self.dernier_id or '12h'}", headers={"User-Agent": "console-cockpit/1.0"})
                r = self.ouvreur.open(req, timeout=100)  # le relais écrit au moins toutes les 45 s
                with self.verrou:
                    if gen != self.gen:
                        return r.close()
                    self.flux, self.etat, self.erreur = r, "direct", ""
                traces.noter("equipe", "relais relié")
                self.signaler()
                while gen == self.gen:
                    ligne = r.readline(20000)
                    if not ligne:
                        break
                    attente = 1
                    try:
                        if gen == self.gen and self.recevoir(ligne):
                            self.signaler()
                    except (ValueError, KeyError, TypeError, AttributeError):
                        traces.noter("equipe", "message illisible ignoré")
            except urllib.error.HTTPError as e:
                code = "RELAIS_SATURE" if e.code in (429, 507) else "RELAIS_REFUS"
            except (OSError, ValueError, AttributeError):
                pass  # coupure, ou flux fermé par une sortie de l'équipe
            if gen != self.gen:
                return
            with self.verrou:
                self.etat, self.erreur = "attente", code
            traces.noter("equipe", f"relais coupé ({code})")
            self.signaler()
            time.sleep(attente)
            attente = min(attente * 2, 60)
