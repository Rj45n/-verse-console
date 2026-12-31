'use strict';
/* Carte vue de dessus. Le jeu ne transmet pas de coordonnées : la position vient du lieu nommé, ou de la distance restante en quantum. */
const Carte = (() => {
  const toile = $('toile'), g = toile.getContext('2d'), NOMS = { etoile: 'Étoile', planete: 'Planète', lune: 'Lune', ville: 'Zone d\u2019atterrissage', station: 'Station', 'avant-poste': 'Avant-poste', asteroide: 'Astéroïde', autre: 'Lieu' };
  const RANG = { etoile: 0, planete: 1, lune: 2, ville: 3, station: 4, autre: 5, 'avant-poste': 6, asteroide: 7 };
  let L = [], version = '', systeme = 'stanton', choix = null, suivi = true, vue = { x: 0, y: 0, e: 1e8 }, vol = null, prevu = false, moi = null, dernier = null, trace = [], dest = null, present = null;
  const norme = t => (t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '');
  const ecart = (a, b) => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
  const descend = (o, p) => { for (let n = o; n; n = n.parent) if (n === p) return true; return false; };

  const cache = new Map();
  function trouver(nom, sys, parent) {
    if (!nom) return null;
    const cle = [nom.id, nom.display_name, sys, parent?.i].join('|'); if (cache.has(cle)) return cache.get(cle);
    const n = norme(nom.display_name), id = norme(nom.id), ici = L.filter(o => !sys || o.sys === sys);
    let c = ici.filter(o => o.n && o.n === n);
    if (!c.length && id) c = ici.filter(o => o.n.length > 3 && id.endsWith(o.n)).sort((a, b) => b.n.length - a.n.length);
    const r = c.find(o => parent && descend(o, parent)) || c[0] || null; cache.set(cle, r); return r;
  }

  /* Au menu du jeu, ou jeu fermé : le dernier lieu connu, gardé dans ce navigateur */
  function souvenir() { const [nom, sys] = memoire.lieu || [], o = nom && L.find(o => o.sys === sys && o.nom === nom); return o ? { ...pos(o), lieu: o, passe: true, texte: `Dernier lieu connu : ${o.nom}` } : null; }

  /* Appelée à chaque trame, même si l'onglet est fermé, pour garder le trajet */
  function suivre(t) {
    if (!L.length) return;
    const lieu = t?.actor?.state?.location, q = t?.vehicle?.state?.quantum_travel, h = lieu?.hierarchy || [];
    if (!h.length) { present = null; if (!t?.actor) moi = dest = null; moi ||= souvenir(); maj(); return; }
    const etoile = trouver(h[0]), sys = etoile?.sys; let o = etoile, exact = !!etoile;
    for (const x of h.slice(1)) { const r = trouver(x, sys, o); if (r) { o = r; exact = true; } else exact = false; }
    present = o;
    dest = q?.destination ? trouver(q.destination, sys) : null;
    const nom = h[h.length - 1].display_name, voyage = q?.state === 'QUANTUM_TRAVEL_STATE_TRAVELING';
    if (voyage && dest && q.remaining_distance_m !== undefined) {
      const d = dernier && dernier.sys === dest.sys && dernier !== dest ? dernier : null, total = d ? ecart(d, dest) : 0, r = total ? Math.min(1, q.remaining_distance_m / total) : 0;
      moi = d && total ? { sys, x: dest.x + (d.x - dest.x) * r, y: dest.y + (d.y - dest.y) * r, z: dest.z + (d.z - dest.z) * r, texte: `En quantum vers ${dest.nom}, encore ${dist(q.remaining_distance_m)}`, voyage: true, depuis: d } : { ...pos(dest), texte: `En quantum vers ${dest.nom}, départ inconnu`, flou: true };
    } else if (o && o.type !== 'etoile') {
      if (o.nom !== memoire.lieu?.[0] || o.sys !== memoire.lieu[1]) { memoire.lieu = [o.nom, o.sys]; garder(); }
      if (o !== dernier) { dernier = o; trace = [...trace, o].slice(-30); }
      moi = { ...pos(o), lieu: o, texte: exact ? `Vous êtes à ${o.nom}` : `Vous êtes à ${nom}, près de ${o.nom}` };
    } else if (sys) moi = (dernier ||= souvenir()?.lieu || null)?.sys === sys ? { ...pos(dernier), texte: `Dans l\u2019espace, dernier lieu connu : ${dernier.nom}`, flou: true } : { sys, x: 0, y: 0, z: 0, texte: `Dans le système ${etoile.nom}, position précise inconnue`, cache: true };
    else moi = { sys: '', cache: true, texte: `${nom} n\u2019est pas sur la carte` };
    maj();
  }
  const pos = o => ({ sys: o.sys, x: o.x, y: o.y, z: o.z });
  function maj() {
    if ($('carte').hidden) return;
    const txt = !moi ? 'Position inconnue. Connectez le jeu et entrez dans l\u2019univers.' : moi.texte, vu = Langue.tr(txt); if ($('ou').textContent !== vu) $('ou').textContent = vu;
    if (suivi && moi && moi.sys && !moi.cache && !vol) { if (moi.sys !== systeme) changer(moi.sys); vue.x = moi.x; vue.y = moi.y; }
    majDistance(); redessiner();
  }

  const E = (x, y) => [toile.clientWidth / 2 + (x - vue.x) / vue.e, toile.clientHeight / 2 - (y - vue.y) / vue.e];
  function redessiner() { if (!prevu && !$('carte').hidden) { prevu = true; requestAnimationFrame(dessine); } }
  function dessine(t) {
    prevu = false; const W = toile.clientWidth, H = toile.clientHeight, k = devicePixelRatio || 1; if (!W) return;
    if (vol) { vol.t0 ??= t; const p = Math.min(1, (t - vol.t0) / vol.d), s = p * p * (3 - 2 * p); vue.e = Math.exp(Math.log(vol.a.e) + (Math.log(vol.b.e) - Math.log(vol.a.e)) * s);
      /* le centre avance au rythme de l'échelle pour que la cible reste à l'écran */
      const r = Math.abs(vol.b.e / vol.a.e - 1) < .01 ? s : (vue.e - vol.a.e) / (vol.b.e - vol.a.e); vue.x = vol.a.x + (vol.b.x - vol.a.x) * r; vue.y = vol.a.y + (vol.b.y - vol.a.y) * r; if (p === 1) vol = null; }
    if (toile.width !== Math.round(W * k) || toile.height !== Math.round(H * k)) { toile.width = Math.round(W * k); toile.height = Math.round(H * k); }
    g.setTransform(k, 0, 0, k, 0, 0); g.clearRect(0, 0, W, H);
    const T = getComputedStyle(document.documentElement).getPropertyValue('--t').trim(), clair = '#f2f7fa', ici = L.filter(o => o.sys === systeme);
    g.strokeStyle = T; g.lineWidth = 1;
    for (const o of ici) if (o.parent && (o.type === 'planete' || o.type === 'lune')) { const [x, y] = E(o.parent.x, o.parent.y), r = Math.hypot(o.x - o.parent.x, o.y - o.parent.y) / vue.e; if (r > 14 && r < 60000 && Math.hypot(x - W / 2, y - H / 2) - r < W) { g.globalAlpha = o.type === 'lune' ? .16 : .24; g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke(); } }
    const tr = trace.filter(o => o.sys === systeme); if (tr.length > 1) { g.globalAlpha = .55; g.setLineDash([2, 6]); g.beginPath(); tr.forEach((o, i) => g[i ? 'lineTo' : 'moveTo'](...E(o.x, o.y))); g.stroke(); g.setLineDash([]); }
    if (moi && !moi.cache && dest && dest.sys === systeme && moi.sys === systeme) { g.globalAlpha = 1; g.lineWidth = 2; g.beginPath(); g.moveTo(...E(moi.x, moi.y)); g.lineTo(...E(dest.x, dest.y)); g.stroke(); g.lineWidth = 1; }
    const boites = []; g.font = '14px Bahnschrift, "Segoe UI", sans-serif'; g.textBaseline = 'middle'; visibles = [];
    for (const o of [...ici].sort((a, b) => (b === choix) - (a === choix) || (b === dest) - (a === dest) || RANG[a.type] - RANG[b.type])) {
      const [x, y] = E(o.x, o.y), rr = o.r / vue.e, mini = { etoile: 7, planete: 5, lune: 3 }[o.type] || 2.5, r = Math.max(mini, rr); if (x + r < 0 || y + r < 0 || x - r > W || y - r > H) continue;
      if (o !== choix && o !== dest && o.parent && o.type !== 'planete' && o.parent.type !== 'etoile') { const s = E(o.parent.x, o.parent.y), ec = Math.hypot(x - s[0], y - s[1]); if (ec < 9 && o.parent.r / vue.e < 9) continue; }
      if (o.type === 'asteroide' && vue.e > 6e7 && o !== choix) { g.globalAlpha = .3; g.fillStyle = T; g.fillRect(x, y, 1.5, 1.5); continue; }
      visibles.push([x, y, r, o]);
      if (o.r) { g.globalAlpha = 1; g.fillStyle = '#07121b'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.globalAlpha = o.type === 'etoile' ? .95 : rr > 40 ? .16 : .55; g.fillStyle = o.type === 'etoile' ? '#fff0cf' : T; g.fill(); g.globalAlpha = 1; g.strokeStyle = T; g.stroke(); }
      else { g.globalAlpha = o.type === 'avant-poste' || o.type === 'asteroide' ? .7 : 1; g.fillStyle = o.type === 'ville' ? clair : T; g.beginPath(); g.moveTo(x, y - 5); g.lineTo(x + 5, y); g.lineTo(x, y + 5); g.lineTo(x - 5, y); g.fill(); }
      if (o === choix) { g.globalAlpha = 1; g.strokeStyle = clair; g.lineWidth = 2; g.strokeRect(x - Math.min(r, 400) - 6, y - Math.min(r, 400) - 6, Math.min(r, 400) * 2 + 12, Math.min(r, 400) * 2 + 12); g.lineWidth = 1; g.strokeStyle = T; }
      const w = g.measureText(o.nom).width, bx = rr > 40 ? x - w / 2 : x + r + 7, b = [bx - 3, y - 9, bx + w + 3, y + 9]; if (o !== choix && boites.some(c => b[0] < c[2] && b[2] > c[0] && b[1] < c[3] && b[3] > c[1])) continue;
      boites.push(b); g.globalAlpha = o.r || o === choix ? 1 : .8; g.fillStyle = clair; g.fillText(o.nom, bx, y);
    }
    if (moi && !moi.cache && moi.sys === systeme) { const [x, y] = E(moi.x, moi.y); g.globalAlpha = 1; g.strokeStyle = clair; g.fillStyle = clair; g.lineWidth = 2; if (moi.flou) g.setLineDash([4, 5]); g.beginPath(); g.arc(x, y, 17, 0, 7); g.stroke(); g.setLineDash([]);
      if (moi.voyage && dest) { const a = Math.atan2(-(dest.y - moi.y), dest.x - moi.x); g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); g.moveTo(11, 0); g.lineTo(-7, 7); g.lineTo(-3, 0); g.lineTo(-7, -7); g.fill(); g.restore(); }
      g.lineWidth = 1; const s = Langue.tr('Vous'), w = g.measureText(s).width; g.fillText(s, x - w / 2, y - 28); }
    const brut = 120 * vue.e, p10 = 10 ** Math.floor(Math.log10(brut)), pas = [5, 2, 1].find(n => n * p10 <= brut) * p10; g.globalAlpha = .9; g.fillStyle = g.strokeStyle = clair; g.beginPath(); g.moveTo(18, H - 24); g.lineTo(18, H - 18); g.lineTo(18 + pas / vue.e, H - 18); g.lineTo(18 + pas / vue.e, H - 24); g.stroke(); g.fillText(dist(pas), 18, H - 36); g.globalAlpha = 1;
    if (vol) redessiner();
  }
  let visibles = [];

  function aller(x, y, e) { const b = { x, y, e: Math.max(5, Math.min(1.2e9, e)) }; if (matchMedia('(prefers-reduced-motion:reduce)').matches) { vue = b; vol = null; } else vol = { a: { ...vue }, b, d: 700 }; redessiner(); }
  const cadre = o => { const cote = Math.min(toile.clientWidth, toile.clientHeight) || 600; if (o.type === 'etoile') return cadreSysteme(); const enf = L.filter(c => c.parent === o); const etendue = o.type === 'planete' ? Math.max(o.r * 2.4, ...enf.map(c => Math.hypot(c.x - o.x, c.y - o.y) * 1.12)) : o.r ? o.r * 1.5 : 4e5; return [o.x, o.y, etendue * 2 / cote]; };
  const cadreSysteme = () => [0, 0, Math.max(...L.filter(o => o.sys === systeme && o.type !== 'asteroide').map(o => Math.hypot(o.x, o.y))) * 2.2 / (Math.min(toile.clientWidth, toile.clientHeight) || 600)];
  function changer(s) { systeme = s; $('systeme').value = s; choix = null; const [x, y, e] = cadreSysteme(); vol = null; vue = { x, y, e }; fiche(); }
  function suivreMoi(v) { suivi = v; $('suivre').setAttribute('aria-pressed', v); }
  function choisir(o, bouger = true) { if (o.sys !== systeme) changer(o.sys); choix = o; if (bouger) { suivreMoi(false); aller(...cadre(o)); } fiche(); redessiner(); }
  function fiche() {
    const o = choix || L.find(x => x.sys === systeme && x.type === 'etoile'); if (!o) return;
    const enf = L.filter(x => x.parent === o && x.type !== 'asteroide').sort((a, b) => RANG[a.type] - RANG[b.type] || a.nom.localeCompare(b.nom, 'fr', { numeric: true }));
    $('fiche').replaceChildren(el('h2', {}, o.nom), el('p', {}, NOMS[o.type] + (o.parent && choix ? ', ' : ''), ...(o.parent && choix ? [el('button', { className: 'lien', onclick: () => choisir(o.parent) }, o.parent.nom)] : [])),
      ...(o.r && o.type !== 'etoile' ? [el('p', {}, 'Rayon ' + dist(o.r))] : []), el('p', { id: 'distance' }), ...(choix && window.equipeActive?.() ? [el('button', { onclick: () => Equipe.proposer(o) }, 'Donner rendez-vous ici')] : []),
      ...enf.map(c => el('button', { className: 'lieu', onclick: () => choisir(c) }, el('b', {}, c.nom), el('span', {}, NOMS[c.type]))));
    majDistance();
  }
  function majDistance() { const p = $('distance'); if (p) { p.textContent = choix && moi && !moi.cache && moi.sys === choix.sys ? (moi.flou ? 'Distance approximative ' : 'Distance ') + dist(ecart(moi, choix)) : ''; p.hidden = !p.textContent; } }

  /* Souris, tactile, clavier */
  const doigts = new Map(); let bouge = 0;
  const zoom = (f, x, y) => { vol = null; const W = toile.clientWidth / 2, H = toile.clientHeight / 2, e = Math.max(5, Math.min(1.2e9, vue.e * f)); if (!suivi) { vue.x += (x - W) * (vue.e - e); vue.y -= (y - H) * (vue.e - e); } vue.e = e; redessiner(); };
  toile.addEventListener('wheel', e => { e.preventDefault(); zoom(Math.exp(Math.max(-120, Math.min(120, e.deltaY)) * .0022), e.offsetX, e.offsetY); }, { passive: false });
  toile.onpointerdown = e => { toile.setPointerCapture(e.pointerId); doigts.set(e.pointerId, [e.offsetX, e.offsetY]); if (doigts.size === 1) bouge = 0; };
  toile.onpointermove = e => { const a = doigts.get(e.pointerId); if (!a) return; const dx = e.offsetX - a[0], dy = e.offsetY - a[1];
    if (doigts.size === 2) { const b = [...doigts].find(([i]) => i !== e.pointerId)[1], d0 = Math.hypot(a[0] - b[0], a[1] - b[1]), d1 = Math.hypot(e.offsetX - b[0], e.offsetY - b[1]); bouge = 99; if (d0 && d1) zoom(d0 / d1, b[0], b[1]); }
    else { bouge += Math.hypot(dx, dy); if (bouge > 4) { vol = null; suivreMoi(false); vue.x -= dx * vue.e; vue.y += dy * vue.e; redessiner(); } } doigts.set(e.pointerId, [e.offsetX, e.offsetY]); };
  toile.onpointerup = e => { doigts.delete(e.pointerId); if (bouge > 4) return; const p = visibles.map(v => [Math.hypot(v[0] - e.offsetX, v[1] - e.offsetY), v]).filter(([d, v]) => d < Math.max(13, v[2])).sort((a, b) => (a[0] > 13) - (b[0] > 13) || a[0] - b[0])[0]; if (p) choisir(p[1][3], false); };
  toile.onpointercancel = e => doigts.delete(e.pointerId);
  toile.ondblclick = () => choix && choisir(choix);
  toile.onkeydown = e => { const p = 60 * vue.e, d = { ArrowLeft: [-p, 0], ArrowRight: [p, 0], ArrowUp: [0, p], ArrowDown: [0, -p] }[e.key]; if (d) { suivreMoi(false); vol = null; vue.x += d[0]; vue.y += d[1]; redessiner(); } else if (e.key === '+' || e.key === '=') centreZoom(.7); else if (e.key === '-') centreZoom(1.43); else return; e.preventDefault(); };
  const centreZoom = f => zoom(f, toile.clientWidth / 2, toile.clientHeight / 2);
  $('plus').onclick = () => centreZoom(.6); $('moins').onclick = () => centreZoom(1.67);
  $('tout').onclick = () => { suivreMoi(false); choix = null; aller(...cadreSysteme()); fiche(); };
  $('suivre').onclick = () => { suivreMoi(!suivi); if (suivi && moi && moi.sys && !moi.cache) { if (moi.sys !== systeme) changer(moi.sys); aller(moi.x, moi.y, moi.lieu ? cadre(moi.lieu)[2] : vue.e); } };
  $('systeme').onchange = e => { suivreMoi(false); changer(e.target.value); redessiner(); };
  $('chercher-lieu').oninput = e => { const n = norme(e.target.value), r = n.length < 2 ? [] : L.filter(o => o.n.includes(n)).sort((a, b) => a.n.indexOf(n) - b.n.indexOf(n) || RANG[a.type] - RANG[b.type]).slice(0, 25);
    if (n.length < 2) return fiche(); $('fiche').replaceChildren(el('h2', {}, r.length ? 'Résultats' : 'Aucun lieu trouvé'), ...r.map(o => el('button', { className: 'lieu', onclick: () => { $('chercher-lieu').value = ''; choisir(o); } }, el('b', {}, o.nom), el('span', {}, `${NOMS[o.type]}, ${o.parent?.nom || 'système'}`)))); };
  new ResizeObserver(redessiner).observe(toile);

  let ouverte = false;
  fetch('/carte.json').then(r => r.ok ? r.json() : Promise.reject()).then(d => {
    version = d.version; L = d.lieux.map(([nom, sys, type, p, x, y, z, r], i) => ({ i, nom, sys, type, p, x, y, z, r, n: norme(nom) })); L.forEach(o => o.parent = L[o.p] || null);
    $('systeme').append(...L.filter(o => o.type === 'etoile').sort((a, b) => a.nom < b.nom ? 1 : -1).map(o => el('option', { value: o.sys }, o.nom)));
    $('source-carte').textContent = `Lieux publics relevés par le wiki Star Citizen (version ${version}). Les lieux au sol tournent avec leur planète, leur place y est donc indicative.`; suivre(etat.trame); if (!$('carte').hidden) ouvrir();
  }).catch(() => { $('ou').textContent = 'La carte n\u2019est pas encore téléchargée. Utilisez le bouton en haut de la page, sur le PC.'; });
  function ouvrir() { if (!L.length) return; if (!ouverte) { ouverte = true; changer(moi?.sys || 'stanton'); } maj(); }
  /* Pour l'équipe : retrouver un lieu par son nom */
  const chercher = q => { const n = norme(q); return n.length < 2 ? [] : L.filter(o => o.n.includes(n)).sort((a, b) => a.n.indexOf(n) - b.n.indexOf(n) || RANG[a.type] - RANG[b.type]).slice(0, 25); };
  const trouverLieu = (nom, sys) => { const lire = n => n ? L.find(o => o.n === n && (!sys || o.sys === sys)) : undefined; return lire(norme(nom)) || sys && lire(norme((nom || '').replace(/ \(\w+\)$| Station$/, ''))) || undefined; }; /* UEX écrit « Pyro Gateway (Nyx) » et « Checkmate Station » */
  const montrer = (nom, sys) => { const o = trouverLieu(nom, sys); if (!o) return false; if (!ouverte) { ouverte = true; changer(o.sys); } suivreMoi(false); requestAnimationFrame(() => choisir(o)); return true; };
  /* Pour les missions : le lieu le plus proche parmi plusieurs, en passant par les portails si besoin. Système d'abord, distance ensuite. */
  const portail = (de, vers) => { const v = L.find(o => o.type === 'etoile' && o.sys === vers); return v && L.find(o => o.sys === de && o.n === norme(v.nom) + 'gateway'); };
  /* Une ceinture fait le tour de l'étoile : on vise son bord le plus proche */
  const jusque = (a, b) => b.rayon ? Math.hypot(Math.hypot(a.x, a.y) - b.rayon, a.z) : ecart(a, b);
  function route(a, b) {
    if (a.sys === b.sys) return { d: jusque(a, b), sauts: 0 };
    let file = [[a, 0, 0]]; const vus = new Set([a.sys]), systemes = [...new Set(L.map(o => o.sys))];
    while (file.length) { const suite = []; for (const [p, d, n] of file) for (const s of systemes) { if (vus.has(s)) continue; const e = portail(p.sys, s), r = portail(s, p.sys); if (!e || !r) continue; vus.add(s); const x = d + ecart(p, e); if (s === b.sys) return { d: x + jusque(r, b), sauts: n + 1 }; suite.push([r, x, n + 1]); } file = suite; }
    return null;
  }
  function proche(rangs) {
    if (!moi?.sys) return null; let m = null;
    for (const i of rangs) { const o = L[i], r = o && route(moi, o); if (r && (!m || r.sauts < m.sauts || r.sauts === m.sauts && r.d < m.d)) m = { ...r, o }; }
    return m;
  }
  /* Lieux de minage absents de la carte : rayon des ceintures, et station posée au même point de Lagrange */
  const CEINTURES = { aaronhalo: 20.3e9, keegerbelt: 48e9, glaciemring: 15e9 }, VOISINS = { pyr2l4: 'checkmate', pyr3l1: 'starlightservicestation', pyr3l3: 'patchcity', pyr5l2: 'gaslight', pyr5l4: 'rodsfuelnsupplies', pyr5l5: 'ratsnest', pyr6l3: 'endgame', pyr6l4: 'dudleydaughters', pyr6l5: 'megumirefueling' };
  /* Trajet d'ici à un lieu de minage : d est null si l'une des deux positions manque */
  function versGisement(nom, systeme) {
    const sys = systeme.toLowerCase(), n = norme(nom), rayon = CEINTURES[n], ici = L.filter(o => o.sys === sys), etoile = ici.find(o => o.type === 'etoile'); if (!etoile) return { d: null, sauts: null };
    const o = rayon ? null : ici.find(x => x.n === n) || ici.find(x => x.n === VOISINS[n]) || (/l\d$/.test(n) ? ici.find(x => x.n.startsWith(n)) : n.endsWith('belt') ? ici.find(x => x.n === n.slice(0, -4)) : null) || null;
    const r = moi?.sys ? route(moi, rayon ? { ...pos(etoile), rayon } : o || etoile) : null;
    return { o, sauts: r?.sauts ?? null, d: r && (o || rayon) && !moi.cache ? r.d : null, dedans: !!o && !!moi?.lieu && !moi.passe && ['planete', 'lune'].includes(o.type) && descend(moi.lieu, o) };
  }
  const dedans = rangs => { for (let n = present; n; n = n.parent) if (rangs.includes(n.i)) return n; return null; };
  return { proche, dedans, versGisement, stations: n => !moi?.sys || moi.cache ? [] : L.filter(o => o.sys === moi.sys && ['station', 'ville'].includes(o.type) && !o.n.startsWith('commarray') && o !== moi.lieu).map(o => ({ o, d: ecart(moi, o) })).sort((a, b) => a.d - b.d).slice(0, n), lieu: i => L[i], sauts: s => { const e = L.find(o => o.type === 'etoile' && o.nom === s); return e && moi?.sys ? route(moi, e)?.sauts ?? null : null; }, situation: () => moi?.sys ? { cle: moi.sys + (moi.lieu?.i ?? '') + !!moi.cache + !!moi.passe, texte: moi.texte, vague: !!moi.cache, sys: moi.sys } : null, chercher, trouverLieu, montrer, pret: () => L.length > 0, suivre, ouvrir, ici: () => present, _etat: () => ({ systeme, moi, dest: dest?.nom, vue: { ...vue }, choix: choix?.nom, suivi, trace: trace.map(o => o.nom) }) };
})();
