/* Journal de vol, note des atterrissages et réserves restantes. Tout est calculé ici à partir de ce que le jeu affiche déjà, et reste dans ce navigateur. */
const Vol = (() => {
  const lire = (k, d) => { try { return JSON.parse(localStorage[k]) || d; } catch { return d; } }, ecrire = (k, v) => { try { localStorage[k] = JSON.stringify(v); } catch {} };
  const lieu = x => x.e?.location?.hierarchy?.at(-1)?.display_name || '';

  /* ---------- Réserves : temps avant d'être à sec, au rythme des 90 dernières secondes ---------- */
  function reserve() {
    let p = [], reste, cle;
    return (v, c, m) => {
      const d = p.at(-1);
      if (v === undefined || c !== cle || d && (v > d.v + 1e-3 || v > p[0].v || m - d.m > 1e4)) { p = []; reste = undefined; cle = c; } /* plein, autre vaisseau ou coupure : on repart de zéro */
      if (v === undefined || p.length && m - p.at(-1).m < 1000) return reste;
      p.push({ m, v }); while (m - p[0].m > 9e4) p.shift();
      const s = (m - p[0].m) / 1000, use = p[0].v - v, r = use > 1.5e-3 ? v / use * s : Infinity;
      return reste = s >= 15 && r < 4 * 3600 ? r : undefined;
    };
  }
  const suivreH2 = reserve(), suivreO2 = reserve(); let h2, o2;
  const environ = s => s === undefined ? '' : s < 60 ? 'moins d\u2019une minute' : duree(Math.round(s / 60) * 60).replace(/ 0 s$/, '');

  /* ---------- Atterrissage ---------- */
  const NOTES = [['A', 1], ['B', 2.5], ['C', 5]];
  let vues = [], enAir = 0, dernier = lire('atterrissage', null);
  /* Le jeu peut dire « posé » un peu après le contact : on cherche la descente la plus rapide au ras du sol, pas la dernière */
  function noter(x) {
    const bas = Math.min(...vues.filter(e => mesure(e.h)).map(e => e.h)), f = vues.at(-1), pres = vues.filter(e => bas < Infinity ? mesure(e.h) && e.h <= bas + .7 : f.m - e.m < 1000); /* la hauteur en vol et celle du vaisseau posé n'ont pas le même zéro */
    const vz = Math.max(0, ...(pres.length ? pres : [f]).map(e => -e.vz)), choc = Math.max(0, (vues[0].coque ?? 0) - (x.v.health ?? 0)), rentre = x.train === 'RETRACTED';
    return { t: Date.now(), vz, choc, rentre, note: choc > .005 || rentre ? 'D' : NOTES.find(n => vz <= n[1])?.[0] || 'D' };
  }

  /* ---------- Journal ---------- */
  let vol = lire('vol', null), vols = lire('vols', []), vu = Date.now(), qt = '', sauve = 0;
  function clore(plus) {
    if (vol && vol.vu - vol.debut > 2e4) { vols.unshift({ ...vol, ...plus }); vols.length = Math.min(200, vols.length); ecrire('vols', vols); forme = ''; }
    vol = null; ecrire('vol', null);
  }
  /* Appelé à chaque trame. Rend l'atterrissage qui vient d'avoir lieu, s'il y en a un. */
  function suivre(x, evenements) {
    const m = Date.now(), classe = x.v?.class_name, volant = !!x.f && !x.sol && /SPACESHIP|GRAVLEV/.test(x.v.type || 'SPACESHIP'); let pose = null;
    h2 = suivreH2(x.i?.hydrogen_fuel, classe, m); o2 = suivreO2(!x.v && x.vit?.oxygen?.max ? x.vit.oxygen.current / x.vit.oxygen.max : undefined, 'pilote', m);
    if (vol && vol.classe !== classe && x.v || vol && m - vol.vu > 6e5) clore({ fin: 'quitte' });
    if (volant) {
      vol ??= { debut: m, vaisseau: x.v.name || classe, classe, de: lieu(x), sauts: 0, h2: x.i?.hydrogen_fuel }; vol.vu = m; vol.vers = lieu(x) || vol.vers;
      if (qt === 'TRAVELING' && x.qt !== 'TRAVELING') vol.sauts++;
      enAir ||= m; vues.push({ m, h: x.i?.radar_altitude, vz: x.i?.vertical_speed_indicator || 0, coque: x.v.health }); while (m - vues[0].m > 4000) vues.shift();
      if (m - sauve > 5000) { sauve = m; ecrire('vol', vol); }
    } else {
      if (x.sol && x.tireur) clore({ vu: m, vers: lieu(x) || vol?.vers }); /* en tourelle, le jeu ne donne pas la vitesse verticale : pas de note */
      else if (x.sol && vues.length && m - vues.at(-1).m < 3000 && m - enAir > 5000) {
        pose = dernier = noter(x); ecrire('atterrissage', dernier);
        clore({ vu: m, vers: lieu(x) || vol?.vers, note: pose.note, vz: pose.vz, conso: vol?.h2 - x.i?.hydrogen_fuel });
      }
      if (x.v || x.t) { vues = []; enAir = 0; }
    }
    qt = x.qt;
    for (const e of evenements) if (e.t > vu) { vu = e.t; if (e.type?.endsWith('ACTOR_DEAD')) clore({ fin: 'mort' }); }
    return pose;
  }

  /* ---------- Affichage ---------- */
  let forme = '';
  const heure = t => new Date(t).toLocaleString(Langue.region, { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
  function peindre() {
    $('vo-bilan').textContent = vols.length > 1 ? `Vols : ${vols.length}. Temps : ${duree(vols.reduce((s, v) => s + (v.vu - v.debut) / 1000, 0))}. Sauts : ${vols.reduce((s, v) => s + (v.sauts || 0), 0)}.` : '';
    const f = vols.length + '/' + vols[0]?.debut; if (f === forme) return; forme = f; $('vo-export').hidden = $('vo-vider').hidden = !vols.length;
    $('vo-liste').replaceChildren(...(vols.length ? vols.slice(0, 30).map(v => el('div', { className: 'vol' },
      el('b', { className: 'note n' + (v.note || ''), title: v.note ? `Contact à ${num(v.vz, 1, 'm/s')}` : v.fin === 'mort' ? 'Mort en vol' : 'Vaisseau quitté en vol' }, v.note || '–'),
      el('div', {}, el('b', {}, v.vaisseau), el('span', {}, [...new Set([v.de, v.vers].filter(Boolean))].join(' › ') || 'Lieu inconnu')),
      el('div', {}, el('b', {}, duree((v.vu - v.debut) / 1000)), el('span', {}, heure(v.debut))))) : [el('p', { className: 'info' }, 'Votre prochain vol s\u2019inscrira ici : trajet, durée et note d\u2019atterrissage.')]));
  }
  function exporter() {
    const c = v => { v = String(v ?? ''); return `"${(/^[=+\-@]/.test(v) ? "'" + v : v).replace(/"/g, '""')}"`; }, n = v => typeof v === 'number' ? +v.toFixed(3) : '';
    const l = [['debut', 'fin', 'vaisseau', 'depart', 'arrivee', 'duree_s', 'sauts', 'hydrogene_utilise', 'note', 'contact_m_s'], ...vols.map(v => [new Date(v.debut).toISOString(), new Date(v.vu).toISOString(), v.vaisseau, v.de, v.vers, Math.round((v.vu - v.debut) / 1000), v.sauts, n(v.conso), v.note || v.fin, n(v.vz)])];
    const u = URL.createObjectURL(new Blob(['\ufeff' + l.map(r => r.map(c).join(';')).join('\r\n')], { type: 'text/csv' })); el('a', { href: u, download: 'vols.csv' }).click(); setTimeout(() => URL.revokeObjectURL(u), 1000);
  }
  $('vo-export').onclick = exporter;
  $('vo-vider').onclick = e => { const b = e.currentTarget; if (!(+b.dataset.sur > performance.now())) { b.dataset.sur = performance.now() + 3000; b.textContent = 'Confirmer ?'; setTimeout(() => b.textContent = 'Effacer', 3000); return; } b.dataset.sur = 0; b.textContent = 'Effacer'; vols = []; ecrire('vols', vols); peindre(); };
  addEventListener('pagehide', () => { if (vol) ecrire('vol', vol); });
  return { suivre, peindre, environ, h2: () => h2, o2: () => o2, dernier: () => dernier, _vols: () => vols };
})();
