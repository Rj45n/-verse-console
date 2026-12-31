'use strict';
/* Soute de minage, lue à l'écran par le PC : ce qu'elle contient et ce qui y est entré depuis le départ */
const Soute = (() => {
  const MOTIFS = { ATTENTE: 'Lecture du panneau…', POSTE: 'En pause : la lecture reprend dans une tourelle du MOLE, en mode minage.', FERME: 'Le jeu n\u2019est pas ouvert sur ce PC.', COUVERT: 'En pause : une fenêtre couvre le jeu.', TAILLE: 'Votre affichage n\u2019est pas encore pris en charge : le jeu doit faire 1440 points de haut.', VIDE: 'Aucun minerai lu : la soute est vide, ou le décor derrière le panneau est trop lumineux.', ILLISIBLE: 'Panneau illisible pour l\u2019instant. Nouvel essai dans quelques secondes.', PANNE: 'La lecture a échoué. Nouvel essai dans quelques secondes.' };
  const scu = v => num(v, 2, 'SCU'), brut = (t, tag = 'span') => el(tag, { 'data-brut': '' }, t), INERTE = 'Matière inerte'; let vu = '';
  const nom = n => !n ? el('span', { title: 'Nom pas encore reconnu' }, brut('?')) : n === INERTE ? el('span', {}, n) : brut(n);
  async function envoyer(corps) { try { await appel('/api/soute', corps); } catch { dire('La console n\u2019a pas pu enregistrer ce choix.', true); } }
  const TRIS = { gain: ['Meilleur gain', (a, b) => b.gain - a.gain], part: ['Meilleur rendement', (a, b) => b.part - a.part || b.gain - a.gain], pres: ['Plus proche', (a, b) => (a.sauts ?? 9) - (b.sauts ?? 9) || (a.d ?? 1e99) - (b.d ?? 1e99)] };
  const argent = v => num(Math.round(v / 100) * 100, 0, 'aUEC'), info = (...t) => el('p', { className: 'info' }, ...t); let ouverte = null;
  /* Où raffiner cette cargaison, et ce qu'elle rapporterait */
  function raffinage(s) {
    const soute = new Map(); let inconnus = 0; for (const x of s.lignes) if (!x.nom) inconnus++; else if (x.nom !== INERTE) soute.set(x.nom, (soute.get(x.nom) || 0) + x.q);
    const titre = el('h3', {}, 'Où raffiner'), attente = inconnus ? [info('Les minerais marqués « ? » ne sont pas encore comptés.')] : []; if (!soute.size) return [titre, info('Aucun minerai à raffiner pour l\u2019instant.')];
    if (!Commerce.lu()) Commerce.ouvrir();
    if (!Minage.pret() || !Minage.methodes().length) return [titre, info(Commerce.lu() ? 'Il faut d\u2019abord télécharger les prix et les gisements.' : 'Chargement…')];
    const tri = TRIS[memoire.triRaffinage] ? memoire.triRaffinage : 'gain', l = Minage.methodes(), [methode, taux] = l.find(m => m[0] === memoire.methode) || l[0], r = Minage.raffiner([...soute], taux).sort(TRIS[tri][1]);
    const choisir = (cle, v) => { memoire[cle] = v; ouverte = null; garder(); dessiner(true); }, ou = x => x.sauts === null ? '' : Minage.loin(x);
    const groupe = el('div', { className: 'so-gestes', role: 'group', 'aria-label': 'Classer par' }, ...Object.entries(TRIS).map(([k, [n]]) => el('button', { 'aria-pressed': k === tri, onclick: () => choisir('triRaffinage', k) }, n)));
    const liste = el('select', { onchange: e => choisir('methode', e.target.value) }, ...l.map(([n, t]) => el('option', { value: n, 'data-brut': '' }, `${n} (${num(t * 100, t === .45 ? 0 : 1, '%')})`))); liste.value = methode;
    const carte = x => el('details', { className: 'so-raffinerie', open: ouverte === null ? x === r[0] : ouverte === x.i, ontoggle: e => { if (e.target.open) { ouverte = x.i; for (const f of e.target.parentNode?.querySelectorAll('details[open]') || []) if (f !== e.target) f.open = false; } else if (ouverte === x.i) ouverte = -1; } },
      el('summary', {}, el('span', { className: 'co-lieu' }, Commerce.lieu(x.i)), el('b', {}, brut(`≈ ${argent(x.gain)}`)), el('small', {}, brut(num(x.part, 1, '%')), ' ', brut(scu(x.scu)), ' ', el('span', {}, ou(x)))),
      ...x.minerais.map(m => el('div', { className: 'so-detail' }, brut(m.m, 'b'), el('span', {}, el('span', {}, 'Bonus'), ' ', m.bonus === null ? el('span', {}, 'inconnu') : brut(`${m.bonus > 0 ? '+' : ''}${m.bonus} %`)), brut(`${scu(m.q)} → ${scu(m.scu)}`), m.prix ? brut(argent(m.gain), 'b') : el('b', {}, 'Prix inconnu'), ...(m.vente === null ? [] : [el('div', { className: 'so-vente' }, el('small', {}, m.loin ? 'À vendre dans un autre système' : 'À vendre'), Commerce.lieu(m.vente))]))));
    return [titre, el('div', { className: 'co-form' }, groupe, el('label', { className: 'champ' }, 'Méthode ', liste)), ...r.slice(0, 5).map(carte), ...attente, info('Estimation : frais et durée de raffinage non comptés, et la qualité n\u2019est pas prise en compte. Prix et bonus relevés par des joueurs.')];
  }
  function fiche(s) {
    const titre = el('h3', {}, 'Ma soute');
    if (!s.actif) return [titre, el('p', { className: 'info' }, 'Le jeu n\u2019envoie pas le contenu de la soute. La console peut le lire à l\u2019écran : seulement le panneau Cargo, dans une tourelle du MOLE. L\u2019image reste sur ce PC et n\u2019est pas gardée.'), mobile ? el('p', { className: 'info' }, 'À activer depuis la console du PC.') : el('button', { onclick: () => envoyer({ actif: true }) }, 'Activer la lecture')];
    const l = s.lignes, o = [titre]; if (s.motif !== 'OK') o.push(el('p', { className: 'info', role: 'status' }, MOTIFS[s.motif] || MOTIFS.ATTENTE));
    if (l.length) o.push(el('div', { className: 'so-deux' },
      el('div', {}, el('div', { className: 'ligne' }, el('span', {}, 'Dans la soute'), brut(scu(s.total), 'b')), el('table', { className: 'mn-table so-table' }, el('thead', {}, el('tr', {}, ...['Minerai', 'Qualité', 'Quantité'].map(t => el('th', { scope: 'col' }, t)))), el('tbody', {}, ...l.map(x => el('tr', {}, el('th', { scope: 'row' }, nom(x.nom)), el('td', x.qualite || x.nom === INERTE ? {} : { title: 'Pas lue avec certitude' }, brut(x.nom === INERTE ? '–' : x.qualite || '?')), el('td', {}, brut(scu(x.q)))))))),
      el('div', {}, el('div', { className: 'ligne' }, el('span', {}, 'Miné depuis le départ'), brut(scu(s.gagne), 'b')), ...(s.gains.length ? s.gains.map(([n, q]) => el('div', { className: 'mn-ligne' }, nom(n), brut(`+${scu(q)}`, 'b'))) : [el('p', { className: 'info' }, 'Rien de nouveau pour l\u2019instant.')]))),
      ...(l.length > 6 ? [el('p', { className: 'info' }, 'Le jeu n\u2019affiche que sept lignes : les plus petites peuvent manquer.')] : []));
    o.push(el('div', { className: 'so-gestes' }, ...(l.length ? [el('button', { onclick: () => envoyer({ zero: true }) }, 'Repartir de zéro')] : []), ...(mobile ? [] : [el('button', { onclick: () => envoyer({ actif: false }) }, 'Arrêter la lecture')])));
    if (l.length) o.push(el('div', { className: 'so-raffinage' }, ...raffinage(s)));
    return o;
  }
  let derniere = null, fait = 0;
  function dessiner(tout) {
    const s = derniere, m = Date.now(); if (!s) return;
    const k = JSON.stringify([{ ...s, vu: 0 }, Carte.situation()?.cle, Minage.pret(), Commerce.lu()]); if (!tout && k === vu && m - fait < 15000) return; /* la distance change en vol */
    if (!tout && ['mn-soute', 'ou-soute'].some(id => $(id).contains(document.activeElement) && document.activeElement.tagName === 'SELECT')) return; vu = k; fait = m;
    for (const id of ['mn-soute', 'ou-soute']) { const neuf = el('div', {}, ...fiche(s)), f = neuf.textContent; if (!tout && $(id)._f === f) continue; $(id)._f = f; $(id).replaceChildren(...neuf.childNodes); }
  }
  function maj(s) { if (s) { derniere = s; dessiner(); } }
  return { maj };
})();
