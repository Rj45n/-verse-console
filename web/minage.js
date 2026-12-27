'use strict';
/* Minage : reconnaître un gisement, savoir quoi miner ici, où vendre et où raffiner. Tout est calculé ici, rien n'est demandé au jeu. */
const Minage = (() => {
  let d = null, choix = memoire.minerai || '', auto = true, ici = ''; const n = v => Math.round(v).toLocaleString(Langue.region), brut = (t, tag = 'span') => el(tag, { 'data-brut': '' }, t), sol = () => d?.gisements;
  const GENRE = { vaisseau: 'Au vaisseau', roc: 'Au ROC', main: 'À la main' }, RARETE = { common: 'Commun', uncommon: 'Peu commun', rare: 'Rare', epic: 'Épique', legendary: 'Légendaire' };
  const bouton = nom => el('button', { className: 'lien', title: 'Voir où vendre et raffiner', onclick: () => choisir(nom) }, brut(nom)), info = t => el('p', { className: 'info' }, t);
  function choisir(nom) { choix = memoire.minerai = nom; garder(); $('mn-minerai').value = nom; vendre(); $('mn-vente').scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); }
  /* Le radar affiche la signature d'une roche multipliée par le nombre de roches du groupe */
  function decoder(s) {
    const g = new Map(); for (const [nom, [genre, , grande, petite]] of Object.entries(sol().minerais)) for (const [v, p] of [[grande, 0], [petite, 1]]) if (v) { const k = v + genre + p; (g.get(k) || g.set(k, { v, genre, petite: p, noms: [] }).get(k)).noms.push(nom); }
    return s > 0 ? [...g.values()].map(x => ({ ...x, nb: s / x.v })).filter(x => Number.isInteger(x.nb) && x.nb <= (x.genre === 'vaisseau' ? 12 : 30)).sort((a, b) => a.petite - b.petite || a.nb - b.nb) : [];
  }
  function reconnaitre() {
    const s = +$('mn-signature').value, r = decoder(s);
    $('mn-reponse').replaceChildren(...(!s ? [] : r.length ? r.map(x => el('div', { className: 'mn-ligne' }, el('span', { className: 'mn-noms' }, ...x.noms.map(bouton)), el('b', {}, brut(`× ${x.nb}`)), el('small', {}, x.petite ? 'Au vaisseau, petites roches' : GENRE[x.genre]))) : [info('Aucun minerai ne correspond. Vérifiez le nombre, ou visez un seul groupe de roches.')]));
  }
  const simple = x => String(x || '').toLowerCase().replace(/[^a-z0-9]/g, '');
  function position(t) { const h = (t?.actor?.state?.location?.hierarchy || []).map(x => simple(x.display_name)).filter(Boolean); const i = sol()?.ou.findIndex(([nom]) => h.some(x => x === simple(nom) || /L\d$/.test(nom) && x.startsWith(simple(nom)))) ?? -1; return i < 0 ? h.length ? null : '' : String(i); }
  function lieu() {
    const o = sol().ou[+$('mn-lieu').value]; $('mn-ici').textContent = ici && $('mn-lieu').value === ici ? 'Vous y êtes.' : ici === null && !$('mn-lieu').value ? 'Aucun gisement connu à votre position. Choisissez un autre lieu.' : '';
    $('mn-gisements').replaceChildren(...Object.keys(GENRE).flatMap(g => { const l = (o?.[2] || []).filter(p => p[1] === g); return l.length ? [el('h3', {}, GENRE[g]), ...l.map(([nom, , part]) => el('div', { className: 'mn-ligne' }, bouton(nom), el('b', {}, brut(num(part, part < 10 ? 1 : 0, '%'))), el('small', {}, RARETE[sol().minerais[nom][1]] || '')))] : []; }));
  }
  const place = i => Commerce.lieu(i), age = t => el('small', {}, Commerce.age(t));
  function vendre() {
    const m = sol()?.minerais[choix]; $('mn-ventes').replaceChildren(); $('mn-ou').textContent = ''; if (!m) return;
    const p = d.produits.indexOf(choix), sys = $('mn-systeme').value, dans = i => !sys || d.lieux[i][1] === sys, gemme = m[0] !== 'vaisseau';
    const bloc = (titre, l) => el('div', {}, el('h3', {}, titre), ...(l.length ? l : [info('Aucun relevé.')])), prix = (i, v, t) => el('div', { className: 'co-prix' }, place(i), el('b', {}, brut(`${n(v)} aUEC`)), age(t));
    const raffine = d.prix.filter(x => x[0] === p && x[3] && dans(x[1])).sort((a, b) => b[3] - a[3] || b[6] - a[6]).slice(0, 6).map(x => prix(x[1], x[3], x[6]));
    $('mn-ventes').replaceChildren(...(gemme ? [bloc('Vendre, prix par SCU', raffine)] : [
      bloc('Vendre brut, prix par SCU', d.bruts.filter(x => x[0] === choix && dans(x[1])).sort((a, b) => b[2] - a[2] || b[3] - a[3]).slice(0, 6).map(x => prix(x[1], x[2], x[3]))),
      bloc('Raffiner, bonus de rendement', d.rendements.filter(x => x[0] === choix && dans(x[1])).sort((a, b) => b[2] - a[2] || b[3] - a[3]).slice(0, 6).map(x => el('div', { className: 'co-prix' }, place(x[1]), el('b', { className: x[2] < 0 ? 'mn-moins' : '' }, brut(`${x[2] > 0 ? '+' : ''}${x[2]} %`)), age(x[3])))),
      bloc('Vendre raffiné, prix par SCU', raffine)]));
    const ou = sol().ou.map(([nom, s, l]) => [nom, s, l.find(x => x[0] === choix)?.[2]]).filter(x => x[2] && (!sys || x[1] === sys)).sort((a, b) => b[2] - a[2]).slice(0, 8);
    $('mn-ou').replaceChildren(...(ou.length ? [el('span', {}, 'Où en trouver :'), ' ', brut(ou.map(([nom, , v]) => `${nom} (${num(v, v < 10 ? 1 : 0, '%')})`).join(', '))] : []), ...(m[4] ? [' ', el('span', {}, 'Présent aussi dans des grottes.')] : []));
  }
  function mettre(x) {
    d = x; const la = !!sol() && !!d.bruts; $('mn-vide').hidden = la; $('mn-la').hidden = !la; if (!la) return;
    const garde = $('mn-lieu').value; $('mn-lieu').replaceChildren(el('option', { value: '' }, 'Choisir un lieu'), ...sol().ou.map(([nom, s], i) => el('option', { value: i, 'data-brut': '' }, `${nom} (${s})`))); $('mn-lieu').value = garde;
    const s = $('mn-systeme').value; $('mn-systeme').replaceChildren(el('option', { value: '' }, 'Tous les systèmes'), ...[...new Set(sol().ou.map(o => o[1]))].map(v => el('option', { value: v, 'data-brut': '' }, v))); $('mn-systeme').value = s;
    $('mn-minerai').replaceChildren(el('option', { value: '' }, 'Choisir un minerai'), ...Object.keys(sol().minerais).sort().map(v => el('option', { value: v, 'data-brut': '' }, v))); if (!sol().minerais[choix]) choix = ''; $('mn-minerai').value = choix;
    $('mn-raffinerie').replaceChildren(...[...new Set(d.rendements.map(x => d.lieux[x[1]][3]))].sort().map(v => el('option', { value: v, 'data-brut': '' })));
    const note = v => brut('●'.repeat(v) + '○'.repeat(Math.max(0, 3 - v))); $('mn-methodes').replaceChildren(...[...d.methodes].sort((a, b) => b[1] - a[1] || a[2] - b[2]).map(m => el('tr', {}, el('th', { scope: 'row' }, brut(m[0])), ...m.slice(1).map(v => el('td', { 'aria-label': `${v} / 3` }, note(v))))));
    ici = ''; maj(etat.trame); reconnaitre(); lieu(); vendre();
  }
  /* Le lieu suit le joueur tant qu'il n'en a pas choisi un autre */
  function maj(t) { if (!sol() || $('mn-la').hidden) return; const p = position(t); if (p === ici) return; ici = p; if (auto) $('mn-lieu').value = p || ''; lieu(); }
  function montrer(quoi) { for (const b of $('co-vues').children) b.setAttribute('aria-pressed', b.dataset.vue === quoi); $('co-vue').hidden = quoi !== 'trajets'; $('mn-vue').hidden = quoi !== 'minage'; $('pl-vue').hidden = quoi !== 'plans'; $('ac-vue').hidden = quoi !== 'achats'; $('commerce').classList.toggle('plans', quoi === 'plans'); $('commerce').classList.toggle('achats', quoi === 'achats'); if (quoi === 'plans' && !$('commerce').hidden) Plans.ouvrir(); if (quoi === 'achats' && !$('commerce').hidden) Achats.ouvrir(); memoire.vueCommerce = quoi; garder(); }
  for (const b of $('co-vues').children) b.onclick = () => montrer(b.dataset.vue);
  $('mn-signature').oninput = reconnaitre; $('mn-lieu').onchange = () => { auto = !$('mn-lieu').value || $('mn-lieu').value === ici; lieu(); }; $('mn-minerai').onchange = e => { choix = memoire.minerai = e.target.value; garder(); vendre(); }; $('mn-systeme').onchange = vendre;
  $('mn-commande').onsubmit = e => { e.preventDefault(); const f = new FormData(e.target), min = (+f.get('h') || 0) * 60 + (+f.get('min') || 0); if (!(min > 0)) { dire('Indiquez la durée affichée par la raffinerie.', true); return; } Jeu.minuterie([f.get('nom').trim() || Langue.tr('Raffinage'), f.get('lieu').trim()].filter(Boolean).join(', '), min); e.target.reset(); dire('Minuterie lancée. Elle est dans le Pupitre et sonnera à la fin.'); };
  montrer(['minage', 'plans', 'achats'].includes(memoire.vueCommerce) ? memoire.vueCommerce : 'trajets');
  return { mettre, maj, montrer, connait: nom => !!sol()?.minerais[nom], aller: nom => { montrer('minage'); choisir(nom); }, _decoder: decoder };
})();
