"""Historique du joueur : ses morts et ce qui les a précédées, ses vaisseaux perdus, son temps à bord de chacun.

Tout vient de la télémétrie et de Game.log, et reste sur ce PC. Le nom des autres joueurs n'est jamais gardé."""
import calendar, json, re, threading, time
from collections import deque

AVANT = 60  # secondes gardées avant une mort
HEURE = rb"^<(\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d)[^>]*>"
LIGNES = re.compile(HEURE + rb"[^\n]*?(?:<AccountLoginCharacterStatus_Character>[^\n]*? geid (?P<geid>\d+)[^\n]*? name (?P<pseudo>\S+)"
                    rb"|<Vehicle Destroyed> Vehicle '[^']*' \[(?P<ident>\d+)\] class '(?P<classe>[^']*)' \(owner player \[(?P<proprio>\d+)\][^\n]*? reason \[(?P<raison>\w+)\][^\n]*? killer '(?P<tueur>[^']*)' \[(?P<tueur_id>\d+)\]"
                    rb"|<Adding non kept item \[CSCActorCorpseUtils::PopulateItemPort[^\n]*? Item 'body_(?P<corps>\d)|<(?P<sac>Remove Inventory Container UI)> Player\[)", re.M)
SIEGE = re.compile(r"^([A-Z]{3,4}_\w+?)_(?:SCItem_)?Seat_Driver")
moment = lambda b: calendar.timegm(time.strptime(b.decode(), "%Y-%m-%dT%H:%M:%S"))
nombre = lambda v: v if isinstance(v, (int, float)) and abs(v) < 1e7 else None  # le jeu peut envoyer « NaN » ou un nombre géant
part = lambda g: round(100 * g["current"] / g["max"]) if g and nombre(g.get("max")) and nombre(g.get("current")) is not None else None
cent = lambda v: round(100 * v) if isinstance(v, (int, float)) and 0 <= v <= 1.5 else None
entier = lambda v: None if nombre(v) is None else round(v)


class Historique:
    def __init__(self, fichier=None, log=None, horloge=time.time):
        self.fichier, self.log, self.horloge, self.cond = fichier, log, horloge, threading.RLock()
        self.d = {"depuis": 0, "geid": "", "morts": [], "pertes": [], "vaisseaux": {}, "journaux": []}
        try:
            lu = json.loads(fichier.read_text("utf-8")) if fichier else {}
            self.d.update({k: v for k, v in lu.items() if isinstance(v, type(self.d.get(k)))})
        except (OSError, ValueError, AttributeError):
            pass
        self.version, self.points, self.vu, self.garde, self.quantum, self.terre, self.corps = 1, deque(maxlen=AVANT + 5), 0, 0, "", 0, 0

    def garder(self):
        self.garde = self.horloge()
        if self.fichier:
            try:
                self.fichier.parent.mkdir(parents=True, exist_ok=True)
                essai = self.fichier.with_suffix(".tmp")
                essai.write_text(json.dumps(self.d, ensure_ascii=False), "utf-8")
                essai.replace(self.fichier)
            except OSError:  # disque plein ou dossier protégé : la mémoire suffit
                pass

    # ---------- Télémétrie ----------
    def trame(self, t):
        acteur, v, m = t.get("actor") or {}, (t.get("vehicle") or {}).get("state") or {}, self.horloge()
        e, vit = acteur.get("state") or {}, acteur.get("vitals") or {}
        with self.cond:
            for x in (t.get("events") or {}).get("events") or []:
                genre = str(x.get("type")).removeprefix("GAME_EVENT_TYPE_")
                if genre == "ACTOR_DOWNED":
                    self.terre = m
                elif genre == "ACTOR_DEAD":
                    self.mort(int(m))
                elif genre in ("ACTOR_SPAWN", "ACTOR_RESPAWN"):
                    self.points.clear()
                    self.terre = 0
            if not e or (t.get("game") or {}).get("state", "GAME_STATE_IN_GAME") != "GAME_STATE_IN_GAME":
                self.vu = 0
                return
            self.temps(e, v, m)
            if not self.points or m - self.points[-1]["m"] >= 1:
                i = (v.get("flight") or {}).get("instruments") or {}
                siege = SIEGE.match(e.get("seat_name") or "")
                self.points.append({"m": m, "lieu": [h.get("display_name") for h in (e.get("location") or {}).get("hierarchy") or [] if h.get("display_name")][-2:], "vaisseau": v.get("name") or (siege[1].replace("_", " ") if siege else ""),
                                    "corps": str(e.get("locomotion")).removeprefix("ACTOR_LOCOMOTION_STATE_"), "temp": nombre((vit.get("body_temperature") or {}).get("current")),
                                    "v": [part(vit.get("health")), part(vit.get("oxygen")), cent(v.get("health")), cent((v.get("shields") or {}).get("level")), entier(i.get("speed"))]})

    def temps(self, e, v, m):
        classe, dt = v.get("class_name"), min(5, m - self.vu) if self.vu else 0
        nom, vol = v.get("name"), v.get("flight") or {}
        if not classe and (s := SIEGE.match(e.get("seat_name") or "")):  # le jeu n'envoie rien pour certains véhicules terrestres
            classe, nom = s[1], s[1].replace("_", " ")
        self.vu, quantum = m, str((v.get("quantum_travel") or {}).get("state")).removeprefix("QUANTUM_TRAVEL_STATE_")
        if classe and dt > 0:
            x = self.d["vaisseaux"].setdefault(classe[:80], {"nom": "", "s": 0, "vol": 0, "sauts": 0, "vu": 0})
            x["nom"], x["s"], x["vu"] = str(nom or classe)[:80], round(x["s"] + dt, 1), int(m)
            if vol.get("state") and not vol["state"].get("is_landed"):
                x["vol"] = round(x["vol"] + dt, 1)
            x["sauts"] += self.quantum == "TRAVELING" and quantum != "TRAVELING"
        self.quantum = quantum if classe else ""
        if m - self.garde > 60:
            self.garder()

    def mort(self, t):
        if any(abs(t - x["t"]) < 10 for x in self.d["morts"]):
            return
        points = [p for p in self.points if t - p["m"] <= AVANT]
        f = points[-1] if points else {}
        vivants = [p for p in points if p["v"][0]] or points
        indice = ""
        if points and not f["vaisseau"]:
            o2, sante = [p["v"][1] for p in vivants], [p["v"][0] or 0 for p in points]
            c = f["temp"]
            indice = "oxygene" if o2[-1] is not None and o2[-1] <= 3 else "froid" if c and 0 < c < 32 else "chaud" if c and c > 41 else "soudain" if max(sante[-4:]) >= 60 else "blessures"
        self.ajouter({"t": t, "direct": 1, "lieu": f.get("lieu", []), "vaisseau": f.get("vaisseau", ""), "corps": f.get("corps", ""), "indice": indice, "terre": round(t - self.terre) if self.terre and t - self.terre < 600 else 0,
                      "points": [[round(p["m"] - t), *p["v"]] for p in points]})
        self.terre = 0

    def ajouter(self, mort):
        self.d["morts"] = sorted([*self.d["morts"], mort], key=lambda x: -x["t"])[:200]
        self.version += 1
        self.garder()

    # ---------- Game.log ----------
    def lire(self, bloc):
        neuf = False
        with self.cond:
            for x in LIGNES.finditer(bloc):
                t = moment(x[1])
                if x["geid"]:
                    self.d["geid"] = x["geid"].decode()
                elif t <= self.d["depuis"]:
                    continue
                elif x["classe"]:
                    if x["proprio"].decode() == self.d["geid"] and not any(p["id"] == x["ident"].decode() for p in self.d["pertes"]):
                        tueur = "moi" if x["tueur_id"] == x["proprio"] else "" if x["tueur"] == b"none" else "ia" if re.match(rb"(AI|PU_|NPC)", x["tueur"]) else "autre"
                        self.d["pertes"] = sorted([*self.d["pertes"], {"id": x["ident"].decode(), "t": t, "classe": x["classe"].decode()[:80], "raison": x["raison"].decode(), "par": tueur}], key=lambda p: -p["t"])[:200]
                        neuf = True
                elif x["corps"]:
                    self.corps = t
                elif t - self.corps <= 1 and not any(-10 <= self.corps - y["t"] <= 90 for y in self.d["morts"]):
                    # Un corps est rangé une trentaine de secondes après la mort. C'est celui du joueur si le jeu ferme aussitôt son inventaire ; sinon, celui d'un autre.
                    perte = next((p for p in self.d["pertes"] if 0 <= t - p["t"] <= 45), None)
                    self.ajouter({"t": perte["t"] if perte else t - 30, "direct": 0, "lieu": [], "vaisseau": "", "corps": "", "indice": "", "terre": 0, "points": []})
            if neuf:
                self.version += 1
                self.garder()

    def archives(self):
        """Lit une seule fois chaque ancien journal que le jeu a gardé."""
        try:
            fichiers = sorted((self.log.parent / "logbackups").glob("*.log"), key=lambda f: f.stat().st_mtime)
        except (OSError, AttributeError):
            return
        with self.cond:
            for f in fichiers:
                self.archive(f)
            self.d["journaux"] = [f.name for f in fichiers if f.name in self.d["journaux"]]
            self.garder()

    def archive(self, f):
        if f.name in self.d["journaux"]:
            return
        try:
            with open(f, "rb") as flux:
                for l in flux:
                    if b"<Vehicle Destroyed>" in l or b"CSCActorCorpseUtils" in l or b"<Remove Inventory Container UI>" in l or b"<AccountLoginCharacterStatus_" in l:
                        self.lire(l)
        except OSError:
            return
        self.d["journaux"].append(f.name)

    # ---------- Page ----------
    def etat(self):
        with self.cond:
            morts = [{**m, "perte": next((p for p in self.d["pertes"] if abs(m["t"] - p["t"]) <= 15), None)} for m in self.d["morts"]]
            vaisseaux = {c: {"classe": c, "pertes": 0, **x} for c, x in self.d["vaisseaux"].items()}
            for p in self.d["pertes"]:
                x = vaisseaux.setdefault(p["classe"], {"classe": p["classe"], "pertes": 0, "nom": p["classe"].replace("_", " "), "s": 0, "vol": 0, "sauts": 0, "vu": p["t"]})
                x["pertes"] += 1
            return {"version": self.version, "morts": morts, "vaisseaux": sorted(vaisseaux.values(), key=lambda x: (-x["s"], -x["vu"]))}

    def effacer(self):
        with self.cond:
            self.d.update(depuis=int(self.horloge()), morts=[], pertes=[], vaisseaux={})
            self.version += 1
            self.garder()
