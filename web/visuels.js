'use strict';
/* Vraies images, prises en jeu par des joueurs et publiées sous licence libre sur le Star Citizen Wiki */
const Visuels = (() => {
  let d = { vaisseaux: {}, equipement: {}, images: {} }; const suite = [];
  fetch('/visuels.json').then(r => r.ok ? r.json() : d).then(x => { d = x; suite.forEach(f => f()); }).catch(() => {});
  return {
    pret: f => suite.push(f),
    vaisseau: c => { if (!c) return null; const k = d.vaisseaux[c] ? c : Object.keys(d.vaisseaux).filter(x => c.startsWith(x + '_')).sort((a, b) => b.length - a.length)[0]; return d.vaisseaux[k] || null; },
    equipement: n => d.equipement[n] || null,
    adresse: id => '/visuel/' + id,
    crediter: (a, id) => { const i = d.images[id]; a.hidden = !i; if (i) { a.textContent = `Photo : ${i[0]}, ${i[1]}`; a.title = i[2]; a.href = 'https://starcitizen.tools/File:' + encodeURIComponent(i[2].replace(/ /g, '_')); } },
  };
})();
