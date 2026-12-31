'use strict';
const Bio = (() => {
  const calme = matchMedia('(prefers-reduced-motion:reduce)').matches;
  let bpm = 0, vivant = false, pieces = {}, cible = null, formeTenue = '', tourne = false;
  const texte = (id, t) => { t = tr(t); if ($(id).textContent !== t) $(id).textContent = t; };
  const ton = v => v < .25 ? 'critique' : v < .5 ? 'bas' : '';
  const ratio = g => g?.max ? Math.max(0, Math.min(1, g.current / g.max)) : undefined; /* rien : le jeu n'a pas envoyé la valeur */
  const NOMS = { armor_helmet: 'Casque', armor_torso: 'Plastron', armor_arms: 'Bras', armor_legs: 'Jambes', armor_undersuit: 'Combinaison', backpack: 'Sac à dos' };

  function maj(t, equipement) {
    const a = t?.actor, v = a?.vitals, e = a?.state, n = a?.environment, h = e?.location?.hierarchy || [];
    vivant = !!v; bpm = v?.heart_rate || 0;
    const s = ratio(v?.health), ivre = ['', 'Éméché', 'Ivre', 'Surdose'][v?.intoxication_level] || '';
    const etatTxt = !v ? 'Hors ligne' : s === undefined ? ivre || 'Inconnu' : s <= 0 ? 'Inerte' : s < .3 ? 'Critique' : ivre || (s < .75 ? 'Affaibli' : 'Stable');
    texte('b-etat', etatTxt); $('b-etat').className = !v || s === undefined && !ivre ? '' : s < .3 || ivre === 'Surdose' ? 'critique' : s < .75 || ivre ? 'bas' : 'bon';
    texte('b-lieu', h.length ? [h[h.length - 1].display_name, e.location.jurisdiction?.display_name].filter(Boolean).join(', ') : v ? 'Lieu inconnu' : 'Connectez le jeu et entrez dans l\u2019univers');
    texte('b-bpm', num(v?.heart_rate));
    for (const [id, g] of [['b-sante', v?.health], ['b-o2', v?.oxygen], ['b-eau', v?.thirst], ['b-faim', v?.hunger]]) { const r = ratio(g), n = $(id); n.style.setProperty('--v', r ?? 0); if (n.dataset.ton !== ton(r)) n.dataset.ton = ton(r); const b = n.querySelector('b'), x = pct(r); if (b.textContent !== x) b.textContent = x; }
    texte('b-corps', num(v?.body_temperature?.current, 1, '°C')); texte('b-dehors', num(n?.external_temperature, 0, '°C')); texte('b-gravite', num(v?.gravity, 2, 'G'));
    texte('b-air', !n ? '–' : n.breathable_atmosphere ? 'Respirable' : 'Non'); $('b-air').className = n && !n.breathable_atmosphere ? 'non' : ''; texte('b-rad', num(n?.ambient_radiation_rate, 1));
    texte('b-nom', e?.player_name || '');
    tenue(v ? equipement : []); portrait();
    if (!tourne) { tourne = true; requestAnimationFrame(boucle); }
  }

  /* Portrait : votre capture, sinon la photo de l'armure portée ; survoler une pièce montre la sienne */
  let maCapture = null, montree = null;
  function portrait() {
    const nom = p => pieces[p] && Visuels.equipement(pieces[p].nom), survol = cible && nom(cible), id = survol || (!maCapture && (nom('armor_torso') || nom('armor_undersuit') || nom('armor_helmet'))), src = !vivant ? null : id ? Visuels.adresse(id) : maCapture;
    if (src === montree) return; montree = src; const i = $('b-photo'); i.hidden = !src; holo.hidden = !!src; if (src) { i.src = src; i.alt = id ? pieces[survol ? cible : ['armor_torso', 'armor_undersuit', 'armor_helmet'].find(nom)].nom : 'Votre personnage'; } Visuels.crediter($('b-credit'), src && id);
  }
  Visuels.pret(() => { formeTenue = ''; });
  Modeles3D.prendre('@personnage').then(x => { maCapture = x || null; $('b-capture-non').hidden = !x; }).catch(() => {});
  $('b-capture').onclick = () => $('b-fichier').click();
  $('b-fichier').onchange = async e => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; try { const b = await createImageBitmap(f), k = Math.min(1, 1100 / Math.max(b.width, b.height)), c = el('canvas'); c.width = b.width * k; c.height = b.height * k; c.getContext('2d').drawImage(b, 0, 0, c.width, c.height); maCapture = c.toDataURL('image/jpeg', .9); await Modeles3D.garder('@personnage', maCapture); $('b-capture-non').hidden = false; $('b-capture').textContent = 'Changer ma capture'; } catch { $('b-capture').textContent = 'Image illisible, choisir une autre'; } };
  $('b-capture-non').onclick = async () => { await Modeles3D.retirer('@personnage'); maCapture = null; $('b-capture-non').hidden = true; $('b-capture').textContent = 'Mettre ma capture d\u2019écran'; };

  function tenue(liste) {
    const forme = JSON.stringify(liste); if (forme === formeTenue) return; formeTenue = forme;
    pieces = Object.fromEntries(liste.map(p => [p.port, p])); const T = pieces.armor_torso;
    $('b-armure').textContent = T?.nom || pieces.armor_undersuit?.nom || 'Équipement';
    $('b-stats').replaceChildren(...(T ? [T.poids, T.degats && 'Dégâts −' + T.degats, T.temp].filter(Boolean).map(x => el('span', { title: 'Valeur du plastron' }, x)) : [el('em', {}, liste.length ? 'Sans plastron' : 'Aucune pièce lue pour le moment')]));
    const lien = (n, port) => { n.dataset.port = port; n.tabIndex = 0; for (const x of ['mouseenter', 'focus']) n.addEventListener(x, () => cible = port); for (const x of ['mouseleave', 'blur']) n.addEventListener(x, () => cible = null); return n; };
    $('b-pieces').replaceChildren(...Object.entries(NOMS).filter(([p]) => pieces[p]).map(([p, n]) => { const id = Visuels.equipement(pieces[p].nom); return lien(el('div', { className: 'piece' }, el('span', {}, n), el('b', {}, pieces[p].nom), ...(id ? [el('img', { src: Visuels.adresse(id), alt: '', loading: 'lazy' })] : [])), p); }));
    const rang = p => p.startsWith('wep_stocked') ? 0 : p === 'wep_sidearm' ? 1 : p.startsWith('weapon_') ? 2 : 3;
    $('b-armes').replaceChildren(...liste.filter(p => /^(wep_|weapon_|utility|gadget)/.test(p.port)).sort((a, b) => rang(a.port) - rang(b.port)).map(p => lien(el('div', { className: 'arme' }, el('b', {}, p.nom), el('span', {}, ['Arme principale', 'Arme de poing', 'Dernier objet en main', 'Outil'][rang(p.port)])), p.port)));
    const lots = {}; for (const p of liste) if (/^(medpen|oxypen|grenade|throwable|consumable)/.test(p.port)) lots[p.nom] = (lots[p.nom] || 0) + 1;
    $('b-conso').replaceChildren(...Object.entries(lots).map(([n, q]) => el('span', {}, n, el('b', {}, ' ×' + q))));
  }

  /* Tracé cardiaque : forme d'onde dessinée, rythme réel */
  const G = (x, c, l, h) => h * Math.exp(-(((x - c) / l) ** 2)), onde = p => G(p, .18, .035, .14) - G(p, .285, .012, .16) + G(p, .31, .013, 1) - G(p, .335, .014, .3) + G(p, .56, .055, .24);
  let phase = 0, points = [];
  const { prepare, tube, boite, normale } = Trois;
  function ecg(dt) {
    const [g, W, H] = prepare($('b-ecg')); if (!W) return; const pas = 1 / 180;
    for (let r = dt; r > 0; r -= pas) { phase += Math.min(r, pas) * bpm / 60; points.push(vivant && bpm > 1 ? onde(phase % 1) : 0); } points = points.slice(-Math.ceil(W / .55));
    const d = g.createLinearGradient(0, 0, W, 0); d.addColorStop(0, '#ff4d6d00'); d.addColorStop(.5, '#ff4d6d'); d.addColorStop(1, '#ffd0d8'); g.strokeStyle = d; g.lineWidth = 2; g.lineJoin = 'round'; g.shadowColor = '#ff4d6d'; g.shadowBlur = 8;
    g.beginPath(); const X0 = W - 4 - (points.length - 1) * .55; points.forEach((v, i) => g[i ? 'lineTo' : 'moveTo'](X0 + i * .55, H * .72 - v * H * .58)); g.stroke();
    $('b-coeur').style.transform = `scale(${vivant && !calme ? 1 + .2 * Math.max(0, onde(phase % 1)) : 1})`;
  }

  /* Hologramme : volumes empilés en anneaux [y, x, z, rayon x, rayon z] */
  const EP = { 'Légère': 1.05, 'Moyenne': 1.14, 'Lourde': 1.26 };
  const ep = p => pieces[p] ? EP[pieces[p].poids] || 1.08 : 1;
  function modele() {
    const t = ep('armor_torso'), b = ep('armor_arms'), j = ep('armor_legs'), c = ep('armor_helmet'), F = [];
    F.push(...tube('armor_helmet', [[1.53, 0, 0, .055, .06], [1.58, 0, .01, .085, .1], [1.67, 0, .012, .1, .12], [1.76, 0, .005, .095, .115], [1.83, 0, -.005, .05, .06]], c));
    if (pieces.armor_helmet) F.push(...boite('visiere', [0, 1.69, .1 * c + .02], [.075 * c, .032, .022]));
    F.push(...tube('cou', [[1.46, 0, 0, .06, .06], [1.55, 0, 0, .055, .06]]));
    F.push(...tube('armor_torso', [[1.0, 0, 0, .135, .09], [1.12, 0, 0, .14, .095], [1.28, 0, .01, .17, .115], [1.41, 0, 0, .185, .11], [1.49, 0, -.01, .1, .075]], t));
    F.push(...tube('armor_legs', [[.88, 0, 0, .15, .1], [.95, 0, 0, .155, .1], [1.0, 0, 0, .14, .092]], j));
    for (const s of [-1, 1]) {
      F.push(...tube('armor_arms', [[.83, s * .33, .06, .034, .04], [.95, s * .325, .04, .042, .045], [1.12, s * .295, 0, .046, .05], [1.16, s * .29, 0, .052, .054], [1.34, s * .25, -.005, .058, .06], [1.45, s * .225, -.005, .066, .066], [1.49, s * .205, -.005, .035, .04]], b, 9));
      F.push(...tube('mains', [[.74, s * .33, .075, .022, .035], [.83, s * .33, .06, .034, .038]], 1, 8));
      F.push(...tube('armor_legs', [[.12, s * .115, 0, .05, .055], [.3, s * .112, -.01, .062, .068], [.48, s * .105, .005, .06, .064], [.54, s * .1, .012, .068, .072], [.88, s * .082, 0, .085, .095]], j, 10));
      F.push(...tube('bottes', [[0, s * .12, .04, .055, .125], [.05, s * .12, .035, .055, .12], [.13, s * .117, 0, .055, .062]], j, 10));
    }
    if (pieces.backpack) F.push(...boite('backpack', [0, 1.27, -.21 * t], [.15, .2, .08]), ...boite('backpack', [0, 1.04, -.18 * t], [.12, .04, .05]));
    const longues = Object.keys(pieces).filter(p => p.startsWith('wep_stocked')); longues.slice(0, 2).forEach((p, i) => { const z = -(pieces.backpack ? .33 : .18) * t, a = i ? .5 : -.5; F.push(...boite(p, [0, 1.25, z], [.03, .38, .022], a), ...boite(p, [Math.sin(a) * .2, 1.05, z], [.05, .1, .024], a)); });
    if (pieces.wep_sidearm) F.push(...boite('wep_sidearm', [.2 * j, .76, .02], [.018, .08, .045]));
    const main = Object.keys(pieces).find(p => p.startsWith('weapon_attach')); if (main) F.push(...boite(main, [main.endsWith('left') ? -.33 : .33, .77, .17], [.02, .035, .13]));
    return F;
  }
  let angle = .5, saisi = null, faces = null, formeModele = '';
  const holo = $('b-corps3d'); holo.onpointerdown = e => { saisi = e.offsetX; holo.setPointerCapture(e.pointerId); }; holo.onpointermove = e => { if (saisi !== null) { angle += (e.offsetX - saisi) * .012; saisi = e.offsetX; } }; holo.onpointerup = holo.onpointercancel = () => saisi = null;
  const PEAU = new Set(['cou', 'mains', 'bottes']);
  function hologramme(dt, t) {
    if (holo.hidden) return; const [g, W, H] = prepare(holo); if (!W) return; if (saisi === null && !calme) angle += dt * .45;
    if (formeModele !== formeTenue || !faces) { formeModele = formeTenue; faces = modele(); }
    const E = Math.min(H / 2.25, W / 1.05), cx = W / 2, sol = H * .9, sa = Math.sin(angle), ca = Math.cos(angle), P = ([x, y, z]) => { const X = x * ca + z * sa, Z = -x * sa + z * ca, k = 1 + Z * .12; return [cx + X * E * k, sol - y * E * k - Z * E * .1, Z]; };
    for (let i = 3; i > 0; i--) { g.beginPath(); g.ellipse(cx, sol, E * .17 * i, E * .045 * i, 0, 0, 7); g.strokeStyle = i === 3 ? '#59f0ff' : '#59f0ff66'; g.lineWidth = i === 3 ? 2 : 1; g.stroke(); }
    const lueur = g.createLinearGradient(0, sol, 0, sol - E * 1.7); lueur.addColorStop(0, '#59f0ff38'); lueur.addColorStop(1, '#59f0ff00'); g.fillStyle = lueur; g.beginPath(); g.moveTo(cx - E * .51, sol); g.lineTo(cx - E * .42, sol - E * 1.7); g.lineTo(cx + E * .42, sol - E * 1.7); g.lineTo(cx + E * .51, sol); g.fill();
    if (!vivant) return;
    const balai = calme ? -1 : (t / 2600 % 1) * 2;
    faces.map(f => { const q = f.p.map(P); return { f, q, z: q.reduce((s, v) => s + v[2], 0) / q.length, y: f.p.reduce((s, v) => s + v[1], 0) / f.p.length }; }).sort((a, b) => a.z - b.z).forEach(({ f, q, y }) => {
      const n = normale(f.p);
      const lum = .3 + .7 * Math.abs((n[0] * ca + n[2] * sa) * .45 + n[1] * .5 + (-n[0] * sa + n[2] * ca) * .6), porte = !!pieces[f.port], vis = f.port === 'visiere', sur = cible === f.port || (cible === 'armor_helmet' && vis) || (cible === 'armor_undersuit' && (PEAU.has(f.port) || !porte && !vis)), scan = Math.abs(y - balai) < .035;
      const [r, gg, bb] = sur ? [255, 214, 120] : vis ? [255, 190, 90] : porte ? (f.port.startsWith('armor') ? [96, 190, 225] : [176, 130, 255]) : [112, 92, 178], k = lum * (scan ? 1.6 : 1);
      g.beginPath(); q.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](p[0], p[1])); g.closePath(); g.fillStyle = `rgba(${r * k | 0},${gg * k | 0},${bb * k | 0},${porte || vis || sur ? .95 : .72})`; g.fill(); g.strokeStyle = `rgba(${r},${gg},${bb},${scan ? .9 : .3})`; g.lineWidth = .7; g.stroke();
    });
  }
  let avant = 0;
  function boucle(t) { if ($('pilote').hidden) { tourne = false; avant = 0; return; } const dt = avant ? Math.min(.1, (t - avant) / 1000) : 0; avant = t; ecg(dt); hologramme(dt, t); requestAnimationFrame(boucle); }

  if (new URLSearchParams(location.search).has('bio')) { document.body.classList.add('widget'); document.querySelector('[data-ecran=pilote]').click(); }
  return { maj };
})();
