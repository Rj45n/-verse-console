'use strict';
const $ = id => document.getElementById(id);
const el = (tag, attrs = {}, ...enfants) => { const e = document.createElement(tag); for (const [k, v] of Object.entries(attrs)) k.startsWith('on') ? e.addEventListener(k.slice(2), v) : k in e ? e[k] = v : e.setAttribute(k, v); e.append(...enfants); return e; };
const nf = d => new Intl.NumberFormat(Langue.region, { minimumFractionDigits: d, maximumFractionDigits: d });
const F = [nf(0), nf(1), nf(2)];
/* Le jeu envoie le plus grand nombre possible (3,4e38) quand une mesure n'existe pas, par exemple la hauteur sol dans l'espace */
const mesure = v => v !== undefined && v !== null && Math.abs(+v) < 1e30;
const num = (v, d = 0, u = '') => !mesure(v) ? '–' : F[d].format(+(+v).toFixed(d) || 0) + (u && ' ' + u);
const pct = v => v === undefined ? '–' : num(v * 100, 0, '%');
const fin = (v, p) => (v || '').replace(p, '');
async function appel(url, corps) {
  const r = await fetch(url, { method: corps ? 'POST' : 'GET', headers: { 'X-Console': '1', ...(corps && { 'Content-Type': 'application/json' }) }, body: corps && JSON.stringify(corps) });
  return r.json();
}
/* Journal technique, sur ce PC : erreurs de la page et commandes sans effet */
const tracer = texte => { fetch('/api/trace', { method: 'POST', headers: { 'X-Console': '1', 'Content-Type': 'application/json' }, body: JSON.stringify({ texte: String(texte).slice(0, 400) }) }).catch(() => {}); };
addEventListener('error', e => { if (e.message) tracer(`erreur page : ${e.message} (${(e.filename || '').split('/').pop()}:${e.lineno})`); });
addEventListener('unhandledrejection', e => tracer(`erreur page : ${e.reason?.message || e.reason}`));
let memoire = {}; try { memoire = JSON.parse(localStorage.console || '{}'); } catch {}
const garder = () => { try { localStorage.console = JSON.stringify(memoire); } catch {} };
/* Longue liste déroulante : un appui ouvre une barre de recherche au-dessus des choix. Le <select> reste la source, tout le code qui le lit ne change pas.
   ranger(valeur) peut donner [ordre, détail] pour trier les choix, par exemple du plus proche au plus loin. */
function avecRecherche(liste, ranger) {
  const simple = t => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(), bouton = el('button', { type: 'button', className: 'ch-ouvrir', 'aria-haspopup': 'listbox', 'aria-expanded': 'false' }), boite = el('span', { className: 'cherche' });
  liste.replaceWith(boite); boite.append(liste, bouton); liste.tabIndex = -1; bouton.setAttribute('aria-label', liste.getAttribute('aria-label') || liste.closest('label')?.firstChild.textContent.trim() || 'Choisir…'); let panneau = null;
  const fermer = rendre => { if (!panneau) return; panneau.remove(); panneau = null; bouton.setAttribute('aria-expanded', 'false'); removeEventListener('pointerdown', dehors, true); if (rendre) bouton.focus(); }, dehors = e => { if (!boite.contains(e.target)) fermer(); };
  function ouvrir() {
    const choix = [...liste.options].map(o => { const r = o.value !== '' && ranger?.(o.value); return { v: o.value, t: o.textContent, brut: o.hasAttribute('data-brut'), ordre: o.value === '' ? -1 : r ? r[0] : 0, detail: r ? r[1] : '' }; }).sort((a, b) => a.ordre < b.ordre ? -1 : a.ordre > b.ordre ? 1 : 0);
    const champ = el('input', { type: 'search', autocomplete: 'off', placeholder: 'Rechercher', 'aria-label': 'Rechercher' }), corps = el('div', { className: 'ch-liste', role: 'listbox' }); let vus = [];
    const prendre = v => { liste.value = v; fermer(true); for (const n of ['input', 'change']) liste.dispatchEvent(new Event(n, { bubbles: true })); };
    const viser = k => { corps.querySelector('.vise')?.classList.remove('vise'); const b = vus[Math.max(0, Math.min(vus.length - 1, k))]; b?.classList.add('vise'); b?.scrollIntoView({ block: 'nearest' }); };
    const montrer = () => {
      const q = simple(champ.value.trim()); vus = choix.filter(c => q ? c.v !== '' && simple(c.t).includes(q) : true).map(c => el('button', { type: 'button', role: 'option', 'aria-selected': c.v === liste.value, onclick: () => prendre(c.v) }, el('span', c.brut ? { 'data-brut': '' } : {}, c.t), el('small', {}, c.detail)));
      corps.replaceChildren(...(vus.length ? vus : [el('p', { className: 'info' }, 'Aucun résultat.')])); viser(q ? 0 : vus.findIndex(b => b.getAttribute('aria-selected') === 'true'));
    };
    champ.oninput = e => { e.stopPropagation(); montrer(); };
    champ.onkeydown = e => { const k = vus.findIndex(b => b.classList.contains('vise')); if (e.key === 'ArrowDown') viser(k + 1); else if (e.key === 'ArrowUp') viser(k - 1); else if (e.key === 'Enter') vus[k]?.click(); else if (e.key === 'Escape') fermer(true); else return; e.preventDefault(); e.stopPropagation(); };
    /* La boîte vit souvent dans un <label> : sans cela, un appui dans le panneau rouvrirait la liste */
    panneau = el('span', { className: 'ch-panneau', onclick: e => { e.preventDefault(); e.stopPropagation(); }, onchange: e => e.stopPropagation() }, champ, corps); boite.append(panneau); bouton.setAttribute('aria-expanded', 'true'); montrer(); champ.focus({ preventScroll: true }); panneau.scrollIntoView({ block: 'nearest' }); addEventListener('pointerdown', dehors, true);
  }
  bouton.onclick = e => { e.preventDefault(); e.stopPropagation(); panneau ? fermer(true) : ouvrir(); }; return boite;
}

/* Teinte selon le constructeur du vaisseau piloté */
const TEINTES = { RSI: '#5cc8ff', DRAK: '#ffad33', ANVL: '#a5d86e', AEGS: '#66e0bd', ORIG: '#f0e3c4', CRUS: '#4fdde8', MISC: '#d3dc62', ARGO: '#ffd23f', CNOU: '#ff8b66', ESPR: '#ff7676', XIAN: '#74e8a0', XNAA: '#74e8a0', BANU: '#e89bff', VNCL: '#ff8a5c', MRAI: '#7fb5ff', TMBL: '#d8c08c', GAMA: '#c7a6ff', KRIG: '#e6a07a', GRIN: '#f2b04b' };

const MODES = { NAVIGATION: 'Navigation', SCM: 'SCM', STEALTH: 'Furtif' };
const DEPLOI = { RETRACTED: 'Rentré', DEPLOYING: 'Sortie en cours', DEPLOYED: 'Sorti', RETRACTING: 'Rentrée en cours' };
const QT = { OFF: 'Éteint', IDLE: 'Prêt', ALIGNING: 'Alignement', TRAVELING: 'En voyage', COOLDOWN: 'Refroidissement' };
const LOCO = { ON_FOOT: 'À pied', EVA: 'En EVA', SEATED: 'Assis' };
const ROLE = { PILOT: 'Pilote', GUNNER: 'Artilleur', CREW: 'Équipage' };
const OPER = { INACTIVE: 'Inactif', FLIGHT: 'Vol', COMBAT: 'Combat', TURRET: 'Tourelle', MISSILE: 'Missiles', SCANNING: 'Scan', MINING: 'Minage', QUANTUM_NAVIGATION: 'Quantum', REFUEL: 'Ravitaillement', SALVAGE: 'Récupération' };
const PARTIE = { FRONT_END: 'Menu principal', LOADING: 'Chargement', IN_GAME: 'En jeu' };
const EVT = { ACTOR_SPAWN: 'Apparition', ACTOR_DEAD: 'Mort', ACTOR_ENTER_SEAT: 'Installation à un siège', ACTOR_LEAVE_SEAT: 'Siège quitté', ACTOR_RESPAWN: 'Réapparition', ACTOR_DOWNED: 'Neutralisé' };
const VOL = { ifcs_coupled: 'Couplé', ifcs_esp: 'ESP', ifcs_gravity_compensation: 'Comp. gravité', ifcs_wind_compensation: 'Comp. vent', ifcs_g_safe: 'G-Safe', ifcs_cruise_mode: 'Croisière', ifcs_speed_limiter: 'Limiteur', ifcs_proximity_assist: 'Proximité', ifcs_proximity_assist_landing: 'Prox. atterrissage', ifcs_stability: 'Stabilité', ifcs_core: 'IFCS', ifcs_command_behaviour: 'Maintien assiette' };
const ENERGIE = { powerplants: 'Réacteurs', engines: 'Moteurs', weapons: 'Armes', shield_generators: 'Boucliers', shield_emitters: 'Émetteurs', coolers: 'Refroidissement', life_support: 'Survie', sensors: 'Capteurs', gravity_generators: 'Gravité' };
const ARMES = { gimbals_locked: 'Cardans bloqués', staggered_fire: 'Tir alterné', precision_lines: 'Lignes de visée', magnified_ui: 'Loupe', use_lag_pips: 'Pips décalés', use_single_pips: 'Pip unique', use_fading_pips: 'Pips estompés', fallback_convergence_distance: 'Convergence par défaut' };
const VOYANTS = { pwr: 'PWR', wpn: 'WPN', thr: 'THR', shld: 'SHLD', cool: 'COOL', qdrv: 'QDRV', radr: 'RADR', prox: 'PROX', hit: 'HIT', misl: 'MISL' };

const SYSTEMES = { pwr: 'Alimentation', wpn: 'Armes', thr: 'Propulseurs', shld: 'Boucliers', cool: 'Refroidissement', qdrv: 'Moteur quantum', radr: 'Radar' };

/* Une option affichée -> la commande du jeu qui l'inverse. Rien ne part sans un clic. */
const BASCULES = { ifcs_coupled: 'v_ifcs_vector_decoupling_toggle', ifcs_esp: 'v_ifcs_toggle_esp', ifcs_gravity_compensation: 'v_ifcs_gravity_compensation_toggle', ifcs_wind_compensation: 'v_ifcs_wind_compensation_toggle', ifcs_g_safe: 'v_ifcs_toggle_gforce_safety', ifcs_speed_limiter: 'v_ifcs_speed_limiter_toggle', ifcs_proximity_assist: 'v_ifcs_proximity_assist_toggle', ifcs_stability: 'v_ifcs_stability_toggle', ifcs_core: 'v_ifcs_core_toggle', ifcs_command_behaviour: 'v_ifcs_command_toggle',
  powerplants: 'v_power_toggle', engines: 'v_power_toggle_thrusters', weapons: 'v_power_toggle_weapons', shield_generators: 'v_power_toggle_shields',
  gimbals_locked: 'v_weapon_gimbals_state_toggle', staggered_fire: 'v_weapon_staggered_fire_toggle', precision_lines: 'v_weapon_pip_prec_line_toggle', magnified_ui: 'v_weapon_ui_scale_toggle', use_lag_pips: 'v_weapon_pip_toggle_lead_lag', use_single_pips: 'v_weapon_pip_combination_type_toggle', use_fading_pips: 'v_weapon_pip_fade_toggle',
  mode: 'v_master_mode_cycle', train: 'v_toggle_landing_system', vtol: 'v_vtol_toggle', portes: 'v_toggle_all_doors', verrous: 'v_toggle_all_doorlocks', feux: 'v_lights' };
/* Couper ceux-ci en vol fait perdre le contrôle : un second clic est demandé */
const PRUDENCE = new Set(['powerplants', 'engines', 'ifcs_core']);
/* Commandes explicites quand le jeu en a : [activer, couper]. Plus sûres qu'une bascule pour remettre une option. */
/* Le découplage n'y est pas : le jeu répond OK à v_ifcs_vector_decoupling_on sans rien faire, seule la bascule agit (constaté le 27/12/2026) */
const EXPLICITES = { v_ifcs_toggle_gforce_safety: ['v_ifcs_gsafe_on', 'v_ifcs_gsafe_off'], v_power_toggle: ['v_power_set_on', 'v_power_set_off'],
  v_weapon_gimbals_state_toggle: ['v_weapon_gimbals_state_set_locked', 'v_weapon_gimbals_state_set_unlocked'], v_weapon_pip_toggle_lead_lag: ['v_weapon_pip_set_lag', 'v_weapon_pip_set_lead'], v_weapon_pip_combination_type_toggle: ['v_weapon_pip_combination_type_set_single', 'v_weapon_pip_combination_type_set_combined_weapon_group'] };
for (const n of ['ifcs_gravity_compensation', 'ifcs_wind_compensation', 'ifcs_speed_limiter', 'ifcs_proximity_assist', 'ifcs_stability', 'ifcs_core', 'ifcs_command', 'weapon_staggered_fire', 'weapon_pip_prec_line', 'weapon_ui_scale', 'weapon_pip_fade', 'flight_advanced_hud']) EXPLICITES[`v_${n}_toggle`] = [`v_${n}_on`, `v_${n}_off`];
for (const n of ['thrusters', 'weapons', 'shields']) EXPLICITES[`v_power_toggle_${n}`] = [`v_power_set_${n}_on`, `v_power_set_${n}_off`];
const sansEffet = new Set(), action = n => actions.find(a => a.action_name === n);
/* Si la commande explicite n'a rien changé, le clic suivant essaie la bascule */
const SECOURS = { v_light_amplification_toggle: ['v_light_amplification_on', 'v_light_amplification_off'] }; /* dans l'autre sens : la bascule marche d'habitude */
const viser = (bascule, actif) => (sansEffet.has(bascule) && SECOURS[bascule] && action(SECOURS[bascule][actif ? 1 : 0])) || (!sansEffet.has(bascule) && EXPLICITES[bascule] && action(EXPLICITES[bascule][actif ? 1 : 0])) || action(bascule);
const etatOption = k => { const t = etat.trame, v = t?.vehicle?.state, o = [v?.flight?.settings, v?.power, t?.weapons?.settings].find(o => o && k in o)?.[k]; return typeof o === 'object' ? o.active : o; };
const commande = k => BASCULES[k] && action(BASCULES[k]);
let minuteur = 0;
const dire = (m, non) => { const r = $('retour'); r.textContent = m; r.className = non ? 'non la' : 'la'; clearTimeout(minuteur); minuteur = setTimeout(() => r.className = '', non ? 7000 : 3500); };
async function inverser(e, k, nom, actif) {
  const b = e.currentTarget, a = commande(k) && viser(BASCULES[k], actif); if (!a || b.disabled) return;
  if (actif && PRUDENCE.has(k) && !(+b.dataset.sur > performance.now())) { b.dataset.sur = performance.now() + 3000; dire(`Couper « ${nom} » ? Cliquez à nouveau pour confirmer.`, true); return; }
  b.dataset.sur = 0; const t = await tirer(a, b); b.title = `${nom} : cliquer pour changer`; dire(t === 'Envoyée' ? `${nom} : commande envoyée` : `${nom} : ${t}`, t !== 'Envoyée');
  if (t === 'Envoyée' && etatOption(k) !== undefined) setTimeout(() => {
    if (!!etatOption(k) !== !!actif) return; /* on garde en mémoire la commande qui a marché */
    tracer(`sans effet : ${a.action_name}`);
    sansEffet.has(BASCULES[k]) ? sansEffet.delete(BASCULES[k]) : sansEffet.add(BASCULES[k]); dire(`${nom} : le jeu n\u2019a rien changé. Réessayez, ou vérifiez le mode du vaisseau.`, true);
  }, 1500);
}

/* Anneau central */
const NS = 'http://www.w3.org/2000/svg';
const s = (tag, a = {}, txt) => { const e = document.createElementNS(NS, tag); for (const k in a) e.setAttribute(k, a[k]); if (txt !== undefined) e.textContent = txt; return e; };
const pt = (r, deg) => { const a = (deg - 90) * Math.PI / 180; return [300 + r * Math.cos(a), 300 + r * Math.sin(a)]; };
const arc = (r, a, b) => { const [x, y] = pt(r, a), [u, v] = pt(r, b); return `M${x} ${y}A${r} ${r} 0 ${b - a > 180 ? 1 : 0} 1 ${u} ${v}`; };
const svg = $('anneau'), compas = s('g'), arcs = s('g'), centre = s('g');
for (let d = 0; d < 360; d += 5) { const [x, y] = pt(284, d), [u, v] = pt(d % 30 ? (d % 10 ? 278 : 273) : 266, d); compas.append(s('path', { d: `M${x} ${y}L${u} ${v}`, stroke: d % 30 ? 'var(--trait)' : 'var(--t)', 'stroke-width': 2 })); }
for (let d = 0; d < 360; d += 30) { const [x, y] = pt(250, d); compas.append(s('text', { x, y, 'text-anchor': 'middle', 'dominant-baseline': 'central', 'font-size': d % 90 ? 15 : 23, transform: `rotate(${d} ${x} ${y})`, class: d % 90 ? 'd' : '' }, { 0: 'N', 90: Langue.code === 'de' ? 'O' : 'E', 180: 'S', 270: { en: 'W', de: 'W' }[Langue.code] || 'O' }[d] || String(d))); }
const curseur = s('path', { d: 'M300 22 289 4H311Z', fill: 'var(--texte)' });
const coque = s('path', { d: 'M300 208 312 262 324 296 372 338 372 354 326 344 318 372 300 362 282 372 274 344 228 354 228 338 276 296 288 262Z', fill: 'color-mix(in oklab,var(--t) 24%,transparent)', stroke: 'var(--t)', 'stroke-width': 2.5, 'stroke-linejoin': 'round' });
const gros = s('text', { x: 300, y: 418, 'text-anchor': 'middle', 'font-size': 27, 'font-weight': 600 }), petit = s('text', { x: 300, y: 440, 'text-anchor': 'middle', 'font-size': 15, class: 'd' });
centre.append(coque, gros, petit); svg.append(compas, curseur, arcs, centre);
let formeArcs = '';
const couleur = v => v < .25 ? 'var(--danger)' : v < .5 ? 'var(--alerte)' : 'var(--t)';
function dessinerArcs(liste) {
  const cle = liste.map(a => a.nom).join();
  if (cle !== formeArcs) {
    formeArcs = cle; arcs.replaceChildren();
    const plans = { 1: [[0, 176]], 2: [[0, 84], [180, 84]], 4: [[0, 39], [180, 39], [270, 39], [90, 39]] }[liste.length] || [];
    plans.forEach(([c, demi]) => {
      const d = arc(216, c - demi, c + demi), [x, y] = pt(188, c);
      arcs.append(s('path', { d, fill: 'none', stroke: 'var(--verre)', 'stroke-width': 17 }), s('path', { d, fill: 'none', 'stroke-width': 17, pathLength: 100, class: 'plein' }),
        s('text', { x, y, 'text-anchor': 'middle', 'dominant-baseline': 'central', 'font-size': 16, class: 'val' }));
    });
  }
  const pleins = arcs.querySelectorAll('.plein'), vals = arcs.querySelectorAll('.val');
  liste.forEach((a, i) => { if (!pleins[i]) return; const v = Math.max(0, Math.min(1, a.v || 0)); pleins[i].setAttribute('stroke-dasharray', `${v * 100} 200`); pleins[i].setAttribute('stroke', couleur(v)); vals[i].textContent = a.txt; });
}

/* Blocs : la structure n'est reconstruite que si elle change, les valeurs à chaque trame */
const cacheBlocs = new Map();
function blocs(hote, liste) {
  liste = liste.filter(b => b && b.rang.length);
  const forme = liste.map(b => b.titre + b.rang.map(r => r.t + r.nom + (r.cle && commande(r.cle) ? '!' : '') + (r.liste ? r.liste.map(x => x[0] + (commande(x[2]) ? '!' : '')) : '')).join()).join('|');
  let c = cacheBlocs.get(hote);
  if (!c || c.forme !== forme) {
    c = { forme, noeuds: [] };
    $(hote).replaceChildren(...liste.map(b => el('div', { className: 'bloc' }, el('h2', {}, b.titre), ...b.rang.map(r => {
      let n;
      if (r.t === 'i') n = el('div', { className: 'inter' }, ...r.liste.map(x => { if (!commande(x[2])) return el('span', {}, x[0]); const b = el('button', { className: 'cliq', onclick: e => inverser(e, x[2], x[0], b.getAttribute('aria-pressed') === 'true') }, x[0]); return b; }));
      else { const v = el('b'); n = r.t === 'j' ? el('div', { className: 'jauge' }, el('div', {}, el('span', {}, r.nom), v), el('i')) : el('div', { className: 'ligne' }, el('span', {}, r.nom), r.cle && commande(r.cle) ? el('button', { className: 'cliq', title: `${r.nom} : cliquer pour changer`, onclick: e => inverser(e, r.cle, r.nom, false) }, v) : v); }
      c.noeuds.push(n); return n;
    }))));
    cacheBlocs.set(hote, c);
  }
  let i = 0;
  for (const b of liste) for (const r of b.rang) {
    const n = c.noeuds[i++];
    if (r.t === 'i') r.liste.forEach((x, k) => { const e = n.children[k]; const c = x[1] === null ? 'nd' : x[1] ? 'on' : ''; if (e._c === c) return; e._c = c; const clic = e.tagName === 'BUTTON'; e.className = (clic ? 'cliq ' : '') + c; if (clic) e.setAttribute('aria-pressed', !!x[1]); e.title = (x[1] === null ? 'Indisponible' : x[1] ? 'Actif' : 'Inactif') + (clic ? ', cliquer pour changer' : ', non modifiable d\u2019ici'); });
    else { const v = n.querySelector('b'); const x = tr(r.txt); if (v.textContent !== x) v.textContent = x; if (r.t === 'j') { const g = n.querySelector('i'); g.style.setProperty('--v', Math.max(0, Math.min(1, r.v || 0))); g.style.setProperty('--n', r.haut ? 'var(--t)' : couleur(r.v)); } }
  }
}
const L = (nom, txt, cle) => ({ t: 'l', nom, txt: String(txt), cle });
const J = (nom, v, txt, haut) => ({ t: 'j', nom, v, txt: txt ?? pct(v), haut });
/* Une valeur que le jeu n'envoie pas s'affiche « – », jamais 0 % */
const jg = (nom, g, d = 0) => g?.max ? J(nom, g.current / g.max, g.max > 1 ? `${num(g.current, d)} / ${num(g.max, d)}` : undefined) : J(nom, 0, '–');
const duree = x => { if (!mesure(x)) return '–'; x = Math.max(0, Math.round(x)); const h = Math.floor(x / 3600), m = Math.floor(x % 3600 / 60); return h ? `${h} h ${m} min` : m ? `${m} min ${x % 60} s` : `${x} s`; };
const dist = m => !mesure(m) ? '–' : Math.abs(m) >= 1e9 ? num(m / 1e9, 2, 'Gm') : Math.abs(m) >= 1e6 ? num(m / 1e6, 1, 'Mm') : Math.abs(m) >= 1e4 ? num(m / 1e3, 1, 'km') : num(m, 0, 'm');

$('alarmes').append(...Object.entries(VOYANTS).map(([k, n]) => el('span', { id: 'a-' + k }, n)));

/* Teinte et titre : à jour sur tous les écrans */
function entete(t) {
  const v = t?.vehicle?.state, e = t?.actor?.state;
  document.documentElement.style.setProperty('--t', TEINTES[(v?.class_name || '').split('_')[0].toUpperCase()] || TEINTES.RSI);
  const terre = !v && Jeu.terrestre(t); $('titre').textContent = v?.name || terre || (e ? e.player_name || 'Pilote' : 'Console de bord');
  $('soustitre').textContent = !t ? 'En attente du jeu' : v ? [v.manufacturer, e?.player_name].filter(Boolean).join(', ') : terre ? 'Au volant' : e ? LOCO[fin(e.locomotion, 'ACTOR_LOCOMOTION_STATE_')] || 'Hors véhicule' : PARTIE[fin(t.game?.state, 'GAME_STATE_')] || 'Connecté';
}
/* Réglages d'armes et contre-mesures, disposés comme dans le viseur du jeu */
const VISEUR = [[236, 86, 'start'], [236, 102, 'start'], [364, 86, 'end'], [364, 102, 'end'], [232, 470, 'middle'], [368, 470, 'middle']].map(([x, y, a]) => { const e = document.createElementNS('http://www.w3.org/2000/svg', 'text'); for (const [k, z] of Object.entries({ x, y, 'text-anchor': a, 'font-size': 14, fill: '#e6f2ff' })) e.setAttribute(k, z); $('anneau').append(e); return e; });
function viseur(w) {
  const s = w?.settings, n = k => w?.countermeasures?.find(c => c.type.endsWith(k))?.amount, l = n('DECOY'), p = n('NOISE');
  [s && 'Cardan', s && 'Groupe', s && (s.gimbals_locked ? 'Fixe' : 'Libre'), s && (s.staggered_fire ? 'Alterné' : 'Combiné'), l !== undefined && 'Leurres ' + num(l), p !== undefined && 'Paillettes ' + num(p)].forEach((x, k) => { VISEUR[k].textContent = x || ''; });
}
function cockpit(t, evenements) {
  const v = t?.vehicle?.state, vol = v?.flight, i = vol?.instruments, a = t?.actor, e = a?.state, vit = a?.vitals, env = a?.environment, w = t?.weapons, q = v?.quantum_travel, dbg = t?.game?.debug;
  const taille = v && Vaisseau.dims(v.class_name), an = v?.annunciators; $('alarmes').hidden = !an;
  if (an) for (const k in VOYANTS) { const st = fin(an[k], 'ANNUNCIATOR_STATE_'); $('a-' + k).className = st === 'NOMINAL' ? 'ok' : st.startsWith('MINOR') ? 'mineur' : st.startsWith('MAJOR') ? 'majeur' : 'off'; if (st.endsWith('FLASHING')) $('a-' + k).classList.add('clignote'); }

  compas.style.visibility = curseur.style.visibility = i ? '' : 'hidden';
  const sol = !v && Jeu.classeSol(t); /* véhicule terrestre : le jeu ne donne que son nom, sa photo suffit à l'afficher */
  coque.style.display = 'none'; Vaisseau.maj(v || (sol ? { class_name: sol, name: Jeu.terrestre(t), type: 'VEHICLE_TYPE_GROUND' } : null), w);
  viseur(w);
  if (i) compas.setAttribute('transform', `rotate(${-(i.heading || 0)} 300 300)`);
  gros.setAttribute('y', v || sol ? 526 : 304); gros.setAttribute('font-size', v || sol ? 17 : 54); petit.setAttribute('y', v || sol ? 543 : 334);
  if (v) {
    dessinerArcs([]);
    coque.setAttribute('stroke', v.health === undefined ? 'var(--t)' : couleur(v.health));
    gros.textContent = [v.health !== undefined && 'Coque ' + pct(v.health), i && mesure(i.heading) && 'Cap ' + num(i.heading, 0) + '°'].filter(Boolean).join('\u2003'); petit.textContent = '';
  } else if (sol) {
    dessinerArcs([]); gros.textContent = 'Au volant'; petit.textContent = 'État du véhicule non transmis par le jeu';
  } else if (vit) {
    dessinerArcs([['Santé', vit.health], ['O₂ sang', vit.oxygen], ['Satiété', vit.hunger], ['Hydratation', vit.thirst]].map(([nom, g]) => ({ nom, v: g?.max ? g.current / g.max : 0, txt: g?.max ? nom : `${tr(nom)} –` })));
    gros.textContent = num(vit.heart_rate); petit.textContent = 'battements par minute';
  } else { dessinerArcs([]); gros.textContent = t ? 'Connecté' : 'Hors ligne'; petit.textContent = t ? 'Entrez dans l\u2019univers pour voir vos données' : 'Connectez le jeu pour commencer'; }

  $('v-g').textContent = i ? num(i.speed) : env ? num(env.external_temperature, 0, '°C') : ''; $('l-g').textContent = i ? 'm/s' : env ? 'Dehors' : '';
  $('v-d').textContent = i ? dist(mesure(i.altitude) ? i.altitude : i.radar_altitude) : vit ? num(vit.gravity, 2, 'G') : ''; $('l-d').textContent = i ? (mesure(i.altitude) ? 'Altitude' : 'Hauteur sol') : vit ? 'Gravité' : '';

  const zones = {};
  zones.gauche = [
    i && { titre: 'Propulsion', rang: [i.hydrogen_fuel !== undefined && J('Hydrogène', i.hydrogen_fuel), i.hydrogen_fuel !== undefined && L('Hydrogène vide dans', Vol.environ(Vol.h2()) || '–'), i.quantum_fuel !== undefined && J('Carburant quantum', i.quantum_fuel), J(i.boost?.critical ? 'Boost critique' : i.boost?.engaged ? 'Boost engagé' : 'Boost', i.boost?.reserves), i.g_meter && J('Force G', i.g_meter.max ? Math.abs(i.g_meter.current / i.g_meter.max) : 0, `${num(i.g_meter.current, 1)} G, max ${num(i.g_meter.max, 1)}`, true), i.vertical_speed_indicator !== undefined && L('Vitesse verticale', num(i.vertical_speed_indicator, 1, 'm/s')), mesure(i.radar_altitude) && L('Hauteur sol', dist(i.radar_altitude))].filter(Boolean) },
    vit && { titre: 'Pilote', rang: [jg('Santé', vit.health), jg('Oxygène du sang', vit.oxygen), jg('Satiété', vit.hunger), jg('Hydratation', vit.thirst), L('Pouls', num(vit.heart_rate, 0, 'bpm')), L('Température', num(vit.body_temperature?.current, 1, '°C'))].filter(Boolean) }];
  const lieu = e?.location, c = e?.tracked_contract?.details;
  const pannes = an ? Object.entries(SYSTEMES).map(([k, n]) => [n, fin(an[k], 'ANNUNCIATOR_STATE_')]).filter(([, s]) => /^M(IN|AJ)OR/.test(s)) : [];
  zones.droite = [
    v && (v.health !== undefined || pannes.length) && { titre: 'Dégâts', rang: [v.health !== undefined && J('Coque', v.health), ...pannes.map(([n, s]) => L(n, s.startsWith('MAJOR') ? 'Alerte majeure' : 'Alerte mineure')), v.health < .995 && L('Pièces touchées', 'Non transmises par le jeu')].filter(Boolean) },
    !v && dernier && { titre: 'Dernier vaisseau', rang: [L('Modèle', dernier.nom), dernier.sante !== undefined && J('Coque', dernier.sante), L('Relevé à', new Date(dernier.t).toLocaleTimeString(Langue.region))].filter(Boolean) },
    v && { titre: 'Vaisseau', rang: [v.master_mode && L('Mode', (MODES[fin(v.master_mode.mode, 'VEHICLE_MASTER_MODE_')] || '–') + (v.master_mode.spooled ? '' : ', en préparation'), 'mode'), vol?.state?.gear && L('Train', DEPLOI[fin(vol.state.gear, 'VEHICLE_COMPONENT_DEPLOYMENT_STATE_')] || '–', 'train'), vol?.state?.vtol && L('VTOL', DEPLOI[fin(vol.state.vtol, 'VEHICLE_COMPONENT_DEPLOYMENT_STATE_')] || '–', 'vtol'), vol?.state && L('Posé', vol.state.is_landed ? 'Oui' : 'Non'), v.doors && L('Portes', v.doors.open_state.endsWith('OPENED') ? 'Ouvertes' : 'Fermées', 'portes'), v.doors && L('Verrous', v.doors.lock_state.endsWith('_LOCKED') ? 'Verrouillés' : 'Ouverts', 'verrous'), L('Feux', v.lights_enabled ? 'Allumés' : 'Éteints', 'feux'), taille && L('Dimensions', `${num(taille[0], taille[0] % 1 ? 1 : 0)} × ${num(taille[1], taille[1] % 1 ? 1 : 0)} × ${num(taille[2], taille[2] % 1 ? 1 : 0)} m`)].filter(Boolean) },
    q && { titre: 'Quantum', rang: [L('État', QT[fin(q.state, 'QUANTUM_TRAVEL_STATE_')] || '–'), J('Montée en charge', q.spool_ratio, undefined, true), J('Calibration', q.calibration_ratio, undefined, true), q.destination && L('Destination', q.destination.display_name), q.eta_seconds !== undefined && L('Arrivée dans', duree(q.eta_seconds)), q.remaining_distance_m !== undefined && L('Distance', dist(q.remaining_distance_m))].filter(Boolean) },
    !v && lieu && { id: 'Position à pied', titre: 'Position', rang: position(lieu, e) }];
  const reg = (o, noms) => ({ t: 'i', nom: '', liste: Object.entries(noms).filter(([k]) => k in o).map(([k, n]) => [n, typeof o[k] === 'object' ? (o[k].enabled ? o[k].active : null) : o[k], k]) });
  zones.soute = [
    v && lieu && { id: 'Position à bord', titre: 'Position', rang: position(lieu, e) },
    vol?.settings && { titre: 'Assistances de vol', rang: [reg(vol.settings, VOL)] },
    v?.power && { titre: 'Énergie', rang: [reg(v.power, ENERGIE)] },
    w && { titre: w.preset_name ? `Armement, ${w.preset_name}` : 'Armement', rang: [...(w.weapons || []).map((x, k) => L((x.name || 'Arme ' + (k + 1)).replace(/_\d{6,}$/, '').replace(/_/g, ' '), x.ready_to_fire ? 'Prête' : x.is_powered ? 'Bloquée' : 'Éteinte')), ...(w.countermeasures || []).map(x => L(x.type.endsWith('DECOY') ? 'Leurres' : 'Paillettes', num(x.amount))), w.settings && reg(w.settings, ARMES)].filter(Boolean) },
    c && { titre: 'Contrat suivi', rang: [L('Mission', c.title), c.giver_name && L('Donneur', c.giver_name), c.current_objective && L('Objectif', c.current_objective.text), J('Avancement', c.objectives_total ? c.objectives_completed / c.objectives_total : 0, `${c.objectives_completed} / ${c.objectives_total}`, true), c.ends_at_unix_ms && L('Temps restant', duree((c.ends_at_unix_ms - Date.now()) / 1000))].filter(Boolean) },
    dbg && { titre: 'Performances', rang: [L('Images par seconde', num(dbg.fps)), dbg.vram && J('Mémoire vidéo', dbg.vram.budget_mb ? dbg.vram.used_mb / dbg.vram.budget_mb : 0, `${num(dbg.vram.used_mb / 1024, 1)} / ${num(dbg.vram.budget_mb / 1024, 1)} Go`, true), dbg.network && L('Latence', num(dbg.network.ping_ms, 0, 'ms')), dbg.network && L('Perte de paquets', num(dbg.network.packet_loss_percent, 1, '%')), dbg.server && L('Serveur', num(dbg.server.fps, 1, 'ips')), dbg.shard_name && L('Shard', dbg.shard_name)].filter(Boolean) },
    evenements.length && { titre: 'Derniers événements', rang: evenements.slice(-6).reverse().map(x => L(new Date(x.t).toLocaleTimeString(Langue.region), EVT[fin(x.type, 'GAME_EVENT_TYPE_')] || x.type)) }];
  for (const [h, l] of Object.entries(typeof Rangement === 'undefined' ? zones : Rangement.placer(zones))) blocs(h, l);
}
const position = (l, e) => [L('Lieu', l.hierarchy?.map(h => h.display_name).filter((n, i, t) => n !== t[i - 1]).join(' › ') || 'Inconnu'), L('Juridiction', l.jurisdiction?.display_name || 'Aucune'), L('Zone d\u2019armistice', l.armistice_zone ? 'Oui' : 'Non'), L('CrimeStat', e.crime_stat), L('Solde', memoire.discret ? 'Masqué' : num(e.uec_balance, 0, 'aUEC')), e.crew_role && fin(e.crew_role, 'ACTOR_CREW_ROLE_') !== 'UNSPECIFIED' && L('Rôle', ROLE[fin(e.crew_role, 'ACTOR_CREW_ROLE_')]), e.operator_mode && OPER[fin(e.operator_mode, 'ACTOR_OPERATOR_MODE_')] && L('Poste', OPER[fin(e.operator_mode, 'ACTOR_OPERATOR_MODE_')])].filter(Boolean);

/* Commandes */
let actions = [];
const STATUTS = { OK: 'Envoyée', RATE_LIMITED: 'Trop rapide', MAP_INACTIVE: 'Indisponible ici', UNKNOWN_ACTION: 'Non autorisée', FAILED: 'Échec', HOLD_NOT_ALLOWED: 'Maintien refusé', FILTERED: 'Bloquée par le jeu' };
const ERREURS = { DECONNECTE: 'Connectez d\u2019abord le jeu.', UNAUTHENTICATED: 'La phrase secrète a changé. Copiez la nouvelle dans les options du jeu.', UNAVAILABLE: 'Le jeu ne répond pas.', DEADLINE_EXCEEDED: 'Le jeu met trop de temps à répondre.' };
const joli = n => { n = n.replace(/^(v|foip|ui)_/, '').replace(/_/g, ' '); return n[0].toUpperCase() + n.slice(1); };
async function tirer(a, bouton, maintien = 0) {
  if (bouton.disabled) return; bouton.disabled = true;
  let r; try { r = await appel('/api/action', { nom: a.action_name, maintien }); } catch { r = { erreur: 'CONSOLE' }; }
  const st = fin(r.status, 'TRIGGER_GAME_ACTION_STATUS_'), txt = r.erreur ? ERREURS[r.erreur] || 'Console arrêtée' : STATUTS[st] || st;
  bouton.classList.add(st === 'OK' ? 'oui' : 'non'); bouton.title = txt;
  $('journal').prepend(el('li', {}, joli(a.action_name), el('br'), el('span', {}, `${new Date().toLocaleTimeString(Langue.region)}  ${txt}`))); while ($('journal').children.length > 100) $('journal').lastChild.remove();
  setTimeout(() => { bouton.disabled = false; bouton.classList.remove('oui', 'non'); }, 400);
  return txt;
}
/* Une touche gardée enfoncée ne doit pas répéter la commande */
addEventListener('keydown', e => { if (e.repeat && e.target.closest?.('.tir, .cliq')) e.preventDefault(); });
const bouton = (a, maintien) => el('button', { className: 'tir', title: a.action_name, onclick: e => tirer(a, e.currentTarget, maintien ? +$('duree').value : 0) }, maintien ? 'Maintenir' : joli(a.action_name));
function afficherActions() {
  const f = $('filtre-actions').value.trim().toLowerCase(), pins = memoire.pins || [], groupes = {};
  for (const a of actions) if ((a.action_name + ' ' + joli(a.action_name) + ' ' + a.category).toLowerCase().includes(f)) (groupes[a.category || 'autres'] ??= []).push(a);
  $('liste-actions').replaceChildren(...Object.entries(groupes).map(([g, l]) => el('div', { className: 'groupe' }, el('h2', {}, `${joli(g)} (${l.length})`), el('div', { className: 'grille' }, ...l.map(a => {
    const p = pins.includes(a.action_name), b = bouton(a), n = el('div', { className: 'action' }, b);
    if (a.holdable) { const m = bouton(a, true); m.style.flex = '0 0 auto'; n.append(m); }
    const e = el('button', { className: 'epingle', title: p ? 'Retirer du cockpit' : 'Épingler au cockpit', onclick: () => { memoire.pins = p ? pins.filter(x => x !== a.action_name) : [...pins, a.action_name]; garder(); afficherActions(); } }, p ? '★' : '☆');
    e.setAttribute('aria-pressed', p); e.setAttribute('aria-label', e.title); n.append(e); return n;
  })))));
  if (actions.length && !Object.keys(groupes).length) $('liste-actions').textContent = 'Aucune commande ne correspond.';
  const fav = actions.filter(a => pins.includes(a.action_name));
  $('favoris').replaceChildren(...(fav.length ? fav.map(a => bouton(a)) : [el('span', { className: 'info', style: 'margin:0' }, 'Ouvrez Commandes et cliquez sur ☆ pour garder vos commandes favorites ici.')]));
}
async function chargerActions() {
  let r; try { r = await appel('/api/actions'); } catch { r = { erreur: 'CONSOLE' }; }
  actions = r.actions || []; const p = $('info-actions'); p.classList.toggle('err', !!r.erreur);
  p.textContent = r.erreur ? ERREURS[r.erreur] || `Liste indisponible (${r.erreur}). Vérifiez que Game Telemetry Actions est sur Oui dans les options du jeu.` : actions.length ? `${actions.length} commandes proposées par le jeu. Chaque clic en envoie une seule. Si tout échoue, mettez Game Telemetry Actions sur Oui.` : 'Le jeu ne propose aucune commande. Mettez Game Telemetry Actions sur Oui dans ses options, puis rechargez.';
  afficherActions();
}
$('filtre-actions').oninput = afficherActions; $('recharger-actions').onclick = chargerActions;

/* Données brutes */
let fige = false, formeChamps = '', noeudsChamps = [];
function aplatir(o, chemin, sortie) { if (o !== null && typeof o === 'object') { const k = Object.entries(o); if (!k.length) sortie.push([chemin, 'vide']); for (const [n, x] of k) aplatir(x, chemin ? chemin + '.' + n : n, sortie); } else sortie.push([chemin, o]); return sortie; }
function donnees(t) {
  if (fige) return;
  const f = $('filtre-donnees').value.trim().toLowerCase(), tout = t ? aplatir(t, '', []) : [], l = tout.filter(x => x[0].toLowerCase().includes(f)), forme = l.map(x => x[0]).join();
  $('info-donnees').textContent = t ? `${l.length} champs affichés sur ${tout.length} reçus. Le jeu n'envoie que ceux qui s'appliquent à votre situation.` : 'Aucune donnée. Connectez le jeu.';
  if (forme !== formeChamps) {
    formeChamps = forme; noeudsChamps = []; $('champs').replaceChildren(); let g = '';
    for (const [c] of l) { const [tete, ...reste] = c.split('.'); if (tete !== g) { g = tete; $('champs').append(el('h2', {}, g)); } const b = el('b'); noeudsChamps.push(b); $('champs').append(el('div', { className: 'ligne' }, el('span', {}, reste.join('.')), b)); }
  }
  l.forEach(([, v], k) => { const x = typeof v === 'number' && !Number.isInteger(v) ? String(+v.toFixed(4)) : String(v); if (noeudsChamps[k].textContent !== x) noeudsChamps[k].textContent = x; });
}
$('filtre-donnees').oninput = () => { const g = fige; fige = false; donnees(etat.trame); fige = g; };
$('figer').onclick = e => { fige = !fige; e.target.setAttribute('aria-pressed', fige); e.target.textContent = fige ? 'Reprendre' : 'Figer'; };
$('copier').onclick = async e => { const b = e.target; try { await navigator.clipboard.writeText(JSON.stringify(etat.trame, null, 2)); b.textContent = 'Copié'; } catch { b.textContent = 'Copie refusée'; } setTimeout(() => b.textContent = 'Copier en JSON', 1500); };

/* Base starcitizen-api.com */
const P = (nom, texte, options) => ({ nom, texte, options });
const REQ = {
  'Joueur': ['/v2/users/{handle}', P('handle', 'Pseudo RSI')],
  'Organisation': ['/v2/organizations/{sid}', P('sid', 'Identifiant, ex. CORP')],
  'Membres d\u2019une organisation': ['/v2/organizations/{sid}/members', P('sid', 'Identifiant'), P('page', 'Page')],
  'Chercher une organisation': ['/v2/organizations/search', P('search', 'Nom'), P('page', 'Page')],
  'Vaisseau par nom': ['/v2/ships/by-name/{name}', P('name', 'Nom, ex. Cutlass Black')],
  'Vaisseaux par type': ['/v2/ships/by-type/{type}', P('type', '', ['combat', 'transport', 'exploration', 'industrial', 'support', 'competition', 'ground', 'multi'])],
  'Vaisseaux d\u2019un constructeur': ['/v2/ships/by-manufacturer/{code}', P('code', 'Code, ex. DRAK')],
  'Tous les vaisseaux': ['/v2/ships'], 'Constructeurs': ['/v2/ships/manufacturers'],
  'Chercher sur la carte': ['/v2/starmap/search', P('query', 'Planète, système')],
  'Systèmes stellaires': ['/v2/starmap/systems'], 'Système par nom': ['/v2/starmap/systems/by-name/{name}', P('name', 'Nom, ex. Stanton')],
  'Objets d\u2019un système': ['/v2/starmap/objects/{code}', P('code', 'Code du système')],
  'Itinéraire': ['/v2/starmap/routes', P('from', 'Départ'), P('to', 'Arrivée'), P('ship_size', '', ['S', 'M', 'L'])],
  'Points de saut': ['/v2/starmap/tunnels'], 'Affiliations': ['/v2/starmap/affiliations'], 'Espèces': ['/v2/starmap/species'],
  'Feuille de route': ['/v2/roadmap/{board}', P('board', '', ['starcitizen', 'squadron42'])],
  'Équipes de développement': ['/v2/progress-tracker/teams'], 'Livrables en développement': ['/v2/progress-tracker/deliverables'],
  'Financement': ['/v2/funding-goals', P('chart', '', ['day', 'hour', 'week', 'month'])],
  'Télémétrie des joueurs': ['/v2/telemetry/{version}', P('version', 'Version'), P('timetable', '', ['DAY', 'WEEK', 'MONTH'])],
  'Versions du jeu': ['/v2/versions'], 'Mon quota': ['/v2/me'],
};
$('genre-base').append(...Object.keys(REQ).map(k => el('option', { value: k }, k)));
const champsReq = () => $('params-base').replaceChildren(...REQ[$('genre-base').value].slice(1).map(p => {
  const c = p.options ? el('select', { name: p.nom }, ...p.options.map(o => el('option', { value: o }, o))) : el('input', { name: p.nom, placeholder: p.texte, required: p.nom !== 'page' });
  c.setAttribute('aria-label', p.texte || p.nom); return c;
}));
$('genre-base').onchange = champsReq; champsReq();
function rendre(v, prof = 0) {
  if (v === null || v === undefined || v === '') return document.createTextNode('–');
  if (typeof v !== 'object') return document.createTextNode(typeof v === 'boolean' ? (v ? 'Oui' : 'Non') : String(v));
  if (Array.isArray(v)) {
    if (!v.length) return document.createTextNode('Aucun');
    if (v.every(x => x === null || typeof x !== 'object')) return document.createTextNode(v.join(', '));
    return el('div', {}, ...v.map((x, i) => { const d = el('details', {}, el('summary', {}, String(x?.name || x?.display || x?.handle || x?.title || x?.code || 'Élément ' + (i + 1)))); d.addEventListener('toggle', () => { if (d.open && d.children.length === 1) d.append(rendre(x, prof + 1)); }); if (v.length === 1) d.open = true; return d; }));
  }
  return el('dl', {}, ...Object.entries(v).flatMap(([k, x]) => [el('dt', {}, k.replace(/_/g, ' ')), el('dd', {}, rendre(x, prof + 1))]));
}
$('form-base').onsubmit = async e => {
  e.preventDefault(); const info = $('info-base'), f = new FormData(e.target), q = new URLSearchParams();
  let ch = REQ[$('genre-base').value][0];
  for (const [k, v] of f) { const x = v.trim(); if (!x) continue; if (ch.includes(`{${k}}`)) ch = ch.replace(`{${k}}`, encodeURIComponent(x)); else q.set(k, x); }
  if ($('frais').checked) q.set('refresh', 'true');
  info.className = 'info'; info.textContent = 'Interrogation en cours…'; $('resultat').replaceChildren();
  let r; try { r = await appel('/api/base?cible=' + encodeURIComponent(ch + (q.size ? '?' + q : ''))); } catch { r = { message: 'La console est arrêtée. Relancez ConsoleDeBord.' }; }
  if (r.success) { info.textContent = r.updatedAt ? 'Données du ' + new Date(r.updatedAt).toLocaleString(Langue.region) : ''; $('resultat').replaceChildren(rendre(r.data)); }
  else { info.classList.add('err'); info.textContent = { 401: 'Clé absente ou refusée. Cliquez sur Clé d\u2019accès pour en saisir une.', 404: 'Aucun résultat pour cette recherche.', 429: 'Quota atteint. Réessayez plus tard.' }[r.code] || r.message || 'Réponse inattendue du service.'; }
};
$('frais').parentElement.title = 'Consomme votre quota : 1 requête sur 500 par jour, ou 50 pour le catalogue de vaisseaux';

/* Navigation et dialogues */
$('langue').value = Langue.choix || ''; $('langue').onchange = e => { if (e.target.value) memoire.langue = e.target.value; else delete memoire.langue; garder(); location.reload(); };
const onglets = [...document.querySelectorAll('nav button')]; let ecran = 'cockpit', amene = false; /* amené au Pupitre par la tourelle, pas par le joueur : on le quittera avec elle */ const mobile = document.body.classList.contains('mobile');
onglets.forEach((b, i) => { b.onclick = () => { amene = false; ecran = b.dataset.ecran; onglets.forEach(o => { o.setAttribute('aria-selected', o === b); $(o.dataset.ecran).hidden = o !== b; }); dessiner(); }; b.onkeydown = e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { const o = onglets[(i + d + onglets.length) % onglets.length]; o.focus(); o.click(); } }; });
$('quitter').onclick = async () => { try { if (!(await appel('/api/quitter', {})).ok) return dire('Fermez la fenêtre noire de la console pour l\u2019arrêter.', true); } catch {} $('quitter').hidden = true; dire('Console arrêtée. Vous pouvez fermer cette fenêtre.'); };
/* Carte, missions et fiches : récupérées par chacun, car leur source n'indique pas de licence */
if (!mobile) { let attendu = false; const suivi = async lance => { let r; try { r = await appel('/api/donnees', lance === true ? {} : undefined); } catch { return; } const t = $('da-texte'); if (r.en_cours) attendu = true; else if (r.la && attendu) return location.reload();
  $('donnees-absentes').hidden = r.la && !r.en_cours; $('da-lancer').hidden = r.en_cours; if (r.en_cours) setTimeout(suivi, 1000);
  t.textContent = r.en_cours ? (r.mo < 195 ? `Téléchargement : ${r.mo} Mo sur environ 200` : 'Préparation des données\u2026') : r.erreur === 'RESEAU' ? 'Le téléchargement a échoué. Vérifiez votre connexion internet et réessayez.' : r.erreur ? 'Les données du wiki ont changé de forme et n\u2019ont pas pu être préparées. Le reste de la console fonctionne.' : 'La carte, les missions et les fiches de vaisseaux ne sont pas encore sur ce PC. Elles viennent du wiki Star Citizen (environ 200 Mo, une seule fois).'; }; $('da-lancer').onclick = () => suivi(true); suivi(); }
/* Photos libres du wiki : téléchargées seulement à la demande */
if (!mobile) { let vues = -1; const photos = async lance => { let r; try { r = await appel('/api/photos', lance === true ? {} : undefined); } catch { return; } if (!r.total) return; const reste = r.total - r.presentes; $('photos').hidden = !reste && !r.en_cours; $('photos-lancer').hidden = r.en_cours; $('photos-etat').textContent = r.en_cours ? `Photos : ${r.presentes} sur ${r.total}` : `${reste} photos de vaisseaux et d\u2019équipement à télécharger (${Math.max(1, Math.round(240 * reste / r.total))} Mo, depuis starcitizen.tools).`; if (r.en_cours) setTimeout(photos, 2000); else if (vues >= 0 && r.presentes > vues) location.reload(); if (vues < 0 && r.en_cours) vues = r.presentes; }; $('photos-lancer').onclick = () => photos(true); photos(); }
/* Rapport de problème : préparé sur ce PC, relu puis envoyé par le joueur lui-même */
{
  let recu = '', affiche = '';
  const lu = id => $(id).querySelector('b')?.textContent || '–', ecrire = () => { const d = $('jt-description').value.trim(); $('jt-texte').textContent = `Rapport Verse Console\n\n${d ? `== Description ==\n${d}\n\n` : ''}${affiche}\n\n${recu}`; };
  $('journal-voir').onclick = async () => {
    Bio.maj(etat.trame, etat.equipement || []); affiche = ['== Affiché par la page ==', `Santé ${lu('b-sante')}, oxygène du sang ${lu('b-o2')}, satiété ${lu('b-faim')}, hydratation ${lu('b-eau')}, pouls ${$('b-bpm').textContent || '–'}, corps ${$('b-corps').textContent || '–'}`, `Langue ${Langue.region}, fenêtre ${innerWidth} × ${innerHeight}, mode discret ${memoire.discret ? 'oui' : 'non'}`, navigator.userAgent].join('\n');
    try { recu = (await appel('/api/rapport')).texte || ''; } catch { recu = 'La console ne répond pas : relancez-la, puis refaites le rapport.'; }
    ecrire(); $('dlg-journal').showModal(); $('jt-texte').scrollTop = 0;
  };
  $('jt-description').oninput = ecrire;
  $('jt-copier').onclick = async e => { const b = e.target; b.textContent = await Jeu.copier($('jt-texte').textContent) ? 'Copié' : 'Copie refusée'; setTimeout(() => b.textContent = 'Copier', 1500); };
  $('jt-fichier').onclick = () => { const a = el('a', { href: URL.createObjectURL(new Blob(['\ufeff' + $('jt-texte').textContent.replace(/\n/g, '\r\n')], { type: 'text/plain;charset=utf-8' })), download: `verse-console-rapport-${new Date().toLocaleString('sv').slice(0, 16).replace(/[ :]/g, '-')}.txt` }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1e4); };
}
$('obs-voir').onclick = () => { $('ob-adresse').textContent = `http://127.0.0.1:${location.port}/obs`; $('dlg-obs').showModal(); };
$('ob-copier').onclick = async e => { const b = e.target; b.textContent = await Jeu.copier($('ob-adresse').textContent) ? 'Copié' : 'Copie refusée'; setTimeout(() => b.textContent = 'Copier', 1500); };
$('liaison').onclick = () => $('dlg-jeu').showModal(); $('cle-base').onclick = () => $('dlg-cle').showModal();
const connecter = async () => {
  const phrase = $('phrase').value.trim(), r = await appel('/api/connecter', { phrase, garder: $('garder-phrase').checked }).catch(() => ({ erreur: 1 }));
  $('phrase').value = ''; if (r.erreur) $('err-jeu').textContent = r.erreur === 'PHRASE_INVALIDE' ? 'Collez la phrase secrète copiée dans le jeu.' : 'La console est arrêtée. Relancez ConsoleDeBord.';
};
$('ok-jeu').onclick = connecter;
$('couper').onclick = () => appel('/api/deconnecter', {});
$('oublier-phrase').onclick = async () => { await appel('/api/oublier', { nom: 'phrase' }); await appel('/api/deconnecter', {}); $('err-jeu').textContent = 'Phrase effacée de ce PC.'; };
const cle = async () => { const r = await appel('/api/cle', { cle: $('cle').value, garder: $('garder-cle').checked }); $('cle').value = ''; if (r.erreur) $('err-cle').textContent = 'Collez une clé valide.'; else { $('dlg-cle').close(); $('info-base').className = 'info'; $('info-base').textContent = 'Clé enregistrée. Lancez une recherche.'; } };
$('ok-cle').onclick = cle; $('oublier-cle').onclick = async () => { await appel('/api/oublier', { nom: 'cle' }); $('err-cle').textContent = 'Clé effacée de ce PC.'; };
$('phrase').onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); connecter(); } }; $('cle').onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); cle(); } };

/* Flux */
let etat = { phase: 'arret', trame: null, evenements: [] }, prevu = false, dernierBrut = 0, demo = false;
function dessiner() {
  prevu = false;
  const b = $('liaison'); b.dataset.phase = etat.phase;
  b.dataset.muet = !!etat.muet; b.lastElementChild.textContent = etat.muet ? 'Le jeu se tait' : { arret: 'Connecter le jeu', connexion: 'Connexion…', direct: demo ? 'Démonstration' : 'En direct', attente: 'Jeu injoignable', refus: 'Phrase refusée', console: mobile ? 'Liaison perdue' : 'Console arrêtée' }[etat.phase];
  entete(etat.trame);
  if (ecran === 'donnees') { if (performance.now() - dernierBrut > 200) { dernierBrut = performance.now(); donnees(etat.trame); } } else if (ecran === 'cockpit') cockpit(etat.trame, etat.evenements); else if (ecran === 'carte') Carte.ouvrir(); else if (ecran === 'pilote') Bio.maj(etat.trame, etat.equipement || []); else if (ecran === 'missions') Missions.maj(etat); else if (ecran === 'pupitre') Jeu.maj(); else if (ecran === 'fabrication') Plans.ouvrir(); else if (ecran === 'commerce') { Commerce.ouvrir(); Minage.maj(etat.trame); if (memoire.vueCommerce === 'achats') Achats.ouvrir(); }
}
/* Bascule entre vaisseau et personnage, une fois le changement stable. Un autre écran ouvert n'est jamais quitté. */
let dernier = null, aBord = null, essai = null, depuis = 0;
const tireur = t => !!t?.turret || /GUNNER$/.test(t?.actor?.state?.crew_role || '');

function basculer(t) {
  const b = tireur(t) ? 'pupitre' : t?.vehicle?.state || Jeu.classeSol(t) ? 'cockpit' : t?.actor?.vitals ? 'pilote' : null;
  if (b === null || b === aBord) { essai = null; return; } if (b !== essai) { essai = b; depuis = performance.now(); return; } if (performance.now() - depuis < 700) return;
  aBord = b; essai = null; if (document.body.classList.contains('widget')) return;
  if (ecran !== b && (['cockpit', 'pilote'].includes(ecran) || ecran === 'pupitre' && amene)) { onglets.find(o => o.dataset.ecran === b).click(); amene = b === 'pupitre'; }
}
/* Ce que montre la tablette, pour comprendre un « je ne vois rien » : écran et situation seulement */
let montre = ''; if (mobile) setInterval(() => { const m = `écran ${ecran}, ${etat.phase === 'direct' ? ecran === 'pupitre' ? $('pu-situation').dataset.s || '?' : tireur(etat.trame) ? 'tourelle' : 'jeu relié' : 'hors ligne'}`; if (m !== montre && !document.hidden) tracer(montre = m); }, 3000);
/* Mode discret : pseudo et solde sont retirés dès la réception, donc absents de tous les écrans et de la copie JSON. Le solde reste lisible par le calcul de session. */
function masquer(e) { if (!e || !memoire.discret) return; Object.defineProperty(e, '_solde', { value: e.uec_balance, enumerable: false }); delete e.uec_balance; delete e.player_name; }
$('discret').checked = !!memoire.discret; $('discret').onchange = e => { memoire.discret = e.target.checked; garder(); masquer(etat.trame?.actor?.state); dessiner(); };
addEventListener('storage', e => { if (e.key !== 'console') return; try { memoire.discret = !!JSON.parse(e.newValue || '{}').discret; } catch {} $('discret').checked = memoire.discret; });
/* Dans une tourelle, le jeu laisse ces mesures à zéro : mieux vaut ne rien dire qu'annoncer une panne d'hydrogène */
function ecarter(t) { const i = t?.vehicle?.state?.flight?.instruments; if (i && tireur(t)) for (const k of ['hydrogen_fuel', 'vertical_speed_indicator', 'heading']) if (!i[k]) delete i[k]; }
let version = ''; /* console mise à jour : la page se recharge seule, sinon une tablette garderait l'ancienne */
function recevoir(n) {
  if (n.version && version && n.version !== version && !document.querySelector('dialog[open]')) return location.reload(); if (n.version) version ||= n.version;
  ecarter(n.trame); window.suivreGestes?.(n.gestes);
  masquer(n.trame?.actor?.state); const avant = etat.phase, tu = !!etat.muet; etat = n; const vu = n.trame?.vehicle?.state; if (vu) dernier = { nom: vu.name, sante: vu.health, t: Date.now() }; Carte.suivre(n.trame); basculer(n.trame); window.suivreJeu?.(n); window.suivreEquipe?.(n.equipe); Plans.maj(n.plan); Soute.maj(n.soute); if (typeof Histoire !== 'undefined') Histoire.maj(n.histoire); if (typeof Sessions !== 'undefined') Sessions.maj(n.sessions);
  if (n.phase !== avant || !!n.muet !== tu) {
    $('muet-bandeau').hidden = !n.muet;
    if (n.phase === 'direct') { chargerActions(); if (!mobile && !Langue.choix) appel('/api/config').then(c => { if (c.langue && c.langue !== Langue.jeu) location.reload(); }).catch(() => {}); $('dlg-jeu').close(); }
    else if (avant === 'direct') { actions = []; afficherActions(); $('info-actions').textContent = 'Connectez le jeu pour voir les commandes.'; }
    $('err-jeu').textContent = n.muet ? 'Le jeu accepte la liaison, mais n\u2019envoie plus de données. Dans ses options, mettez Game Telemetry sur Non puis sur Oui. Si cela ne suffit pas, relancez le jeu.' : n.phase === 'refus' ? (n.code === 'UNAUTHENTICATED' ? 'Le jeu refuse cette phrase : il en a sans doute créé une nouvelle. Cliquez sur « Utiliser la phrase du jeu », ou copiez-la dans ses options.' : `Le jeu refuse la connexion (${n.code}).`) : n.phase === 'attente' ? `Rien ne répond sur ${n.adresse}. Lancez le jeu et vérifiez que Game Telemetry est sur Oui. Nouvel essai automatique.` : '';
  }
  if (!prevu) { prevu = true; document.hidden ? (prevu = false) : requestAnimationFrame(dessiner); }
}
document.addEventListener('visibilitychange', () => { if (!document.hidden && flux) dessiner(); });
$('info-actions').textContent = 'Connectez le jeu pour voir les commandes.'; afficherActions();
appel('/api/config').then(c => { demo = c.demo; if (!c.phrase) (typeof Guide !== 'undefined' && Guide || $('dlg-jeu')).showModal(); }).catch(() => {});
let flux; /* après le chargement de carte.js */
/* Une coupure de Wi-Fi peut ne donner aucune erreur : après 8 s sans nouvelle, on le montre et on rouvre la liaison */
let nouvelle = 0;
function joindre() {
  flux?.close(); nouvelle = Date.now(); flux = new EventSource('/api/flux'); flux.onmessage = m => { nouvelle = Date.now(); recevoir(JSON.parse(m.data)); };
  flux.onerror = () => { recevoir({ ...etat, phase: 'console', trame: null }); if (mobile && flux.readyState === 2) fetch('/api/config', { headers: { 'X-Console': '1' } }).then(r => r.status === 401 && location.reload(), () => {}); };
}
const veiller = () => { if (flux && Date.now() - nouvelle > 8000) { recevoir({ ...etat, phase: 'console', trame: null }); joindre(); } };
addEventListener('load', () => { dessiner(); joindre(); setInterval(veiller, 1000); addEventListener('online', joindre); document.addEventListener('visibilitychange', () => document.hidden || veiller()); });
