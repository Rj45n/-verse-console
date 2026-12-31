"""Rapport de problème : ce qu'il faut pour comprendre un bug, préparé à la demande du joueur, qui le relit et l'envoie lui-même.

Seules les mesures listées ici y entrent : jamais de pseudo, de solde, de lieu, de contrat, de phrase secrète ni de clé.
"""
import json, re, sys, time
from collections import deque

import traces
from chemins import DONNEES, VERSION

CORPS = ("health", "oxygen", "hunger", "thirst", "body_temperature")
RYTHME, LIGNES = 10, 300  # secondes entre deux relevés ; lignes du journal
FICHIERS = ("carte.json", "missions.json", "vaisseaux.json", "equipement.json", "plans.json", "prix.json", "achats.json", "sessions.db", "historique.json")
_releves = deque(maxlen=60)


def _arrondi(x):
    return round(x, 3) if isinstance(x, float) else {k: _arrondi(v) for k, v in x.items()} if isinstance(x, dict) else [_arrondi(v) for v in x] if isinstance(x, list) else x


def suivre(t):
    """Garde un relevé du corps toutes les dix secondes, sur dix minutes, en mémoire seulement."""
    v, m = (t.get("actor") or {}).get("vitals"), time.time()
    if v and (not _releves or not 0 <= m - _releves[-1][0] < RYTHME):
        _releves.append((m, [(v.get(n) or {}).get("current") for n in CORPS] + [v.get("heart_rate")]))


def _nettoyer(texte, secrets):
    for s in secrets:
        if s and len(s) > 2:
            texte = texte.replace(s, "[secret]")
    texte = re.sub(r"[\w.+-]+@[\w-]+\.[\w.-]+", "[adresse]", texte)
    return traces.masquer(re.sub(r"\b(?!127\.0\.0\.1\b)\d{1,3}(?:\.\d{1,3}){3}\b", "[ip]", texte))


def preparer(liaison, demo=False, langue=None, jeu=None, secrets=()):
    with liaison.cond:
        phase, code, muet, t, age = liaison.phase, liaison.code, liaison.muet, liaison.trame or {}, time.time() - liaison.recu
    acteur, v = t.get("actor") or {}, (t.get("vehicle") or {}).get("state") or {}
    etat, vol = acteur.get("state") or {}, v.get("flight") or {}
    une = lambda nom, x: f"{nom} : {json.dumps(_arrondi(x), ensure_ascii=False)}" if x else f"{nom} : rien reçu"
    lignes = [f"Version {VERSION}{' (démonstration)' if demo else ''}, Windows {sys.getwindowsversion().build}, langue du jeu {langue or 'inconnue'}",
              *([f"Dossier du jeu : {'imposé' if jeu.impose else 'choisi' if jeu.choisi else 'automatique'}, {'trouvé' if jeu.journal() else 'introuvable'}{', ' + ', '.join(jeu.fautes) if jeu.fautes else ''}"] if jeu else []),
              f"Rapport du {time.strftime('%Y-%m-%d %H:%M:%S')}",
              f"Liaison : {phase}{f' ({code})' if code else ''}, {'le jeu se tait' if muet else 'dernier message il y a %.1f s' % age}",
              "", "== Envoyé par le jeu ==", une("Corps", acteur.get("vitals")), une("Environnement", acteur.get("environment")),
              une("Joueur", {k: etat[k] for k in ("locomotion", "operator_mode", "crew_role") if etat.get(k)}),
              une("Vaisseau", {k: v[k] for k in ("class_name", "type", "health", "shields", "power", "master_mode") if k in v}),
              une("Instruments", vol.get("instruments")), une("Réglages de vol", {k: x.get("active") for k, x in (vol.get("settings") or {}).items() if isinstance(x, dict)})]
    lignes += ["", "== Dix dernières minutes : santé, oxygène du sang, satiété, hydratation, température, pouls =="]
    lignes += [time.strftime("%H:%M:%S", time.localtime(m)) + "  " + "  ".join("–" if x is None else f"{x:.2f}" for x in l) for m, l in list(_releves)] or ["aucun relevé"]
    lignes += ["", "== Fichiers =="]
    for n in () if demo else FICHIERS:
        try:
            f = (DONNEES / n if (DONNEES / n).is_file() else DONNEES / "donnees" / n).stat()
            lignes.append(f"{n} : {f.st_size // 1024} Ko, {time.strftime('%Y-%m-%d', time.localtime(f.st_mtime))}")
        except OSError:
            lignes.append(f"{n} : absent")
    return _nettoyer("\n".join([*lignes, "", "== Journal technique ==", *traces.derniers(LIGNES)]), secrets)
