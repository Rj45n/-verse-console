'use strict';
/* Morts et vaisseaux : ce qui s'est passé juste avant chaque mort, et le temps passé à bord. La console du PC tient les comptes, même page fermée. */
const Histoire = (() => {
  const RAISON = { Collision: 'Vaisseau détruit dans une collision', SelfDestruct: 'Vaisseau détruit par son autodestruction' }, PAR = { ia: 'Le responsable n\u2019est pas un joueur', autre: 'Un autre joueur est en cause' };
  const INDICE = { oxygene: 'Plus d\u2019oxygène', froid: 'Corps trop froid', chaud: 'Corps trop chaud', soudain: 'Mort soudaine, la santé était encore bonne', blessures: 'Blessures, la santé était déjà basse' };
  const MESURES = [['Coque', 3, '%'], ['Boucliers', 4, '%'], ['Santé', 1, '%'], ['Oxygène du sang', 2, '%'], ['Vitesse', 5, 'm/s']];
  const brut = (t, tag = 'span') => el(tag, { 'data-brut': '' }, t), info = t => el('p', { className: 'info' }, t), quand = t => new Date(t * 1000).toLocaleString(Langue.region, { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
  const valeur = (v, u) => v === null || v === undefined ? '–' : u === '%' ? `${num(v)} %` : num(v, 0, u), NS = 'http://www.w3.org/2000/svg', svg = (n, a) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); return e; };
  let d = null, vue = 'vols', demandee = 0, vus = 5;
  /* Une petite courbe par mesure : jamais deux échelles dans le même dessin */
  function courbe(nom, i, u, points) {
    const p = points.filter(x => x[i] !== null && x[i] !== undefined); if (p.length < 2) return null;
    const max = u === '%' ? 100 : Math.max(10, ...p.map(x => x[i])), X = t => 200 * (t + 60) / 60, Y = v => 4 + 40 * (1 - Math.min(v, max) / max), dernier = p.at(-1);
    const s = svg('svg', { viewBox: '0 0 200 48', preserveAspectRatio: 'none', 'aria-hidden': 'true' }), curseur = svg('line', { y1: 0, y2: 48, class: 'hi-curseur', visibility: 'hidden' });
    s.append(svg('line', { x1: 0, x2: 200, y1: 44, y2: 44, class: 'hi-base' }), svg('path', { d: p.map((x, n) => (n ? 'L' : 'M') + X(x[0]).toFixed(1) + ' ' + Y(x[i]).toFixed(1)).join(''), class: 'hi-trait' }), curseur);
    const lu = brut(''), repos = () => { lu.textContent = `${valeur(p[0][i], u)} → ${valeur(dernier[i], u)}`; curseur.setAttribute('visibility', 'hidden'); }; repos();
    s.onpointermove = e => { const r = s.getBoundingClientRect(), t = (e.clientX - r.left) / r.width * 60 - 60, x = p.reduce((a, b) => Math.abs(b[0] - t) < Math.abs(a[0] - t) ? b : a); lu.textContent = `${x[0]} s : ${valeur(x[i], u)}`; curseur.setAttribute('x1', X(x[0])); curseur.setAttribute('x2', X(x[0])); curseur.setAttribute('visibility', 'visible'); };
    s.onpointerleave = repos; return el('div', { className: 'hi-courbe' }, el('span', {}, nom), lu, s);
  }
  function mort(m) {
    const bord = m.vaisseau || m.perte?.classe.replace(/_/g, ' '), causes = [m.perte ? RAISON[m.perte.raison] || 'Vaisseau détruit' : INDICE[m.indice], m.perte && PAR[m.perte.par], m.terre > 0 && `À terre ${duree(m.terre)} avant la fin`].filter(Boolean);
    const c = m.points.length ? MESURES.filter(x => m.vaisseau ? x[1] !== 2 : x[1] < 3).map(([n, i, u]) => courbe(n, i, u, m.points)).filter(Boolean) : [];
    return el('article', { className: 'hi-mort' }, el('div', { className: 'hi-tete' }, bord ? brut(bord, 'b') : el('b', {}, m.corps === 'EVA' ? 'Dans le vide' : m.corps ? 'À pied' : 'Mort'), brut(m.lieu.join(' › ')), brut(quand(m.t), 'time')),
      ...causes.map(t => el('p', {}, t)), c.length ? el('div', { className: 'hi-courbes' }, ...c) : '', m.direct ? '' : info('La console ne suivait pas le jeu à ce moment : ceci vient du journal du jeu.'));
  }
  function morts() {
    if (!d.morts.length) return [info('Aucune mort notée. La prochaine s\u2019inscrira ici, avec la minute qui l\u2019a précédée.')];
    return [info('Le jeu ne donne pas la cause d\u2019une mort : la console la déduit de la dernière minute.'), ...d.morts.slice(0, vus).map(mort), ...(d.morts.length > vus ? [el('button', { onclick: () => { vus += 10; peindre(); } }, 'Afficher la suite')] : [])];
  }
  function vaisseaux() {
    if (!d.vaisseaux.length) return [info('Montez à bord d\u2019un vaisseau : le temps que vous y passez se comptera ici.')];
    const max = Math.max(1, ...d.vaisseaux.map(v => v.s)), court = s => s >= 60 ? duree(Math.round(s / 60) * 60).replace(/ 0 s$/, '') : s ? '< 1 min' : '–';
    return [el('div', { className: 'hi-table' }, el('table', {}, el('thead', {}, el('tr', {}, ...['Vaisseau', 'À bord', 'En vol', 'Sauts', 'Perdus', 'Dernière fois'].map(t => el('th', { scope: 'col' }, t)))),
      el('tbody', {}, ...d.vaisseaux.map(v => el('tr', {}, el('th', { scope: 'row' }, brut(v.nom), el('meter', { min: 0, max, value: v.s, 'aria-hidden': 'true' })), ...[court(v.s), court(v.vol), v.sauts ? num(v.sauts) : '–', v.pertes ? num(v.pertes) : '–', quand(v.vu)].map(t => brut(t, 'td'))))))),
      info('Le temps se compte quand la console est reliée au jeu. Les pertes viennent du journal du jeu.')];
  }
  function peindre() {
    for (const b of $('hi-vues').children) b.setAttribute('aria-pressed', b.dataset.vue === vue); $('vols').classList.toggle('autre', vue !== 'vols'); $('hi-corps').hidden = vue === 'vols'; if (vue === 'vols') return; if (vue === 'sessions') return Sessions.peindre();
    if (!d) return $('hi-corps').replaceChildren(info('Chargement…'));
    const effacer = mobile || !d.morts.length && !d.vaisseaux.length ? [] : [el('button', { onclick: async e => { const b = e.currentTarget; if (b.dataset.sur) { d = await appel('/api/historique', { effacer: true }).catch(() => d); return peindre(); } b.dataset.sur = 1; b.textContent = 'Confirmer : morts et vaisseaux ?'; setTimeout(() => { delete b.dataset.sur; b.textContent = 'Effacer cet historique'; }, 4000); } }, 'Effacer cet historique')];
    $('hi-corps').replaceChildren(...(vue === 'morts' ? morts() : vaisseaux()), ...effacer);
  }
  async function charger() { demandee = Date.now(); try { d = await appel('/api/historique'); } catch { return; } peindre(); }
  $('hi-vues').onclick = e => { const v = e.target.dataset.vue; if (!v) return; vue = v; peindre(); if (v === 'sessions') Sessions.montrer(); else if (v !== 'vols') charger(); };
  /* Appelé à chaque trame : on recharge quand une mort s'ajoute, et chaque minute pour les temps */
  return { maj: v => { if (vue === 'vols' || vue === 'sessions' || document.hidden || v === undefined || !d) return; if (v !== d.version && Date.now() - demandee > 2000 || vue === 'vaisseaux' && Date.now() - demandee > 6e4) charger(); } };
})();
