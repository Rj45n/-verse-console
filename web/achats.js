'use strict';
/* Où acheter : vaisseaux, armes, armures et objets. La recherche se fait ici, rien n'est envoyé. */
const Achats = (() => {
  /* Rayon : [nom, { catégorie UEX: type précis }] */
  const RAYONS = {
    vaisseau: ['Vaisseaux et véhicules', {}], arme: ['Armes personnelles', { 18: 'Arme', 17: 'Accessoire ou chargeur' }], armure: ['Armures', { 3: 'Casque', 5: 'Torse', 1: 'Bras', 4: 'Jambes', 2: 'Sac à dos', 24: 'Combinaison' }],
    canon: ['Armes de vaisseau', { 32: 'Canon', 35: 'Tourelle', 34: 'Missile', 33: 'Râtelier à missiles', 70: 'Bombe', 90: 'Râtelier à bombes' }],
    composant: ['Composants de vaisseau', { 23: 'Bouclier', 21: 'Générateur', 19: 'Refroidisseur', 22: 'Moteur quantum', 83: 'Radar', 86: 'Module de saut', 82: 'Lame de vol', 74: 'Module', 25: 'Collier d\u2019amarrage', 26: 'Réservoir externe' }],
    outil: ['Minage et récupération', { 29: 'Laser de minage', 30: 'Module de minage', 28: 'Gadget de minage', 31: 'Rayon racleur', 67: 'Rayon tracteur', 110: 'Rayon tracteur', 65: 'Conteneur' }],
    soin: ['Soins, repas et boissons', { 16: 'Soin', 63: 'Repas', 62: 'Boisson' }], vetement: ['Vêtements', { 8: 'Chaussures', 9: 'Gants', 10: 'Couvre-chef', 11: 'Veste', 13: 'Pantalon', 14: 'Haut' }], autre: ['Divers', {}] };
  const TYPE = Object.fromEntries(Object.entries(RAYONS).flatMap(([r, [, l]]) => Object.entries(l).map(([k, n]) => [k, [r, n]]))), PAS = 40, F = $('ac-filtres');
  const brut = (t, tag = 'span') => el(tag, { 'data-brut': '' }, t), auec = v => `${num(v)} aUEC`, simple = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  let d = null, articles = [], demande = false, max = PAS, ici = '', solde;
  const mienne = () => etat.trame?.actor?.state, systeme = () => F.sys.value === '*' ? ici : F.sys.value;
  function mettre(r) {
    d = r; articles = [...d.vaisseaux.map(([nom, scu, equipage, sol, achats, locations]) => ({ nom, rayon: 'vaisseau', type: sol ? 'Véhicule' : 'Vaisseau', scu, equipage, achats, locations })),
      ...d.objets.map(([nom, c, achats]) => ({ nom, rayon: TYPE[c]?.[0] || 'autre', type: TYPE[c]?.[1] || '', achats, locations: [] }))];
    for (const a of articles) a.cle = simple(`${a.nom} ${tr(a.type)}`); peindre();
  }
  async function charger(corps) {
    const b = $('ac-maj'); b.disabled = true; let r; try { r = await appel('/api/achats', corps); } catch { r = { erreur: 1 }; } b.disabled = false;
    if (r.erreur) dire('UEX ne répond pas. Réessayez plus tard.', true); if (r.t) mettre(r); else peindre();
  }
  function offres(titre, l) {
    if (!l.length) return ''; const ligne = o => el('div', { className: 'co-prix' }, Commerce.lieuDe(d.lieux[o[0]]), el('b', {}, brut(auec(o[1]))), el('small', {}, Commerce.age((o[2] + 1) * 86400 - 1)));
    return el('div', {}, el('span', { className: 'info' }, titre), ligne(l[0]), l.length > 1 ? el('details', {}, el('summary', {}, l.length > 2 ? `${l.length - 1} autres lieux` : '1 autre lieu'), ...l.slice(1, 25).map(ligne)) : '');
  }
  const carte = ({ a, achats, locations }) => el('article', { className: 'ac-article' }, el('div', {}, el('h3', {}, brut(a.nom)), el('p', {}, ...[a.type && el('span', {}, a.type), a.scu && brut(`${num(a.scu)} SCU`), a.equipage && el('span', {}, `Équipage : ${a.equipage.replace(',', '-')}`)].filter(Boolean).flatMap((x, i) => i ? [', ', x] : [x])),
    achats.length && solde !== undefined && achats[0][1] > solde ? el('p', { className: 'ac-manque' }, `Il vous manque ${auec(achats[0][1] - solde)}`) : ''), offres('Acheter', achats), offres('Louer', locations));
  function liste() {
    if (!d?.t) return; const mots = simple(F.texte.value).split(/\s+/).filter(Boolean), r = F.rayon.value, s = systeme(), moyens = F.moyens.checked && solde !== undefined, tri = F.tri.value;
    const garde = l => l.filter(o => (!s || d.lieux[o[0]][1] === s) && (!moyens || o[1] <= solde)), l = [];
    for (const a of articles) { if (r && a.rayon !== r || !mots.every(m => a.cle.includes(m))) continue; const achats = garde(a.achats), locations = garde(a.locations); if (achats.length || locations.length) l.push({ a, achats, locations, prix: achats[0]?.[1] ?? Infinity }); }
    l.sort((x, y) => (tri === 'nom' ? 0 : x.prix === y.prix ? 0 : x.prix === Infinity ? 1 : y.prix === Infinity ? -1 : tri === 'bas' ? x.prix - y.prix : y.prix - x.prix) || x.a.nom.localeCompare(y.a.nom));
    $('ac-nombre').textContent = !l.length ? 'Aucun article ne correspond.' : l.length > 1 ? `${num(l.length)} articles` : '1 article'; const y = scrollY;
    $('ac-liste').replaceChildren(...l.slice(0, max).map(carte), ...(l.length > max ? [el('button', { onclick: () => { max += PAS; liste(); } }, 'Afficher la suite')] : [])); scrollTo(0, y);
  }
  function peindre() {
    const la = !!d?.t; $('ac-vide').hidden = la; $('ac-la').hidden = !la; $('ac-maj').textContent = la ? 'Actualiser les articles' : 'Télécharger les articles'; $('ac-age').textContent = la ? `Prix téléchargés ${Commerce.age(d.t)}` : ''; if (!la) return;
    const s = F.sys.value; F.sys.replaceChildren(el('option', { value: '' }, 'Tous les systèmes'), el('option', { value: '*' }, 'Celui où je suis'), ...[...new Set(d.lieux.map(l => l[1]))].sort().map(x => el('option', { value: x, 'data-brut': '' }, x))); F.sys.value = s; liste();
  }
  /* Le lieu et le solde viennent du jeu : on ne redessine que s'ils changent ce qui est affiché */
  function maj() {
    const e = mienne(), i = e?.location?.hierarchy?.[0]?.display_name || ici, v = e?.uec_balance, n = mesure(v) ? +v : undefined; const change = i !== ici && F.sys.value === '*' || n !== solde;
    ici = i; solde = n; F.moyens.disabled = solde === undefined; if (change && !$('ac-liste').querySelector('details[open]')) liste();
  }
  F.rayon.replaceChildren(...Object.entries(RAYONS).map(([k, [n]]) => el('option', { value: k }, n)), el('option', { value: '' }, 'Tous les rayons'));
  F.onsubmit = e => e.preventDefault(); F.oninput = () => { max = PAS; liste(); }; $('ac-maj').onclick = () => charger({});
  return { maj, ouvrir: () => { if (!demande) { demande = true; charger(); } maj(); }, _articles: () => articles };
})();
