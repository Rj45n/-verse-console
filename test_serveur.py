import contextlib, http.client, io, json, tempfile, threading, time, unittest
from pathlib import Path
import donnees, serveur, soute, faux_jeu

besoin = unittest.skipUnless(donnees.etat()["la"], "données non téléchargées (python donnees.py)")


class Tests(unittest.TestCase):
    @classmethod
    def setUpClass(c):
        c.grpc, port = faux_jeu.demarrer("bonne phrase")
        c.jeu, c.liaison = c.grpc.jeu, serveur.Liaison(f"127.0.0.1:{port}")
        c.tmp = tempfile.TemporaryDirectory()
        c.secrets = serveur.Secrets(Path(c.tmp.name) / "s.dat")
        import socket
        with socket.socket() as s:
            s.bind(("127.0.0.1", 0)); c.port = s.getsockname()[1]
        with socket.socket() as s:
            s.bind(("127.0.0.1", 0)); c.port_mobile = s.getsockname()[1]
        c.mobile = serveur.Mobile(c.port_mobile, "127.0.0.1", c.secrets)
        c.web = serveur.fabriquer(c.liaison, c.secrets, c.port, mobile=c.mobile)
        threading.Thread(target=c.web.serve_forever, daemon=True).start()

    @classmethod
    def tearDownClass(c):
        c.liaison.couper(); c.web.shutdown(); c.web.server_close(); c.grpc.stop(0); c.tmp.cleanup()

    def req(self, methode, chemin, corps=None, _port=None, **entetes):
        h = http.client.HTTPConnection("127.0.0.1", _port or self.port, timeout=8)
        e = {"X-Console": "1", **{k.replace("_", "-"): v for k, v in entetes.items()}}
        h.request(methode, chemin, json.dumps(corps) if corps is not None else None, {k: v for k, v in e.items() if v is not None})
        r = h.getresponse(); d = r.read(); h.close(); self.cookie = r.getheader("Set-Cookie")
        return r.status, d

    def phase(self, voulue):
        fin = time.time() + 6
        while time.time() < fin and self.liaison.phase != voulue: time.sleep(.02)
        self.assertEqual(self.liaison.phase, voulue)

    def connecter(self):
        self.assertEqual(self.req("POST", "/api/connecter", {"phrase": "bonne phrase"})[0], 200)
        self.phase("direct")

    def test_mauvaise_phrase_arrete_sans_reessayer(self):
        self.req("POST", "/api/connecter", {"phrase": "faux"})
        self.phase("refus")
        self.assertEqual(self.liaison.code, "UNAUTHENTICATED")

    def test_nouvelle_phrase_reprise_du_jeu(self):
        """Le jeu a changé de phrase : la console relit la sienne, et ne garde la nouvelle que si elle marche."""
        g, port = faux_jeu.demarrer("nouvelle"); l = serveur.Liaison(f"127.0.0.1:{port}"); l.RELIRE, gardees, lue = .05, [], ["ancienne"]
        l.relire, l.garder = lambda: lue[0], gardees.append
        try:
            l.connecter("ancienne"); fin = time.time() + 6
            while time.time() < fin and l.phase != "refus": time.sleep(.02)
            time.sleep(.3); self.assertEqual((l.phase, gardees), ("refus", []))  # même phrase dans le fichier : on n'insiste pas
            lue[0] = "fausse"; time.sleep(.5); self.assertEqual(gardees, [])
            lue[0] = "nouvelle"; fin = time.time() + 6
            while time.time() < fin and l.phase != "direct": time.sleep(.02)
            self.assertEqual((l.phase, gardees), ("direct", ["nouvelle"]))
            g.jeu.phrase = "autre"; l.relire = lambda: ""; l.connecter("faux"); time.sleep(.5); l.couper(); time.sleep(.2); self.assertEqual(l.phase, "arret")
        finally:
            l.couper(); g.stop(0)

    def test_flux_et_contrat_conserve(self):
        self.connecter(); time.sleep(.3)
        t = self.liaison.trame
        self.assertGreater(int(t["header"]["sequence"]), 1)
        self.assertEqual(t["actor"]["state"]["tracked_contract"]["details"]["title"], "Livraison pour Shubin")
        self.assertTrue(self.liaison.evenements)
        h = http.client.HTTPConnection("127.0.0.1", self.port, timeout=5); h.request("GET", "/api/flux")
        ligne = h.getresponse().readline(); h.close()
        self.assertEqual(json.loads(ligne[6:])["phase"], "direct")

    def test_actions(self):
        self.connecter(); self.jeu.recues.clear(); self.jeu.dernier.clear()
        self.assertEqual(len(json.loads(self.req("GET", "/api/actions")[1])["actions"]), len(faux_jeu.ACTIONS))
        self.assertTrue(json.loads(self.req("POST", "/api/action", {"nom": "v_invoke_ping", "maintien": 500})[1])["status"].endswith("_OK"))
        self.assertTrue(json.loads(self.req("POST", "/api/action", {"nom": "v_invoke_ping"})[1])["status"].endswith("RATE_LIMITED"))
        self.assertEqual(self.jeu.recues, [("v_invoke_ping", 500)])

    def test_aucune_action_sans_clic(self):
        self.connecter(); self.jeu.recues.clear(); time.sleep(.5)
        self.assertEqual(self.jeu.recues, [])

    def test_autres_sites_refuses(self):
        a = {"nom": "v_master_mode_set_scm"}
        self.jeu.recues.clear()
        self.assertEqual(self.req("POST", "/api/action", a, Origin="https://exemple.test")[0], 403)
        self.assertEqual(self.req("POST", "/api/action", a, X_Console=None)[0], 403)
        self.assertEqual(self.req("GET", "/api/flux", Host="pirate.test")[0], 403)
        self.assertEqual(self.jeu.recues, [])

    def test_fichiers_limites(self):
        for p in ("/../serveur.py", "/secrets.dat", "/serveur.py"): self.assertEqual(self.req("GET", p)[0], 404)

    def test_langue_du_jeu(self):
        from langue import langue_jeu, message
        d = Path(self.tmp.name) / "LIVE"; d.mkdir(); log, cfg = d / "Game.log", d / "user.cfg"
        self.assertIsNone(langue_jeu(None)); self.assertEqual(langue_jeu(log), "en")
        for texte, voulu in (("g_language = french_(france)\ng_languageAudio = english", "fr"), ("; g_language = french\nG_LANGUAGE=german_(germany)", "de"), ("g_language = spanish_(latin_america)", "es"), ("g_language = japanese_(japan)", "en"), ("g_languageAudio = french", "en")):
            cfg.write_text(texte); self.assertEqual(langue_jeu(log), voulu, texte)
        for nom in ("index.html", "code.html"): self.assertIn(b'<html lang="fr" data-langue="de"', serveur.page(nom, lambda: "de"))
        self.assertIn("8643", message("port", "es", 8642, 8643))

    def test_traductions_completes(self):
        import re
        lignes = [l.split("|") for l in (serveur.ICI / "web" / "langues.js").read_text("utf-8").split("`")[1].strip().split("\n")]
        self.assertEqual(len({l[0] for l in lignes}), len(lignes))
        for l in lignes:
            self.assertEqual(len(l), 4, l); self.assertTrue(all(l), l)
            self.assertEqual(len({tuple(sorted(re.findall(r"\{\d\}", x))) for x in l}), 1, l)

    def test_scripts_servis(self):
        import re
        for n in re.findall(r'<script src="([^"]+)"', (serveur.ICI / "web" / "index.html").read_text("utf-8")):
            self.assertEqual(self.req("GET", "/" + n, X_Console=None)[0], 200, n)

    def test_donnees_absentes(self):
        garde, donnees.DOSSIER = donnees.DOSSIER, Path(self.tmp.name) / "vide"
        try:
            for n in ("/carte.json", "/missions.json", "/vaisseaux.json"): self.assertEqual(self.req("GET", n, X_Console=None)[0], 404)
            self.assertFalse(json.loads(self.req("GET", "/api/donnees")[1])["la"])
        finally: donnees.DOSSIER = garde

    @besoin
    def test_carte(self):
        code, corps = self.req("GET", "/carte.json", X_Console=None)
        lieux = json.loads(corps)["lieux"]
        self.assertEqual(code, 200)
        self.assertEqual({l[0] for l in lieux if l[2] == "etoile"}, {"Stanton", "Pyro", "Nyx"})
        self.assertTrue(all(-1 <= l[3] < len(lieux) and l[3] != i for i, l in enumerate(lieux)))

    def test_ma_photo(self):
        import base64
        garde, serveur.MIENNES = serveur.MIENNES, Path(self.tmp.name) / "miennes"
        image = b"\xff\xd8\xff" + b"x" * 200_000
        poser = lambda c, i: self.req("POST", "/api/photo", {"classe": c, "image": i})[0]
        try:
            self.assertEqual(poser("RSI_Galaxy", base64.b64encode(image).decode()), 200)
            self.assertEqual(self.req("GET", "/visuel/moi/RSI_Galaxy", X_Console=None)[1], image)
            self.assertEqual(list(json.loads(self.req("GET", "/mes-photos.json", X_Console=None)[1])), ["RSI_Galaxy"])
            self.assertNotEqual(self.mob("GET", "/visuel/moi/RSI_Galaxy")[0] if self.ouvrir() else 200, 200)  # tablette sans code
            self.mob("POST", "/api/code", {"code": self.ouvrir()}); jeton = self.cookie.split(";")[0]
            self.assertEqual(self.mob("GET", "/visuel/moi/RSI_Galaxy", Cookie=jeton)[1], image)
            self.assertIn(b"RSI_Galaxy", self.mob("GET", "/mes-photos.json", Cookie=jeton)[1])
            self.assertEqual(self.mob("POST", "/api/photo", {"classe": "RSI_Galaxy", "image": ""}, Cookie=jeton)[0], 403)
            for c, i in (("../secrets", "/9j/"), ("RSI_Galaxy", base64.b64encode(b"<html>").decode()), ("RSI_Galaxy", "pas du base64"), (None, "")):
                self.assertEqual(poser(c, i), 400, c)
            self.assertEqual(poser("RSI_Galaxy", ""), 200)
            self.assertEqual(self.req("GET", "/visuel/moi/RSI_Galaxy", X_Console=None)[0], 404)
        finally: serveur.MIENNES = garde

    def test_visuels(self):
        code, corps = self.req("GET", "/visuels.json", X_Console=None); index = json.loads(corps)
        self.assertEqual(code, 200)
        self.assertNotIn(b"https://", corps)
        for i, x in index["images"].items():
            self.assertTrue(x[1].startswith("CC"), x)
        for chemin in ("/visuel/0000000000000000", "/visuel/../secrets.dat", "/visuel/..%2fsecrets.dat", "/visuel/visuels.py"):
            self.assertEqual(self.req("GET", chemin, X_Console=None)[0], 404)
        self.assertIsNone(serveur.genre_image(b"<html>"))
        tout = json.loads((serveur.ICI / "web" / "visuels.json").read_text("utf-8"))
        self.assertFalse({i for v in tout["vaisseaux"].values() for i in v.values()} - set(tout["images"]))

    @besoin
    def test_equipement(self):
        f, vues = Path(self.tmp.name) / "Game.log", []
        def l(classe, ident, port, joueur="moi", statut="persistent"):
            return f"<t> [Notice] <AttachmentReceived> Player[{joueur}] Attachment[{classe}_{ident}, {classe}, {ident}] Status[{statut}] Port[{port}] Elapsed[1]\n"
        def ecrire(t, mode="a"):
            with open(f, mode, encoding="utf-8", newline="") as x: x.write(t)
        e = serveur.Equipement(f, vues.append); e.lire(); self.assertEqual(vues, [])
        noms = lambda: {p["port"]: p["nom"] for p in vues[-1]}
        ecrire(l("body_01", 1, "Body_ItemPort") + l("behr_lmg_ballistic_01", 2, "wep_stocked_3") + l("Default", 9, "Armor_Helmet", statut="local")
               + l("srvl_armor_heavy_core_02_02_01", 3, "Armor_Torso", joueur="autre") + l("behr_lmg_ballistic_01_mag", 4, "magazine_attach"))
        e.lire(); self.assertEqual(noms(), {"wep_stocked_3": "FS-9 LMG"})
        n = l("piece_inconnue", 5, "Armor_Legs"); ecrire(n[:60]); e.lire(); self.assertEqual(len(noms()), 1)
        ecrire(n[60:]); e.lire(); self.assertEqual(noms()["armor_legs"], "piece inconnue")
        ecrire(l("behr_lmg_ballistic_01", 2, "weapon_attach_hand_right")); e.lire(); self.assertNotIn("wep_stocked_3", noms())
        ecrire(l("body_01", 6, "Body_ItemPort")); e.lire(); self.assertEqual(noms(), {})
        ecrire(l("klwe_pistol_energy_01", 7, "wep_sidearm"), "w"); e.lire(); self.assertEqual(noms(), {"wep_sidearm": "Arclight Pistol"})
        f.rename(f.with_suffix(".old"))  # le fichier n'est pas verrouillé

    def test_contrats(self):
        f, vues, m, o = Path(self.tmp.name) / "Contrats.log", [], "0498f07d-f0b0-405a-9ba0-bbc694c7fe42", "c6cdd991-aca8-cf42-b44c-8f11ddef0265"
        def note(texte, objectif="", mission=m): return f'<t> [Notice] <SHUDEvent_OnNotification> Added notification "{texte}: " [88] to queue. New queue size: 1, MissionId: [{mission}], ObjectiveId: [{objectif}] [Team]\r\n'
        def ecrire(t):
            with open(f, "a", encoding="utf-8", newline="") as x: x.write(t)
        e = serveur.Equipement(f, lambda l: None, serveur.Contrats(vues.append))
        ecrire(f"<t> <CLocalMissionPhaseMarker::CreateMarker> Creating objective marker: missionId [{m}], generator name [EckhartSecurity_CareerBoard], contract [X]\r\n"
               + note("Canal rejoint", mission="00000000-0000-0000-0000-000000000000") + note("Contrat accepté :  Mise en demeure - (Alan)") + note("Nouvel objectif : Rejoindre : Belair's Site", o))
        e.lire(); self.assertEqual(vues[-1], [{"id": m, "titre": "Mise en demeure - (Alan)", "donneur": "Eckhart Security", "etat": "", "objectifs": [{"texte": "Rejoindre : Belair's Site", "fait": False}]}])
        fin = note("Objectif terminé : Rejoindre : Belair's Site\r\n<t> ", o); coupe = fin.index("\n") + 1
        ecrire(fin[:coupe]); e.lire(); self.assertFalse(vues[-1][0]["objectifs"][0]["fait"])
        ecrire(fin[coupe:] + f"<t> <MissionEnded> Received MissionEnded push message for: mission_id {m} - mission_state MISSION_STATE_COMPLETED [T]\r\n")
        e.lire(); self.assertTrue(vues[-1][0]["objectifs"][0]["fait"]); self.assertEqual(vues[-1][0]["etat"], "COMPLETED")

    @besoin
    def test_missions(self):
        d = json.loads(self.req("GET", "/missions.json", X_Console=None)[1])
        self.assertGreater(len(d["missions"]), 500); self.assertTrue(all(len(r) > 1 for r in d["rangs"].values()))
        lieux = json.loads(self.req("GET", "/carte.json", X_Console=None)[1])["lieux"]; self.assertEqual(len(d["lieux"]), len(lieux))
        def a(nom): i = next(i for i, l in enumerate(lieux) if l[0] == nom); return {k for k, m in enumerate(d["missions"]) if set(d["lieux"][i]) & set(d["zones"][m[9]])}
        self.assertTrue(a("Stanton") < a("Hurston") <= a("Lorville")); self.assertNotEqual(a("Hurston"), a("Crusader")); self.assertGreater(len(a("HUR-L1 Green Glade Station")), len(a("Stanton")))

    def test_pupitre(self):
        s, corps = self.req("GET", "/jeu.js", X_Console=None)[:2]; js = corps.decode() if isinstance(corps, bytes) else corps
        self.assertEqual(s, 200)
        # Les alertes informent seulement : l'envoi de commandes n'existe que dans le clic d'un bouton
        import re
        self.assertNotIn("/api/action", js); self.assertEqual((js.count("tirer("), js.count("presser(k")), (2, 3))
        clic = r"onclick: (?:async )?\w+ => (?:\{ (?:const r = await |if \(performance\.now\(\) - p\.change > 400\) ))?"
        self.assertEqual(len(re.findall(clic + r"tirer\(", js)), 1)  # l'autre envoi est dans presser()
        self.assertEqual(len(re.findall(clic + r"presser\(k", js)), 2); self.assertEqual(js.count("async function presser(k"), 1)

    def mob(self, methode, chemin, corps=None, **e): return self.req(methode, chemin, corps, _port=self.port_mobile, **e)

    def ouvrir(self):
        self.addCleanup(self.mobile.fermer)
        return json.loads(self.req("POST", "/api/mobile", {"ouvrir": True})[1])["code"]

    def attendre(self, f):
        fin = time.time() + 6
        while time.time() < fin and not f(): time.sleep(.02)
        self.assertTrue(f())

    def groupe(self, *noms):
        import equipe, faux_relais
        r, adresse = faux_relais.demarrer(); self.addCleanup(r.shutdown)
        l = [equipe.Equipe(lambda: None, relais=adresse) for _ in noms]
        for e, n in zip(l, noms):
            e.entrer(l[0].code or None, n); self.addCleanup(e.fermer)
        self.attendre(lambda: all(len(e.vue()["membres"]) == len(noms) for e in l))
        return (r, *l)

    def test_equipe_partage(self):
        import equipe
        r, a, b = self.groupe("Léo", "Mia")
        a.agir("rdv", {"lieu": "Lorville", "sys": "stanton", "note": "hangar 4"}); b.agir("sos", {"lieu": "Daymar"}); a.agir("secours", {"pour": b.moi})
        i = "0123456789ab"; b.agir("tache", {"id": i, "texte": "Munitions", "ordre": 1}); self.attendre(lambda: a.vue()["taches"])
        a.agir("tache", {"id": i, "texte": "Munitions", "fait": True, "ordre": 1}); a.agir("depart", {"a": a.heure() + 60000}); b.agir("butin", {"gain": 1000, "frais": 100, "parts": 2})
        sans = lambda e: {k: v for k, v in e.vue().items() if k not in ("heure", "moi", "membres", "etat")}
        self.attendre(lambda: sans(a) == sans(b) and a.vue()["butin"]); v = b.vue()
        self.assertEqual((v["rdv"]["lieu"], v["rdv"]["par"], v["sos"][0]["secours"], v["taches"][0]["fait"], v["butin"]["gain"]), ("Lorville", a.moi, [a.moi], True, 1000))
        c = equipe.Equipe(lambda: None, relais=a.relais); c.entrer(a.code.lower().replace("-", " "), "Zoé"); self.addCleanup(c.fermer)  # arrivée en retard
        self.attendre(lambda: sans(c) == sans(a) and len(c.vue()["membres"]) == 3)
        r.coupures += 1; self.attendre(lambda: b.vue()["etat"] == "attente"); a.agir("titre", {"texte": "Pendant la coupure"})  # rien n'est perdu
        self.attendre(lambda: b.vue()["etat"] == "direct" and b.vue()["titre"] == "Pendant la coupure")
        b.quitter(); self.attendre(lambda: len(a.vue()["membres"]) == 2 and not a.vue()["sos"]); self.assertEqual(b.vue()["etat"], "arret")

    def test_equipe_secrete(self):
        import equipe
        r, a, b = self.groupe("NomSecret", "Mia"); a.agir("rdv", {"lieu": "LieuSecret", "note": "x" * 500})
        brut = json.dumps(r.messages); import base64
        clairs = b"".join(base64.b64decode(m["message"]) for m in r.messages)
        for s in ("NomSecret", "LieuSecret", a.code, a.code.replace("-", "")): self.assertNotIn(s, brut); self.assertNotIn(s.encode(), clairs)
        self.assertEqual(len(a.vue()["rdv"]["note"]), 140)
        # Message modifié, d'une autre équipe, ou de contenu inattendu : ignoré, et la liaison tient
        faux = lambda g, d, t=None: equipe.chiffrer(a.cle, json.dumps({"g": g, "de": "f" * 12, "t": t or a.heure(), "d": d}).encode(), a.sujet.encode())
        m = faux("titre", {"texte": "x"}); mauvais = [m[:-6] + ("A" if m[-6] != "A" else "B") + m[-5:], "bonjour", equipe.chiffrer(bytes(32), b"{}", a.sujet.encode()), faux("titre", {"texte": 3}), faux("inconnu", {}), faux("titre", {"texte": "futur"}, a.heure() + 10**9), faux("butin", {"gain": -1, "frais": 0, "parts": 1}), faux("tache", {"id": "../..", "texte": "x", "ordre": 1})]
        for x in mauvais:
            r.messages.append({"id": "z", "time": int(time.time()), "event": "message", "topic": a.sujet, "message": x})
        b.agir("titre", {"texte": "Bon"}); self.attendre(lambda: a.vue()["titre"] == "Bon"); self.assertIsNone(a.vue()["butin"]); self.assertFalse(a.vue()["taches"])
        # La télémétrie n'a aucun chemin vers le relais
        source = (Path(serveur.__file__).parent / "equipe.py").read_text("utf-8"); self.assertNotRegex(source, r"import (grpc|serveur|faux_jeu)|liaison|trame")
        page = (Path(serveur.__file__).parent / "web" / "equipe.js").read_text("utf-8"); self.assertNotRegex(page, r"etat\.trame|Carte\.ici|appelAide|player_name")

    def test_equipe_horloge_et_refus(self):
        import equipe, faux_relais
        r, adresse = faux_relais.demarrer(); self.addCleanup(r.shutdown); r.avance = 900  # ce PC retarde d'un quart d'heure
        a = equipe.Equipe(lambda: None, relais=adresse); a.entrer(None, "Léo"); self.addCleanup(a.fermer)
        self.assertLess(abs(a.heure() / 1000 - time.time() - 900), 2.5); self.assertEqual(len(a.vue()["membres"]), 1)
        r.refus = 429
        with self.assertRaisesRegex(equipe.Refus, "SATURE"): a.agir("titre", {"texte": "x"})
        self.assertEqual(a.vue()["titre"], "")
        for x in ("", "ABCD", "OOOO-1111-IIII-LLLL"):
            with self.assertRaises(equipe.Refus): a.entrer(x or " ", "Léo")
        self.assertTrue(a.code)  # un mauvais code ne fait pas quitter l'équipe
        for x in ("http://exemple.fr", "ftp://a", "https://a/b"):
            with self.assertRaises(ValueError): equipe.Equipe(lambda: None, relais=x)

    def test_equipe_reprise_et_tablette(self):
        import equipe, faux_relais
        r, adresse = faux_relais.demarrer(); self.addCleanup(r.shutdown)
        e = self.liaison.equipe = equipe.Equipe(self.liaison.reveiller, self.secrets, adresse); self.addCleanup(setattr, self.liaison, "equipe", None)
        self.assertEqual(self.req("POST", "/api/equipe", {"geste": "titre", "d": {"texte": "x"}})[0], 409)
        self.assertEqual(self.req("POST", "/api/equipe", {"geste": "entrer", "nom": " "})[0], 400)
        self.assertEqual(self.req("POST", "/api/equipe", {"geste": "entrer", "nom": "Léo", "role": "pilote"})[0], 200)
        code, moi = e.code, e.moi; e.fermer()
        f = equipe.Equipe(lambda: None, self.secrets, adresse); f.reprendre(); self.addCleanup(f.fermer); self.assertEqual((f.code, f.moi, f.vue()["membres"][0]["role"]), (code, moi, "pilote"))
        self.mob("POST", "/api/code", {"code": self.ouvrir()}); c = self.cookie.split(";")[0]
        self.assertEqual(self.mob("POST", "/api/equipe", {"geste": "quitter"}, Cookie=c)[0], 403)
        self.assertEqual(self.mob("POST", "/api/equipe", {"geste": "titre", "d": {"texte": "Tablette"}}, Cookie=c)[0], 200); self.assertEqual(e.vue()["titre"], "Tablette")
        self.assertEqual(self.mob("POST", "/api/equipe", {"geste": "titre", "d": {"texte": "x"}})[0], 401)
        self.assertEqual(self.req("POST", "/api/equipe", {"geste": "quitter"})[0], 200); self.assertFalse(self.secrets.lire("equipe"))

    def test_chiffrement_officiel(self):
        import equipe  # vecteur AES-256-GCM publié, cas 14
        self.assertEqual([x.hex() for x in equipe._gcm("BCryptEncrypt", bytes(32), bytes(12), bytes(16), b"", bytes(16))], ["cea7403d4d606b6e074ec5d3baf39d18", "d0d1c8a799996bf0265b98b5d48ab919"])

    def test_mobile_garde_au_redemarrage(self):
        self.mob("POST", "/api/code", {"code": self.ouvrir()}); c = self.cookie.split(";")[0]
        self.assertFalse(self.secrets.lire("mobile"))  # rien n'est gardé sans le demander
        self.assertTrue(json.loads(self.req("POST", "/api/mobile", {"garder": True})[1])["garde"]); jeton = c.split("=")[1]
        self.assertNotIn(jeton, self.secrets.lire("mobile")); self.assertEqual(self.mob("POST", "/api/mobile", {"garder": True}, Cookie=c)[0], 403)
        for s in self.mobile.serveurs: s.shutdown(); s.server_close()  # la console s'arrête sans que le joueur coupe l'accès
        self.mobile.serveurs = []; n = serveur.Mobile(self.port_mobile, "127.0.0.1", self.secrets); n.fabrique = self.mobile.fabrique
        n.reprendre(1); self.addCleanup(n.fermer); self.assertTrue(n.connue(c)); self.assertFalse(n.connue("console=" + "x" * 43)); self.assertEqual(n.etat()["code"], "")
        n.sessions = {h: 0 for h in n.sessions}; self.assertFalse(n.connue(c))  # périmé
        n.fermer(); self.assertFalse(self.secrets.lire("mobile")); vide = serveur.Mobile(self.port_mobile, "127.0.0.1", self.secrets); vide.reprendre(1); self.assertFalse(vide.serveurs)

    def test_mobile_diagnostic(self):
        vu = lambda: json.loads(self.req("GET", "/api/mobile")[1])["visite"]["quoi"]
        code = self.ouvrir(); import socket
        with socket.create_connection(("127.0.0.1", self.port_mobile), timeout=5) as s: s.sendall(b"\x16\x03\x01\x02\x00\x01\x00\x01\xfc\n"); s.recv(10)
        self.assertEqual(vu(), "https"); self.mob("GET", "/"); self.assertEqual(vu(), "page")
        self.assertIn(b"CODE_REFUSE", self.mob("POST", "/api/code", {"code": "x"})[1]); self.assertEqual(vu(), "refuse")
        self.mob("POST", "/api/code", {"code": code}); self.assertEqual(vu(), "relie")
        self.assertIn(b"CODE_EXPIRE", self.mob("POST", "/api/code", {"code": code})[1]); self.assertEqual(vu(), "expire"); self.assertNotIn(code, json.loads(self.req("GET", "/api/journal")[1])["texte"])

    def test_prix(self):
        import prix; from unittest import mock
        T = [{"id": 1, "name": "A", "star_system_name": "Stanton", "city_name": "Lorville", "is_available_live": 1}, {"id": 2, "name": "B", "star_system_name": "Pyro", "is_available_live": 0}]
        P = [{"id_terminal": i, "commodity_name": "Or", "price_buy": 0, "price_sell": 5, "date_modified": 9} for i in (1, 2, 3)]
        with tempfile.TemporaryDirectory() as d, mock.patch.object(donnees, "DOSSIER", Path(d)), mock.patch.object(prix, "ouvrir", side_effect=lambda c: P if "prices" in c else [] if "refineries" in c else T) as o, mock.patch.object(prix, "gisements", return_value={"minerais": {}, "ou": []}):
            r = prix.actualiser(); self.assertEqual((r["lieux"], r["prix"]), ([["A", "Stanton", "", "Lorville"]], [[0, 0, 0, 5, 0, 0, 9]]))
            prix.actualiser(); self.assertEqual(o.call_count, 5)  # pas de nouvelle demande avant 30 minutes
            self.assertEqual({c.args[0] for c in o.call_args_list}, {"commodities_prices_all", "terminals", "commodities_raw_prices_all", "refineries_yields", "refineries_methods"})  # jamais un lieu ni un produit
            with mock.patch.object(prix, "DELAI", -1): o.side_effect = OSError; r = prix.actualiser()
            self.assertEqual((r["erreur"], len(r["prix"])), ("UEX_INJOIGNABLE", 1))  # la liste précédente reste

    def test_gisements(self):
        import prix
        roche = lambda u, k, s: {"UUID": u, "Key": "MineableRock_" + k, "Kind": "mineable", "Signature": s}
        R = [{**roche("a", "AsteroidRare_Gold", 3585), "Composition": {"Parts": [{"Key": k, "MinPercentage": a, "MaxPercentage": b} for k, a, b in (("Ore_Gold", 5.7, 78.3), ("Ore_Borase", 2, 5), ("Raw_Ice", 3, 6))]}}, roche("b", "SurfaceRare_Gold_v5", 1782), roche("c", "GroundVehicle_Beradom", 4000), roche("d", "Asteroid_test_Gold", 4000), roche("e", "FPS_TEMPLATE", 3000)]
        lieu = lambda nom, *d: {"Provider": {"Name": nom}, "Groups": [{"Deposits": [{"ResourceUUID": u, "RelativeProbability": p} for u, p in d]}], "Locations": [{"Name": "Daymar", "System": "Stanton"}]}
        g = prix.preparer_gisements(R, [lieu("HPP_Stanton2b", ("a", 1), ("c", 3)), lieu("Loot_Caves_X", ("c", 1)), lieu("HPP_ShipGraveyard", ("a", 1))])
        self.assertEqual(g, {"minerais": {"Gold": ["vaisseau", "rare", 3585, 1782, 0], "Beradom": ["roc", "", 4000, 0, 1]}, "contenu": {"Gold": [["Borase", 2, 5], ["Ice", 3, 6]]}, "ou": [["Daymar", "Stanton", [["Beradom", "roc", 75.0], ["Gold", "vaisseau", 25.0]]]]})
        p = prix.preparer([{"id_terminal": 1, "commodity_name": "Gold", "price_sell": 9}], [{"id": 1, "name": "R", "type": "refinery", "star_system_name": "Stanton", "is_available_live": 1}], [{"id_terminal": 1, "commodity_name": "Gold (Ore)", "price_sell": 4}], [{"id_terminal": 1, "commodity_name": "Gold (Ore)", "value": -3}], [{"name": "Cormack", "rating_yield": 1, "rating_cost": 2, "rating_speed": 3}])
        self.assertEqual((p["bruts"], p["rendements"], p["methodes"]), ([["Gold", 0, 4, 0]], [["Gold", 0, -3, 0]], [["Cormack", 1, 2, 3]]))

    def test_historique(self):
        import historique
        h0, d = [1000.0], Path(self.tmp.name) / "histo"; f = d / "historique.json"; h = historique.Historique(f, None, lambda: h0[0])
        def tr(sante=100, o2=100, vaisseau=None, evt=None, pose=False, qt="IDLE", siege=""):
            v = {"state": {"name": "Arrow", "class_name": "ANVL_Arrow", "health": .9, "shields": {"level": "NaN"}, "flight": {"state": {"is_landed": pose}, "instruments": {"speed": 3.4e38}}, "quantum_travel": {"state": "QUANTUM_TRAVEL_STATE_" + qt}}} if vaisseau else {}
            h.trame({"game": {"state": "GAME_STATE_IN_GAME"}, "vehicle": v, "events": {"events": [{"type": "GAME_EVENT_TYPE_" + evt}] if evt else []},
                     "actor": {"state": {"seat_name": siege, "locomotion": "ACTOR_LOCOMOTION_STATE_ON_FOOT", "location": {"hierarchy": [{"display_name": "Hurston"}]}}, "vitals": {"health": {"current": sante, "max": 100}, "oxygen": {"current": o2, "max": 100}, "body_temperature": {"current": "NaN"}}}}); h0[0] += 1
        for i in range(100): tr(vaisseau=1, pose=i < 50, qt="TRAVELING" if 60 < i < 70 else "IDLE")
        x = h.etat()["vaisseaux"][0]; self.assertEqual((x["nom"], x["s"], x["vol"], x["sauts"]), ("Arrow", 99, 50, 1))
        h0[0] += 3600; tr(vaisseau=1); self.assertEqual(h.etat()["vaisseaux"][0]["s"], 104)  # une coupure ne compte pas
        tr(siege="GRIN_ROC_DS_Seat_Driver_123"); tr(siege="GRIN_ROC_DS_Seat_Driver_123"); self.assertIn("GRIN_ROC_DS", [v["classe"] for v in h.etat()["vaisseaux"]])
        for i in range(70): tr(sante=max(0, 69 - i), o2=max(0, 40 - i))
        tr(sante=0, o2=0, evt="ACTOR_DOWNED"); tr(sante=0, o2=0, evt="ACTOR_DEAD"); tr(sante=0, o2=0, evt="ACTOR_DEAD")
        m, = h.etat()["morts"]; self.assertEqual((m["indice"], m["terre"], m["lieu"], m["direct"]), ("oxygene", 1, ["Hurston"], 1)); self.assertTrue(59 <= len(m["points"]) <= 61); self.assertEqual(m["points"][-1][0], -1)
        L = lambda t, x: f"<2026-01-02T03:{t}.000Z> [Notice] {x}\n".encode()
        corps = "<Adding non kept item [CSCActorCorpseUtils::PopulateItemPortForItemRecoveryEntitlement]> Item 'body_01_x'"; sac = "<Remove Inventory Container UI> Player[Moi] inventory [1]"
        perte = lambda i, p, k, kid: f"<Vehicle Destroyed> Vehicle 'A_{i}' [{i}] class 'ANVL_Arrow' (owner player [{p}], driver [0]) destroyed: reason [Collision] level [0] -> [2] flags [1] killer '{k}' [{kid}] authority [0]"
        jeu = d / "LIVE"; (jeu / "logbackups").mkdir(parents=True); entree = L("00:00", "<AccountLoginCharacterStatus_Character> Character: createdAt 1 - geid 77 - accountId 5 - name Moi - state X")
        (jeu / "logbackups" / "a.log").write_bytes(entree + L("10:00", perte(1, 77, "Moi", 77)) + L("10:30", corps) + L("10:30", sac) + L("10:31", sac) + L("20:00", corps) + L("20:09", sac) + L("21:00", perte(2, 88, "Nomsecret", 88)) + L("22:00", perte(3, 77, "Nomsecret", 88)))
        h = historique.Historique(f, jeu / "Game.log", lambda: h0[0]); h.archives(); e = h.etat(); self.assertEqual([(x["direct"], x["perte"] and x["perte"]["par"]) for x in e["morts"]], [(0, "moi"), (1, None)])  # le corps de 20:00 est celui d'un autre
        self.assertEqual([x["pertes"] for x in e["vaisseaux"] if x["classe"] == "ANVL_Arrow"], [2]); self.assertNotIn("Nomsecret", f.read_text("utf-8")); self.assertEqual({p["par"] for p in h.d["pertes"]}, {"moi", "autre"})
        h.d["journaux"] = []; h.archives(); self.assertEqual(len(h.etat()["morts"]), 2)
        h0[0] = 2e9; h.effacer(); h.d["journaux"] = []; h.archives(); self.assertEqual(historique.Historique(f).etat()["morts"], [])
        self.assertEqual(self.req("POST", "/api/historique", {})[0], 400); self.assertEqual(json.loads(self.req("GET", "/api/historique")[1])["morts"], [])

    def test_sessions(self):
        import sessions, historique
        h0, d = [1e6], Path(self.tmp.name) / "sess"; f = d / "sessions.db"; mine = {"actif": True, "releve": "a", "gains": [["Gold", 1.0]], "lignes": [{"q": 1, "nom": "Gold", "qualite": "553"}]}
        histo = historique.Historique(None, None, lambda: h0[0]); neuve = lambda: sessions.Sessions(f, histo, lambda: mine, lambda: h0[0]); b = neuve()
        def tr(n=1, solde=1000, lieu="Levski", vaisseau=True, jeu="IN_GAME", qt="IDLE"):
            for _ in range(n):
                h0[0] += 1; b.trame({"game": {"state": "GAME_STATE_" + jeu}, "vehicle": {"state": {"name": "Argo MOLE", "class_name": "ARGO_MOLE", "flight": {"state": {"is_landed": False}}, "quantum_travel": {"state": "QUANTUM_TRAVEL_STATE_" + qt}}} if vaisseau else {},
                                     "actor": {"state": {"uec_balance": solde, "player_name": "Nomsecret", "location": {"hierarchy": [{"display_name": "Nyx"}, {"display_name": lieu}]}}}})
        tr(5, jeu="IN_FRONTEND"); self.assertEqual(b.etat()["sessions"], [])  # au menu, rien ne commence
        tr(30); tr(5, lieu="Survol"); tr(5, qt="TRAVELING"); tr(30, solde=1600, lieu="Nyx I"); tr(10, solde=1500, vaisseau=False)
        mine["gains"] = [["", .5], ["Gold", 3.25]]; b.contrats = [{"id": "c1", "titre": "Livrer", "etat": ""}]; b.plan("Morozov"); s, = b.etat()["sessions"]
        self.assertEqual((s["gains"], s["frais"], s["sauts"], s["scu"], s["vaisseau"], s["lieu"], s["ici"], s["jeu"]), (600, 100, 1, 2.75, "Argo MOLE", "Nyx I", True, 79))
        mine["gains"] = [["Gold", 3.75]]; b.contrats[0]["etat"] = "COMPLETED"; histo.d["morts"] = [{"t": int(h0[0]) - 3, "lieu": ["Nyx I"], "vaisseau": ""}]; histo.d["pertes"] = [{"id": "9", "t": 5, "classe": "X", "raison": "Collision"}]
        b.etat(); x = b.detail(s["id"]); self.assertEqual(x["minerais"], [{"nom": "Gold", "scu": 2.75}]); self.assertEqual(x["soute"][0]["qualite"], "553")
        self.assertEqual([(e["genre"], e["texte"], e["detail"], e["valeur"]) for e in x["evenements"] if e["genre"] != "mort"], [("lieu", "Levski", "Nyx", None), ("lieu", "Nyx I", "Nyx", None), ("argent", "Nyx I", "", 600), ("argent", "Levski", "", -100), ("plan", "Morozov", "", None), ("contrat", "Livrer", "COMPLETED", None)])
        self.assertEqual(b.etat()["sessions"][0]["morts"], 1); self.assertEqual(b.etat()["sessions"][0]["pertes"], 0)
        b.base.close(); mine.update(releve="b", gains=[["Gold", .5]]); h0[0] += 600; b = neuve(); tr(30, lieu="Nyx I", solde=9000)  # console relancée : même session, l'argent de l'intervalle n'est pas compté
        s, = b.etat()["sessions"]; self.assertEqual((s["scu"], s["gains"], s["contrats"], s["jeu"]), (3.25, 600, 1, 108)); self.assertEqual(sum(e["genre"] == "lieu" for e in b.detail(s["id"])["evenements"]), 2)
        self.assertFalse(b.supprimer(s["id"])); h0[0] += 3600; tr(70, solde=9000); n, v = b.etat()["sessions"]; self.assertEqual((n["scu"], n["gains"], n["contrats"], v["id"]), (0, 0, 0, s["id"]))  # une nouvelle, sans l'ancien minerai ni l'ancien contrat
        b.fermer(); tr(3); b.fermer(); self.assertEqual(len(b.etat()["sessions"]), 2)  # trois secondes de jeu ne font pas une session
        self.assertTrue(b.supprimer(s["id"])); self.assertIsNone(b.detail(s["id"])); self.assertEqual(b.base.execute("SELECT COUNT(*) FROM evenement WHERE session=?", (s["id"],)).fetchone()[0], 0)
        b.base.close(); self.assertNotIn(b"Nomsecret", f.read_bytes()); f.write_bytes(b"abime" * 500); b = neuve(); self.assertTrue(b.prete); self.assertEqual(len(list(d.glob("sessions-abimee-*.db"))), 1); b.base.close()

    def test_sessions_reconstituees(self):
        import sessions, historique
        d = Path(self.tmp.name) / "LIVE"; (d / "logbackups").mkdir(parents=True); h = lambda m, s=0: f"<2026-12-26T{20 + m // 60:02}:{m % 60:02}:{s:02}.000Z> [Notice] "; mi = "0498f07d-f0b0-405a-9ba0-bbc694c7fe42"
        monde = lambda m, r: h(m) + f'<Context Establisher Done> establisher="Network" map="megamap" gamerules="SC_{r}" sessionId="x" nickname="Nomsecret"\n'; bord = lambda m, v: h(m) + f"<Vehicle Control Flow> CVehicleMovementBase::ClearDriver: Local client node [12] releasing control token for '{v}_123456789012' [1]\n"
        achat = lambda m, o, p, r: h(m) + f"<CEntityComponentShopUIProvider::SendShopBuyRequest> Sending SShopBuyRequest - playerId[1] shopId[2] shopName[X] kioskId[7] client_price[{p}.000000] itemClassGUID[a] itemName[{o}] quantity[21] \n" + h(m, 1) + f"<CEntityComponentShopUIProvider::RmShopFlowResponse> Received ShopFlowResponse - playerId[1] shopId[2] shopName[X] kioskId[7] kioskState[BuyRequestProcessing] result[{r}] type[Buying]\n"
        note = lambda m, t: h(m) + f'<SHUDEvent_OnNotification> Added notification "{t}: " [88] to queue. New queue size: 1, MissionId: [{mi}], ObjectiveId: []\n'; lieu = lambda m, l: h(m) + f"<RequestLocationInventory> Player[Nomsecret] requested inventory for Location[{l}]\n"
        un = bord(1, "AU_MENU") + monde(2, "Frontend") + monde(5, "Default") + monde(5, "Default") + lieu(6, "Stanton4_NewBabbage") + lieu(7, "Stanton4_NewBabbage") + bord(9, "ARGO_MOLE") + bord(12, "GRIN_ROC") + bord(14, "ARGO_MOLE") + achat(15, "mag_01", 10920, "Success") + achat(16, "mag_01", 500, "Failed") \
            + note(17, "Contrat accepté :  Livrer") + h(20) + "<Quantum Drive Arrived - Arrived at Final Destination> x\n" + h(30) + f"<MissionEnded> Received MissionEnded push message for: mission_id {mi} - mission_state MISSION_STATE_COMPLETED [T]\n" + h(35) + "<Channel Disconnected> cause=1\n" + achat(36, "mag_01", 9, "Success")
        ecrire = lambda n, t, m: ((d / "logbackups" / n).write_text(t, "utf-8"), __import__("os").utime(d / "logbackups" / n, (m, m))); ecrire("Game Build(1) a.log", un, 1); ecrire("Game Build(1) b.log", monde(50, "Default") + h(60) + "<x> fin\n", 2); ecrire("Game Build(1) c.log", monde(100, "Default") + h(110) + "<x> fin\n", 3); ecrire("PSOCacheGen x.log", un, 4)
        histo, base = historique.Historique(), historique.moment(b"2026-12-26T20:00:00"); histo.d["pertes"] = [{"id": "9", "t": base + 1200, "classe": "GRIN_ROC", "raison": "Collision"}]; f = d / "s.db"; lire = lambda: (b := sessions.Sessions(f, histo, None, lambda: base + 9e4), b.archives(d / "Game.log", serveur.contrats_dates))[0]
        b = lire(); n, v = b.etat()["sessions"]; self.assertEqual([v[k] for k in ("debut", "fin", "jeu", "frais", "gains", "sauts", "contrats", "pertes", "vaisseau", "lieu", "source", "ici")], [base + 300, base + 3600, 2400, 10920, 0, 1, 1, 1, "ARGO MOLE", "New Babbage", "journal", False])  # deux lancements à 15 min d'écart : une session
        self.assertEqual((n["debut"], n["jeu"]), (base + 6000, 600)); x = b.detail(v["id"]); self.assertEqual([(e["t"] - base, e["genre"], e["valeur"]) for e in x["evenements"]], [(360, "lieu", None), (901, "argent", -10920), (1200, "perte", None), (1800, "contrat", None)]); self.assertEqual([y["nom"] for y in x["bord"]], ["ARGO MOLE", "GRIN ROC"])
        b.supprimer(n["id"]); b.base.execute("DELETE FROM journal"); b.base.commit(); b.base.close(); b = lire(); self.assertEqual(len(b.etat()["sessions"]), 1); self.assertEqual(b.etat()["sessions"][0]["jeu"], 2400)  # relu : ni doublon, ni retour de la session effacée
        self.assertIsNone(b.s); b.base.close(); self.assertNotIn(b"Nomsecret", f.read_bytes())

    def test_sessions_par_le_web(self):
        self.connecter(); time.sleep(.3); s = json.loads(self.req("GET", "/api/sessions")[1])["sessions"]; self.assertTrue(s[0]["ici"])
        self.assertEqual(json.loads(self.req("GET", f"/api/sessions?id={s[0]['id']}")[1])["id"], s[0]["id"]); self.assertEqual(self.req("GET", "/api/sessions?id=999999")[0], 404)
        for corps in ({}, {"supprimer": "1"}, {"supprimer": True}): self.assertEqual(self.req("POST", "/api/sessions", corps)[0], 400)
        self.assertEqual(self.req("POST", "/api/sessions", {"nouvelle": True})[0], 200)
        code = self.ouvrir(); self.mob("POST", "/api/code", {"code": code}); k = self.cookie.split(";")[0]
        self.assertEqual(self.mob("GET", "/api/sessions", Cookie=k)[0], 200)
        self.attendre(lambda: json.loads(self.req("GET", "/api/sessions")[1])["sessions"]); i = json.loads(self.req("GET", "/api/sessions")[1])["sessions"][0]["id"]
        try: self.assertEqual(self.mob("POST", "/api/sessions", {"supprimer": i}, Cookie=k)[0], 403)
        except ConnectionError: pass  # refusée sans même lire la demande : la coupure peut arriver avant la réponse
        self.assertEqual(self.req("GET", f"/api/sessions?id={i}")[0], 200)

    def test_achats(self):
        import achats, prix; from unittest import mock
        T = [{"id": 1, "name": "Magasin A", "star_system_name": "Stanton", "planet_name": "Hurston", "city_name": "Lorville", "is_available_live": 1}, {"id": 2, "name": "B", "star_system_name": "Pyro", "is_available_live": 1}, {"id": 3, "name": "Fermé", "star_system_name": "Pyro", "is_available_live": 0}]
        o = lambda t, n, c, a: {"id_terminal": t, "item_name": n, "id_category": c, "price_buy": a, "date_modified": 864000}
        R = {"terminals": T, "vehicles": [{"id": 7, "name": "Arrow", "name_full": "Anvil Arrow", "scu": 0, "crew": "1"}], "items_prices_all": [o(1, "Casque", 3, 50), o(2, "Casque", 3, 40), o(3, "Casque", 3, 1), o(1, "Vendu", 3, 0), o(9, "Perdu", 3, 5)],
             "vehicles_purchases_prices_all": [{"id_vehicle": 7, "id_terminal": 1, "price_buy": 900, "date_modified": 0}, {"id_vehicle": 8, "id_terminal": 1, "price_buy": 900}], "vehicles_rentals_prices_all": [{"id_vehicle": 7, "id_terminal": 2, "price_rent": 9, "date_modified": 864000}]}
        with tempfile.TemporaryDirectory() as d, mock.patch.object(donnees, "DOSSIER", Path(d)), mock.patch.object(prix, "ouvrir", side_effect=R.get) as f:
            r = json.loads(self.req("POST", "/api/achats", {})[1]); L = r["lieux"]
            self.assertEqual([[n, c, [[L[a][3], p, j] for a, p, j in v]] for n, c, v in r["objets"]], [["Casque", 3, [["B", 40, 10], ["Lorville", 50, 10]]]])  # le moins cher d'abord, sans lieu fermé ni inconnu
            v, = r["vaisseaux"]; self.assertEqual((v[0], v[4][0][1], v[5][0][1]), ("Anvil Arrow", 900, 9)); self.assertEqual(json.loads(self.req("GET", "/api/achats")[1]), r)
            achats.actualiser(); self.assertEqual(sorted(c.args[0] for c in f.call_args_list), sorted(achats.LISTES))  # une seule demande, sans lieu ni article
            with mock.patch.object(achats, "DELAI", -1): f.side_effect = OSError; r = achats.actualiser()
            self.assertEqual((r["erreur"], len(r["objets"])), ("UEX_INJOIGNABLE", 1))

    def test_nouveautes(self):
        import nouveautes; from unittest import mock
        self.assertGreater(nouveautes.rang("v1.10.0"), nouveautes.rang("1.9.9")); self.assertEqual(nouveautes.rang("<b>9.9.9"), (0, 0, 0))
        with tempfile.TemporaryDirectory() as d, mock.patch.object(donnees, "DOSSIER", Path(d)), mock.patch.object(nouveautes, "VERSION", "1.8.0"), mock.patch.object(nouveautes, "demander", return_value={"tag_name": "v1.9.0"}) as f:
            self.assertIsNone(json.loads(self.req("GET", "/api/version")[1])["choix"]); nouveautes.etat(False); f.assert_not_called()  # rien sans accord
            self.assertEqual(json.loads(self.req("POST", "/api/version", {"prevenir": True})[1])["neuve"], "1.9.0"); nouveautes.etat(); self.assertEqual(f.call_count, 1)
            with mock.patch.object(nouveautes, "JOUR", -1): f.side_effect = OSError; self.assertEqual(nouveautes.etat()["neuve"], "1.9.0"); f.side_effect = None; f.return_value = {"tag_name": "v1.8.0"}; self.assertEqual(nouveautes.etat()["neuve"], "")
            self.assertEqual(nouveautes.etat(False)["choix"], False); self.assertEqual(self.req("POST", "/api/version", {})[0], 400)

    def test_mise_a_jour(self):
        import hashlib, io, nouveautes as N; from unittest import mock
        corps, neuf = b"MZ" + b"n" * 5000, "9.0.0"; bon = hashlib.sha256(corps).hexdigest(); arret = mock.Mock()
        r = lambda **k: {"tag_name": "v" + neuf, "assets": [{"name": "ConsoleDeBord.exe", "size": len(corps), "digest": "sha256:" + bon, "browser_download_url": N.DEPOT + "v9.0.0/ConsoleDeBord.exe", **k}]}
        for faux in ({"digest": None}, {"digest": "md5:" + bon}, {"browser_download_url": "https://github.com/autre/x/ConsoleDeBord.exe"}, {"size": 0}, {"size": 10**9}, {"name": "autre.exe"}):
            with self.assertRaises(N.Echec): N.paquet(r(**faux))
        with self.assertRaises(N.Echec): N.paquet({**r(), "tag_name": "v0.0.1"})
        with tempfile.TemporaryDirectory() as d, mock.patch.object(donnees, "DOSSIER", Path(d) / "donnees"), mock.patch.object(N, "PROGRAMME", Path(d) / "Console.exe"), mock.patch.object(N, "POSSIBLE", True), mock.patch.object(N.time, "sleep"), mock.patch.object(N, "relance", []), \
             mock.patch.object(N, "suivi", {"etape": "", "part": 0, "erreur": ""}), mock.patch.object(N, "demander", side_effect=lambda: r()), mock.patch.object(N.urllib.request, "urlopen") as net, mock.patch.object(N, "essayer") as essai:
            exe = N.PROGRAMME; exe.write_bytes(b"MZ ancien")
            def recevoir(octets, adresse="https://objects.githubusercontent.com/x"):
                f = io.BytesIO(octets); f.geturl = lambda: adresse; net.return_value = f; N._installer(arret); return N.suivi["erreur"]
            self.assertEqual(recevoir(corps[:-1] + b"X"), "FICHIER"); self.assertEqual(recevoir(corps[:-1]), "FICHIER"); self.assertEqual(recevoir(corps + b"n"), "FICHIER")
            for a in ("http://objects.githubusercontent.com/x", "https://githubusercontent.com.pirate.fr/x"): self.assertEqual(recevoir(corps, a), "FICHIER")
            essai.assert_not_called(); essai.side_effect = N.Echec("ESSAI"); self.assertEqual(recevoir(corps), "ESSAI")
            self.assertEqual([p.name for p in Path(d).glob("*.exe")], ["Console.exe"]); self.assertEqual(exe.read_bytes(), b"MZ ancien"); arret.assert_not_called()  # un échec ne change rien
            N.etat(auto=True, delai=0)
            with mock.patch.object(N, "installer") as i: N.au_lancement(arret); i.assert_not_called(); N.garder({**N.lire(), "refusee": ""}); N.au_lancement(arret); i.assert_called_once(); N.etat(auto=False); N.au_lancement(arret); i.assert_called_once(); self.assertEqual([N.automatique(x) for x in ({}, {"choix": True}, {"choix": True, "auto": False}, {"choix": False})], [None, True, False, None])
            essai.side_effect = None; N.suivi["erreur"] = ""; self.assertEqual(recevoir(corps), ""); arret.assert_called_once(); self.assertEqual(exe.read_bytes(), corps); self.assertEqual(N.a_cote("ancien").read_bytes(), b"MZ ancien"); self.assertEqual(N.relance[-1], "--apres-maj")
            with mock.patch.object(N, "lancer", side_effect=[OSError, None]) as l: N.relancer(); self.assertEqual(l.call_count, 2)
            self.assertEqual(exe.read_bytes(), b"MZ ancien"); N.a_cote("nouveau").write_bytes(b"reste"); N.nettoyer(); self.assertEqual([p.name for p in Path(d).glob("*.exe")], ["Console.exe"])

    def test_reglages_du_jeu(self):
        import reglages_jeu as R; from unittest import mock
        with tempfile.TemporaryDirectory() as d, mock.patch.object(R, "DONNEES", Path(d)):
            log = Path(d) / "LIVE" / "Game.log"; f = log.parent / R.PROFIL; self.assertEqual(R.etat(log), {"la": False}); self.assertEqual(R.activer(log, True), "INTROUVABLE"); f.parent.mkdir(parents=True)
            brut = b'<Attributes Version="1">\r\n <Attr name="FOV" value="90"/>\r\n <Attr name="GameTelemetryEnabled" value="0"/>\r\n <Attr name="GameTelemetryPassphrase" value="a &amp; b"/>\r\n</Attributes>\r\n'; f.write_bytes(brut)
            with mock.patch.object(R, "ouvert", return_value=True): self.assertEqual(R.activer(log, True), "JEU_OUVERT"); self.assertEqual(f.read_bytes(), brut)
            with mock.patch.object(R, "ouvert", return_value=False):
                self.assertIsNone(R.activer(log, False)); self.assertEqual(f.read_bytes(), brut.replace(b'Enabled" value="0"', b'Enabled" value="1"'))  # une seule valeur change
                self.assertEqual((Path(d) / "reglages-du-jeu.sauvegarde.xml").read_bytes(), brut); self.assertEqual(R.etat(log), {"la": True, "active": True, "actions": False, "phrase": True, "ouvert": False})
                self.assertIsNone(R.activer(log, True)); self.assertTrue(R.etat(log)["actions"]); self.assertEqual(R.phrase(log), "a & b"); self.assertIn(b'name="FOV" value="90"', f.read_bytes())
                f.write_bytes(b"autre chose"); self.assertEqual(R.activer(log, True), "ILLISIBLE"); self.assertEqual(f.read_bytes(), b"autre chose")
            with mock.patch.object(R, "phrase", return_value="bonne phrase"): r = self.req("POST", "/api/connecter", {"du_jeu": True}); self.assertEqual(r[0], 200); self.assertNotIn(b"bonne", r[1]); self.phase("direct")
            self.assertEqual(self.req("POST", "/api/connecter", {"du_jeu": True})[0], 400)

    def test_lieux_des_missions(self):
        import os, plans
        e = lambda u, nom, genre, parent=None, cache=False: {"uuid": u, "name": nom, "type": genre, "system": "pyro", "parent_uuid": parent, "hidden": cache, "x": 0, "y": 0, "z": 0}
        E = [e("s", "Pyro", "Star"), e("p", "Bloom", "Planet", "s"), e("c", "Entrepôt", "Outpost", "p", True), e("x", "Épave", "Outpost", "s", True), e("a", "Base", "Outpost", "p")]
        r = donnees.faire_ou({"m1": ({"c", "x", "a", "inconnu"}, "prime_title"), "m2": (set(), "")}, {"m1": {"s"}, "m2": {"p"}}, E, {})
        lire = lambda u: [r["listes"][i] for i in r["ou"][u][:2]]
        self.assertEqual(lire("m1"), [[1, 2], [0]]); self.assertEqual(lire("m2"), [[], [1]])  # lieu masqué : sa planète ; l'étoile n'est pas un lieu précis
        jeu = Path(self.tmp.name) / "JEU2"; (jeu / "data/Localization/french_(france)").mkdir(parents=True); (jeu / "user.cfg").write_text("g_language = french_(france)")
        (jeu / "data/Localization/french_(france)/global.ini").write_text("prime_title,P=Cible à ~mission(Lieu) <EM4>[SP]*</EM4> <EM3>[200 xp]</EM3>\n", "utf-8")
        garde, donnees.DOSSIER = donnees.DOSSIER, Path(self.tmp.name) / "ou"; donnees.DOSSIER.mkdir()
        try:
            ligne = ["Prime", "Guilde", ["Pyro"], "", 0]; ecrire = lambda n, d: (donnees.DOSSIER / n).write_text(json.dumps(d), "utf-8")
            ecrire("plans.json", {"t": 1, "plans": [], "missions": [ligne]}); c = plans.Carnet(None, jeu / "Game.log")
            self.assertIsNone(c.etat()["ou"]); self.assertEqual(c.etat()["missions"], [ligne + [0, 0]])  # ancienne liste, sans lieux
            ecrire("plans.json", {"t": 1, "plans": [], "missions": [ligne + [["m1", "m2"], 1, 4]]}); ecrire("missions.json", {"plans": r}); os.utime(donnees.DOSSIER / "missions.json", (5, 5))
            x = c.etat(); self.assertEqual((x["ou"], x["titres"], x["missions"]), ([[[1, 2], [0, 1]]], {0: "Cible à …"}, [ligne + [1, 4]]))
        finally: donnees.DOSSIER = garde

    def test_plans(self):
        import plans
        from unittest import mock
        res = lambda n, q: {"Kind": "resource", "Name": n, "QuantityScu": q}
        groupe = lambda *e, n=1: {"Kind": "group", "RequiredCount": n, "Children": list(e)}
        bp = lambda u, nom, classe, *g: {"UUID": u, "Key": "BP_" + u, "Kind": "creation", "Output": {"Class": classe, "Type": "Char_Armor_Arms", "Name": nom}, "Availability": {"Default": u == "z"}, "Tiers": [{"CraftTimeSeconds": 60, "Requirements": {"Kind": "root", "Children": list(g)}}]}
        L = [bp("a", 'Bras "Nuit"', "x_arms_01", groupe(res("Gold", .5)), groupe(res("Tin", 1), {"Kind": "item", "Name": "Saldynium (Ore)", "Quantity": 4})), bp("b", "Double", "d_01", groupe(res("Tin", 1))), bp("c", "Double", "d_02", groupe(res("Tin", 1))), bp("z", "Office", "o_01", groupe(res("Tin", 1))), bp("e", "<= PLACEHOLDER =>", "p", groupe(res("Tin", 1)))]
        M = [{"uuid": "m1", "variants": [{"uuid": "m2"}], "title": "Prime", "released": True, "faction": {"name": "Guilde"}, "star_systems": ["Pyro"], "version": "5.0.0-LIVE.1", "blueprints": [{"link": "https://w/api/blueprints/a"}]}, {"title": "Cachée", "released": False, "blueprints": [{"link": "https://w/api/blueprints/b"}]}]
        d = plans.preparer(L, M)
        self.assertEqual([p[0] for p in d["plans"]], ["BP_a", "BP_b", "BP_c", "BP_z"]); self.assertEqual((d["version"], d["missions"]), ("5.0.0", [["Prime", "Guilde", ["Pyro"], "", 0, ["m1", "m2"], 0, 1]]))
        self.assertEqual(d["plans"][0][3:], ["armure", 60, 0, [["Gold", .5, 1, 0], ["Tin", 1, 1, 1], ["Saldynium", 4, 0, 1]], [0]])
        jeu = Path(self.tmp.name) / "JEU"; (jeu / "data/Localization/french_(france)").mkdir(parents=True); (jeu / "logbackups").mkdir()
        (jeu / "user.cfg").write_text("g_language = french_(france)")
        (jeu / "data/Localization/french_(france)/global.ini").write_text("\ufeffitem_Namex_arms_01=Bras de nuit\ncrafting_hud_notification_received_blueprint,P=Plan obtenu : %s !\n", "utf-8")
        note = lambda t: f'<t> [Notice] <X> Added notification "{t}: " [12] to queue. New queue size: 1\r\n'
        (jeu / "logbackups/vieux.log").write_text(note("Received Blueprint: Inconnu"), "utf-8")
        garde, donnees.DOSSIER, vus = donnees.DOSSIER, Path(self.tmp.name) / "plans", []; donnees.DOSSIER.mkdir()
        try:
            (donnees.DOSSIER / "plans.json").write_text(json.dumps(d), "utf-8"); f = donnees.DOSSIER / "mes_plans.json"
            c = plans.Carnet(f, jeu / "Game.log", vus.append); self.assertEqual(c.etat()["miens"], ["BP_z"]); self.assertEqual(c.etat()["noms"], {"BP_a": "Bras de nuit"})
            c.archives(); c.lire((note("Contrat accepté : Received Blueprint") + note("Plan obtenu : Bras de nuit !") + note("Schémas reçu : Double")).encode())
            self.assertEqual(vus, ["Inconnu", "Double"]); e = c.etat(); self.assertEqual((e["miens"], e["inconnus"]), (["BP_a", "BP_z"], ["Inconnu", "Double"]))
            c.lire(note('Received Blueprint: Bras "Nuit"').encode()); self.assertNotIn('Bras "Nuit"', c.etat()["inconnus"])
            c.cocher("BP_a", False); c.cocher("BP_b", True); c.retirer("Double")
            with self.assertRaises(ValueError): c.cocher("BP_faux", True)
            c = plans.Carnet(f, jeu / "Game.log", vus.append); c.archives(); e = c.etat(); self.assertEqual((e["miens"], e["inconnus"], len(vus)), (["BP_b", "BP_z"], ["Inconnu"], 3))
            with mock.patch.object(plans, "ouvrir") as o: self.assertIsNone(plans.actualiser()); o.assert_not_called()
            self.assertEqual(self.req("POST", "/api/plans", {"id": "BP_faux", "a": True})[0], 400)
            self.assertIn("BP_c", json.loads(self.req("POST", "/api/plans", {"id": "BP_c", "a": True})[1])["miens"])
        finally: donnees.DOSSIER = garde

    def test_jeu_muet(self):
        l = serveur.Liaison("127.0.0.1:1"); l.phase = "direct"; l.recu = time.time()
        self.assertFalse(l.attendre(-1)[1]["muet"]); l.recu -= serveur.SILENCE + 1; self.assertTrue(l.attendre(-1)[1]["muet"])
        l._recevoir(serveur.api.TelemetryStreamResponse()) if hasattr(serveur.api, "TelemetryStreamResponse") else setattr(l, "recu", time.time()); self.assertFalse(l.attendre(-1)[1]["muet"])
        l.phase, l.recu = "arret", 0; self.assertFalse(l.attendre(-1)[1]["muet"])

    def test_obs_discret(self):
        self.assertEqual(self.req("GET", "/obs", X_Console=None)[0], 200); js = self.req("GET", "/obs.js", X_Console=None)[1].decode()
        for x in ("player_name", "uec", "location", "/api/action"): self.assertNotIn(x, js)
        self.assertEqual(self.mob("GET", "/obs")[0], 401) if self.ouvrir() else None

    def test_journal_technique(self):
        import traces
        lire = lambda: json.loads(self.req("GET", "/api/journal")[1])["texte"]
        self.connecter(); self.req("POST", "/api/action", {"nom": "v_lights"})
        self.assertEqual(self.req("POST", "/api/trace", {"texte": "erreur\nPiloteDemo " + str(Path.home()) + "x" * 900})[0], 200)
        self.assertEqual(self.req("POST", "/api/trace", {"texte": 3})[0], 400)
        j = lire(); self.assertIn("v_lights depuis pc : OK", j); self.assertIn("vaisseau=DRAK_Cutlass_Black", j); self.assertIn("erreur [pseudo] %USERPROFILE%", j)
        for secret in ("PiloteDemo", str(Path.home()), "1284500", "Daymar", "Hurston"): self.assertNotIn(secret, j)
        self.assertTrue(all(len(l) < 440 for l in j.split("\n")))
        for _ in range(80): traces.page("boucle", "pc")
        self.assertLessEqual(lire().count("boucle"), 60)
        code = self.ouvrir(); self.mob("POST", "/api/code", {"code": code}); c = self.cookie.split(";")[0]
        self.assertEqual(self.mob("GET", "/api/journal", Cookie=c)[0], 403)
        self.assertEqual(self.mob("POST", "/api/trace", {"texte": "x"})[0], 401)

    def test_windows(self):
        import poste, winreg, sys
        from unittest import mock
        self.assertTrue(poste.tourne(Path(sys.executable).name.lower()) or poste.tourne("python.exe")); self.assertFalse(poste.tourne("absent-du-pc.exe"))
        for t, bon in (([3, 0x21], True), ([0, 0x7C], True), ([0, 0x41], False), ([4, 0x41], False), ([3, 0x11], False), ([9, 0x41], False), ([3, True], False), ("x", False)): self.assertEqual(poste.touche_valable(t), bon, t)
        cle = r"Software\VerseConsoleEssai"; l = serveur.Liaison("127.0.0.1:1")
        with tempfile.TemporaryDirectory() as d:
            f = Path(d) / "windows.json"; p = poste.Poste(f, 8700, l, programme="C:/Mes jeux/ConsoleDeBord.exe", cle=cle); self.assertFalse(p.etat()["avec_jeu"]); self.assertFalse(p.etat()["raccourcis"]); self.assertTrue(p.etat()["possible"])
            try:
                self.assertIsNone(p.regler({"avec_jeu": True}))
                with winreg.OpenKey(winreg.HKEY_CURRENT_USER, cle) as r: self.assertEqual(winreg.QueryValueEx(r, poste.NOM)[0], '"C:/Mes jeux/ConsoleDeBord.exe" --attendre --port 8700')
                self.assertTrue(poste.Poste(f, 8700, l).etat()["avec_jeu"]); self.assertIsNone(p.regler({"avec_jeu": False}))
                with winreg.OpenKey(winreg.HKEY_CURRENT_USER, cle) as r: self.assertRaises(FileNotFoundError, winreg.QueryValueEx, r, poste.NOM)
            finally: winreg.DeleteKey(winreg.HKEY_CURRENT_USER, cle)
            self.assertEqual(p.regler({"touches": {"aide": [3, 0x21]}}), "DOUBLE"); self.assertIsNone(p.regler({"touches": {"aide": None}})); self.assertIsNone(poste.Poste(f, 8700, l).etat()["touches"]["aide"])
            for x in ({}, {"avec_jeu": 1}, {"autre": True}, {"touches": {"aide": [0, 65]}}, {"touches": {"x": None}}): self.assertRaises(ValueError, p.regler, x)
            f.write_text('{"place": {"coins": [1], "ecran": 3}, "touches": {"aide": "x"}}', "utf-8"); self.assertIsNone(poste.Poste(f, 1, l).d["place"]); f.write_text("[]", "utf-8"); poste.Poste(f, 1, l)
            f.write_text('{"avec_jeu": true}', "utf-8"); p = poste.Poste(f, 8700, l, programme="x", cle=cle); vus = []; p.ouvrir = lambda: vus.append(1); etats = iter([True, True])  # lancé avec Windows, le jeu arrive
            with mock.patch.object(poste, "tourne", lambda: next(etats, True)), mock.patch.object(poste.time, "sleep", lambda s: setattr(p, "fini", len(vus) > 0)): p.veiller(True)
            self.assertEqual(vus, [1])
        self.assertRaises(ValueError, poste.Poste(None, 1, l).regler, {"avec_jeu": True})  # démo : rien n'est inscrit dans Windows
        self.assertFalse(l.geste("suivant")); l.vue("tablette", 1); self.assertTrue(l.geste("aide")); l.vue("pc", 1); l.geste("aide"); l.geste("suivant")
        g = l.attendre(-1)[1]["gestes"]; self.assertEqual([x[1:] for x in g], [["aide", "tablette"], ["aide", "pc"], ["suivant", ""]]); self.assertTrue(g[0][0] < g[1][0] < g[2][0])
        self.assertEqual(json.loads(self.req("GET", "/api/poste")[1]), {}); self.assertEqual(self.req("POST", "/api/poste", {"retenir": True})[0], 400)
        code = self.ouvrir(); self.mob("POST", "/api/code", {"code": code}); c = self.cookie.split(";")[0]
        self.assertEqual(self.mob("GET", "/api/poste", Cookie=c)[0], 403); self.assertEqual(self.mob("POST", "/api/poste", {"retenir": True}, Cookie=c)[0], 403)

    def test_dossier_du_jeu(self):
        import dossier, os
        from unittest import mock
        with tempfile.TemporaryDirectory() as d:
            sc = Path(d) / "Mes jeux" / "Roberts Space Industries" / "StarCitizen"; log = sc / "LIVE" / "Game.log"; log.parent.mkdir(parents=True); log.write_text("x")
            (sc / "PTU").mkdir(); vieux = sc / "PTU" / "Game.log"; vieux.write_text("x"); os.utime(vieux, (1, 1))
            for p in (log, log.parent, sc, sc.parent, sc.parent.parent, f'"{sc}"', log.parent / "Bin64" / "StarCitizen.exe"): self.assertEqual(dossier.dans(p), (log, None), p)
            for p, f in ((d, "INTROUVABLE"), (sc / "absent", "INTROUVABLE"), ("//serveur/jeu", "CHEMIN"), ("\\\\serveur\\jeu", "CHEMIN"), ("LIVE", "CHEMIN"), ("", "CHEMIN")): self.assertEqual(dossier.dans(p), (None, f), p)
            panne = OSError(22, "E/S", "F:", 1117); vrai = Path.iterdir
            def casse(p):
                if str(p).startswith("F:"): raise panne
                return vrai(p)
            with mock.patch.object(Path, "iterdir", casse):  # le plantage signalé : disque F: en erreur
                self.assertEqual(dossier.chercher(["F:/", Path(d) / "vide"]), (None, ["F: illisible (1117)"])); self.assertEqual(dossier.dans("F:/Jeux"), (None, "DISQUE"))
            f = Path(d) / "jeu.json"; j = dossier.Dossier(None, f)
            with mock.patch.object(dossier, "chercher", lambda: (None, [])):
                self.assertEqual(j.etat()["dossier"], ""); self.assertEqual(j.choisir(d), "INTROUVABLE"); self.assertFalse(f.exists()); self.assertIsNone(j.choisir(str(sc))); self.assertEqual(j.journal(), log)
                self.assertEqual(dossier.Dossier(None, f).journal(), log); s = serveur.Suivi(serveur.Liaison("127.0.0.1:1"))
                with mock.patch.object(serveur.donnees, "DOSSIER", Path(d)):
                    s.suivre(vieux); un = s.lecteur; s.suivre(log); self.assertTrue(un.arrete); self.assertFalse(s.lecteur.arrete); s.suivre(log); s.lecteur.arrete = True; time.sleep(1.2)
                import socket
                with socket.socket() as x: x.bind(("127.0.0.1", 0)); p = x.getsockname()[1]
                web = serveur.fabriquer(self.liaison, self.secrets, p, jeu=j); threading.Thread(target=web.serve_forever, daemon=True).start()
                lire = lambda *a: (lambda r: (r[0], json.loads(r[1])))(self.req(*a, _port=p))
                self.assertEqual(lire("GET", "/api/jeu")[1]["choisi"], str(log.parent)); self.assertEqual(lire("POST", "/api/jeu", {"dossier": "x"})[1]["erreur"], "CHEMIN"); self.assertEqual(lire("POST", "/api/jeu", {"dossier": 3})[0], 400)
                self.assertEqual(lire("POST", "/api/jeu", {"dossier": ""})[1], {"dossier": "", "choisi": "", "fixe": False, "illisibles": False}); self.assertEqual(lire("POST", "/api/jeu", {"dossier": str(sc)})[1]["dossier"], str(log.parent)); web.shutdown(); web.server_close()
        code = self.ouvrir(); self.mob("POST", "/api/code", {"code": code}); c = self.cookie.split(";")[0]
        self.assertEqual(self.mob("GET", "/api/jeu", Cookie=c)[0], 403); self.assertEqual(self.mob("POST", "/api/jeu", {"dossier": ""}, Cookie=c)[0], 403)

    def test_rapport_de_probleme(self):
        import rapport, traces
        lire = lambda: json.loads(self.req("GET", "/api/rapport")[1])["texte"]
        self.connecter(); time.sleep(.3); traces._recentes.clear(); traces.noter("essai", "vu depuis 192.168.1.23 par moi@exemple.fr"); self.liaison.phrase = "bonne phrase"
        self.req("POST", "/api/trace", {"texte": "coucou bonne phrase PiloteDemo"}); r = lire()
        for voulu in ("Version ", "Liaison : direct", '"thirst": {"current": 34.0, "max": 100.0}', "DRAK_Cutlass_Black", "coucou", "[ip]", "[adresse]"): self.assertIn(voulu, r)
        for interdit in ("PiloteDemo", str(Path.home()), "1284500", "Daymar", "Hurston", "Crusader Industries", "Shubin", "192.168.1.23", "moi@", "bonne phrase"): self.assertNotIn(interdit, r)
        self.assertRegex(r, r"\d\d:\d\d:\d\d  92\.00  98\.00  61\.00  34\.00")
        rapport.suivre({}); rapport.suivre({"actor": {"vitals": {}}}); self.liaison.couper(); self.assertIn("Corps : rien reçu", lire())
        code = self.ouvrir(); self.mob("POST", "/api/code", {"code": code}); c = self.cookie.split(";")[0]
        self.assertEqual(self.mob("GET", "/api/rapport", Cookie=c)[0], 403)

    def test_mobile_ferme_par_defaut(self):
        self.assertFalse(json.loads(self.req("GET", "/api/mobile")[1])["actif"])
        with self.assertRaises(OSError): self.mob("GET", "/")

    def test_mobile_sans_code(self):
        self.ouvrir()
        self.assertIn(b"entrer", self.mob("GET", "/", X_Console=None)[1])
        for p in ("/api/flux", "/api/actions", "/api/config", "/api/mobile", "/app.js", "/visuels.json"): self.assertEqual(self.mob("GET", p)[0], 401, p)
        self.jeu.recues.clear(); self.assertEqual(self.mob("POST", "/api/action", {"nom": "v_lights"})[0], 401); self.assertEqual(self.jeu.recues, [])
        self.assertEqual(self.mob("GET", "/", Host="pirate.test")[0], 403)

    def test_mobile_code_limite(self):
        bon = self.ouvrir(); faux = "000000" if bon != "000000" else "111111"
        self.assertEqual(self.mob("POST", "/api/code", {"code": bon}, Origin="https://exemple.test")[0], 403)
        for _ in range(5): self.assertEqual(self.mob("POST", "/api/code", {"code": faux})[0], 403)
        self.assertEqual(self.mob("POST", "/api/code", {"code": bon})[0], 403)

    def test_mobile_relie(self):
        self.connecter(); code = self.ouvrir()
        self.assertEqual(self.mob("POST", "/api/code", {"code": code})[0], 200); brut = self.cookie
        self.assertIn("HttpOnly", brut); self.assertIn("SameSite=Strict", brut); c = brut.split(";")[0]
        self.assertEqual(self.mob("POST", "/api/code", {"code": code})[0], 403)  # usage unique
        self.assertIn(b'class="mobile"', self.mob("GET", "/", Cookie=c)[1])
        self.jeu.recues.clear(); self.jeu.dernier.clear()
        self.assertEqual(self.mob("POST", "/api/action", {"nom": "v_lights"}, Cookie=c)[0], 200); self.assertEqual(self.jeu.recues, [("v_lights", 0)])
        self.assertEqual(self.mob("POST", "/api/action", {"nom": "v_lights"}, Cookie=c, X_Console=None)[0], 403)
        for nom in ("v_self_destruct", "v_eject"): self.assertEqual(self.mob("POST", "/api/action", {"nom": nom}, Cookie=c)[0], 403)
        for p in ("/api/connecter", "/api/deconnecter", "/api/oublier", "/api/cle", "/api/mobile", "/api/usb", "/api/photos", "/api/donnees", "/api/quitter"): self.assertEqual(self.mob("POST", p, {}, Cookie=c)[0], 403, p)
        for p in ("/api/base?cible=/v2/me", "/api/mobile"): self.assertEqual(self.mob("GET", p, Cookie=c)[0], 403, p)
        h = http.client.HTTPConnection("127.0.0.1", self.port_mobile, timeout=5); h.request("GET", "/api/flux", headers={"Cookie": c}); r = h.getresponse()
        self.assertTrue(r.readline().startswith(b"data: ")); self.mobile.fermer(); r.read(); h.close()  # la lecture se termine : le flux est coupé
        self.ouvrir(); self.assertEqual(self.mob("GET", "/api/actions", Cookie=c)[0], 401)

    def test_requetes_invalides(self):
        for c in ({"nom": 3}, {"nom": "x", "maintien": 99999}, [1]): self.assertEqual(self.req("POST", "/api/action", c)[0], 400)
        self.assertEqual(self.req("POST", "/api/connecter", {"phrase": "é"})[0], 400)

    def test_base_lecture_seule(self):
        for c in ("https://x.test/v2/me", "/v2/me/unregister", "/v1/x", "/v2/users/../me", "//x.test/v2/me"):
            self.assertEqual(serveur.interroger_base(c, "k")[0], 400, c)
        for c in ("/v2/users/a%20b/profile", "/v2/starmap/systems/by-name/Stanton", "/v2/ships", "/v2/versions"):
            self.assertTrue(serveur.CHEMIN_DISTANT.match(c), c)

    def soute_lue(self, s, *listes):
        """Une session qui lit ces listes, chacune assez de fois pour être sûre."""
        for l in listes:
            q = [x[0] for x in l]
            for _ in range(5):
                if not s.lecture(q):
                    if not s.prete(): continue
                    s.adopter([x[1:] for x in l])
                for (_, m), x in zip(s.lignes, l): m.noter(*x[1:])
        return s.vue()

    def test_soute_ce_qui_a_ete_mine(self):
        I = (1180, soute.INERTE, ""); s = soute.Session()
        v = self.soute_lue(s, [I, (72, "Gold", "???"), (35, "Borase", "584"), (15, "Gold", "553")])
        self.assertEqual((v["total"], v["gagne"], v["gains"]), (13.02, 0, []))
        v = self.soute_lue(s, [(1201, soute.INERTE, ""), (72, "Gold", "???"), (67, "Tungsten", "530"), (42, "Lindinium", "305"), (35, "Borase", "584"), (20, "Lindinium", "585"), (15, "Gold", "553")],
                           [(1259, soute.INERTE, ""), (898, "Lindinium", "305"), (100, "Tungsten", "530"), (74, "Lindinium", "585"), (72, "Gold", "???"), (35, "Borase", "584"), (15, "Gold", "553")])
        self.assertEqual((v["total"], v["gagne"]), (24.53, 11.51)); self.assertEqual(v["gains"], [["Lindinium", 9.72], ["Tungsten", 1.0], [soute.INERTE, .79]])
        self.assertEqual([x["qualite"] for x in v["lignes"]], ["", "305", "530", "585", "", "584", "553"])
        v = self.soute_lue(s, [(300, "Torite", "530"), (20, soute.INERTE, "")])  # vendue, puis une autre roche
        self.assertEqual((v["total"], v["gagne"]), (3.2, 11.51)); v = self.soute_lue(s, [(500, "Torite", "530"), (20, soute.INERTE, "")])
        self.assertEqual((v["gagne"], v["gains"][1]), (13.51, ["Torite", 2.0])); s.zero(); self.assertEqual(s.vue()["gains"], [])

    def test_soute_ne_croit_pas_une_seule_lecture(self):
        s = soute.Session(); self.soute_lue(s, [(898, "Gold", "530"), (35, "Borase", "553")])
        self.assertFalse(s.lecture([998, 35])); self.assertFalse(s.prete()); self.assertTrue(s.lecture([898, 35]))  # lue une fois : oubliée
        for attendu in (False, False, True): s.lecture([398, 35]); self.assertEqual(s.prete(), attendu)  # une baisse demande trois lectures
        m = soute.Minerai(); m.noter("Gold", "5?0"); self.assertEqual((m.nom, m.qualite), ("", ""))
        m.noter("Gold", "5?0"); self.assertEqual((m.nom, m.qualite), ("Gold", "")); m.noter("Torite", "530"); self.assertEqual(m.nom, "")
        m = soute.Minerai()
        for q in ("584", "584", "564", "504"): m.noter("", q)
        self.assertEqual(m.qualite, "")

    def test_soute_lit_les_chiffres(self):
        connus = soute.modeles(); self.assertEqual({x for x, _ in connus}, set("0123456789"))
        for x, f in connus:  # chaque forme apprise, dessinée seule, est relue sans doute
            im = soute.Image(bytes(soute.L * soute.A * 4)); bas, haut = min(f), max(f)
            for j in range(15):
                for i in range(11): im.r[100 + j][100 + i] = int(250 * (f[j * 11 + i] - bas) / (haut - bas))
            lu, doute = soute.chiffre(im, (101, 110, 101, 114), connus); self.assertTrue(lu == x or doute > .6, (x, lu, doute))
        im = soute.Image(bytes(soute.L * soute.A * 4))
        for n in range(9):
            for y in range(120 + 22 * n, 133 + 22 * n): im.r[y][70:110] = [230] * 40
        self.assertEqual([h for h, _ in soute.rangees(im)], [120 + 22 * n for n in range(7)])
        self.assertEqual(soute.rangees(soute.Image(bytes(soute.L * soute.A * 4))), [])
        for lu, vrai in (("RATURE INERTE", soute.INERTE), ("U MATURE INERTE", soute.INERTE), ("SORASE ŒE)", "Borase"), ("I TUHaSTEN (ORE)", "Tungsten"), ("aou (ORE)", "Gold"), ("(ORE)", ""), ("LNDINLIM (ORE)", "Lindinium"), ("", "")): self.assertEqual(soute.nommer(lu), vrai, lu)

    def test_soute_vide(self):
        im = soute.Image(bytes(soute.L * soute.A * 4)); s = soute.Soute(type("L", (), {"reveiller": lambda s: 0})(), False)
        self.assertEqual(s.lire(im), "ILLISIBLE")
        for p in (im.r, im.v, im.b): p[90][80:310] = bytes([220] * 230)
        self.assertEqual(s.lire(im), "VIDE")

    def test_soute_devant_un_decor_rouge(self):
        """Rouge et vert saturés, décor clair à gauche, panneau décalé : tout se lit dans le bleu."""
        formes = dict(reversed(soute.modeles(True))); self.assertEqual(set(formes), set("0123456789"))
        for dx in (-20, 0, 18):
            im = soute.Image(bytes(soute.L * soute.A * 4))
            for y in range(im.a): im.r[y], im.v[y], im.b[y] = [255] * im.l, [235] * im.l, [170 if x < 50 + dx else 60 for x in range(im.l)]
            for n, q in enumerate(("302", "023", "009")):
                for x0, c in zip((72, 88, 100), q):
                    f, h = formes[c], 140 + 22 * n; bas, haut = min(f), max(f)
                    for j in range(1, 14):
                        for i in range(11): im.b[h + j][x0 + dx + i] = max(im.b[h + j][x0 + dx + i], int(60 + 190 * (f[j * 11 + i] - bas) / (haut - bas)))
                for y in range(h + 11, h + 14): im.b[y][x0 + dx - 15:x0 + dx - 12] = [250] * 3
            self.assertEqual(soute.rangees(im), []); b = im.en_bleu(); l = soute.rangees(b); self.assertEqual(len(l), 3)
            lus = soute.quantites_lues(b, l, soute.modeles(True)); self.assertTrue(lus and all(q in (None, v) for q, v in zip(lus[0], (302, 23, 9))), (dx, lus))

    def test_soute_complete_une_ligne_douteuse(self):
        s = soute.Soute(type("L", (), {"reveiller": lambda s: 0})(), False)
        self.assertEqual(s.completer([184, None, 9]), [184, None, 9]); self.assertEqual(s.completer([None, 23, 9]), [184, 23, 9])
        self.assertEqual(s.completer([190, None, 9]), [190, None, 9])  # une ligne a changé : l'ancienne lecture ne sert plus
        self.assertEqual(s.completer([190, 23, None, 5]), [190, 23, None, 5])
        s.rangs = [(m - 60, *r) for m, *r in s.rangs]; self.assertEqual(s.completer([190, 23, 9, None]), [190, 23, 9, None])
        s.rangs = []; suite = [s.completer([427, None, 54], [427, q, 54]) for q in (197, 197, None, 147, 197)]
        self.assertEqual(suite, [[427, None, 54]] * 4 + [[427, 197, 54]])  # trois lectures presque sûres sur quatre

    def test_soute_deduit_la_qualite(self):
        def lu(nom, *q):
            m = soute.Minerai()
            for x in q: m.noter(nom, x), m.noter(nom, x)
            return m.qualite
        self.assertEqual((lu("Gold", "2??"), lu("Gold", "55?"), lu("Lindinium", "?0?"), lu("Lindinium", "585")), ("264", "553", "305", "585"))
        self.assertEqual((lu("Gold", "9??"), lu("Gold", "???"), lu("", "55?"), lu("Gold", "1??"), lu(soute.INERTE, "264")), ("", "", "", "", ""))  # 916 ou 959 : on ne choisit pas
        self.assertTrue(all(len(v) == 7 and all(len(x) == 3 for x in v) for v in soute.QUALITES.values()))

    def test_soute_eteinte_par_defaut(self):
        s = soute.Soute(self.liaison, False); self.assertFalse(s.vue()["actif"]); s.lancer(); self.assertIsNone(s.fil)
        self.assertEqual(self.req("POST", "/api/soute", {"actif": "oui"})[0], 400); self.assertEqual(self.req("POST", "/api/soute", {"zero": True})[0], 200)
        try:
            self.assertEqual(self.req("POST", "/api/soute", {"actif": True})[0], 200); self.assertTrue(self.liaison.soute.vue()["actif"]); self.assertIsNone(self.liaison.soute.fil)
        finally: self.req("POST", "/api/soute", {"actif": False})
        code = self.ouvrir(); self.mob("POST", "/api/code", {"code": code}); k = self.cookie.split(";")[0]
        self.assertEqual(self.mob("POST", "/api/soute", {"actif": True}, Cookie=k)[0], 403); self.assertEqual(self.mob("POST", "/api/soute", {"zero": True}, Cookie=k)[0], 200)
        siege = lambda nom, mode: type("L", (), {"phase": "direct", "muet": False, "trame": {"actor": {"state": {"seat_name": nom, "operator_mode": "ACTOR_OPERATOR_MODE_" + mode}}}})
        for nom, mode, oui in (("ARGO_MOLE_Turret_Left_10", "MINING", True), ("ARGO_MOLE_Turret_Left_10", "SCANNING", False), ("RSI_Polaris_Turret_1", "MINING", False), (None, "MINING", False)): s.liaison = siege(nom, mode); self.assertEqual(s.au_poste(), oui)

    def test_page_fermee_sans_erreur(self):
        def essai(panne):
            sortie = io.StringIO()
            with contextlib.redirect_stderr(sortie):
                try: raise panne
                except Exception: self.web.handle_error(None, ("127.0.0.1", 1))
            return sortie.getvalue()
        self.assertEqual(essai(ConnectionResetError(10054, "coupée")), "")
        self.assertIn("ValueError", essai(ValueError("vraie erreur")))

    def test_second_lancement_reconnu(self):
        self.assertTrue(serveur.deja_lancee(self.port, False))
        self.assertFalse(serveur.deja_lancee(self.port, True))
        self.assertFalse(serveur.deja_lancee(1, False))

    def test_secrets_chiffres(self):
        f = Path(self.tmp.name) / "x.dat"
        s = serveur.Secrets(f); s.definir("cle", "TRES_SECRET", True); s.definir("phrase", "volatile", False)
        self.assertNotIn(b"TRES_SECRET", f.read_bytes())
        r = serveur.Secrets(f)
        self.assertEqual((r.lire("cle"), r.lire("phrase")), ("TRES_SECRET", ""))
        r.definir("cle", "", False); self.assertFalse(f.exists())


if __name__ == "__main__":
    unittest.main()
