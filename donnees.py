"""Télécharge et prépare sur ce PC les données du jeu relevées par le wiki : carte, missions, vaisseaux, équipement.

Leur source n'indique pas de licence : elles ne sont donc pas livrées avec la console, chacun les récupère pour son usage.
Lancement direct : python donnees.py
"""
import json, re, sys, tarfile, threading, time, urllib.request
from concurrent.futures import ThreadPoolExecutor

from chemins import DONNEES

DOSSIER = DONNEES / "donnees"
NOMS = ("carte.json", "missions.json", "vaisseaux.json", "equipement.json")
ARCHIVE = "https://codeload.github.com/StarCitizenWiki/scunpacked-data/tar.gz/refs/heads/master"
MISSIONS = "https://api.star-citizen.wiki/api/missions?page%5Bsize%5D=100&page%5Bnumber%5D={}"
avance = {"en_cours": False, "mo": 0, "erreur": None}
generation = 0  # change à chaque nouvelle préparation
verrou = threading.Lock()


def lire(nom, defaut=None):
    try:
        return json.loads((DOSSIER / nom).read_text("utf-8"))
    except (OSError, ValueError):
        return defaut


def etat():
    return {**avance, "la": all((DOSSIER / n).is_file() for n in NOMS)}


# ---------- Téléchargement ----------
def ouvrir(adresse):
    return urllib.request.urlopen(urllib.request.Request(adresse, headers={"User-Agent": "console-locale/1.0", "Accept": "*/*"}), timeout=60)


def page_missions(n):
    for essai in range(4):
        try:
            with ouvrir(MISSIONS.format(n)) as r:
                return json.load(r)
        except (OSError, ValueError):
            if essai == 3:
                raise
            time.sleep(3)


def missions_brutes():
    d = page_missions(1)
    with ThreadPoolExecutor(2) as groupe:
        suite = list(groupe.map(page_missions, range(2, d["meta"]["last_page"] + 1)))
    return [m for p in (d, *suite) for m in p["data"]]


class Compteur:
    """Compte les octets reçus, pour afficher l'avancement."""

    def __init__(self, flux):
        self.flux, self.recus = flux, 0

    def read(self, n):
        b = self.flux.read(n)
        self.recus += len(b)
        avance["mo"] = self.recus // 1_000_000
        return b


def source():
    """Lit l'archive au fil de l'eau, sans l'écrire sur le disque, et n'en garde que l'utile."""
    s, contrats, factions, buts = {}, {}, [], {}
    voulus = {"starmap.json", "starmap_positions.json", "ships.json", "fps-items.json"}
    with ouvrir(ARCHIVE) as r, tarfile.open(fileobj=Compteur(r), mode="r|gz") as archive:
        for f in archive:
            if not f.isfile() or not f.name.endswith(".json"):
                continue
            chemin = f.name.split("/", 1)[-1]
            if chemin in voulus:
                s[chemin] = json.load(archive.extractfile(f))
            elif chemin.startswith("factions/"):
                factions.append((chemin, json.load(archive.extractfile(f))))
            elif chemin.startswith("contracts/"):
                d = json.load(archive.extractfile(f))
                if isinstance(d, dict):
                    contrats[chemin[10:-5]] = {q["UUID"] for a in d.get("AvailabilityLocations") or [] for q in a["ResolvedLocations"]}
                    if d.get("Blueprints"):  # où la mission peut envoyer, et la clé de son titre dans les textes du jeu
                        reserve = d.get("LocationPools")
                        buts[chemin[10:-5]] = ({q["StarmapUUID"] for p in (reserve.values() if isinstance(reserve, dict) else ()) for q in p.get("ResolvedLocations") or [] if q.get("StarmapUUID")},
                                               str(d.get("TitleKey") or "").lstrip("@").lower())
    manque = voulus - set(s)
    if manque or not contrats or not factions:
        raise ValueError(f"Source incomplète : {sorted(manque)}")
    return s, contrats, [d for _, d in sorted(factions, key=lambda x: x[0])], buts


# ---------- Mise en forme ----------
GENRES = {"Star": "etoile", "Planet": "planete", "Moon": "lune", "LandingZone": "ville", "Manmade": "station", "Manmade_VisibleOnInteraction": "station",
          "Outpost": "avant-poste", "Asteroid": "asteroide", "Asteroid_ValidQT": "asteroide", "LagrangePoint": "asteroide"}
TYPES = {"Assassination": "Élimination", "Hauling": "Transport", "Other": "Autre", "Bounty Hunter": "Primes", "Security": "Sécurité", "Investigation": "Enquête",
         "Salvage": "Récupération d’épaves", "Mining": "Minage", "Recovery": "Récupération"}


def visibles(entites, lieux):
    """Lieux montrés sur la carte, dans l'ordre du fichier."""
    vus, gardes = set(), []
    for e in entites:
        if e["hidden"] or e["uuid"] in vus or "<=" in e["name"] or "_" in e["name"] or e["name"].startswith("jumppoint") or lieux.get(e["uuid"], {}).get("HideInStarmap"):
            continue
        vus.add(e["uuid"])
        gardes.append(e)
    return gardes


def faire_carte(entites, lieux, version):
    par, gardes = {e["uuid"]: e for e in entites}, visibles(entites, lieux)
    rang = {e["uuid"]: i for i, e in enumerate(gardes)}

    def parent(e):
        p = e["parent_uuid"]
        while p and p not in rang:
            p = par.get(p, {}).get("parent_uuid")
        return rang.get(p, -1)

    taille = lambda e: round(lieux.get(e["uuid"], {}).get("Size") or 0) if e["type"] in ("Star", "Planet", "Moon") else 0
    return {"source": "StarCitizenWiki/scunpacked-data", "version": version,
            "lieux": [[e["name"], e["system"], GENRES.get(e["type"], "autre"), parent(e), round(e["x"]), round(e["y"]), round(e["z"]), taille(e)] for e in gardes]}


def faire_ou(buts, contrats, entites, lieux):
    """Pour chaque mission qui donne un plan : [lieux possibles, lieux où elle est proposée, clé du titre], en rangs de la carte."""
    parents, rang, listes = {e["uuid"]: e.get("parent_uuid") for e in entites}, {e["uuid"]: i for i, e in enumerate(visibles(entites, lieux))}, {}
    etoiles = {e["uuid"] for e in entites if e["type"] == "Star"}

    def rangs(uuids, precis):
        r = set()
        for u in uuids:
            n = 0
            while u and u not in rang and n < 12:  # un lieu masqué est ramené à celui qui le contient
                u, n = parents.get(u) or (lieux.get(u) or {}).get("ParentUUID"), n + 1
            if u in rang and not (precis and u in etoiles):
                r.add(rang[u])
        return listes.setdefault(tuple(sorted(r)), len(listes))

    ou = {u: [rangs(vers, True), rangs(contrats.get(u, ()), False), titre] for u, (vers, titre) in sorted(buts.items())}
    return {"listes": [list(l) for l in listes], "ou": ou}


def faire_vaisseaux(navires):
    genre = lambda x: "moto" if x.get("IsGravlev") else "sol" if x.get("IsVehicle") else "vol"
    return {x["ClassName"]: [x["Length"], x["Width"], x["Height"], genre(x), x.get("Role") or "", x.get("Cargo") or 0] for x in navires if x.get("Length")}


def faire_equipement(objets):
    o = {}
    for x in objets:
        fiche, genre = x.get("stdItem") or {}, x.get("type") or ""
        nom = (x.get("name") or fiche.get("Name") or "").strip()
        if not nom or "<=" in nom or not genre.startswith(("Char_Armor", "WeaponPersonal", "FPS_", "Grenade")):
            continue
        d = fiche.get("DescriptionData")
        d = d if isinstance(d, dict) else {}
        poids = {"Light": "Légère", "Medium": "Moyenne", "Heavy": "Lourde"}.get(x.get("subType"), "") if "Armor" in genre else ""
        o[x["className"].lower()] = [nom, poids, d.get("Damage Reduction", ""), d.get("Temp. Rating", ""), d.get("Item Type", "")]
    return o


def montrable(s):
    return bool(s) and "PLACEHOLDER" not in s and "UNINIT" not in s and not s.startswith("@")


def propre(s):
    return re.sub(r"\s+", " ", re.sub(r"\[[^\]]*\]|~mission\([^)]*\)|<[^>]+>", "…", s)).strip()


def faire_missions(brutes, factions, contrats, entites, lieux, carte):
    rangs = {}
    for f in factions:
        r = f.get("Reputation") or {}
        nom, portee = r.get("DisplayName"), (r.get("Context") or {}).get("PrimaryScope") or {}
        if montrable(nom) and not r.get("HideInDelphiApp"):
            s = [[q["DisplayName"], q["MinReputation"]] for q in portee.get("Standings", []) if montrable(q.get("DisplayName"))]
            if len(s) > 1:
                rangs[nom] = sorted(s, key=lambda q: q[1])
    affiche = {f["Name"]: f["Reputation"]["DisplayName"] for f in factions if (f.get("Reputation") or {}).get("DisplayName") in rangs}

    lignes, ou = {}, {}
    for x in brutes:
        titre = propre(x["title"] or "")
        if not x.get("released") or x.get("not_for_release") or x.get("work_in_progress") or len(titre.replace("…", "").strip()) < 3:
            continue
        donneur = (x["faction"] or {}).get("name") or x["mission_giver"] or ""
        donneur = affiche.get(donneur, donneur)
        mini, gains = x.get("min_standing") or {}, {}
        for q in x.get("reputation_gained") or []:
            if q.get("amount") and montrable(q.get("faction")):
                n = affiche.get(q["faction"], q["faction"])
                gains[n] = max(gains.get(n, 0), q["amount"])
        connu = montrable(mini.get("name"))
        ligne = [titre, donneur if montrable(donneur) else "", TYPES.get(x["reward_scope"], "Autre"), sorted(x["star_systems"] or []), x["reward_min"] or 0,
                 mini["name"] if connu else "", mini.get("min_reputation") if connu else None, sorted(gains.items()), int(bool(x["illegal"]))]
        cle = json.dumps(ligne)
        lignes[cle] = ligne
        for u in [x["uuid"]] + [v["uuid"] for v in x.get("variants") or []]:
            ou.setdefault(cle, set()).update(contrats.get(u, ()))

    # Chaque lieu de la carte reçoit les zones de mission dont il fait partie, en remontant ses parents
    tous, numero, parents = set().union(*ou.values()), {}, {e["uuid"]: e.get("parent_uuid") for e in entites}
    num = lambda u: numero.setdefault(u, len(numero))

    def chaine(u):
        r = []
        while u and u not in r:
            r.append(u)
            u = parents.get(u) or (lieux.get(u) or {}).get("ParentUUID")
        return r

    place = {}
    for e in entites:
        place.setdefault((e["name"], e["system"], round(e["x"]), round(e["y"])), []).append(e["uuid"])
    zones_des_lieux = []
    for c in carte["lieux"]:
        ids, lagrange = place.get((c[0], c[1], c[4], c[5]), []), re.match(r"([A-Z]{3})-(L\d) ", c[0])
        if lagrange:
            ids = ids + sorted(u for u in tous if (lieux.get(u) or {}).get("Name") == f"{lagrange[1]} {lagrange[2]}")
        zones_des_lieux.append(sorted({num(u) for q in ids for u in chaine(q) if u in tous}))
    zones = {}
    for cle, ligne in lignes.items():
        ligne.append(zones.setdefault(tuple(sorted(num(u) for u in sorted(ou[cle]))), len(zones)))
    return {"version": carte["version"], "missions": sorted(lignes.values(), key=lambda l: (l[1] == "", l[1].lower(), l[6] or 0, l[0])),
            "zones": [list(z) for z in zones], "lieux": zones_des_lieux, "rangs": dict(sorted(rangs.items(), key=lambda k: k[0].lower()))}


def main():
    global generation
    with ThreadPoolExecutor(1) as groupe:
        attente = groupe.submit(missions_brutes)
        s, contrats, factions, buts = source()
        brutes = attente.result()
    entites, lieux = s["starmap_positions.json"]["entities"], {x["UUID"]: x for x in s["starmap.json"]}
    carte = faire_carte(entites, lieux, brutes[0]["version"].split("-")[0])
    faits = {"carte.json": carte, "missions.json": {**faire_missions(brutes, factions, contrats, entites, lieux, carte), "plans": faire_ou(buts, contrats, entites, lieux)},
             "vaisseaux.json": faire_vaisseaux(s["ships.json"]), "equipement.json": faire_equipement(s["fps-items.json"])}
    if not all((carte["lieux"], faits["missions.json"]["missions"], faits["vaisseaux.json"], faits["equipement.json"])):
        raise ValueError("Données vides")
    DOSSIER.mkdir(exist_ok=True)
    for nom, d in faits.items():
        (DOSSIER / (nom + ".part")).write_text(json.dumps(d, ensure_ascii=False, separators=(",", ":")), "utf-8")
    for nom in faits:
        (DOSSIER / (nom + ".part")).replace(DOSSIER / nom)
    generation += 1


def lancer():
    """Préparation en arrière-plan, sur demande du joueur."""
    def tache():
        try:
            main()
        except OSError:
            avance["erreur"] = "RESEAU"
        except Exception as e:  # la source a pu changer de forme
            print("Données non préparées :", repr(e))
            avance["erreur"] = "SOURCE"
        finally:
            avance["en_cours"] = False
    with verrou:
        if not avance["en_cours"]:
            avance.update(en_cours=True, mo=0, erreur=None)
            threading.Thread(target=tache, daemon=True).start()
    return etat()


if __name__ == "__main__":
    main()
    print("Données prêtes dans", DOSSIER)
