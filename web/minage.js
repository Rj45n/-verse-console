'use strict';
/* Minage : reconnaître un gisement, savoir quoi miner ici, où vendre et où raffiner. Tout est calculé ici, rien n'est demandé au jeu. */
const Minage = (() => {
  let d = null, choix = memoire.minerai || '', auto = true, ici = '', exact = false, ouVu = '', vu = ''; const n = v => Math.round(v).toLocaleString(Langue.region), brut = (t, tag = 'span') => el(tag, { 'data-brut': '' }, t), sol = () => d?.gisements;
  const GENRE = { vaisseau: 'Au vaisseau', roc: 'Au ROC', main: 'À la main' }, RARETE = { common: 'Commun', uncommon: 'Peu commun', rare: 'Rare', epic: 'Épique', legendary: 'Légendaire' };
  const TAUX = { 3: .45, 2: .3825, 1: .315 }, PRODUIT = { Ice: 'Pressurized Ice' };
  const bouton = nom => el('button', { className: 'lien', title: 'Voir où vendre et raffiner', onclick: () => choisir(nom) }, brut(nom)), info = t => el('p', { className: 'info' }, t);
  function prendre(nom) { choix = memoire.minerai = nom; garder(); $('mn-minerai').value = nom; vendre(); }
  function choisir(nom) { prendre(nom); $('mn-vente').scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); }
  /* Le radar affiche la signature d'une roche multipliée par le nombre de roches du groupe */
  function decoder(s) {
    const g = new Map(); for (const [nom, [genre, , grande, petite]] of Object.entries(sol().minerais)) for (const [v, p] of [[grande, 0], [petite, 1]]) if (v) { const k = v + genre + p; (g.get(k) || g.set(k, { v, genre, petite: p, noms: [] }).get(k)).noms.push(nom); }
    return s > 0 ? [...g.values()].map(x => ({ ...x, nb: s / x.v })).filter(x => Number.isInteger(x.nb) && x.nb <= (x.genre === 'vaisseau' ? 12 : 30)).sort((a, b) => a.petite - b.petite || a.nb - b.nb) : [];
  }
  /* Les autres minerais de la même roche, avec leur part */
  const avec = nom => { const l = sol().contenu?.[nom] || []; return l.length ? [el('small', { className: 'mn-avec' }, el('span', {}, 'Avec aussi'), ' ', brut(l.map(([m, a, b]) => `${m} ${n(a)}–${n(b)} %`).join(', ')))] : []; };
  const reponse = s => { const r = decoder(s); return !s ? [] : r.length ? r.map(x => el('div', { className: 'mn-ligne' }, el('span', { className: 'mn-noms' }, ...x.noms.map(bouton)), el('b', {}, brut(`× ${x.nb}`)), el('small', {}, x.petite ? 'Au vaisseau, sur Nyx I' : GENRE[x.genre]), ...x.noms.flatMap(avec))) : [info('Aucun minerai ne correspond. Vérifiez le nombre, ou visez un seul groupe de roches.')]; };
  const reconnaitre = () => $('mn-reponse').replaceChildren(...reponse(+$('mn-signature').value));
  const simple = x => String(x || '').toLowerCase().replace(/[^a-z0-9]/g, '');
  function position(t) { const h = (t?.actor?.state?.location?.hierarchy || []).map(x => simple(x.display_name)).filter(Boolean); const i = sol()?.ou.findIndex(([nom]) => h.some(x => x === simple(nom) || /L\d$/.test(nom) && x.startsWith(simple(nom)))) ?? -1; return i < 0 ? h.length ? null : '' : String(i); }
  /* Le lieu où l'on est, sinon le gisement le plus proche dans le même système */
  function ouSuisJe(t) {
    const p = position(t); if (p) return [p, true]; let m = null;
    sol().ou.forEach(([nom, s], i) => { const g = Carte.versGisement(nom, s); if (g.sauts === 0 && g.d !== null && (!m || g.d < m.d)) m = { d: g.d, i }; }); return [m ? String(m.i) : '', false];
  }
  function lieu() {
    const v = $('mn-lieu').value, o = v && sol().ou[+v]; $('mn-ici').textContent = v && v === ici ? exact ? 'Vous y êtes.' : 'Le lieu de minage le plus proche de vous.' : !ici && !v ? 'Position inconnue.' : '';
    $('mn-gisements').replaceChildren(...Object.keys(GENRE).flatMap(g => { const l = (o?.[2] || []).filter(p => p[1] === g); return l.length ? [el('h3', {}, GENRE[g]), ...l.map(([nom, , part]) => el('div', { className: 'mn-ligne' }, bouton(nom), el('b', {}, brut(num(part, part < 10 ? 1 : 0, '%'))), el('small', {}, RARETE[sol().minerais[nom][1]] || '')))] : []; }));
  }
  /* Où trouver un minerai, vu d'ici : le moins de sauts, puis les endroits riches (au moins deux tiers de la meilleure part de leur système), du plus proche au plus loin */
  function ou(nom, sys = '') {
    const l = (sol()?.ou || []).map(([lieu, s, m]) => ({ lieu, sys: s, part: Math.max(0, ...m.filter(x => x[0] === nom).map(x => x[2])) })).filter(x => x.part && (!sys || x.sys === sys)).map(x => ({ ...x, ...Carte.versGisement(x.lieu, x.sys) })), max = new Map(), saut = x => x.sauts ?? 9;
    for (const x of l) max.set(saut(x), Math.max(max.get(saut(x)) || 0, x.part)); const pauvre = x => +(x.part < max.get(saut(x)) * 2 / 3), cmp = (a, b) => (a > b) - (a < b);
    return l.sort((a, b) => cmp(saut(a), saut(b)) || cmp(pauvre(a), pauvre(b)) || cmp(a.d ?? 1e99, b.d ?? 1e99) || b.part - a.part);
  }
  const part = v => brut(num(v, v < 10 ? 1 : 0, '%'), 'b'), loin = x => x.dedans ? 'Vous y êtes.' : x.sauts ? x.sauts > 1 ? `${x.sauts} sauts` : '1 saut' : x.d === null ? x.sauts === 0 ? 'Ce système' : '' : x.d < 1e8 ? 'Tout près' : dist(x.d);
  const but = x => x.o ? el('button', { className: 'lien', title: 'Voir sur la carte', onclick: () => { Carte.montrer(x.o.nom, x.o.sys); onglets.find(b => b.dataset.ecran === 'carte').click(); } }, brut(x.lieu)) : brut(x.lieu);
  const place = i => Commerce.lieu(i), age = t => el('small', {}, Commerce.age(t));
  function compagnons(nom) {
    const c = sol().contenu || {}, dans = Object.keys(c).filter(k => c[k].some(x => x[0] === nom)), l = (t, noms) => noms.length ? [el('p', { className: 'info' }, el('span', {}, t), ' ', ...noms.flatMap((m, i) => i ? [', ', bouton(m)] : [bouton(m)]))] : [];
    return [...l('Dans la même roche :', (c[nom] || []).map(x => x[0])), ...l('En petite quantité dans les roches de :', dans)];
  }
  function vendre() {
    const m = sol()?.minerais[choix]; $('mn-ventes').replaceChildren(); if (!m) return;
    const p = d.produits.indexOf(choix), sys = $('mn-systeme').value, dans = i => !sys || d.lieux[i][1] === sys, gemme = m[0] !== 'vaisseau';
    const bloc = (titre, l) => el('div', {}, el('h3', {}, titre), ...(l.length ? l : [info('Aucun relevé.')])), prix = (i, v, t) => el('div', { className: 'co-prix' }, place(i), el('b', {}, brut(`${n(v)} aUEC`)), age(t));
    const raffine = d.prix.filter(x => x[0] === p && x[3] && dans(x[1])).sort((a, b) => b[3] - a[3] || b[6] - a[6]).slice(0, 6).map(x => prix(x[1], x[3], x[6]));
    const l = ou(choix, sys).slice(0, 8), trouver = el('div', {}, el('h3', {}, 'Où en trouver'), ...(l.length ? [...l.map(x => el('div', { className: 'mn-ligne' }, el('span', {}, but(x), ' ', brut(x.sys, 'small')), part(x.part), el('small', {}, loin(x)))), info(Carte.situation() ? 'Votre système d\u2019abord, puis les endroits riches les plus proches de vous.' : 'Position inconnue : classé par richesse seulement.')] : [info('Aucun gisement connu.')]), ...(m[4] ? [info('Présent aussi dans des grottes.')] : []), ...compagnons(choix));
    $('mn-ventes').replaceChildren(trouver, ...(gemme ? [bloc('Vendre, prix par SCU', raffine)] : [
      bloc('Vendre brut, prix par SCU', d.bruts.filter(x => x[0] === choix && dans(x[1])).sort((a, b) => b[2] - a[2] || b[3] - a[3]).slice(0, 6).map(x => prix(x[1], x[2], x[3]))),
      bloc('Raffiner, bonus de rendement', d.rendements.filter(x => x[0] === choix && dans(x[1])).sort((a, b) => b[2] - a[2] || b[3] - a[3]).slice(0, 6).map(x => el('div', { className: 'co-prix' }, place(x[1]), el('b', { className: x[2] < 0 ? 'mn-moins' : '' }, brut(`${x[2] > 0 ? '+' : ''}${x[2]} %`)), age(x[3])))),
      bloc('Vendre raffiné, prix par SCU', raffine)]));
  }
  function mettre(x) {
    d = x; const la = !!sol() && !!d.bruts; $('mn-vide').hidden = la; $('mn-la').hidden = !la; if (!la) return;
    const garde = $('mn-lieu').value; $('mn-lieu').replaceChildren(el('option', { value: '' }, 'Choisir un lieu'), ...sol().ou.map(([nom, s], i) => el('option', { value: i, 'data-brut': '' }, `${nom} (${s})`))); $('mn-lieu').value = garde;
    const s = $('mn-systeme').value; $('mn-systeme').replaceChildren(el('option', { value: '' }, 'Tous les systèmes'), ...[...new Set(sol().ou.map(o => o[1]))].map(v => el('option', { value: v, 'data-brut': '' }, v))); $('mn-systeme').value = s;
    $('mn-minerai').replaceChildren(el('option', { value: '' }, 'Choisir un minerai'), ...Object.keys(sol().minerais).sort().map(v => el('option', { value: v, 'data-brut': '' }, v))); if (!sol().minerais[choix]) choix = ''; $('mn-minerai').value = choix;
    $('mn-raffinerie').replaceChildren(...[...new Set(d.rendements.map(x => d.lieux[x[1]][3]))].sort().map(v => el('option', { value: v, 'data-brut': '' })));
    const note = v => brut('●'.repeat(v) + '○'.repeat(Math.max(0, 3 - v))); $('mn-methodes').replaceChildren(...[...d.methodes].sort((a, b) => b[1] - a[1] || a[2] - b[2]).map(m => el('tr', {}, el('th', { scope: 'row' }, brut(m[0])), ...m.slice(1).map(v => el('td', { 'aria-label': `${v} / 3` }, note(v))))));
    ici = ouVu = ''; maj(etat.trame); reconnaitre(); lieu(); vendre();
  }
  /* Le lieu suit le joueur tant qu'il n'en a pas choisi un autre */
  const cle = () => (Carte.situation()?.cle || '') + Carte.pret();
  function maj(t) { if (!sol() || $('mn-la').hidden) return; if (cle() !== vu) { vu = cle(); vendre(); } const k = vu + (t?.actor?.state?.location?.hierarchy || []).map(h => h.display_name); if (k === ouVu) return; ouVu = k; [ici, exact] = ouSuisJe(t); if (auto) $('mn-lieu').value = ici; lieu(); }
  /* Dans les listes de lieux : le plus proche d'abord */
  const parDistance = i => { const [nom, s] = sol().ou[i], g = Carte.versGisement(nom, s); return [(g.sauts ?? 9) * 1e15 + (g.d ?? 9e14), loin(g)]; };
  avecRecherche($('mn-lieu'), parDistance); avecRecherche($('mn-minerai'));
  function montrer(quoi) { for (const b of $('co-vues').children) b.setAttribute('aria-pressed', b.dataset.vue === quoi); $('co-vue').hidden = quoi !== 'trajets'; $('mn-vue').hidden = quoi !== 'minage'; $('ac-vue').hidden = quoi !== 'achats'; $('commerce').classList.toggle('achats', quoi === 'achats'); if (quoi === 'achats' && !$('commerce').hidden) Achats.ouvrir(); memoire.vueCommerce = quoi; garder(); }
  for (const b of $('co-vues').children) b.onclick = () => montrer(b.dataset.vue);
  $('mn-signature').oninput = reconnaitre; $('mn-lieu').onchange = () => { auto = !$('mn-lieu').value || $('mn-lieu').value === ici; lieu(); }; $('mn-minerai').onchange = e => { choix = memoire.minerai = e.target.value; garder(); vendre(); }; $('mn-systeme').onchange = vendre;
  $('mn-commande').onsubmit = e => { e.preventDefault(); const f = new FormData(e.target), min = (+f.get('h') || 0) * 60 + (+f.get('min') || 0); if (!(min > 0)) { dire('Indiquez la durée affichée par la raffinerie.', true); return; } Jeu.minuterie([f.get('nom').trim() || Langue.tr('Raffinage'), f.get('lieu').trim()].filter(Boolean).join(', '), min); e.target.reset(); dire('Minuterie lancée. Elle est dans le Pupitre et sonnera à la fin.'); };
  montrer(['minage', 'achats'].includes(memoire.vueCommerce) ? memoire.vueCommerce : 'trajets');
  /* Raffiner une cargaison [[minerai, SCU]] : ce que chaque raffinerie en tire. Le bonus de la station multiplie le rendement de la méthode. Vente au meilleur prix du système de la raffinerie, sinon ailleurs. */
  function raffiner(soute, taux) {
    if (!d?.rendements || !sol()) return []; const total = soute.reduce((s, x) => s + x[1], 0); if (!total) return [];
    const bonus = new Map(d.rendements.map(x => [x[0] + '|' + x[1], x[2]])), ventes = new Map(soute.map(([m]) => { const p = d.produits.indexOf(PRODUIT[m] || m); return [m, d.prix.filter(x => x[0] === p && x[3]).sort((a, b) => b[3] - a[3] || b[6] - a[6])]; }));
    return [...new Set(d.rendements.map(x => x[1]))].map(i => {
      const [, sys, , station] = d.lieux[i], o = Carte.trouverLieu(station, sys.toLowerCase()), minerais = soute.map(([m, q]) => {
        const b = bonus.get(m + '|' + i), l = ventes.get(m), v = l.find(x => d.lieux[x[1]][1] === sys) || l[0], scu = q * taux * (1 + (b || 0) / 100);
        return { m, q, bonus: b ?? null, scu, prix: v?.[3] || 0, vente: v?.[1] ?? null, gain: scu * (v?.[3] || 0), loin: !!v && d.lieux[v[1]][1] !== sys };
      }), scu = minerais.reduce((s, x) => s + x.scu, 0);
      const { d: dst, sauts } = Carte.versGisement(o?.nom || station, sys); return { i, sys, minerais, scu, part: 100 * scu / total, gain: minerais.reduce((s, x) => s + x.gain, 0), d: dst, sauts };
    });
  }
  /* Méthodes connues, la plus généreuse d'abord : la note de rendement d'UEX donne la part tirée du minerai */
  const methodes = () => [...(d?.methodes || [])].filter(m => TAUX[m[1]]).sort((a, b) => b[1] - a[1] || a[2] - b[2] || b[3] - a[3]).map(m => [m[0], TAUX[m[1]]]);
  return { raffiner, methodes, reponse, prendre, choix: () => choix, noms: () => Object.keys(sol()?.minerais || {}).sort(), ici: () => { const o = ici && sol()?.ou[ici]; return o ? { exact, lieu: o[0], sys: o[1], ...Carte.versGisement(o[0], o[1]), l: o[2] } : null; }, ou, but, part, loin, pret: () => !!sol(), mettre, maj, montrer, connait: nom => !!sol()?.minerais[nom], aller: nom => { montrer('minage'); choisir(nom); }, _decoder: decoder };
})();
