'use strict';
/* Vraies images, prises en jeu par des joueurs et publiées sous licence libre sur le Star Citizen Wiki */
const Visuels = (() => {
  let d = { vaisseaux: {}, equipement: {}, images: {} }, moi = {}; const suite = [], prevenir = () => suite.forEach(f => f());
  /* Photos du joueur : relues à chaque changement de vaisseau, pour que la tablette suive ce qui est ajouté sur le PC */
  const relire = () => fetch('/mes-photos.json').then(r => r.ok ? r.json() : moi).then(x => { if (JSON.stringify(x) !== JSON.stringify(moi)) { moi = x; prevenir(); } }).catch(() => {});
  relire();
  fetch('/visuels.json').then(r => r.ok ? r.json() : d).then(x => { d = x; prevenir(); }).catch(() => {});
  return {
    pret: f => suite.push(f),
    vaisseau: c => { if (!c) return null; const k = d.vaisseaux[c] ? c : Object.keys(d.vaisseaux).filter(x => c.startsWith(x + '_')).sort((a, b) => b.length - a.length)[0]; const l = d.vaisseaux[k], p = moi[c]; return p ? { ...l, Perso: `moi/${c}?${p}` } : l || null; },
    relire, sienne: c => !!moi[c],
    equipement: n => d.equipement[n] || null,
    adresse: id => '/visuel/' + id,
    crediter: (a, id) => { const i = d.images[id]; a.hidden = !i; if (i) { a.textContent = `Photo : ${i[0]}, ${i[1]}`; a.title = i[2]; a.href = 'https://starcitizen.tools/File:' + encodeURIComponent(i[2].replace(/ /g, '_')); } },
  };
})();
