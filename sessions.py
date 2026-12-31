"""Base de données des sessions de jeu : durée, argent, minerais, vaisseaux, contrats, lieux et morts.

Tout vient de ce que la console affiche déjà, et reste sur ce PC dans un fichier SQLite. Ni pseudo, ni solde, ni nom d'autre joueur n'y est gardé."""
import json, re, sqlite3, threading, time

import donnees
from historique import SIEGE, moment

PAUSE = 1800  # sans jeu pendant une demi-heure, la suite est une nouvelle session
CALME = 20  # secondes passées dans un lieu avant de le noter : on ne garde pas ceux qu'on survole
TABLES = """
CREATE TABLE IF NOT EXISTS session(id INTEGER PRIMARY KEY, debut INTEGER NOT NULL, fin INTEGER NOT NULL, jeu REAL DEFAULT 0, vol REAL DEFAULT 0,
  gains INTEGER DEFAULT 0, frais INTEGER DEFAULT 0, sauts INTEGER DEFAULT 0, soute TEXT DEFAULT '[]', source TEXT DEFAULT '');
CREATE TABLE IF NOT EXISTS bord(session INTEGER NOT NULL REFERENCES session ON DELETE CASCADE, classe TEXT, nom TEXT, s REAL, PRIMARY KEY(session, classe));
CREATE TABLE IF NOT EXISTS minerai(session INTEGER NOT NULL REFERENCES session ON DELETE CASCADE, releve TEXT, nom TEXT, scu REAL, PRIMARY KEY(session, releve, nom));
CREATE TABLE IF NOT EXISTS evenement(id INTEGER PRIMARY KEY, session INTEGER NOT NULL REFERENCES session ON DELETE CASCADE, cle TEXT UNIQUE, t INTEGER, genre TEXT, texte TEXT, detail TEXT, valeur INTEGER);
CREATE TABLE IF NOT EXISTS journal(nom TEXT PRIMARY KEY);
CREATE TABLE IF NOT EXISTS oubli(debut INTEGER, fin INTEGER);
CREATE INDEX IF NOT EXISTS par_session ON evenement(session, t);
"""

# Ce que Game.log dit d'une partie jouée sans la console. L'argent gagné, le minerai et le temps à bord n'y sont pas.
TRACE = re.compile(rb"^<(\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d)[^>]*>[^\n]*?(?:<Context Establisher Done>[^\n]*?gamerules=\"SC_(?P<monde>\w+)\"|(?P<sortie><Channel Disconnected>)"
                   rb"|ClearDriver: Local client node [^\n]*?token for '(?P<vaisseau>[^'\n]{3,80}?)_\d+'|(?P<saut><Quantum Drive Arrived - Arrived at Final Destination>)"
                   rb"|Projected Start Location is (?P<ici>[^\n]{2,80}?) for route|requested inventory for Location\[[A-Za-z]+\d*_(?P<lieu>[A-Za-z]+)\]"
                   rb"|::SendShopBuyRequest>[^\n]*? kioskId\[(?P<kiosque>\d+)\] client_price\[(?P<prix>\d+)[^\n]*? itemName\[(?P<objet>\w+)\]"
                   rb"|::RmShopFlowResponse>[^\n]*? kioskId\[(?P<reponse>\d+)\] kioskState\[BuyRequestProcessing\] result\[(?P<resultat>\w+)\])", re.M)
CLES = (b"<Context Establisher Done>", b"<Channel Disconnected>", b"::ClearDriver:", b"<Quantum Drive Arrived", b"Projected Start Location is", b"<RequestLocationInventory>", b"::SendShopBuyRequest>", b"::RmShopFlowResponse>")
BORNES = re.compile(rb"^<(\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d)", re.M)


def parties(b):
    """[[début, fin, évènements]] : chaque passage dans l'univers, d'après un journal du jeu. Un évènement est (moment, genre, texte, montant)."""
    toutes, p, noms, attente = [], None, donnees.lire("equipement.json", {}), {}
    for x in TRACE.finditer(b"\n".join(l for l in b.split(b"\n") if any(c in l for c in CLES))):  # tri d'abord : un journal peut peser 30 Mo
        t, g = moment(x[1]), {k: v.decode("utf-8", "replace") for k, v in x.groupdict().items() if v}
        if "monde" in g or "sortie" in g:
            if g.get("monde") == "Default":
                p = p or [t, t, []]
            elif p:
                p[1] = t
                toutes.append(p)
                p = None
        elif not p:
            continue
        elif "vaisseau" in g:
            p[2].append((t, "bord", g["vaisseau"], None))
        elif "saut" in g:
            p[2].append((t, "saut", "", None))
        elif "ici" in g or "lieu" in g:
            lieu = g.get("ici") or re.sub(r"(?<=[a-z])(?=[A-Z])", " ", g["lieu"])
            if next((e[2] for e in reversed(p[2]) if e[1] == "lieu"), "") != lieu:
                p[2].append((t, "lieu", lieu, None))
        elif "kiosque" in g:  # payé seulement si la boutique l'accepte
            nom = noms.get(g["objet"].lower()) or noms.get(g["objet"])
            attente[g["kiosque"]] = (nom[0] if nom else g["objet"].replace("_", " "))[:80], int(g["prix"])
        elif (a := attente.pop(g["reponse"], None)) and g["resultat"] == "Success":
            p[2].append((t, "argent", a[0], -a[1]))
    if p:  # jeu fermé ou planté en pleine partie
        derniers = BORNES.findall(b, max(0, len(b) - 200000))
        p[1] = max(p[0], moment(derniers[-1]) if derniers else p[0])
        toutes.append(p)
    return toutes


class Sessions:
    def __init__(self, fichier=None, historique=None, soute=None, horloge=time.time):
        self.fichier, self.historique, self.soute, self.horloge, self.verrou = fichier, historique, soute, horloge, threading.RLock()
        self.s, self.contrats, self.solde, self.quantum, self.vu, self.ecrit, self.version = None, [], None, "", 0, 0, 1
        self.bord, self.lieu, self.lieu_note, self.lieu_depuis, self.releve = {}, "", "", 0, (None, {})
        self.base = self.ouvrir()
        self.prete = bool(self.base)
        if self.base:
            x = self.base.execute("SELECT * FROM session WHERE source='' ORDER BY fin DESC LIMIT 1").fetchone()
            if x and 0 <= self.horloge() - x["fin"] < PAUSE:  # la console vient d'être relancée : la session continue
                self.reprendre(x)

    def ouvrir(self):
        for essai in range(2):
            base = None
            try:
                if self.fichier:
                    self.fichier.parent.mkdir(parents=True, exist_ok=True)
                base = sqlite3.connect(self.fichier or ":memory:", check_same_thread=False, timeout=3)
                base.row_factory = sqlite3.Row
                base.execute("PRAGMA foreign_keys=ON")
                base.executescript(TABLES)
                if "source" not in [c["name"] for c in base.execute("PRAGMA table_info(session)")]:  # base des premiers essais
                    base.execute("ALTER TABLE session ADD COLUMN source TEXT DEFAULT ''")
                return base
            except (sqlite3.DatabaseError, OSError) as e:
                print(f"Sessions : {type(e).__name__} {e}")
                if base:
                    base.close()
                if isinstance(e, (sqlite3.OperationalError, OSError)) or essai or not self.fichier:
                    return None
                try:  # fichier abîmé : il est mis de côté, jamais effacé
                    self.fichier.replace(self.fichier.with_name(f"sessions-abimee-{int(self.horloge())}.db"))
                except OSError:
                    return None

    def reprendre(self, x):
        self.s = {k: x[k] for k in x.keys()}
        self.bord = {b["classe"]: [b["nom"], b["s"]] for b in self.base.execute("SELECT * FROM bord WHERE session=?", (x["id"],))}
        l = self.base.execute("SELECT texte FROM evenement WHERE session=? AND genre='lieu' ORDER BY t DESC, id DESC LIMIT 1", (x["id"],)).fetchone()
        self.lieu_note = l["texte"] if l else ""

    # ---------- Enregistrement ----------
    def trame(self, t):
        """Appelé à chaque message du jeu : une panne de disque ne doit pas arrêter le suivi."""
        if not self.prete:
            return
        try:
            with self.verrou:
                self.suivre(t)
        except sqlite3.Error as e:
            if self.horloge() - self.ecrit > 60:
                print(f"Sessions : {e}")
                self.ecrit = self.horloge()

    def suivre(self, t):
        e, v, m = (t.get("actor") or {}).get("state") or {}, (t.get("vehicle") or {}).get("state") or {}, self.horloge()
        if not e or (t.get("game") or {}).get("state", "GAME_STATE_IN_GAME") != "GAME_STATE_IN_GAME":
            self.vu = 0
            return
        if self.s and not 0 <= m - self.s["fin"] < PAUSE:
            self.fermer()
        if not self.s:
            self.commencer(m)
        dt = min(5, max(0, m - self.vu)) if self.vu else 0
        self.vu, self.s["fin"], self.s["jeu"] = m, int(m), self.s["jeu"] + dt
        classe, nom, vol = v.get("class_name"), v.get("name"), (v.get("flight") or {}).get("state")
        if not classe and (x := SIEGE.match(e.get("seat_name") or "")):
            classe, nom = x[1], x[1].replace("_", " ")
        if classe:
            b = self.bord.setdefault(classe[:80], ["", 0])
            b[0], b[1] = str(nom or classe)[:80], b[1] + dt
            if vol and not vol.get("is_landed"):
                self.s["vol"] += dt
        noms = [h.get("display_name") for h in (e.get("location") or {}).get("hierarchy") or [] if h.get("display_name")]
        self.deplacement(noms, m)
        q = v.get("quantum_travel") or {}
        etat = str(q.get("state")).removeprefix("QUANTUM_TRAVEL_STATE_") if classe else ""
        self.s["sauts"] += self.quantum == "TRAVELING" and etat != "TRAVELING"
        self.quantum = etat
        self.argent(e.get("uec_balance"), noms, m)
        if m - self.ecrit >= 20:
            self.ecrire()

    def commencer(self, m):
        c = self.base.execute("INSERT INTO session(debut, fin) VALUES(?, ?)", (int(m), int(m)))
        self.s = {"id": c.lastrowid, "debut": int(m), "fin": int(m), "jeu": 0, "vol": 0, "gains": 0, "frais": 0, "sauts": 0, "soute": "[]"}
        self.bord, self.lieu, self.lieu_note, self.lieu_depuis, self.ecrit = {}, "", "", m, m
        tour, gains = self.mine()
        self.releve = (tour, gains)  # ce qui a été miné avant appartient à la session d'avant
        self.base.commit()
        self.version += 1

    def deplacement(self, noms, m):
        lieu = noms[-1][:80] if noms else ""
        if lieu != self.lieu:
            self.lieu, self.lieu_depuis = lieu, m
        elif lieu and lieu != self.lieu_note and m - self.lieu_depuis >= CALME:
            self.lieu_note = lieu
            self.noter("lieu", lieu, " › ".join(noms[-3:-1])[:160], t=self.lieu_depuis)

    def argent(self, solde, noms, m):
        try:
            solde = int(solde or 0)
        except (TypeError, ValueError, OverflowError):
            return
        if solde <= 0:
            return
        if self.solde is not None and solde != self.solde:
            d = solde - self.solde
            self.s["gains" if d > 0 else "frais"] += abs(d)
            self.noter("argent", noms[-1][:80] if noms else "", valeur=d, t=m)
        self.solde = solde

    def noter(self, genre, texte, detail="", valeur=None, t=None, cle=None):
        """Une ligne du déroulé. Avec une clé, la même ligne est mise à jour au lieu d'être répétée."""
        with self.verrou:
            if not self.prete or not self.s:
                return
            self.base.execute("INSERT INTO evenement(session, cle, t, genre, texte, detail, valeur) VALUES(?,?,?,?,?,?,?) ON CONFLICT(cle) DO UPDATE SET detail=excluded.detail WHERE detail<>excluded.detail",
                              (self.s["id"], cle, int(t or self.horloge()), genre, texte, detail, valeur))

    def plan(self, nom):
        try:
            self.noter("plan", str(nom)[:120])
        except sqlite3.Error as e:
            print(f"Sessions : {e}")

    def mine(self):
        """(numéro du relevé, {minerai: SCU entrés depuis le départ})"""
        v = self.soute() if self.soute else None
        return (v["releve"], dict(v["gains"])) if v and v.get("actif") else (None, {})

    def ecrire(self):
        if not self.prete or not self.s:
            return
        self.ecrit, i, s = self.horloge(), self.s["id"], self.s
        tour, gains = self.mine()
        if tour:
            depart = self.releve[1] if self.releve[0] == tour else {}
            self.base.execute("DELETE FROM minerai WHERE session=? AND releve=?", (i, tour))  # une ligne d'abord sans nom reçoit le sien plus tard
            restes = {n: q - depart.get(n, 0) for n, q in gains.items()}
            self.base.executemany("INSERT INTO minerai VALUES(?,?,?,?)", [(i, tour, n, round(q, 2)) for n, q in restes.items() if q > .004])
            lignes = self.soute()["lignes"]
            if lignes:
                s["soute"] = json.dumps(lignes, ensure_ascii=False)
        self.base.execute("UPDATE session SET fin=?, jeu=?, vol=?, gains=?, frais=?, sauts=?, soute=? WHERE id=?", (s["fin"], round(s["jeu"], 1), round(s["vol"], 1), s["gains"], s["frais"], s["sauts"], s["soute"], i))
        self.base.executemany("INSERT OR REPLACE INTO bord VALUES(?,?,?,?)", [(i, c, n, round(d, 1)) for c, (n, d) in self.bord.items()])
        for c in self.contrats:
            if c.get("id"):
                self.noter("contrat", c["titre"][:200], c["etat"], cle="contrat:" + c["id"])
        if self.historique:
            with self.historique.cond:
                morts, pertes = list(self.historique.d["morts"]), list(self.historique.d["pertes"])
            for x in morts:
                if s["debut"] <= x["t"] <= s["fin"] + 60:
                    self.noter("mort", (x["lieu"] or [""])[-1], x["vaisseau"], t=x["t"], cle=f"mort:{x['t']}")
            for x in pertes:
                if s["debut"] <= x["t"] <= s["fin"] + 60:
                    self.noter("perte", x["classe"].replace("_", " "), x["raison"], t=x["t"], cle="perte:" + x["id"])
        self.base.commit()

    def fermer(self):
        """Termine la session. Celle de moins d'une minute, sans rien dedans, n'est pas gardée."""
        with self.verrou:
            if self.s:
                self.ecrire()
                self.base.execute("DELETE FROM session WHERE id=? AND jeu<60 AND gains=0 AND frais=0", (self.s["id"],))
                self.base.commit()
            self.s, self.vu, self.solde = None, 0, None
            self.version += 1

    # ---------- Parties jouées sans la console ----------
    def archives(self, log, contrats=lambda b: []):
        """Lit une seule fois chaque ancien journal que le jeu a gardé, du plus vieux au plus récent."""
        try:
            fichiers = sorted((log.parent / "logbackups").glob("Game*.log"), key=lambda f: f.stat().st_mtime) if self.prete else []
        except OSError:
            return
        for f in fichiers:
            try:
                with self.verrou:
                    if self.base.execute("SELECT 1 FROM journal WHERE nom=?", (f.name,)).fetchone():
                        continue
                b = f.read_bytes()
                lues, suivis = parties(b), contrats(b)
                with self.verrou, self.base:  # tout le journal, ou rien
                    for debut, fin, suite in lues:
                        self.reconstituer(debut, fin, suite, suivis)
                    self.base.execute("INSERT INTO journal VALUES(?)", (f.name,))
                    self.version += 1
            except (OSError, ValueError, sqlite3.Error) as e:
                print(f"Sessions : {f.name} {type(e).__name__} {e}")

    def reconstituer(self, debut, fin, suite, suivis):
        croise = "SELECT 1 FROM {} WHERE debut<=? AND fin>=?"
        if fin - debut < 60 or self.base.execute(croise.format("session"), (fin, debut)).fetchone() or self.base.execute(croise.format("oubli"), (fin, debut)).fetchone():
            return  # déjà suivie par la console, ou effacée par le joueur
        frais, sauts = -sum(e[3] for e in suite if e[1] == "argent"), sum(e[1] == "saut" for e in suite)
        x = self.base.execute("SELECT id FROM session WHERE source='journal' AND fin<=? AND fin>? ORDER BY fin DESC LIMIT 1", (debut, debut - PAUSE)).fetchone()
        i = x["id"] if x else self.base.execute("INSERT INTO session(debut, fin, source) VALUES(?,?,'journal')", (debut, debut)).lastrowid
        self.base.execute("UPDATE session SET fin=?, jeu=jeu+?, frais=frais+?, sauts=sauts+? WHERE id=?", (fin, fin - debut, frais, sauts, i))
        for t, genre, texte, valeur in suite:
            if genre == "bord":  # durée inconnue : seul l'ordre compte, du plus au moins piloté
                self.base.execute("INSERT INTO bord VALUES(?,?,?,.001) ON CONFLICT DO UPDATE SET s=s+.001", (i, texte, texte.replace("_", " ")))
        lignes = [(t, genre, texte, "", valeur, None) for t, genre, texte, valeur in suite if genre in ("lieu", "argent")]
        lignes += [(c["t"], "contrat", c["titre"][:200], c["etat"], None, "contrat:" + c["id"]) for c in suivis if debut <= c["t"] <= fin]
        if self.historique:
            with self.historique.cond:
                lignes += [(m["t"], "mort", (m["lieu"] or [""])[-1], m["vaisseau"], None, f"mort:{m['t']}") for m in self.historique.d["morts"] if debut <= m["t"] <= fin]
                lignes += [(p["t"], "perte", p["classe"].replace("_", " "), p["raison"], None, "perte:" + p["id"]) for p in self.historique.d["pertes"] if debut <= p["t"] <= fin]
        self.base.executemany("INSERT OR IGNORE INTO evenement(session, t, genre, texte, detail, valeur, cle) VALUES(?,?,?,?,?,?,?)", [(i, *l) for l in lignes])

    # ---------- Consultation ----------
    def etat(self):
        with self.verrou:
            if not self.prete:
                return {"erreur": "BASE", "sessions": []}
            self.ecrire()
            un = lambda sql: {x[0]: x[1] for x in self.base.execute(sql)}
            compte = lambda genre: un(f"SELECT session, COUNT(*) FROM evenement WHERE genre='{genre}' GROUP BY session")
            scu, morts, pertes = un("SELECT session, SUM(scu) FROM minerai GROUP BY session"), compte("mort"), compte("perte")
            finis = un("SELECT session, COUNT(*) FROM evenement WHERE genre='contrat' AND detail='COMPLETED' GROUP BY session")
            navire = un("SELECT session, nom, MAX(s) FROM bord GROUP BY session")
            lieu = un("SELECT session, texte, MAX(t) FROM evenement WHERE genre='lieu' GROUP BY session")
            ici = self.s and self.s["id"]
            return {"sessions": [{**{k: x[k] for k in ("id", "debut", "fin", "jeu", "vol", "gains", "frais", "sauts", "source")}, "scu": round(scu.get(x["id"], 0), 2), "morts": morts.get(x["id"], 0), "pertes": pertes.get(x["id"], 0),
                                  "contrats": finis.get(x["id"], 0), "vaisseau": navire.get(x["id"], ""), "lieu": lieu.get(x["id"], ""), "ici": x["id"] == ici} for x in self.base.execute("SELECT * FROM session ORDER BY debut DESC, id DESC")]}

    def detail(self, ident):
        with self.verrou:
            x = self.prete and self.base.execute("SELECT * FROM session WHERE id=?", (ident,)).fetchone()
            if not x:
                return None
            tout = lambda sql: [dict(y) for y in self.base.execute(sql, (ident,))]
            return {"id": ident, "soute": json.loads(x["soute"]), "minerais": tout("SELECT nom, ROUND(SUM(scu), 2) AS scu FROM minerai WHERE session=? GROUP BY nom ORDER BY nom='', scu DESC"),
                    "bord": tout("SELECT nom, s FROM bord WHERE session=? AND (s>=1 OR s<.5) AND s>0 ORDER BY s DESC"), "evenements": tout("SELECT t, genre, texte, detail, valeur FROM evenement WHERE session=? ORDER BY t, genre<>'lieu', id")}

    def supprimer(self, ident):
        """Efface une session finie, jamais celle en cours."""
        with self.verrou:
            if not self.prete or self.s and self.s["id"] == ident:
                return False
            self.base.execute("INSERT INTO oubli SELECT debut, fin FROM session WHERE id=?", (ident,))  # un journal du jeu ne doit pas la ramener
            n = self.base.execute("DELETE FROM session WHERE id=?", (ident,)).rowcount
            self.base.commit()
            self.version += 1
            return bool(n)

    def exemple(self):
        """Quelques sessions inventées, pour la démonstration."""
        m = int(self.horloge())
        for age, dure, gains, frais, sauts, bord, mines, suite in (
                (9 * 86400, 5400, 0, 41200, 6, [("DRAK_Cutlass_Black", "DRAK Cutlass Black", .002)], [], [(300, "lieu", "Area18", "Stanton › ArcCorp", None), (900, "contrat", "Livraison pour Shubin", "COMPLETED", None), (3000, "lieu", "Orison", "Stanton › Crusader", None), (3500, "argent", "ParaMed Medical Device", "", -41200)]),
                (3 * 86400, 9100, 0, 28500, 4, [("ARGO_MOLE", "Argo MOLE", 8200)], [("Gold", 11.4), ("Borase", 2.15), ("Bexalite", 1.3), ("Matière inerte", 9.8)], [(60, "lieu", "Levski", "Nyx › Delamar", None), (400, "argent", "Levski", "", -28500), (1500, "lieu", "Nyx I", "Nyx", None), (8600, "lieu", "Levski", "Nyx › Delamar", None)]),
                (86400, 6800, 312000, 9400, 9, [("ANVL_Arrow", "Anvil Arrow", 5200), ("GRIN_ROC", "Greycat ROC", 700)], [], [(100, "lieu", "Everus Harbor", "Stanton › Hurston", None), (900, "contrat", "Fin de la prise de contrôle", "COMPLETED", None), (910, "argent", "Hurston", "", 156000), (2600, "mort", "Daymar", "Anvil Arrow", None), (2600, "perte", "ANVL Arrow", "Collision", None), (5000, "argent", "Hurston", "", 156000), (5400, "plan", "Morozov-SH Core", "", None)])):
            i, d = self.base.execute("INSERT INTO session(debut, fin, jeu, vol, gains, frais, sauts) VALUES(?,?,?,?,?,?,?)", (m - age, m - age + dure, dure - 120, dure * .6, gains, frais, sauts)).lastrowid, m - age
            self.base.executemany("INSERT INTO bord VALUES(?,?,?,?)", [(i, *b) for b in bord])
            self.base.executemany("INSERT INTO minerai VALUES(?,'demo',?,?)", [(i, *x) for x in mines])
            self.base.executemany("INSERT INTO evenement(session, t, genre, texte, detail, valeur) VALUES(?,?,?,?,?,?)", [(i, d + t, *x) for t, *x in suite])
        self.base.execute("UPDATE session SET source='journal', vol=0 WHERE debut=?", (m - 9 * 86400,))
        self.base.commit()
