'use strict';
/* Plans de fabrication : ce que vous possédez, ce qu'il faut réunir, et les missions qui peuvent donner le reste */
const Plans = (() => {
  const GENRE = { armure: 'Armures et vêtements', arme: 'Armes personnelles', accessoire: 'Chargeurs et accessoires', canon: 'Armes de vaisseau', composant: 'Composants de vaisseau', outil: 'Minage et récupération', autre: 'Divers' }, PAS = 40;
  let d = null, demande = false, miens = new Set(), max = PAS, vu = null, F = $('pl-filtres'); const brut = (t, tag = 'span') => el(tag, { 'data-brut': '' }, t), info = t => el('p', { className: 'info' }, t);
  const court = s => duree(s).replace(/ 0 s$/, '');
  const fab = () => memoire.fab ||= {}, nom = p => d.noms[p[0]] || p[2], qte = (v, scu) => scu ? num(v, v < 1 ? 2 : v % 1 ? 1 : 0, 'SCU') : `× ${num(v)}`;
  async function appeler(corps) {
    let r; try { r = await appel('/api/plans', corps); } catch { r = { erreur: 1 }; } if (r.plans) { d = r; miens = new Set(d.miens); } if (r.erreur) dire('La liste des plans ne répond pas. Réessayez plus tard.', true); peindre();
  }
  /* Un ingrédient qui se mine mène à l'écran Minage */
  function matiere(n) { const m = n === 'Pressurized Ice' ? 'Ice' : n; return Minage.connait(m) ? el('button', { className: 'lien', title: 'Voir où le trouver', onclick: () => Minage.aller(m) }, brut(n)) : brut(n); }
  function planifier(id, n) { if (n > 0) fab()[id] = Math.min(n, 99); else delete fab()[id]; garder(); liste(); atelier(); }
  function carte(p) {
    const [id, , en, genre, s, , ing, mi] = p, la = miens.has(id), prevu = fab()[id];
    return el('article', { className: 'plan' + (la ? ' mien' : '') }, el('div', {}, el('h3', {}, brut(nom(p))), el('p', {}, el('span', {}, GENRE[genre]), ...(d.noms[id] ? [', ', brut(en)] : []), ', ', brut(court(s)))),
      el('ul', { className: 'pl-ing' }, ...ing.map(([n, v, scu, choix], i) => el('li', {}, matiere(n), ' ', brut(qte(v, scu), 'b'), ...(choix && ing[i + 1]?.[3] ? [' ', el('i', {}, 'ou')] : [])))),
      el('div', { className: 'pl-actions' }, el('button', { 'aria-pressed': la, onclick: () => appeler({ id, a: !la }) }, 'Je l\u2019ai'), el('button', { 'aria-pressed': !!prevu, onclick: () => planifier(id, prevu ? 0 : 1) }, prevu ? 'Prévu' : 'À fabriquer')),
      mi.length ? el('details', {}, el('summary', {}, mi.length > 1 ? `${mi.length} missions peuvent le donner` : '1 mission peut le donner'), el('ul', {}, ...mi.slice(0, 30).map(i => d.missions[i]).map(m => el('li', {}, brut(m[0]), el('small', {}, brut([m[1], m[2].join(', '), m[3]].filter(Boolean).join(', ')), ...(m[4] ? [', ', el('span', {}, 'Illégal')] : [])))))) : la ? '' : el('small', {}, 'Aucune mission connue ne le donne.'));
  }
  function liste() {
    const t = F.texte.value.trim().toLowerCase(), g = F.genre.value, m = F.matiere.value, a = F.avoir.value, l = d.plans.filter(p => (!t || (nom(p) + ' ' + p[2]).toLowerCase().includes(t)) && (!g || p[3] === g) && (!m || p[6].some(i => i[0] === m)) && (!a || (a === 'oui' ? miens.has(p[0]) : !miens.has(p[0]) && (a === 'non' || p[7].length))));
    $('pl-nombre').textContent = !l.length ? 'Aucun plan ne correspond.' : l.length > 1 ? `${num(l.length)} plans` : '1 plan'; const y = scrollY;
    $('pl-liste').replaceChildren(...l.slice(0, max).map(carte), ...(l.length > max ? [el('button', { onclick: () => { max += PAS; liste(); } }, 'Afficher la suite')] : [])); scrollTo(0, y);
  }
  /* Total des matières pour tout ce qui est prévu ; entre deux matières au choix, seule la première compte */
  function total(prevus) {
    const t = new Map(); for (const [p, q] of prevus) p[6].forEach(([n, v, scu, choix], i) => { if (choix && p[6][i - 1]?.[3]) return; const k = n + scu, x = t.get(k) || t.set(k, [n, 0, scu]).get(k); x[1] += v * q; });
    return [...t.values()].sort((a, b) => b[2] - a[2] || b[1] - a[1]);
  }
  function atelier() {
    const l = Object.entries(fab()).map(([id, q]) => [d.plans.find(p => p[0] === id), q]).filter(x => x[0]), temps = l.reduce((s, [p, q]) => s + p[4] * q, 0);
    $('pl-atelier').replaceChildren(...(l.length ? [...l.map(([p, q]) => el('div', { className: 'pl-prevu' }, el('span', {}, brut(nom(p)), ...(miens.has(p[0]) ? [] : [el('small', {}, 'Plan à obtenir')])), el('button', { 'aria-label': 'Un de moins', onclick: () => planifier(p[0], q - 1) }, '−'), brut(String(q), 'b'), el('button', { 'aria-label': 'Un de plus', onclick: () => planifier(p[0], q + 1) }, '+'))),
      el('h3', {}, 'Matières à réunir'), ...total(l).map(([n, v, scu]) => el('div', { className: 'mn-ligne' }, matiere(n), brut(qte(v, scu), 'b'))), el('p', { className: 'info' }, el('span', {}, 'Temps de fabrication :'), ' ', brut(court(temps)))] : [info('Cliquez sur « À fabriquer » : la console additionne les matières nécessaires.')]));
    $('pl-inconnus').replaceChildren(...(d.inconnus.length ? [el('h2', {}, 'Plans reçus à cocher vous-même'), info('Le jeu a annoncé ces plans, mais leur nom ne correspond pas à un seul plan de la liste.'), ...d.inconnus.map(n => el('div', { className: 'ligne' }, brut(n), el('button', { onclick: () => appeler({ retirer: n }) }, 'C\u2019est fait')))] : []));
  }
  function peindre() {
    const la = !!d?.t; $('pl-vide').hidden = la; $('pl-la').hidden = !la; $('pl-maj').textContent = la ? 'Actualiser les plans' : 'Télécharger les plans'; $('pl-age').textContent = la ? `${num(miens.size)} plans à vous sur ${num(d.plans.length)}` : ''; if (!la) return;
    const s = F.matiere.value; F.matiere.replaceChildren(el('option', { value: '' }, 'Toutes les matières'), ...[...new Set(d.plans.flatMap(p => p[6].map(i => i[0])))].sort().map(x => el('option', { value: x, 'data-brut': '' }, x))); F.matiere.value = s; liste(); atelier();
  }
  F.genre.replaceChildren(el('option', { value: '' }, 'Tous les types'), ...Object.entries(GENRE).map(([k, v]) => el('option', { value: k }, v)));
  F.onsubmit = e => e.preventDefault(); F.oninput = () => { max = PAS; liste(); };
  $('pl-maj').onclick = async e => { e.target.disabled = true; await appeler({}); e.target.disabled = false; };
  return {
    ouvrir: () => { if (!demande) { demande = true; appeler(); } }, _total: total, _donnees: () => d,
    /* Le jeu vient d'annoncer un plan : [numéro, nom] */
    maj: p => { if (!p) return; if (vu !== null && p[0] > vu) { dire(`Plan reçu : ${p[1]}`); if (demande) appeler(); } vu = p[0]; }
  };
})();
