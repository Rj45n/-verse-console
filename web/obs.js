'use strict';
/* Affichage pour OBS : ni pseudo, ni solde, ni lieu, pour ne rien dévoiler à l'antenne */
(() => {
  const $ = i => document.getElementById(i), n = v => Math.round(v).toLocaleString(Langue.region), pct = v => `${Math.round(v * 100)} %`, bon = v => typeof v === 'number' && isFinite(v) && Math.abs(v) < 1e30, cases = new Map();
  const CASES = [['Vitesse', (v, i) => bon(i.speed) ? `${n(i.speed)} m/s` : ''], ['Hauteur sol', (v, i) => bon(i.radar_altitude) && i.radar_altitude < 1e5 ? `${n(i.radar_altitude)} m` : ''], ['Boucliers', v => bon(v.shields?.level) ? pct(v.shields.level) : ''], ['Coque', v => bon(v.health) ? pct(v.health) : ''], ['Hydrogène', (v, i) => bon(i.hydrogen_fuel) ? pct(i.hydrogen_fuel) : '']];
  for (const [nom] of CASES) { const d = document.createElement('div'), s = document.createElement('span'), b = document.createElement('b'); s.textContent = nom; d.append(s, b); $('o-cases').append(d); cases.set(nom, [d, b]); }
  const pose = (e, t) => { if (e.textContent !== t) e.textContent = t; };
  let flux, nouvelle = 0; const joindre = () => { flux?.close(); nouvelle = Date.now(); flux = new EventSource('/api/flux?obs'); flux.onmessage = lire; };
  setInterval(() => { if (Date.now() - nouvelle > 8000) { $('obs').hidden = true; joindre(); } }, 1000);
  function lire(m) {
    nouvelle = Date.now();
    const f = JSON.parse(m.data).trame, v = f?.vehicle?.state; if (f?.turret && v?.flight?.instruments && !v.flight.instruments.hydrogen_fuel) delete v.flight.instruments.hydrogen_fuel; $('obs').hidden = !v; if (!v) return; const i = v.flight?.instruments || {}, a = v.annunciators || {}, vif = k => /MAJOR|FLASHING/.test(a[k] || '');
    pose($('o-nom'), v.name || ''); for (const [nom, f] of CASES) { const [d, b] = cases.get(nom), t = f(v, i); d.hidden = !t; pose(b, t); }
    const al = vif('misl') ? 'Missile en approche' : v.health < .3 ? 'Coque critique' : ''; $('o-alerte').hidden = !al; if ($('o-alerte').dataset.t !== al) { $('o-alerte').dataset.t = al; $('o-alerte').textContent = al; }
  }
  joindre();
})();
