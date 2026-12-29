'use strict';
/* Commerce : prix publics d'UEX, calculs faits ici */
const Commerce = (() => {
  let d = null, demande = null, lu = false; const F = $('co-route'), n = v => Math.round(v).toLocaleString(Langue.region), brut = (t, tag = 'span') => el(tag, { 'data-brut': '' }, t);
  const age = t => { const h = (Date.now() / 1000 - t) / 3600; return h < 1 ? 'il y a moins d\u2019une heure' : h < 48 ? `il y a ${Math.floor(h)} h` : `il y a ${Math.floor(h / 24)} jours`; };
  const lieu = i => lieuDe(d.lieux[i]), lieuDe = ([nom, sys, corps, station]) => { const o = Carte.trouverLieu(station, sys.toLowerCase()); return el('span', { className: 'co-lieu' }, o ? el('button', { className: 'lien', title: 'Voir sur la carte', onclick: () => { Carte.montrer(o.nom, o.sys); onglets.find(b => b.dataset.ecran === 'carte').click(); } }, brut(nom)) : brut(nom, 'b'), brut([corps, sys].filter(Boolean).join(', '), 'small')); };
  async function charger(corps) {
    const b = $('co-maj'); b.disabled = true; let r; try { r = await appel('/api/prix', corps); } catch { r = { erreur: 1 }; } b.disabled = false;
    if (r.t) d = r; if (r.erreur) dire('UEX ne répond pas. Réessayez plus tard.', true); peindre();
  }
  function peindre() {
    const la = !!d?.t; if (la) Minage.mettre(d); $('co-vide').hidden = la; $('co-la').hidden = !la; $('co-maj').textContent = la ? 'Actualiser les prix' : 'Télécharger les prix'; $('co-age').textContent = la ? `Prix téléchargés ${age(d.t)}` : ''; if (!la) return;
    const s = F.sys.value; F.sys.replaceChildren(el('option', { value: '' }, 'Tous les systèmes'), ...[...new Set(d.lieux.map(l => l[1]))].sort().map(x => el('option', { value: x, 'data-brut': '' }, x))); F.sys.value = s;
    $('co-produits').replaceChildren(...[...d.produits].sort().map(p => el('option', { value: p, 'data-brut': '' }))); trajets(); chercher();
  }
  /* Bénéfice = quantité × (vente - achat) ; la quantité est limitée par la soute, le budget et le stock relevé */
  function calculer(soute, budget, sys, meme) {
    const achats = new Map(), r = [];
    for (const p of d.prix) if (p[2] && (!sys || d.lieux[p[1]][1] === sys)) (achats.get(p[0]) || achats.set(p[0], []).get(p[0])).push(p);
    const meilleurs = new Map();
    for (const v of d.prix) if (v[3]) for (const a of achats.get(v[0]) || []) {
      if (meme && d.lieux[a[1]][1] !== d.lieux[v[1]][1]) continue; const q = Math.floor(Math.min(soute, budget ? budget / a[2] : Infinity, a[4] || Infinity)), gain = q * (v[3] - a[2]); if (gain <= 0) continue;
      const k = a[0] + ':' + a[1], m = meilleurs.get(k); if (!m || gain > m.gain) meilleurs.set(k, { a, v, q, gain });
    }
    r.push(...meilleurs.values()); return r.sort((x, y) => y.gain - x.gain).slice(0, 20);
  }
  function trajets() {
    if (!d) return; const soute = Math.max(1, +F.soute.value || 1), l = calculer(soute, +F.budget.value || 0, F.sys.value, F.meme.checked); memoire.commerce = { soute, budget: +F.budget.value || 0 };
    $('co-trajets').replaceChildren(...(l.length ? l.map(({ a, v, q, gain }) => el('div', { className: 'co-trajet' }, el('div', { className: 'co-tete' }, brut(d.produits[a[0]], 'strong'), el('b', {}, brut(`+${n(gain)} aUEC`))),
      el('div', { className: 'co-deux' }, el('div', {}, el('span', { className: 'info' }, 'Acheter'), lieu(a[1]), brut(`${n(q)} SCU × ${n(a[2])} = ${n(q * a[2])} aUEC`), el('small', {}, a[4] ? `Stock relevé : ${n(a[4])} SCU` : 'Stock inconnu')), el('div', {}, el('span', { className: 'info' }, 'Vendre'), lieu(v[1]), brut(`${n(v[3])} aUEC / SCU`), el('small', {}, age(Math.min(a[6], v[6]))))))) : [el('p', { className: 'info' }, 'Aucun trajet rentable avec ces réglages.')]));
  }
  function chercher() {
    if (!d) return; const c = $('co-produit').value.trim().toLowerCase(), i = d.produits.findIndex(p => p.toLowerCase() === c), s = F.sys.value;
    const liste = (titre, k, sens) => { const l = d.prix.filter(p => p[0] === i && p[k] && (!s || d.lieux[p[1]][1] === s)).sort((a, b) => sens * (a[k] - b[k])).slice(0, 12); return el('div', {}, el('h2', {}, titre), ...(l.length ? l.map(p => el('div', { className: 'co-prix' }, lieu(p[1]), el('b', {}, brut(`${n(p[k])} aUEC`)), el('small', {}, age(p[6])))) : [el('p', { className: 'info' }, 'Aucun relevé.')])); };
    $('co-resultat').replaceChildren(...(i < 0 ? [] : [liste('Où vendre', 3, -1), liste('Où acheter', 2, 1)]));
  }
  if (memoire.commerce) { F.soute.value = memoire.commerce.soute; F.budget.value = memoire.commerce.budget || ''; }
  F.onsubmit = ev => ev.preventDefault(); F.oninput = () => { trajets(); chercher(); garder(); }; $('co-produit').oninput = chercher; $('co-maj').onclick = () => charger({});
  return { lieu, lieuDe, age, ouvrir: () => demande ||= Promise.resolve(charger()).finally(() => { lu = true; }), lu: () => lu, telecharger: () => charger({}), pret: () => !!d?.t,
    /* Pour le mode de jeu : les meilleurs trajets et les meilleures ventes du système où l'on est */
    trajets: sys => !d?.t ? [] : calculer(Math.max(1, +F.soute.value || 1), +F.budget.value || 0, d.lieux.find(l => l[1].toLowerCase() === sys)?.[1] || '', !!sys).slice(0, 3).map(({ a, v, q, gain }) => [d.produits[a[0]], a[1], v[1], q, gain]),
    ventes: (nom, sys) => { const i = d?.t ? d.produits.indexOf(nom) : -1; return i < 0 ? [] : d.prix.filter(p => p[0] === i && p[3] && (!sys || d.lieux[p[1]][1].toLowerCase() === sys)).sort((a, b) => b[3] - a[3]).slice(0, 3); }, _calculer: calculer, _mettre: x => { d = x; peindre(); } };
})();
