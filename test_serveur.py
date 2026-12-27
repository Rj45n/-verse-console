import contextlib, http.client, io, json, tempfile, threading, time, unittest
from pathlib import Path
import donnees, serveur, faux_jeu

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
        c.mobile = serveur.Mobile(c.port_mobile, "127.0.0.1")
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

    def test_visuels(self):
        code, corps = self.req("GET", "/visuels.json", X_Console=None); index = json.loads(corps)
        self.assertEqual(code, 200)
        self.assertNotIn(b"https://", corps)
        for i, x in index["images"].items():
            self.assertTrue(x[1].startswith("CC"), x)
        for chemin in ("/visuel/0000000000000000", "/visuel/../secrets.dat", "/visuel/..%2fsecrets.dat", "/visuel/visuels.py"):
            self.assertEqual(self.req("GET", chemin, X_Console=None)[0], 404)
        self.assertIsNone(serveur.genre_image(b"<html>"))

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
        e.lire(); self.assertEqual(vues[-1], [{"titre": "Mise en demeure - (Alan)", "donneur": "Eckhart Security", "etat": "", "objectifs": [{"texte": "Rejoindre : Belair's Site", "fait": False}]}])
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
        self.assertEqual(js.count("tirer("), 1); self.assertNotIn("/api/action", js); self.assertEqual(js.count("presser(k"), 2)

    def mob(self, methode, chemin, corps=None, **e): return self.req(methode, chemin, corps, _port=self.port_mobile, **e)

    def ouvrir(self):
        self.addCleanup(self.mobile.fermer)
        return json.loads(self.req("POST", "/api/mobile", {"ouvrir": True})[1])["code"]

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
