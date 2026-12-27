"""Prix du commerce relevés par la communauté UEX. La liste entière est téléchargée sur un clic, puis tout se calcule sur ce PC :
UEX ne sait ni où vous êtes, ni ce que vous cherchez."""
import json, threading, time, urllib.request

import donnees

BASE = "https://api.uexcorp.uk/2.0/"
DELAI = 1800  # UEX renouvelle ses listes toutes les 30 minutes
verrou = threading.Lock()


def ouvrir(chemin):
    req = urllib.request.Request(BASE + chemin, headers={"User-Agent": "console-locale/1.0", "Accept": "application/json"})
    with urllib.request.urlopen(req, timeout=40) as r:
        d = json.loads(r.read(20_000_000))
    if d.get("status") != "ok" or not isinstance(d.get("data"), list):
        raise ValueError("réponse inattendue")
    return d["data"]


def preparer(prix, terminaux):
    nombre = lambda v: v if isinstance(v, (int, float)) and v > 0 else 0
    lieux, rang, noms, lignes = [], {}, {}, []
    for t in terminaux:
        if t.get("is_available_live") and t.get("star_system_name"):
            rang[t["id"]] = len(lieux)
            lieu = t.get("space_station_name") or t.get("city_name") or t.get("outpost_name") or t.get("displayname") or t["name"]
            lieux.append([str(t["name"])[:80], str(t["star_system_name"])[:30], str(t.get("moon_name") or t.get("planet_name") or t.get("orbit_name") or "")[:60], str(lieu)[:80]])
    for p in prix:
        if p.get("id_terminal") in rang and (nombre(p.get("price_buy")) or nombre(p.get("price_sell"))):
            c = noms.setdefault(str(p["commodity_name"])[:60], len(noms))
            lignes.append([c, rang[p["id_terminal"]], nombre(p.get("price_buy")), nombre(p.get("price_sell")), nombre(p.get("scu_buy")), nombre(p.get("scu_sell")), int(nombre(p.get("date_modified")))])
    if not lignes:
        raise ValueError("liste vide")
    return {"t": int(time.time()), "lieux": lieux, "produits": list(noms), "prix": lignes}


def etat():
    return donnees.lire("prix.json", {"t": 0})


def actualiser():
    with verrou:
        d = etat()
        if 0 <= time.time() - d["t"] < DELAI:
            return d
        try:
            d = preparer(ouvrir("commodities_prices_all"), ouvrir("terminals?type=commodity"))
            donnees.DOSSIER.mkdir(parents=True, exist_ok=True)
            essai = donnees.DOSSIER / "prix.tmp"
            essai.write_text(json.dumps(d, ensure_ascii=False), "utf-8")
            essai.replace(donnees.DOSSIER / "prix.json")
            return d
        except (OSError, ValueError, KeyError, TypeError, AttributeError):
            return {**d, "erreur": "UEX_INJOIGNABLE"}
