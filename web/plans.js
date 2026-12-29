'use strict';
/* Plans de fabrication : ce que vous possédez, ce qu'il faut réunir, et les missions qui peuvent donner le reste */
const Plans = (() => {
  const GENRE = { armure: 'Armures et vêtements', arme: 'Armes personnelles', accessoire: 'Chargeurs et accessoires', canon: 'Armes de vaisseau', composant: 'Composants de vaisseau', outil: 'Minage et récupération', autre: 'Divers' }, PAS = 40;
  const pres = new Map(), ouverts = new Set(); let d = null, ici = '', demande = false, miens = new Set(), max = PAS, vu = null, F = $('pl-filtres'); const brut = (t, tag = 'span') => el(tag, { 'data-brut': '' }, t), info = t => el('p', { className: 'info' }, t);
  const court = s => duree(s).replace(/ 0 s$/, '');
  const fab = () => memoire.fab ||= {}, nom = p => d.noms[p[0]] || p[2], qte = (v, scu) => scu ? num(v, v < 1 ? 2 : v % 1 ? 1 : 0, 'SCU') : `× ${num(v)}`;
  async function appeler(corps) {
    let r; try { r = await appel('/api/plans', corps); } catch { r = { erreur: 1 }; } if (r.plans) { d = r; pres.clear(); miens = new Set(d.miens); } if (r.erreur) dire('La liste des plans ne répond pas. Réessayez plus tard.', true); peindre();
  }
  /* Un ingrédient qui se mine mène à l'écran Minage */
  const minerai = n => n === 'Pressurized Ice' ? 'Ice' : n;
  /* Le meilleur endroit d'ici pour une matière à réunir */
  function gisement(n) { const x = Minage.pret() && Minage.ou(minerai(n))[0]; return x ? [el('small', { className: 'pl-ou' }, Minage.but(x), ' ', Minage.part(x.part), ' ', el('span', {}, Minage.loin(x)))] : []; }
  function matiere(n) { const m = minerai(n); return Minage.connait(m) ? el('button', { className: 'lien', title: 'Voir où le trouver', onclick: () => Minage.aller(m) }, brut(n)) : brut(n); }
  /* Où se passe la mission, vu d'ici. rang : 0 lieu connu, 1 même système sans lieu précis, 2 et plus : un saut ou davantage, 9 inconnu */
  function situer(i) {
    if (pres.has(i)) return pres.get(i); const [buts, partout] = d.ou?.[i] || [[], []], entiers = new Set(partout.map(x => Carte.lieu(x)).filter(o => o?.type === 'etoile').map(o => o.sys)), dispo = partout.filter(x => { const o = Carte.lieu(x); return o && (o.type === 'etoile' || !entiers.has(o.sys)); }), m = d.missions[i], s = Carte.situation(); let r = { rang: 9, d: 0 };
    if (s) {
      const zone = Carte.dedans(dispo), astres = dispo.filter(x => Carte.lieu(x)?.type !== 'etoile'), p = buts.length ? Carte.proche(buts) : zone && zone.type !== 'etoile' ? null : Carte.proche(astres);
      if (p) r = { rang: p.sauts ? p.sauts * 2 : s.vague ? 1 : 0, d: s.vague ? 0 : p.d, sauts: p.sauts, o: p.o, sur: buts.length || astres.length, but: !!buts.length };
      else if (!buts.length && zone && zone.type !== 'etoile') r = { rang: 0, d: 0, ici: zone };
      else { const n = [...new Set([...m[2], ...dispo.map(x => Carte.lieu(x)).filter(o => o?.type === 'etoile').map(o => o.nom)])].map(x => [Carte.sauts(x), x]).filter(x => x[0] !== null).sort((a, b) => a[0] - b[0])[0]; if (n) r = { rang: n[0] * 2 + 1, d: 0, sauts: n[0], sys: n[1], tout: !n[0] && entiers.has(s.sys) }; }
      if (dispo.length && !zone) r.depuis = [...new Set(dispo.map(x => Carte.lieu(x)?.nom))].slice(0, 3);
    } else r.sys = m[2].join(', ');
    pres.set(i, r); return r;
  }
  const plusPres = p => p[7].map(situer).sort(ordre)[0], ordre = (a, b) => a.rang - b.rang || a.d - b.d, sauts = n => n > 1 ? `${n} sauts` : '1 saut';
  const la = r => r.ici || r.o && !r.d && !r.sauts && !r.rang, loin = r => la(r) ? 'Ici' : r.o ? (r.sauts ? sauts(r.sauts) : r.rang === 1 ? 'Ce système' : dist(r.d)) : r.rang === 9 ? '–' : r.sauts ? sauts(r.sauts) : 'Ce système';
  function mission(i) {
    const m = d.missions[i], r = situer(i), vf = d.titres?.[i], voir = o => el('button', { className: 'lien', title: 'Voir sur la carte', onclick: () => { Carte.montrer(o.nom, o.sys); onglets.find(b => b.dataset.ecran === 'carte').click(); } }, brut(o.nom));
    return el('li', { className: 'pl-mission' }, el('b', { className: r.o || r.ici ? '' : 'vague' }, loin(r)), el('div', {}, brut(vf || m[0], 'strong'), ...(vf ? [el('small', {}, brut(m[0]))] : []),
      el('small', {}, brut([m[1], m[3]].filter(Boolean).join(', ')), ...(m[4] ? [', ', el('span', {}, 'Illégal')] : [])),
      ...(r.o ? [el('small', {}, el('span', {}, r.but ? 'Au plus près :' : 'Proposée près de :'), ' ', voir(r.o), ...(r.sur > 1 ? [' ', el('span', {}, `parmi ${r.sur} lieux possibles`)] : []))] : r.ici ? [el('small', {}, 'Proposée là où vous êtes, lieu exact donné en jeu.')] : r.tout ? [el('small', {}, 'Proposée dans tout le système, lieu exact donné en jeu.')] : r.sys ? [el('small', {}, el('span', {}, 'Lieu exact inconnu. Système :'), ' ', brut(r.sys))] : [el('small', {}, 'Lieu inconnu.')]),
      ...(r.depuis ? [el('small', {}, el('span', {}, 'À prendre depuis :'), ' ', brut(r.depuis.join(', ')))] : []),
      ...(m[5] ? [el('small', {}, 'Une autre mission est à faire avant.')] : []), ...(m[6] > 1 ? [el('small', {}, `Donne un plan parmi ${m[6]} possibles.`)] : [])));
  }
  function missions(p, seul) {
    const mi = p[7]; if (!mi.length) return miens.has(p[0]) ? '' : el('small', {}, 'Aucune mission connue ne le donne.');
    const b = plusPres(p), boite = el('details', {}, el('summary', {}, el('span', {}, mi.length > 1 ? `${mi.length} missions peuvent le donner` : '1 mission peut le donner'), ...(b.o || b.ici ? [', ', el('span', { className: 'info' }, la(b) ? 'dont une ici' : b.rang === 0 ? `la plus proche à ${dist(b.d)}` : b.sauts ? `la plus proche à ${sauts(b.sauts)}` : 'dont une dans ce système')] : [])));
    const emplir = () => { if (!boite.querySelector('ol')) boite.append(el('ol', {}, ...[...mi].sort((x, y) => ordre(situer(x), situer(y))).map(mission))); };
    if (seul || ouverts.has(p[0])) { boite.open = true; emplir(); } boite.ontoggle = () => { if (boite.open) { ouverts.add(p[0]); emplir(); } else ouverts.delete(p[0]); };
    return boite;
  }
  function planifier(id, n) { if (n > 0) fab()[id] = Math.min(n, 99); else delete fab()[id]; garder(); liste(); atelier(); }
  function carte(p, seul) {
    const [id, , en, genre, s, , ing] = p, la = miens.has(id), prevu = fab()[id];
    return el('article', { className: 'plan' + (la ? ' mien' : '') }, el('div', {}, el('h3', {}, brut(nom(p))), el('p', {}, el('span', {}, GENRE[genre]), ...(d.noms[id] ? [', ', brut(en)] : []), ', ', brut(court(s)))),
      el('ul', { className: 'pl-ing' }, ...ing.map(([n, v, scu, choix], i) => el('li', {}, matiere(n), ' ', brut(qte(v, scu), 'b'), ...(choix && ing[i + 1]?.[3] ? [' ', el('i', {}, 'ou')] : [])))),
      el('div', { className: 'pl-actions' }, el('button', { 'aria-pressed': la, onclick: () => appeler({ id, a: !la }) }, 'Je l\u2019ai'), el('button', { 'aria-pressed': !!prevu, onclick: () => planifier(id, prevu ? 0 : 1) }, prevu ? 'Prévu' : 'À fabriquer')),
      missions(p, seul));
  }
  function liste() {
    const t = F.texte.value.trim().toLowerCase(), g = F.genre.value, m = F.matiere.value, a = F.avoir.value, l = d.plans.filter(p => (!t || (nom(p) + ' ' + p[2]).toLowerCase().includes(t)) && (!g || p[3] === g) && (!m || p[6].some(i => i[0] === m)) && (!a || (a === 'oui' ? miens.has(p[0]) : !miens.has(p[0]) && (a === 'non' || p[7].length))));
    if (F.tri.value) { const v = new Map(l.map(p => [p, p[7].length ? plusPres(p) : { rang: 99, d: 0 }])); l.sort((x, y) => ordre(v.get(x), v.get(y))); }
    $('pl-nombre').textContent = !l.length ? 'Aucun plan ne correspond.' : l.length > 1 ? `${num(l.length)} plans` : '1 plan'; const y = scrollY;
    $('pl-liste').replaceChildren(...l.slice(0, max).map(p => carte(p, l.length < 4)), ...(l.length > max ? [el('button', { onclick: () => { max += PAS; liste(); } }, 'Afficher la suite')] : [])); scrollTo(0, y);
  }
  /* Position : la liste se reclasse quand vous changez de lieu, pas à chaque trame */
  function placer() {
    const s = Carte.situation(), k = (s?.cle || '') + Carte.pret() + Minage.pret(); if (k === ici && $('pl-place').textContent) return; ici = k; pres.clear();
    $('pl-place').replaceChildren(s ? s.texte : 'Position inconnue : les missions ne sont pas classées. Connectez le jeu et entrez dans l\u2019univers.');
    if (d?.t) { liste(); atelier(); }
  }
  function lieux() {
    const manque = !!d?.t && !d.ou; $('pl-lieux').hidden = !manque; if (!manque) return;
    $('pl-lieux-texte').textContent = mobile ? 'Pour classer les missions par distance, ouvrez cet écran sur le PC et téléchargez les lieux.' : 'Pour classer les missions par distance, téléchargez leurs lieux (environ 200 Mo, une à deux minutes, depuis le wiki Star Citizen).'; $('pl-lieux-maj').hidden = mobile;
  }
  /* Carte et lieux, puis plans : les deux listes doivent venir de la même version du jeu */
  $('pl-lieux-maj').onclick = async e => {
    const b = e.target; b.disabled = true; const pause = () => new Promise(r => setTimeout(r, 1500));
    try { let r = await appel('/api/donnees', {}); while (r.en_cours) { $('pl-lieux-texte').textContent = `Téléchargement : ${r.mo} Mo reçus`; await pause(); r = await appel('/api/donnees'); } if (r.erreur) throw 0; await appel('/api/plans', {}); location.reload(); }
    catch { dire('Le téléchargement a échoué. Réessayez plus tard.', true); b.disabled = false; lieux(); }
  };
  /* Total des matières pour tout ce qui est prévu ; entre deux matières au choix, seule la première compte */
  function total(prevus) {
    const t = new Map(); for (const [p, q] of prevus) p[6].forEach(([n, v, scu, choix], i) => { if (choix && p[6][i - 1]?.[3]) return; const k = n + scu, x = t.get(k) || t.set(k, [n, 0, scu]).get(k); x[1] += v * q; });
    return [...t.values()].sort((a, b) => b[2] - a[2] || b[1] - a[1]);
  }
  function atelier() {
    const l = Object.entries(fab()).map(([id, q]) => [d.plans.find(p => p[0] === id), q]).filter(x => x[0]), temps = l.reduce((s, [p, q]) => s + p[4] * q, 0);
    $('pl-atelier').replaceChildren(...(l.length ? [...l.map(([p, q]) => el('div', { className: 'pl-prevu' }, el('span', {}, brut(nom(p)), ...(miens.has(p[0]) ? [] : [el('small', {}, 'Plan à obtenir')])), el('button', { 'aria-label': 'Un de moins', onclick: () => planifier(p[0], q - 1) }, '−'), brut(String(q), 'b'), el('button', { 'aria-label': 'Un de plus', onclick: () => planifier(p[0], q + 1) }, '+'))),
      el('h3', {}, 'Matières à réunir'), ...total(l).map(([n, v, scu]) => el('div', { className: 'mn-ligne' }, matiere(n), brut(qte(v, scu), 'b'), ...gisement(n))), info(Minage.pret() ? 'Sous chaque matière à miner : le meilleur endroit proche de vous, et la part de ce minerai parmi les gisements.' : 'Pour savoir où miner ces matières, téléchargez les prix et les gisements.'), ...(Minage.pret() ? [] : [el('button', { onclick: async e => { e.target.disabled = true; await Commerce.telecharger(); placer(); atelier(); } }, 'Télécharger les gisements')]), el('p', { className: 'info' }, el('span', {}, 'Temps de fabrication :'), ' ', brut(court(temps)))] : [info('Cliquez sur « À fabriquer » : la console additionne les matières nécessaires.')]));
    $('pl-inconnus').replaceChildren(...(d.inconnus.length ? [el('h2', {}, 'Plans reçus à cocher vous-même'), info('Le jeu a annoncé ces plans, mais leur nom ne correspond pas à un seul plan de la liste.'), ...d.inconnus.map(n => el('div', { className: 'ligne' }, brut(n), el('button', { onclick: () => appeler({ retirer: n }) }, 'C\u2019est fait')))] : []));
  }
  function peindre() {
    const la = !!d?.t; $('pl-vide').hidden = la; $('pl-la').hidden = !la; $('pl-maj').textContent = la ? 'Actualiser les plans' : 'Télécharger les plans'; $('pl-age').textContent = la ? `${num(miens.size)} plans à vous sur ${num(d.plans.length)}` : ''; if (!la) return;
    const s = F.matiere.value; F.matiere.replaceChildren(el('option', { value: '' }, 'Toutes les matières'), ...[...new Set(d.plans.flatMap(p => p[6].map(i => i[0])))].sort().map(x => el('option', { value: x, 'data-brut': '' }, x))); F.matiere.value = s; lieux(); ici = ''; placer(); atelier();
  }
  F.genre.replaceChildren(el('option', { value: '' }, 'Tous les types'), ...Object.entries(GENRE).map(([k, v]) => el('option', { value: k }, v)));
  F.onsubmit = e => e.preventDefault(); F.oninput = () => { max = PAS; liste(); };
  avecRecherche(F.matiere);
  $('pl-maj').onclick = async e => { e.target.disabled = true; await appeler({}); e.target.disabled = false; };
  return {
    /* Matières à miner pour ce qui est prévu */
    aMiner: () => { if (!demande && Object.keys(fab()).length) { demande = true; appeler(); Commerce.ouvrir().then(placer); } return d?.t ? [...new Set(total(Object.entries(fab()).map(([id, q]) => [d.plans.find(p => p[0] === id), q]).filter(x => x[0])).map(x => minerai(x[0])))].filter(Minage.connait) : []; },
    ouvrir: () => { if (!demande) { demande = true; appeler(); Commerce.ouvrir().then(placer); } else if (d) placer(); }, _total: total, _classees: p => p[7].map(situer).sort(ordre), _donnees: () => d,
    /* Le jeu vient d'annoncer un plan : [numéro, nom] */
    maj: p => { if (!p) return; if (vu !== null && p[0] > vu) { dire(`Plan reçu : ${p[1]}`); if (demande) appeler(); } vu = p[0]; }
  };
})();
