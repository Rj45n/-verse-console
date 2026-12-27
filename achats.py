"""Où acheter vaisseaux, armes, armures et objets, d'après les relevés de la communauté UEX.

Comme pour le commerce, les listes entières sont téléchargées sur un clic et la recherche se fait sur ce PC."""
import json, threading, time
from concurrent.futures import ThreadPoolExecutor

import donnees, prix
from prix import DELAI, nombre

LISTES = ("items_prices_all", "vehicles_purchases_prices_all", "vehicles_rentals_prices_all", "vehicles", "terminals")
verrou = threading.Lock()


def preparer(objets, ventes, locations, vehicules, terminaux):
    """offre = [lieu, prix, jour du relevé] ; objets : [[nom, catégorie UEX, offres]] ; vaisseaux : [[nom, soute, équipage, au sol, achats, locations]]"""
    lieux, rang, par, navires = [], {}, {}, {}
    connus, fiches = {t["id"]: t for t in terminaux if t.get("is_available_live") and t.get("star_system_name")}, {v["id"]: v for v in vehicules}

    def offre(p, cle):
        t = connus.get(p.get("id_terminal"))
        if not t or not nombre(p.get(cle)):
            return None
        if t["id"] not in rang:
            rang[t["id"]] = len(lieux)
            endroit = t.get("space_station_name") or t.get("city_name") or t.get("outpost_name") or t.get("displayname") or t["name"]
            lieux.append([str(t["name"])[:80], str(t["star_system_name"])[:30], str(t.get("moon_name") or t.get("planet_name") or t.get("orbit_name") or "")[:60], str(endroit)[:80]])
        return [rang[t["id"]], p[cle], int(nombre(p.get("date_modified"))) // 86400]

    for p in objets:
        o = offre(p, "price_buy")
        if o and p.get("item_name"):
            par.setdefault((str(p["item_name"])[:80], int(p.get("id_category") or 0)), []).append(o)
    for liste, cle, n in ((ventes, "price_buy", 4), (locations, "price_rent", 5)):
        for p in liste:
            v, o = fiches.get(p.get("id_vehicle")), offre(p, cle)
            if v and o:
                navires.setdefault(v["id"], [str(v.get("name_full") or v["name"])[:80], int(nombre(v.get("scu"))), str(v.get("crew") or "")[:10], int(bool(v.get("is_ground_vehicle"))), [], []])[n].append(o)
    if not par or not navires:
        raise ValueError("liste vide")
    trier = lambda l: sorted(l, key=lambda o: o[1])
    return {"t": int(time.time()), "lieux": lieux, "objets": [[*k, trier(l)] for k, l in sorted(par.items())], "vaisseaux": sorted([*v[:4], trier(v[4]), trier(v[5])] for v in navires.values())}


def etat():
    return donnees.lire("achats.json", {"t": 0})


def actualiser():
    with verrou:
        d = etat()
        if 0 <= time.time() - d["t"] < DELAI:
            return d
        try:
            with ThreadPoolExecutor(3) as groupe:
                d = preparer(*groupe.map(prix.ouvrir, LISTES))
            donnees.DOSSIER.mkdir(parents=True, exist_ok=True)
            essai = donnees.DOSSIER / "achats.tmp"
            essai.write_text(json.dumps(d, ensure_ascii=False, separators=(",", ":")), "utf-8")
            essai.replace(donnees.DOSSIER / "achats.json")
            return d
        except (OSError, ValueError, KeyError, TypeError, AttributeError):
            return {**d, "erreur": "UEX_INJOIGNABLE"}
