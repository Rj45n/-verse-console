"""Prix du commerce relevés par la communauté UEX. La liste entière est téléchargée sur un clic, puis tout se calcule sur ce PC :
UEX ne sait ni où vous êtes, ni ce que vous cherchez."""
import json, re, threading, time, urllib.request

from concurrent.futures import ThreadPoolExecutor

import donnees

BASE = "https://api.uexcorp.uk/2.0/"
DELAI = 1800  # UEX renouvelle ses listes toutes les 30 minutes
GISEMENTS = "https://raw.githubusercontent.com/StarCitizenWiki/scunpacked-data/master/resources/"
verrou = threading.Lock()
nombre = lambda v: v if isinstance(v, (int, float)) and v > 0 else 0
court = lambda n: re.sub(r"^(Raw_?|Ore_)| \((Raw|Ore)\)$", "", str(n))[:60]  # Ore_Gold, Gold (Ore) -> Gold


def ouvrir(chemin):
    req = urllib.request.Request(BASE + chemin, headers={"User-Agent": "console-locale/1.0", "Accept": "application/json"})
    with urllib.request.urlopen(req, timeout=40) as r:
        d = json.loads(r.read(20_000_000))
    if d.get("status") != "ok" or not isinstance(d.get("data"), list):
        raise ValueError("réponse inattendue")
    return d["data"]


def gisements():
    """Signatures radar et lieux de minage, extraits des fichiers du jeu par le wiki Star Citizen."""
    def lire(nom):
        with urllib.request.urlopen(urllib.request.Request(GISEMENTS + nom, headers={"User-Agent": "console-locale/1.0"}), timeout=40) as r:
            return json.loads(r.read(20_000_000))
    return preparer_gisements(lire("resources.json"), lire("locations.json"))


def preparer_gisements(ressources, lieux):
    """minerais : {nom: [genre, rareté, signature d'une roche, signature d'une petite roche, dans des grottes]} ; ou : [[lieu, système, [[minerai, genre, part en %]]]]"""
    forme = re.compile(r"MineableRock_(?:(?:Asteroid|Surface)(Common|Uncommon|Rare|Epic|Legendary)|(GroundVehicle|FPS))_([A-Za-z]+?)(_\w+)?$")
    minerais, cles, contenu = {}, {}, {}
    for x in ressources:
        m, s = forme.match(x.get("Key") or ""), nombre(x.get("Signature"))
        if x.get("Kind") != "mineable" or not m or not s or m[3] in ("TEMPLATE", "Floor", "Flowstone"):
            continue
        genre = {"GroundVehicle": "roc", "FPS": "main"}.get(m[2], "vaisseau")
        cles[x["UUID"]] = (m[3], genre)
        for p in (x.get("Composition") or {}).get("Parts") or [] if genre == "vaisseau" else []:
            n, bas, haut = court(p.get("Key")), nombre(p.get("MinPercentage")), nombre(p.get("MaxPercentage"))
            if n != m[3] and haut:
                a = contenu.setdefault(m[3], {}).setdefault(n, [bas, haut])
                a[:] = min(a[0], bas), max(a[1], haut)
        d = minerais.setdefault(m[3], [genre, (m[1] or "").lower(), 0, 0, 0])
        if genre == "roc" and d[0] == "main":
            d[0], d[2] = genre, 0
        if genre == d[0]:
            if s > d[2]:
                d[2], d[3] = s, d[2] or d[3]
            elif s < d[2]:
                d[3] = s
    ou = {}
    for x in lieux:
        nom = x["Provider"]["Name"]
        parts = []
        for g in x.get("Groups") or []:
            total = sum(nombre(p.get("RelativeProbability")) for p in g.get("Deposits") or [])
            for p in g.get("Deposits") or []:
                if total and p.get("ResourceUUID") in cles:
                    parts.append([*cles[p["ResourceUUID"]], round(100 * nombre(p.get("RelativeProbability")) / total, 1)])
        if "Caves" in nom:
            for p in parts:
                minerais[p[0]][4] = 1
        elif nom.startswith("HPP_") and parts and not re.search("Graveyard|Derelict|ResourceRush|DeepSpace", nom):
            for a in x.get("Locations") or []:
                n = "Aaron Halo" if nom == "HPP_AaronHalo" else a["Name"] + (" Belt" if nom.endswith("_Belt") and "Belt" not in a["Name"] else "")
                if not n.startswith("Lagrange"):
                    ou[(n[:60], str(a["System"])[:30])] = sorted(parts, key=lambda p: -p[2])
    if not minerais or not ou:
        raise ValueError("gisements vides")
    return {"minerais": minerais, "contenu": {k: [[n, *a] for n, a in v.items()] for k, v in contenu.items()}, "ou": [[*k, v] for k, v in sorted(ou.items(), key=lambda e: (e[0][1], e[0][0]))]}


def preparer(prix, terminaux, bruts=(), rendements=(), methodes=()):
    lieux, rang, noms, lignes = [], {}, {}, []
    for t in terminaux:
        if t.get("is_available_live") and t.get("star_system_name") and t.get("type", "commodity") in ("commodity", "commodity_raw", "refinery"):
            rang[t["id"]] = len(lieux)
            lieu = t.get("space_station_name") or t.get("city_name") or t.get("outpost_name") or t.get("displayname") or t["name"]
            lieux.append([str(t["name"])[:80], str(t["star_system_name"])[:30], str(t.get("moon_name") or t.get("planet_name") or t.get("orbit_name") or "")[:60], str(lieu)[:80]])
    for p in prix:
        if p.get("id_terminal") in rang and (nombre(p.get("price_buy")) or nombre(p.get("price_sell"))):
            c = noms.setdefault(str(p["commodity_name"])[:60], len(noms))
            lignes.append([c, rang[p["id_terminal"]], nombre(p.get("price_buy")), nombre(p.get("price_sell")), nombre(p.get("scu_buy")), nombre(p.get("scu_sell")), int(nombre(p.get("date_modified")))])
    if not lignes:
        raise ValueError("liste vide")
    return {"t": int(time.time()), "lieux": lieux, "produits": list(noms), "prix": lignes,
            "bruts": [[court(p["commodity_name"]), rang[p["id_terminal"]], p["price_sell"], int(nombre(p.get("date_modified")))] for p in bruts if p.get("id_terminal") in rang and nombre(p.get("price_sell"))],
            "rendements": [[court(p["commodity_name"]), rang[p["id_terminal"]], int(p.get("value") or 0), int(nombre(p.get("date_modified")))] for p in rendements if p.get("id_terminal") in rang],
            "methodes": [[str(m["name"])[:40], *(int(nombre(m.get("rating_" + k))) for k in ("yield", "cost", "speed"))] for m in methodes]}


def etat():
    return donnees.lire("prix.json", {"t": 0})


def actualiser():
    with verrou:
        d = etat()
        if 0 <= time.time() - d["t"] < DELAI and d.get("gisements"):
            return d
        try:
            with ThreadPoolExecutor(3) as groupe:
                sol = groupe.submit(gisements)
                listes = list(groupe.map(ouvrir, ("commodities_prices_all", "terminals", "commodities_raw_prices_all", "refineries_yields", "refineries_methods")))
            neuf = preparer(*listes)
            try:
                neuf["gisements"] = sol.result()
            except (OSError, ValueError, KeyError, TypeError, AttributeError):  # les prix restent utiles sans les gisements
                neuf["gisements"] = d.get("gisements")
            d = neuf
            donnees.DOSSIER.mkdir(parents=True, exist_ok=True)
            essai = donnees.DOSSIER / "prix.tmp"
            essai.write_text(json.dumps(d, ensure_ascii=False), "utf-8")
            essai.replace(donnees.DOSSIER / "prix.json")
            return d
        except (OSError, ValueError, KeyError, TypeError, AttributeError):
            return {**d, "erreur": "UEX_INJOIGNABLE"}
