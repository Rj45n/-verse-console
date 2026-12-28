"""Plans de fabrication : la liste publique tirée des fichiers du jeu, et le carnet des plans que le joueur possède.

La liste entière est téléchargée sur un clic : sa source ne sait pas quels plans vous avez. Le carnet reste sur ce PC."""
import json, re, threading, time, urllib.request
from concurrent.futures import ThreadPoolExecutor

import donnees

LISTE = "https://raw.githubusercontent.com/StarCitizenWiki/scunpacked-data/master/blueprints.json"
MISSIONS = "https://api.star-citizen.wiki/api/missions?page%5Bsize%5D=200&filter%5Bhas_blueprints%5D=1&page%5Bnumber%5D={}"
DELAI = 1800
GENRES = {"armure": ("Char_",), "arme": ("WeaponPersonal",), "accessoire": ("WeaponAttachment",), "canon": ("WeaponGun",),
          "composant": ("PowerPlant", "Cooler", "Shield", "Radar", "QuantumDrive"), "outil": ("WeaponMining", "MiningModifier", "Salvage", "TractorBeam", "Gadget")}
RECU = re.compile(rb'Added notification "([^\r\n]{3,300}?)" \[\d+\] to queue')
ANNONCES = ("Received Blueprint: %s", "Schémas reçu : %s")  # texte du jeu, puis celui de la traduction française
verrou = threading.Lock()
simple = lambda cle: re.sub(r"scitem|_", "", re.sub(r"^item_?name_?", "", cle.lower()))


# ---------- Liste publique ----------
def ouvrir(adresse):
    with urllib.request.urlopen(urllib.request.Request(adresse, headers={"User-Agent": "console-locale/1.0", "Accept": "application/json"}), timeout=60) as r:
        return json.loads(r.read(40_000_000))


def missions():
    d = ouvrir(MISSIONS.format(1))
    with ThreadPoolExecutor(2) as groupe:
        suite = list(groupe.map(lambda n: ouvrir(MISSIONS.format(n)), range(2, min(d["meta"]["last_page"], 40) + 1)))
    return [m for p in (d, *suite) for m in p["data"]]


def ingredients(noeud, choix=0):
    """[nom, quantité, 1 si elle est en SCU, 1 si c'est au choix avec le suivant]"""
    r, enfants = [], noeud.get("Children") or []
    variantes = int(noeud.get("Kind") == "group" and noeud.get("RequiredCount") == 1 and len(enfants) > 1)
    for x in enfants:
        if x["Kind"] in ("resource", "item"):
            scu = x["Kind"] == "resource"
            r.append([str(x["Name"]).removesuffix(" (Ore)")[:60], x["QuantityScu" if scu else "Quantity"], int(scu), choix or variantes])
        else:
            r += ingredients(x, choix or variantes)
    return r


def preparer(liste, brutes):
    """plans : [clé, classe, nom, genre, secondes, connu d'office, ingrédients, missions] ; missions : [titre, donneur, systèmes, rang, illégale, identifiants, mission préalable, nombre de plans possibles]"""
    rang, lignes, par = {}, [], {}
    for m in brutes:
        titre = donnees.propre(m.get("title") or "")
        if not m.get("released") or m.get("not_for_release") or m.get("work_in_progress") or len(titre.replace("…", "").strip()) < 3:
            continue
        donneur, mini = (m.get("faction") or {}).get("name") or m.get("mission_giver") or "", (m.get("min_standing") or {}).get("name") or ""
        ligne = [titre[:120], donneur[:60] if donnees.montrable(donneur) else "", sorted(m.get("star_systems") or []), mini[:60] if donnees.montrable(mini) else "", int(bool(m.get("illegal")))]
        cle = json.dumps(ligne)
        if cle not in rang:
            rang[cle] = len(lignes)
            lignes.append([*ligne, [], 1, 0])
        l = lignes[rang[cle]]
        l[5] += [u for u in [m.get("uuid"), *(v.get("uuid") for v in m.get("variants") or [])] if u and u not in l[5]]
        l[6], l[7] = l[6] & int(bool(m.get("has_prerequisites"))), max(l[7], len(m.get("blueprints") or []))
        for b in m.get("blueprints") or []:
            par.setdefault(b["link"].rsplit("/", 1)[-1], set()).add(rang[cle])
    plans = []
    for x in liste:
        o, palier = x["Output"], (x.get("Tiers") or [None])[0]
        if x.get("Kind") != "creation" or not palier or not o.get("Class") or not donnees.montrable(o.get("Name")):
            continue
        genre = next((g for g, debuts in GENRES.items() if (o.get("Type") or "").startswith(debuts)), "autre")
        plans.append([x["Key"][:120], o["Class"].lower()[:120], o["Name"][:120], genre, int(palier.get("CraftTimeSeconds") or 0), int(bool(x["Availability"]["Default"])),
                      ingredients(palier["Requirements"]), sorted(par.get(x["UUID"], ()))])
    if not plans:
        raise ValueError("liste vide")
    return {"t": int(time.time()), "version": str((brutes[0].get("version") if brutes else "") or "").split("-")[0], "missions": lignes, "plans": sorted(plans, key=lambda p: p[2].lower())}


def publics():
    return donnees.lire("plans.json", {"t": 0, "plans": [], "missions": []})


def actualiser():
    with verrou:
        d = publics()
        if 0 <= time.time() - d["t"] < DELAI and all(len(m) > 7 for m in d["missions"][:1]):
            return None
        try:
            with ThreadPoolExecutor(2) as groupe:
                liste, brutes = groupe.submit(ouvrir, LISTE), groupe.submit(missions)
                d = preparer(liste.result(), brutes.result())
            donnees.DOSSIER.mkdir(parents=True, exist_ok=True)
            essai = donnees.DOSSIER / "plans.tmp"
            essai.write_text(json.dumps(d, ensure_ascii=False), "utf-8")
            essai.replace(donnees.DOSSIER / "plans.json")
            return None
        except (OSError, ValueError, KeyError, TypeError, AttributeError):
            return "WIKI_INJOIGNABLE"


# ---------- Traduction installée dans le jeu ----------
def traduction(log):
    """Fichier de textes de la langue réglée dans le jeu, s'il y en a un."""
    try:
        r = re.findall(r'^\s*g_language\s*=\s*"?([\w()]+)', (log.parent / "user.cfg").read_text("utf-8", "replace"), re.I | re.M)
        f = log.parent / "data" / "Localization" / r[-1] / "global.ini"
        return f if f.is_file() else None
    except (OSError, IndexError, AttributeError):
        return None


def textes(fichier):
    """({classe d'objet: nom traduit}, annonce d'un plan reçu, {clé: titre de mission})"""
    noms, annonce, titres = {}, None, {}
    try:
        with open(fichier, encoding="utf-8-sig", errors="replace") as f:
            for l in f:
                cle, egal, v = l.partition("=")
                cle = cle.split(",")[0].strip().lower()
                if egal and cle.startswith(("item_name", "itemname")):
                    noms.setdefault(simple(cle), v.strip()[:120])
                elif cle == "crafting_hud_notification_received_blueprint" and v.count("%s") == 1:
                    annonce = v.strip()
                elif egal and "title" in cle:
                    titres[cle] = v.strip()[:300]
    except (OSError, TypeError):
        pass
    return noms, annonce, titres


# ---------- Carnet du joueur ----------
class Carnet:
    """Le jeu n'annonce un plan qu'au moment où il est reçu : les plus anciens se cochent à la main."""

    def __init__(self, fichier=None, log=None, signaler=lambda nom: None):
        self.fichier, self.log, self.signaler, self.cond = fichier, log, signaler, threading.RLock()
        self.d = {"recus": [], "main": {}, "journaux": []}
        try:
            lu = json.loads(fichier.read_text("utf-8")) if fichier else {}
            self.d.update({k: v for k, v in lu.items() if isinstance(v, type(self.d.get(k)))})
        except (OSError, ValueError, AttributeError):
            pass
        self.ini = traduction(log)
        self.noms, annonce, self.titres = textes(self.ini) if self.ini else ({}, None, {})
        self.places = (None, {})
        self.annonces = [re.compile(re.escape(a.split("%s")[0].strip()).replace("\\ ", r"\s*") + r"\s*(.+)" + re.escape(a.split("%s")[1].strip()), re.S) for a in dict.fromkeys((*ANNONCES, annonce)) if a]

    def garder(self):
        if self.fichier:
            self.fichier.parent.mkdir(parents=True, exist_ok=True)
            essai = self.fichier.with_suffix(".tmp")
            essai.write_text(json.dumps(self.d, ensure_ascii=False), "utf-8")
            essai.replace(self.fichier)

    def lire(self, bloc):
        neufs = []
        for m in RECU.finditer(bloc):
            texte = m[1].decode("utf-8", "replace").strip(" :")
            r = next((r for r in (a.fullmatch(texte) for a in self.annonces) if r), None)
            nom = r and r[1].strip(" :")[:120]
            if nom and nom not in self.d["recus"] and nom not in neufs:
                neufs.append(nom)
        if neufs:
            with self.cond:
                self.d["recus"] += neufs
                self.garder()
            self.signaler(neufs[-1])

    def archives(self):
        """Lit une seule fois chaque ancien journal que le jeu a gardé."""
        try:
            fichiers = sorted((self.log.parent / "logbackups").glob("*.log"))
        except (OSError, AttributeError):
            return
        for f in fichiers:
            if f.name not in self.d["journaux"]:
                try:
                    with open(f, "rb") as flux:
                        for l in flux:
                            if b'Added notification "' in l:
                                self.lire(l)
                except OSError:
                    continue
                self.d["journaux"].append(f.name)
        with self.cond:
            self.d["journaux"] = [n for n in self.d["journaux"] if n in {f.name for f in fichiers}]
            self.garder()

    def ou(self):
        """Lieux des missions, préparés avec la carte ; relus seulement quand le fichier change."""
        try:
            date = (donnees.DOSSIER / "missions.json").stat().st_mtime_ns
        except OSError:
            return {}
        if self.places[0] != date:
            self.places = date, donnees.lire("missions.json", {}).get("plans") or {}
        return self.places[1]

    def titre(self, ids, ou):
        """Titre de la mission dans la langue du jeu, sans les étiquettes ajoutées par la traduction."""
        for u in ids:
            t = self.titres.get(ou.get(u, ("", "", ""))[2])
            t = t and donnees.propre(re.sub(r"<EM\d>[^<]*</EM\d>", "", t)).strip(" -*")
            if t and len(t.replace("…", "").strip()) > 2 and donnees.montrable(t):
                return t[:120]

    def etat(self):
        d, places = publics(), self.ou()
        ou, listes, situees, titres = places.get("ou") or {}, places.get("listes") or [], [], {}
        for i, m in enumerate(d["missions"]):
            ids = [u for u in (m[5] if len(m) > 7 else ()) if u in ou]
            situees.append([sorted({x for u in ids for x in listes[ou[u][k]]}) for k in (0, 1)])
            t = self.titre(ids, ou)
            if t and t != m[0]:
                titres[i] = t
        d = {**d, "missions": [m[:5] + (m[6:8] if len(m) > 7 else [0, 0]) for m in d["missions"]]}
        local, par = {}, {}
        for cle, classe, nom, *_ in d["plans"]:
            traduit = self.noms.get(simple(classe))
            if traduit and traduit != nom and donnees.montrable(traduit):
                local[cle] = traduit
            for n in {nom.lower(), (traduit or nom).lower()}:
                par.setdefault(n, []).append(cle)
        with self.cond:
            miens, inconnus = {p[0] for p in d["plans"] if p[5]}, []
            for n in self.d["recus"]:
                trouve = par.get(n.lower(), [])
                if len(trouve) == 1:
                    miens.add(trouve[0])
                else:
                    inconnus.append(n)
            for cle, oui in self.d["main"].items():
                (miens.add if oui else miens.discard)(cle)
        return {**d, "ou": situees if ou and any(a or b for a, b in situees) else None, "titres": titres, "noms": local, "miens": sorted(miens), "inconnus": inconnus if d["t"] else [], "recus": len(self.d["recus"])}

    def cocher(self, cle, oui):
        if cle not in {p[0] for p in publics()["plans"]}:
            raise ValueError("plan inconnu")
        with self.cond:
            self.d["main"][cle] = int(bool(oui))
            self.garder()

    def retirer(self, nom):
        """Efface une annonce que la liste ne permet pas de reconnaître."""
        with self.cond:
            self.d["recus"] = [n for n in self.d["recus"] if n != nom]
            self.garder()
