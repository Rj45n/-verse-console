/* Pupitre : ce qui sert pendant la partie. Alertes, commandes selon la situation, contrôle avant décollage, session, minuteries, mini-fenêtre.
   Les alertes ne font qu'informer : aucune commande ne part sans un clic. */
const Jeu = (() => {
  const lire = (k, d) => { try { return JSON.parse(localStorage[k]) || d; } catch { return d; } }, ecrire = (k, v) => { try { localStorage[k] = JSON.stringify(v); } catch {} };
  const ratio = g => g?.max ? g.current / g.max : undefined, bas = (v, s) => v !== undefined && v < s;
  const voyant = (x, k) => fin(x.v?.annunciators?.[k], 'ANNUNCIATOR_STATE_'), alarme = (x, k) => /^M(IN|AJ)OR/.test(voyant(x, k)), majeure = (x, k) => voyant(x, k).startsWith('MAJOR');
  /* Lecture d'une trame sous des noms courts */
  /* Véhicule terrestre : le jeu n'envoie pas toujours ses données, mais le nom du siège le trahit (GRIN_ROC_DS_Seat_Driver_123) */
  const MARQUES_SOL = { GRIN: 'Greycat', TMBL: 'Tumbril', RSI: 'RSI', ANVL: 'Anvil', ARGO: 'Argo', DRAK: 'Drake' };
  function classeSol(t) {
    const a = t?.actor?.state, n = a?.seat_name || ''; if (t?.vehicle?.state) return '';
    if (a?.locomotion !== 'ACTOR_LOCOMOTION_STATE_SEATED' || !/_Driver(_|$)/i.test(n) && !/^(GRIN|TMBL|RSI_(Ursa|Lynx)|ANVL_(Ballista|Centurion|Spartan)|ARGO_CSV|DRAK_Mule)_/i.test(n)) return '';
    const c = n.replace(/_(SCItem|Seat|Driver|Pilot|Co_?Pilot|Passenger|Turret|Gunner).*$/i, ''); return c.includes('_') ? c : '';
  }
  function terrestre(t) {
    const v = t?.vehicle?.state; if (v) return v.type === 'VEHICLE_TYPE_GROUND' ? v.name : '';
    const [m, ...r] = classeSol(t).split('_'); return r.length ? `${MARQUES_SOL[m] || m} ${r.join(' ')}` : '';
  }
  function vue(t) {
    const v = t?.vehicle?.state, a = t?.actor, q = v?.quantum_travel;
    return { t, v, i: v?.flight?.instruments, f: v?.flight?.state, r: v?.flight?.settings, w: t?.weapons, p: v?.power, e: a?.state, vit: a?.vitals, env: a?.environment, q, qt: fin(q?.state, 'QUANTUM_TRAVEL_STATE_'),
      loco: fin(a?.state?.locomotion, 'ACTOR_LOCOMOTION_STATE_'), poste: fin(a?.state?.operator_mode, 'ACTOR_OPERATOR_MODE_'), mm: fin(v?.master_mode?.mode, 'VEHICLE_MASTER_MODE_'), train: fin(v?.flight?.state?.gear, 'VEHICLE_COMPONENT_DEPLOYMENT_STATE_'), tireur: !!t?.turret || /GUNNER$/.test(a?.state?.crew_role || ''), sol: !!v?.flight?.state?.is_landed, terre: terrestre(t) };
  }

  /* ---------- Réglages des alertes : comment chacune prévient, et à partir de quel niveau ---------- */
  const SEUILS = { coque: 30, bouclier: 10, face: 25, o2: 25, sante: 35, h2: 20, qt: 15, soif: 20, faim: 20, contrat: [5, 'min', 1, 60] };
  const FACONS = { voix: 'Voix', son: 'Son', tout: 'Son et voix', ecran: 'Écran seulement', off: 'Ne pas prévenir' };
  if (memoire.muets) { memoire.alertes = { ...Object.fromEntries(memoire.muets.map(k => [k, { m: 'off' }])), ...memoire.alertes }; delete memoire.muets; garder(); } // réglages d'avant la 1.6
  const borne = k => { const s = SEUILS[k]; return s && (Array.isArray(s) ? s : [s, '%', 5, 95]); };
  const facon = k => FACONS[memoire.alertes?.[k]?.m] ? memoire.alertes[k].m : k === 'minuterie' ? 'tout' : 'voix', entendu = k => facon(k) !== 'off';
  const niveau = k => { const [d, , min, max] = borne(k), s = +memoire.alertes?.[k]?.s; return s >= min && s <= max ? s : d; }, S = k => niveau(k) / 100;

  /* ---------- Alertes : [clé, texte, phrase dite, grave, condition] ---------- */
  let bouclierVu = false;
  /* Faces dans l'ordre du jeu : avant, arrière, gauche, droite. Une seule face : c'est l'alerte générale qui parle. */
  const faible = x => { const f = x.v?.shields?.faces || []; return bouclierVu && f.length > 1 && x.v.shields.level >= S('bouclier') ? f.findIndex(v => v < S('face')) : -1; };
  const ALERTES = [
    ['missile', 'Missile en approche', 'Missile', 1, x => alarme(x, 'misl')],
    ['collision', 'Risque de collision', 'Collision', 1, x => !x.sol && x.train !== 'DEPLOYED' && majeure(x, 'prox')],
    ['coque', 'Coque critique', 'Coque critique', 1, x => bas(x.v?.health, S('coque'))],
    ['bouclier', 'Boucliers à terre', 'Boucliers à terre', 1, x => bouclierVu && x.p?.shield_generators !== false && bas(x.v?.shields?.level, S('bouclier'))],
    ['impact', 'Impact imminent', 'Remontez', 1, x => { const h = x.i?.radar_altitude, z = -x.i?.vertical_speed_indicator; return !x.sol && x.qt !== 'TRAVELING' && mesure(h) && h < 3000 && z > 15 && h / z < 6; }],
    ['face', 'Un bouclier faiblit', 'Bouclier faible', 0, x => faible(x) >= 0, x => `Bouclier ${['avant', 'arrière', 'gauche', 'droit'][faible(x)]} faible`],
    ['o2', 'Oxygène bas', 'Oxygène bas', 1, x => !x.v && (bas(ratio(x.vit?.oxygen), S('o2')) || bas(Vol.o2(), 60))],
    ['sante', 'Santé basse', 'Santé basse', 1, x => bas(ratio(x.vit?.health), S('sante'))],
    ['panne', 'Panne d\u2019un système', 'Panne système', 1, x => !x.sol && ['pwr', 'thr'].some(k => majeure(x, k))],
    ['h2', 'Hydrogène bas', 'Hydrogène bas', 0, x => bas(x.i?.hydrogen_fuel, S('h2')) || !x.sol && bas(Vol.h2(), 180)],
    ['train', 'Train rentré', 'Train rentré', 0, x => !x.sol && x.train === 'RETRACTED' && bas(x.i?.radar_altitude, 40) && x.i.speed < 40 && x.i.vertical_speed_indicator < -.5],
    ['descente', 'Descente trop rapide', 'Trop vite', 1, x => !x.sol && x.train === 'DEPLOYED' && bas(x.i?.radar_altitude, 40) && x.i.vertical_speed_indicator < -8],
    ['qt', 'Carburant quantum bas', 'Carburant quantum bas', 0, x => bas(x.i?.quantum_fuel, S('qt'))],
    ['corps', 'Température du corps anormale', 'Température corporelle', 0, x => { const c = x.vit?.body_temperature?.current; return c > 0 && (c < 35 || c > 39.5); }],
    ['soif', 'Il faut boire', 'Pensez à boire', 0, x => bas(ratio(x.vit?.thirst), S('soif'))],
    ['faim', 'Il faut manger', 'Pensez à manger', 0, x => bas(ratio(x.vit?.hunger), S('faim'))],
    ['contrat', 'Contrat bientôt expiré', 'Contrat bientôt expiré', 0, x => { const f = Number(x.e?.tracked_contract?.details?.ends_at_unix_ms); return f > Date.now() && f - Date.now() < niveau('contrat') * 6e4; }]];
  const AVIS = [['voyage', 'Arrivée d\u2019un saut quantum'], ['zone', 'Zone d\u2019armistice'], ['crime', 'CrimeStat'], ['approche', 'Hauteur à l\u2019atterrissage'], ['atterrissage', 'Note d\u2019atterrissage'], ['minuterie', 'Minuteries']];
  let vive = false;
  const actives = new Map();
  /* Son fabriqué par le navigateur, qui ne l'accepte qu'après un premier appui dans la page */
  let sortie = null; const sonPret = () => { try { sortie ||= new AudioContext(); if (sortie.state === 'suspended') sortie.resume().catch(() => {}); } catch {} return sortie; };
  function biper(grave) {
    const a = sonPret(); if (a?.state !== 'running') return; const v = (memoire.volume ?? 80) / 100 * .35;
    (grave ? [0, .16, .32] : [0]).forEach(d => { const o = a.createOscillator(), g = a.createGain(), t = a.currentTime + d; o.type = 'triangle'; o.frequency.value = grave ? 988 : 660; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .01); g.gain.setTargetAtTime(0, t + .09, .03); o.connect(g).connect(a.destination); o.start(t); o.stop(t + .3); });
  }
  for (const g of ['pointerdown', 'keydown']) addEventListener(g, sonPret);
  function prevenir(k, dit, grave) { const f = facon(k); if (f === 'son' || f === 'tout') biper(grave); if (f === 'voix') parler(dit, grave); else if (f === 'tout') setTimeout(() => parler(dit, grave), grave ? 550 : 300); }
  const voixPrete = () => 'speechSynthesis' in window, eveillee = () => vive ||= navigator.userActivation?.hasBeenActive !== false;
  function parler(txt, urgent) {
    if (!memoire.voix || !voixPrete()) return; const s = speechSynthesis; if (urgent) s.cancel(); else if (s.pending) return;
    const m = new SpeechSynthesisUtterance(tr(txt)); m.lang = Langue.region; const v = s.getVoices().find(v => v.lang.startsWith(Langue.code)); if (v) m.voice = v; m.rate = 1.1; m.volume = (memoire.volume ?? 80) / 100; s.speak(m);
  }
  /* Fil de la partie : les 60 derniers événements, gardés dans ce navigateur */
  let fil = lire('fil', []); const inscrire = (txt, grave) => { fil.unshift({ t: Date.now(), txt, grave: grave ? 1 : 0 }); fil.length = Math.min(60, fil.length); ecrire('fil', fil); };
  let avis = null; const annoncer = (k, txt, dit) => { if (k !== 'approche') inscrire(txt); if (!entendu(k)) return; avis = { txt, fin: Date.now() + 6000 }; prevenir(k, dit || txt, k === 'minuterie'); };
  function alerter(x) {
    const m = Date.now(); if (!x.v) bouclierVu = false; else if (x.v.shields?.level > .5) bouclierVu = true;
    for (const [k, nom, dit, grave, test, precis] of ALERTES) {
      const a = actives.get(k);
      if (entendu(k) && x.t && test(x)) { const txt = precis ? precis(x) : nom; if (!a) actives.set(k, { txt, grave, debut: m, vu: m, dit: false }); else { a.vu = m; a.txt = txt; if (!a.dit && m - a.debut >= (k === 'missile' ? 0 : 250)) { a.dit = true; a.redire = m; inscrire(txt, grave); prevenir(k, dit, grave); } else if (a.dit && grave && memoire.rappel && m - a.redire >= memoire.rappel * 1000) { a.redire = m; prevenir(k, dit, grave); } } }
      else if (a && (m - a.vu > 1500 || !x.t || !entendu(k))) actives.delete(k);
    }
    const l = [...actives.values()].filter(a => a.dit).sort((a, b) => b.grave - a.grave || b.debut - a.debut);
    return l.length ? { txt: l[0].txt, reste: l.length - 1, ton: l[0].grave ? 'grave' : 'garde' } : avis && avis.fin > m ? { txt: avis.txt, reste: 0, ton: 'avis' } : null;
  }

  /* Changements ponctuels : arrivée, armistice, CrimeStat, hauteur, consommation du saut */
  let avant = null, saut = null; const PALIERS = [100, 50, 30, 20, 10, 5];
  function changements(x) {
    const n = { qt: x.qt, dest: x.q?.destination?.display_name || (x.qt === 'TRAVELING' ? avant?.dest : ''), arm: x.e?.location?.armistice_zone, crime: x.e?.crime_stat, h: x.i?.radar_altitude };
    if (x.qt === 'TRAVELING' && mesure(x.q.remaining_distance_m) && x.i?.quantum_fuel !== undefined) {
      saut ??= { d: x.q.remaining_distance_m, c: x.i.quantum_fuel }; const fait = saut.d - x.q.remaining_distance_m, use = saut.c - x.i.quantum_fuel;
      saut.reste = fait > saut.d * .15 && use > .002 ? x.i.quantum_fuel - use / fait * x.q.remaining_distance_m : undefined;
    } else saut = null;
    if (avant && x.t) {
      if (avant.qt === 'TRAVELING' && n.qt !== 'TRAVELING' && x.v) { session.sauts++; annoncer('voyage', avant.dest ? `Arrivée : ${avant.dest}` : 'Fin du saut quantum'); }
      if (avant.arm !== undefined && n.arm !== undefined && avant.arm !== n.arm) annoncer('zone', n.arm ? 'Zone d\u2019armistice : armes interdites' : 'Vous quittez la zone d\u2019armistice', n.arm ? 'Zone d\u2019armistice' : 'Fin d\u2019armistice');
      if (n.crime > avant.crime) annoncer('crime', `CrimeStat ${n.crime}`, `Attention, crime stat ${n.crime}`);
      if (x.train === 'DEPLOYED' && !x.sol && mesure(n.h) && mesure(avant.h) && n.h < avant.h) { const p = PALIERS.findLast(p => avant.h > p && n.h <= p); if (p) annoncer('approche', `${p} m du sol`, String(p)); }
    }
    avant = x.t ? n : null;
  }

  /* ---------- Session : gardée sur ce PC, une nouvelle après 30 minutes sans jeu ---------- */
  const neuve = () => ({ debut: Date.now(), vu: Date.now(), evt: Date.now(), jeu: 0, vol: 0, solde: null, gains: 0, frais: 0, sauts: 0, morts: 0, mvts: [] });
  let session = lire('session', null) || neuve(), sauve = 0;
  function suivreSession(x, evenements) {
    if (!x.vit) return; const m = Date.now(); if (m - session.vu > 18e5) session = neuve();
    const dt = Math.min(5, (m - session.vu) / 1000); session.vu = m; session.jeu += dt; if (x.v && !x.sol) session.vol += dt;
    const s = Number(x.e?._solde ?? x.e?.uec_balance);
    if (s > 0) { if (session.solde !== null && s !== session.solde) { const d = s - session.solde; if (d > 0) session.gains += d; else session.frais -= d; session.mvts.unshift({ t: m, d, ou: x.e.location?.hierarchy?.at(-1)?.display_name || '' }); session.mvts.length = Math.min(40, session.mvts.length); } session.solde = s; }
    for (const v of evenements) if (v.t > session.evt) { session.evt = v.t; if (fin(v.type, 'GAME_EVENT_TYPE_') === 'ACTOR_DEAD') { session.morts++; inscrire('Mort', 1); } }
    if (m - sauve > 5000) { sauve = m; ecrire('session', session); }
  }
  let minuteries = lire('minuteries', []);
  function minuterie(nom, min) { minuteries.push({ nom, fin: Date.now() + min * 6e4 }); minuteries.sort((a, b) => a.fin - b.fin); ecrire('minuteries', minuteries); lent(); }
  const sonner = () => { let c = false; for (const k of minuteries) if (!k.sonne && Date.now() >= k.fin) { k.sonne = c = true; annoncer('minuterie', `Terminé : ${k.nom}`); } if (c) { ecrire('minuteries', minuteries); aPeindre = ''; } };

  /* ---------- Commandes : [action, nom, état affiché, confirmation demandée] ---------- */
  const C = {
    pret: ['v_flightready', 'Prêt au vol', x => x.p && x.p.powerplants && x.p.engines], tour: ['v_atc_request', 'Contacter la tour'], train: ['v_toggle_landing_system', 'Train', x => x.train && x.train === 'DEPLOYED'],
    portes: ['v_toggle_all_doors', 'Portes', x => x.v?.doors && x.v.doors.open_state.endsWith('OPENED')], verrous: ['v_toggle_all_doorlocks', 'Verrous', x => x.v?.doors && x.v.doors.lock_state.endsWith('_LOCKED')], feux: ['v_lights', 'Feux', x => x.v?.lights_enabled],
    nuit: ['v_light_amplification_toggle', 'Vision nocturne', x => x.t?.turret ? !!x.t.turret.light_amplification : x.r?.flight_light_amplification], mode: ['v_master_mode_cycle', 'Changer de mode', x => MODES[fin(x.v?.master_mode?.mode, 'VEHICLE_MASTER_MODE_')]], vtol: ['v_vtol_toggle', 'VTOL', x => fin(x.f?.vtol, 'VEHICLE_COMPONENT_DEPLOYMENT_STATE_') === 'DEPLOYED'],
    scm: ['v_master_mode_set_scm', 'Mode SCM', x => x.mm && x.mm === 'SCM'], nav: ['v_master_mode_set_nav', 'Mode navigation', x => x.mm && x.mm === 'NAVIGATION'],
    quantum: ['v_set_quantum_mode', 'Mode quantum', x => x.poste === 'QUANTUM_NAVIGATION'], sauter: ['v_toggle_qdrive_engagement', 'Lancer ou arrêter le saut', x => x.qt === 'TRAVELING'], vol: ['v_set_flight_mode', 'Mode vol', x => x.poste === 'FLIGHT'], tir: ['v_set_guns_mode', 'Mode tir', x => x.poste === 'COMBAT'],
    scan: ['v_set_scan_mode', 'Mode scan', x => x.poste === 'SCANNING'], ping: ['v_invoke_ping', 'Ping radar'], scanner: ['v_scanning_trigger_scan', 'Scanner'], large: ['v_dec_scan_focus_level', 'Élargir le scan'], etroit: ['v_inc_scan_focus_level', 'Resserrer le scan'],
    ath: ['v_flight_advanced_hud_toggle', 'ATH avancé', x => x.mm === 'NAVIGATION' ? x.r?.advanced_hud_enabled_nav : x.r?.advanced_hud_enabled_scm],
    decouple: ['v_ifcs_vector_decoupling_toggle', 'Couplé', x => x.r?.ifcs_coupled?.active], limite: ['v_ifcs_speed_limiter_toggle', 'Limiteur de vitesse', x => x.r?.ifcs_speed_limiter?.active], prox: ['v_ifcs_proximity_assist_toggle', 'Aide de proximité', x => x.r?.ifcs_proximity_assist?.active],
    cardans: ['v_weapon_gimbals_state_toggle', 'Cardans bloqués', x => x.w?.settings?.gimbals_locked], alterne: ['v_weapon_staggered_fire_toggle', 'Tir alterné', x => x.w?.settings?.staggered_fire], tout: ['v_power_toggle', 'Tout le vaisseau', x => x.p?.powerplants, x => x.p?.powerplants], moteurs: ['v_power_toggle_thrusters', 'Énergie propulseurs', x => x.p?.engines, x => x.p?.engines], armes: ['v_power_toggle_weapons', 'Énergie armes', x => x.p?.weapons], bouclier: ['v_power_toggle_shields', 'Énergie boucliers', x => x.p?.shield_generators], hele: ['v_target_hail', 'Appeler la cible'], amarrer: ['v_toggle_docking_request', 'Demander l\u2019amarrage'],
    lag: ['v_weapon_pip_toggle_lead_lag', 'Viseur en retard', x => x.w?.settings?.use_lag_pips], lignes: ['v_weapon_pip_prec_line_toggle', 'Lignes de précision', x => x.w?.settings?.precision_lines], separes: ['v_weapon_pip_combination_type_toggle', 'Viseur unique', x => x.w?.settings?.use_single_pips], estompe: ['v_weapon_pip_fade_toggle', 'Viseurs estompés', x => x.w?.settings?.use_fading_pips], grands: ['v_weapon_ui_scale_toggle', 'Viseurs agrandis', x => x.w?.settings?.magnified_ui],
    t1: ['v_enter_remote_turret_1', 'Tourelle à distance 1'], t2: ['v_enter_remote_turret_2', 'Tourelle à distance 2'], t3: ['v_enter_remote_turret_3', 'Tourelle à distance 3'],
    minage: ['v_set_mining_mode', 'Mode minage', x => x.poste === 'MINING'], laser: ['v_toggle_mining_laser_type', 'Changer de laser'], m1: ['v_mining_use_consumable1', 'Module 1'], m2: ['v_mining_use_consumable2', 'Module 2'], m3: ['v_mining_use_consumable3', 'Module 3'], larguer: ['v_jettison_volatile_cargo', 'Larguer le minerai instable', null, () => true],
    recup: ['v_set_salvage_mode', 'Mode récupération', x => x.poste === 'SALVAGE'], tetes: ['v_salvage_focus_all_heads', 'Toutes les têtes'], gauche: ['v_salvage_focus_left', 'Tête gauche'], droite: ['v_salvage_focus_right', 'Tête droite'], fracture: ['v_salvage_focus_fracture', 'Fracturer'], desint: ['v_salvage_focus_disintegrate', 'Désintégrer'], plus: ['v_salvage_increase_beam_spacing', 'Écarter les faisceaux'], moins: ['v_salvage_decrease_beam_spacing', 'Rapprocher les faisceaux'],
    zone: ['v_atc_loading_area_request', 'Demander la zone de chargement'], eloigner: ['tractor_beam_vehicle_increase_distance', 'Éloigner la charge tractée'], rapprocher: ['tractor_beam_vehicle_decrease_distance', 'Rapprocher la charge tractée'],
    mobi: ['mobiglas', 'mobiGlas'], carte: ['v_starmap', 'Carte stellaire'], lampe: ['toggle_flashlight', 'Lampe torche'], casque: ['toggleEquipHelmet', 'Casque', null, x => x.env?.breathable_atmosphere === false], visiere: ['visor_wipe', 'Essuyer la visière'], saluer: ['emote_wave', 'Faire signe'],
  };
  const VOL = ['scm', 'nav', 'quantum', 'sauter', 'train', 'tour', 'feux'];
  const SITUATIONS = {
    sol: ['Posé', ['pret', 'tour', 'portes', 'verrous', 'feux', 'train', 'vtol', 'quantum', 'nuit', 'mobi', 'carte']],
    voyage: ['Voyage quantum', ['sauter', 'carte', 'mobi', 'bouclier', 'feux', 'vol', 'nuit']],
    combat: ['Combat', ['scm', 'nav', 'train', 'tour', 'cardans', 'alterne', 'decouple', 'bouclier', 'armes', 'scan', 'ping', 'hele', 'quantum', 'vol', 'ath', 'limite', 'nuit', 'feux']],
    minage: ['Minage', ['laser', 'm1', 'm2', 'm3', 'scan', 'tir', 'ping', 'larguer', 'decouple', 'prox', 'minage', 'nav', 'scm', 'quantum', 'sauter', 'vol', 'ath', 'feux', 'mobi']],
    recup: ['Récupération', ['tetes', 'gauche', 'droite', 'fracture', 'desint', 'plus', 'moins', 'scan', 'tir', 'recup', 'nav', 'scm', 'quantum', 'sauter', 'vol', 'ath', 'feux', 'mobi']],
    scan: ['Scan', ['scanner', 'ping', 'large', 'etroit', 'scan', 'nav', 'scm', 'quantum', 'sauter', 'vol', 'tir', 'minage', 'recup', 'hele', 'ath', 'mobi']],
    vol: ['En vol', [...VOL, 'decouple', 'limite', 'prox', 'vtol', 'tir', 'scan', 'minage', 'recup', 'ping', 'amarrer', 'ath', 'nuit', 'carte', 'mobi']],
    fret: ['Transport', ['quantum', 'sauter', 'train', 'tour', 'zone', 'eloigner', 'rapprocher', 'portes', 'nav', 'scm', 'amarrer', 'bouclier', 'ath', 'feux', 'mobi', 'carte']],
    explo: ['Exploration', ['scan', 'scanner', 'ping', 'quantum', 'sauter', 'large', 'etroit', 'feux', 'nuit', 'train', 'nav', 'scm', 'vtol', 'limite', 'ath', 'carte', 'mobi']],
    eva: ['En EVA', ['lampe', 'mobi', 'carte', 'visiere', 'casque']],
    pied: ['À pied', ['mobi', 'carte', 'lampe', 'visiere', 'casque', 'saluer']],
    pilote: ['Aux commandes', ['pret', 'portes', 'verrous', 'feux', 'tour', 'quantum', 'nuit', 'mobi', 'carte']],
    route: ['Au volant', ['minage', 'laser', 'scan', 'scanner', 'ping', 'tir', 'feux', 'portes', 'nuit', 'mobi', 'carte']],
    tourelle: ['En tourelle', ['cardans', 'alterne', 'lag', 'lignes', 'separes', 'estompe', 'grands', 'nuit', 'ping', 'hele', 'mobi', 'carte']],
    foreuse: ['Tourelle de minage', ['minage', 'laser', 'm1', 'm2', 'm3', 'scan', 'scanner', 'ping', 'large', 'etroit', 'larguer', 'mobi', 'carte']],
    siege: ['À un poste d\u2019équipage', ['t1', 't2', 't3', 'tir', 'scan', 'minage', 'recup', 'cardans', 'alterne', 'ping', 'nuit', 'mobi', 'carte']],
    rien: ['En attente du jeu', []],
  };
  /* Le joueur peut choisir ses boutons par situation : clés de C, ou « a: » suivi d'une commande du jeu */
  const DANGER = /self_destruct|eject|emergency_exit|jettison/;
  const cmd = k => C[k] || (k.startsWith('a:') ? [k.slice(2), joli(k.slice(2)), null, DANGER.test(k) ? () => true : null] : null), offerte = k => { const c = cmd(k); return !!c && actions.some(a => a.action_name === c[0]); };
  const listeDe = s => memoire.pupitre?.[s] || SITUATIONS[s][1];
  /* ---------- Mode de jeu : ce que le joueur est venu faire, en vaisseau comme à pied. Sans choix, le Pupitre suit le vaisseau. ---------- */
  const MODES_JEU = { '': 'Automatique', combat: 'Combat', minage: 'Minage', fret: 'Transport', recup: 'Récupération', explo: 'Exploration' };
  const activite = () => MODES_JEU[memoire.activite] ? memoire.activite : '', EN_VOL = new Set(['vol', 'combat', 'minage', 'recup', 'scan']);
  /* En vol, le mode choisi remplace la situation ; posé, en saut, en tourelle ou à pied, il met d'abord ses propres boutons */
  const cadre = s => activite() && EN_VOL.has(s) ? activite() : s;
  const ENTREE = { minage: ['minage'], recup: ['recup'] }, DABORD = { fret: { sol: ['zone', 'portes', 'eloigner', 'rapprocher', 'verrous'], pilote: ['portes', 'zone'] }, combat: { sol: ['pret', 'bouclier', 'armes'] }, explo: { pied: ['carte', 'lampe', 'casque'], eva: ['lampe', 'carte'] }, minage: { pied: ['lampe', 'casque'] }, recup: { pied: ['lampe', 'casque'] } };
  function boutonsDe(s) {
    const a = activite(), c = cadre(s); if (memoire.pupitre?.[c]) return [...new Set([...(EN_VOL.has(s) && ENTREE[a] || []), ...listeDe(c)])];
    return !a ? listeDe(s) : [...new Set(EN_VOL.has(s) ? [...(ENTREE[a] || []), ...listeDe(c), ...VOL] : [...(DABORD[a]?.[s] || []), ...listeDe(s)])];
  }
  /* Le jeu accepte sans rien faire « Mode vol » en SCM et « Mode tir » en navigation : inutile de les proposer */
  const touchesDe = (s, x) => boutonsDe(s).filter(k => offerte(k) && (k !== 'vol' || x.mm === 'NAVIGATION' || !x.v) && (k !== 'tir' || x.mm !== 'NAVIGATION'));
  /* En SCM le poste est toujours COMBAT, même pour se poser : le train sorti fait foi */
  /* Tourelle de minage : le nom du siège la trahit même en scan. Au passage d'un poste à l'autre, le jeu annonce brièvement COMBAT. */
  const foreuse = x => x.tireur && (x.poste === 'MINING' || /mole|mining/i.test(x.e?.seat_name || ''));
  const situation = x => !x.vit ? 'rien' : x.terre && /PILOT$/.test(x.e?.crew_role) ? 'route' : foreuse(x) ? 'foreuse' : x.tireur ? 'tourelle' : x.v ? (x.sol ? 'sol' : x.qt === 'TRAVELING' ? 'voyage' : x.poste === 'COMBAT' && x.train === 'DEPLOYED' ? 'vol' : { COMBAT: 'combat', TURRET: 'combat', MISSILE: 'combat', MINING: 'minage', SALVAGE: 'recup', SCANNING: 'scan' }[x.poste] || 'vol') : x.loco === 'EVA' ? 'eva' : x.loco === 'SEATED' ? (/PILOT$/.test(x.e?.crew_role) ? 'pilote' : 'siege') : /* assis, le jeu met plusieurs secondes à envoyer le vaisseau */ 'pied';
  let derniere = vue(null);
  /* États qui changent aussitôt, à la différence du train ou des portes */
  const INSTANTANES = new Set(['feux', 'nuit', 'quantum', 'vol', 'tir', 'scan', 'minage', 'recup', 'decouple', 'limite', 'prox', 'cardans', 'alterne', 'armes', 'bouclier', 'tout', 'moteurs', 'lag', 'lignes', 'separes', 'estompe', 'grands', 'ath']);
  const VISEURS = new Set(['lag', 'lignes', 'separes', 'estompe', 'grands']), VISEE = new Set([...VISEURS, 'cardans', 'alterne']);
  /* Vérifié dans une tourelle de Polaris : le jeu applique les réglages de viseur en SCM et les ignore en navigation */
  const horsScan = (k, x) => foreuse(x) && x.poste !== 'SCANNING' && ['scanner', 'large', 'etroit'].includes(k), /* MOLE, en jeu : refusés (MAP_INACTIVE) en mode minage */
    enPause = (k, x) => horsScan(k, x) || (VISEURS.has(k) && x.mm === 'NAVIGATION');
  /* Ces commandes ne savent qu'entrer dans un mode : pour en sortir, on revient au vol en navigation, aux armes en SCM */
  const ENTRER = new Set(['quantum', 'scan', 'minage', 'recup']), quitterMode = k => ENTRER.has(k) && derniere.v && !derniere.tireur && cmd(k)[2](derniere) ? derniere.mm === 'NAVIGATION' ? 'v_set_flight_mode' : 'v_set_guns_mode' : '';
  async function presser(k, b) {
    const [entree, titre, , sur] = cmd(k), sortir = action(quitterMode(k)) ? quitterMode(k) : '', nom = sortir || entree, a = action(nom) && viser(nom, b.getAttribute('aria-pressed') === 'true'); if (!a) return;
    if (sur?.(derniere) && !(+b.dataset.sur > performance.now())) { b.dataset.sur = performance.now() + 3000; b.classList.add('confirme'); b.lastChild.textContent = 'Confirmer ?'; setTimeout(() => { if (!b.classList.contains('confirme')) return; b.classList.remove('confirme'); b.lastChild.textContent = ''; }, 3000); return; }
    const fixe = nom.startsWith('v_set_'), avant = !!cmd(k)[2]?.(derniere), voulu = !sortir && (fixe || !avant); b.dataset.sur = 0; b.classList.remove('confirme'); const r = await tirer(a, b); if (r !== 'Envoyée') return dire(`${titre} : ${r}`, true);
    /* Le jeu peut accepter une commande sans l'appliquer : on le dit, et le clic suivant essaie l'autre commande */
    if (INSTANTANES.has(k) && avant !== voulu) setTimeout(() => {
      const f = cmd(k)[2](derniere); if (f !== undefined && !!f === voulu && voulu && k === 'nuit' && !derniere.tireur) dire('Vision nocturne activée. Elle ne se voit qu\u2019à travers la verrière, depuis le cockpit.'); if (f === undefined || !!f === voulu) return; tracer(`sans effet : ${a.action_name}`);
      if (k === 'quantum' && voulu && derniere.mm !== 'NAVIGATION') return dire('Le mode quantum demande le mode navigation. Appuyez d\u2019abord sur « Mode navigation ».', true);
      if (VISEE.has(k) && derniere.mm === 'NAVIGATION') return dire(`${titre} : le jeu n\u2019a rien changé, car le vaisseau est sans doute en navigation. Réessayez en mode SCM.`, true); /* la commande n'est pas en cause : on garde la même */
      sansEffet.has(nom) ? sansEffet.delete(nom) : sansEffet.add(nom); dire(`${titre} : le jeu n\u2019a rien changé. Réessayez, ou vérifiez le mode du vaisseau.`, true);
    }, 1500);
  }

  /* ---------- Chiffres utiles : [nom, valeur, niveau 0 à 1 ou rien] ---------- */
  const part = (n, v, s) => v === undefined ? null : [n, pct(v), v, s === undefined ? '' : `vide dans ${Vol.environ(s)}`], jauge = (n, g, s) => part(n, ratio(g), s) || [n, '–'];
  function chiffres(x, s) {
    const b = part('Boucliers', x.v?.shields?.level), h2 = part('Hydrogène', x.i?.hydrogen_fuel, Vol.h2()), at = Vol.dernier(), qf = part('Carburant quantum', x.i?.quantum_fuel), co = part('Coque', x.v?.health), vit = x.i && ['Vitesse', num(x.i.speed, 0, 'm/s')], ha = x.i && ['Hauteur sol', dist(x.i.radar_altitude)];
    const mode = activite(), ct = x.e?.tracked_contract?.details, env = x.env, fini = Number(ct?.ends_at_unix_ms), contrat = [ct?.objectives_total ? ['Avancement', `${ct.objectives_completed} / ${ct.objectives_total}`, ct.objectives_completed / ct.objectives_total] : null, fini > Date.now() ? ['Temps restant', duree((fini - Date.now()) / 1000)] : null];
    const dehors = [env?.external_temperature !== undefined && ['Température extérieure', num(env.external_temperature, 0, '°C')], env?.ambient_radiation_rate > 0 && ['Radiation', num(env.ambient_radiation_rate, 1)], env?.breathable_atmosphere !== undefined && ['Air respirable', env.breathable_atmosphere ? 'Oui' : 'Non']];
    if (mode && x.v && EN_VOL.has(s)) { const l = { fret: [...contrat, vit, ha, h2, qf, co], explo: [h2, qf, vit, ha, part('Boost', x.i?.boost?.reserves), co] }[mode]; if (l) return l.filter(Boolean); s = mode === 'combat' ? 'combat' : 'vol'; }
    if (mode && !x.v && (s === 'pied' || s === 'eva')) {
      const sante = jauge('Santé', x.vit?.health), o2 = jauge('Oxygène du sang', x.vit?.oxygen, Vol.o2()), pouls = x.vit?.heart_rate > 0 && ['Pouls', num(x.vit.heart_rate, 0, 'bpm')], arm = x.e?.location?.armistice_zone;
      return ({ combat: [sante, o2, pouls, arm !== undefined && ['Armes', arm ? 'Interdites ici' : 'Autorisées']], fret: [...contrat, sante, o2] }[mode] || [sante, o2, ...dehors, jauge('Hydratation', x.vit?.thirst)]).filter(Boolean);
    }
    const armes = x.w?.weapons || [], leurres = x.w?.countermeasures || [];
    if (s === 'foreuse') return [['Commande active', x.poste === 'MINING' ? 'Minage' : x.poste === 'SCANNING' ? 'Scan' : '–'], ...chiffres(x, 'tourelle')];
    const l = { tourelle: [x.v && x.p?.shield_generators === false ? ['Boucliers', 'Coupés'] : b, co, armes.length && ['Armes prêtes', `${armes.filter(a => a.is_powered && a.ready_to_fire).length} / ${armes.length}`], x.mm && ['Mode du vaisseau', MODES[x.mm] || x.mm], x.qt === 'TRAVELING' ? ['Arrivée dans', duree(x.q?.eta_seconds)] : vit, leurres.some(c => c.amount) && ['Leurres et paillettes', leurres.map(c => c.amount).join(' / ')]], sol: [co, b, h2, qf, at && ['Dernier atterrissage', at.note, undefined, `contact à ${num(at.vz, 1, 'm/s')}`]], voyage: [['Arrivée dans', duree(x.q?.eta_seconds)], ['Distance', dist(x.q?.remaining_distance_m)], qf, mesure(saut?.reste) ? ['À l\u2019arrivée, environ', pct(Math.max(0, saut.reste)), Math.max(0, saut.reste)] : ['À l\u2019arrivée', 'Calcul…']],
      combat: [b, co, ['Leurres et paillettes', x.w?.countermeasures?.length ? x.w.countermeasures.map(c => c.amount).join(' / ') : '–'], part('Boost', x.i?.boost?.reserves), vit], rien: [] }[s] || (x.v ? [vit, ha, b, co, h2, qf] : [jauge('Santé', x.vit?.health), jauge('Oxygène du sang', x.vit?.oxygen, Vol.o2()), jauge('Hydratation', x.vit?.thirst), jauge('Satiété', x.vit?.hunger)]);
    return l.filter(Boolean);
  }
  function controle(x) {
    const p = x.p, d = x.v?.doors, i = x.i, pannes = Object.entries(SYSTEMES).filter(([k]) => alarme(x, k)).map(k => k[1]);
    return [p && ['Réacteur et moteurs allumés', p.powerplants && p.engines], p && ['Refroidissement et survie allumés', p.coolers && p.life_support], x.v?.shields && p && ['Boucliers allumés', p.shield_generators], d && ['Portes fermées', !d.open_state.endsWith('OPENED')],
      i && [`Hydrogène à ${pct(i.hydrogen_fuel)}`, i.hydrogen_fuel >= .25], i?.quantum_fuel !== undefined && [`Carburant quantum à ${pct(i.quantum_fuel)}`, i.quantum_fuel >= .25], x.v?.health !== undefined && [`Coque à ${pct(x.v.health)}`, x.v.health >= .7], x.v?.annunciators && [pannes.length ? `À vérifier : ${pannes.join(', ')}` : 'Aucune alerte des systèmes', !pannes.length]].filter(Boolean);
  }

  /* ---------- Dessin : partagé par l'onglet et la mini-fenêtre ---------- */
  const texte = (n, t) => { t = tr(t); if (n.textContent !== t) n.textContent = t; };
  const panneau = mini => ({ mini, forme: '', chiffres: el('div', { className: 'pu-chiffres' }), touches: el('div', { className: 'pu-touches' }) });
  const grand = panneau(false); let petit = null, fenetre = null;
  function peindre(p, x, s) {
    const c = chiffres(x, s), t = touchesDe(s, x).slice(0, p.mini ? 6 : 99), forme = s + c.map(a => a[0]) + t;
    if (forme !== p.forme) {
      p.forme = forme; p.change = performance.now(); /* un clic parti pendant le changement viserait un autre bouton */
      p.chiffres.replaceChildren(...c.map(([n]) => el('div', {}, el('span', {}, n), el('b'), el('i'), el('small'))));
      p.touches.replaceChildren(...t.map(k => el('button', { className: 'touche', onclick: e => { if (performance.now() - p.change > 400) presser(k, e.currentTarget); } }, el('b', {}, cmd(k)[1]), el('span'))));
      if (!p.mini && s !== 'rien' && !t.length) p.touches.append(el('p', { className: 'info' }, 'Aucune commande reçue du jeu. Mettez Game Telemetry Actions sur Oui dans ses options.'));
    }
    c.forEach(([, v, r, s], k) => { const n = p.chiffres.children[k]; texte(n.children[1], v); texte(n.children[3], s || ''); n.children[2].hidden = r === undefined; if (r !== undefined) { n.children[2].style.setProperty('--v', Math.max(0, Math.min(1, r))); n.children[2].style.setProperty('--n', couleur(r)); } });
    t.forEach((k, j) => { const b = p.touches.children[j], f = cmd(k)[2], pause = enPause(k, x); if (b.classList.contains('pause') !== pause) { b.classList.toggle('pause', pause); b.disabled = pause; } if (pause) { b.disabled = true; b.classList.remove('on'); b.removeAttribute('aria-pressed'); return texte(b.lastChild, horsScan(k, x) ? 'En mode scan seulement' : 'En mode SCM seulement'); } if (!f || b.classList.contains('confirme')) return; const v = f(x); const m = typeof v === 'string'; b.classList.toggle('on', !!v && !m); if (v === undefined || m) b.removeAttribute('aria-pressed'); else b.setAttribute('aria-pressed', !!v); texte(b.lastChild, v === undefined ? '' : m ? v : v ? 'Actif' : 'Inactif'); });
  }
  /* ---------- Mode expert : énergie du vaisseau ---------- */
  /* Le jeu ne donne que « allumé » ou « éteint », jamais la répartition. Ses commandes d'assignation existent mais ne sont pas ouvertes à l'API (5.0) : les + et − apparaîtront si elles le deviennent. */
  const ALIM = ['tout', 'moteurs', 'armes', 'bouclier'], TEMOIN = { powerplants: 'pwr', engines: 'thr', weapons: 'wpn', shield_generators: 'shld', coolers: 'cool', sensors: 'radr' }, FACES = { 1: ['Tout autour'], 2: ['Avant', 'Arrière'], 4: ['Avant', 'Arrière', 'Gauche', 'Droite'] };
  const REPARTIR = [['Armes', 'weapons', 'weapon'], ['Boucliers', 'shields', 'shield'], ['Moteurs', 'engine', 'engine']], assigner = (e, c, s) => action(`v_engineering_assignment_${e}_${s}`) || action(`v_capacitor_assignment_${c}_${s}`);
  const refaire = (n, f, faire) => { if (n._f !== f) { n._f = f; n.replaceChildren(...faire()); } };
  function energie(x) {
    $('pu-energie').hidden = !memoire.expert; $('pu-expert').setAttribute('aria-pressed', !!memoire.expert); if (!memoire.expert) return;
    const la = !!x.p; $('en-vide').hidden = la; $('en-corps').hidden = !la; if (!la) return;
    const t = ALIM.filter(offerte), rep = REPARTIR.filter(r => assigner(r[1], r[2], 'increase') && assigner(r[1], r[2], 'decrease'));
    refaire($('en-touches'), t.join() + '|', () => t.map(k => el('button', { className: 'touche', onclick: e => presser(k, e.currentTarget) }, el('b', {}, cmd(k)[1]), el('span'))));
    t.forEach((k, i) => { const b = $('en-touches').children[i], v = !!cmd(k)[2](x); if (b.classList.contains('confirme')) return; b.classList.toggle('on', v); b.setAttribute('aria-pressed', v); texte(b.lastChild, v ? 'Allumé' : 'Éteint'); });
    refaire($('en-repartir'), rep.join() + '|', () => rep.length ? rep.map(([n, e, c]) => el('div', { className: 'en-rep' }, el('b', {}, n), ...[['decrease', '−', 'Baisser'], ['increase', '+', 'Augmenter']].map(([s, signe, mot]) => el('button', { title: mot, 'aria-label': mot, onclick: async ev => { const r = await tirer(assigner(e, c, s), ev.currentTarget); if (r !== 'Envoyée') dire(r, true); } }, signe)))) : [el('p', { className: 'info' }, 'Le jeu ne transmet pas encore la répartition de puissance entre les modules, et ne laisse pas la console la régler.')]);
    const sys = Object.entries(ENERGIE).filter(([k]) => k in x.p).map(([k, n]) => [n, x.p[k], TEMOIN[k] ? voyant(x, TEMOIN[k]) : '', k in BASCULES]); if (voyant(x, 'qdrv')) sys.push(['Moteur quantum', voyant(x, 'qdrv') !== 'OFF', voyant(x, 'qdrv'), true]);
    refaire($('en-systemes'), JSON.stringify(sys), () => sys.map(([n, on, a, sur]) => { const g = on && /^MAJOR/.test(a) ? 'grave' : on && /^MINOR/.test(a) ? 'alerte' : on ? 'on' : ''; return el('li', { className: g }, el('span', {}, n), el('b', {}, g === 'grave' ? 'Alerte majeure' : g === 'alerte' ? 'Alerte mineure' : on ? 'Allumé' : sur ? 'Éteint' : 'Éteint ou absent')); }));
    const f = x.v.shields?.faces || [], noms = FACES[f.length] || f.map((_, i) => `Face ${i + 1}`); $('en-bloc-faces').hidden = !f.length;
    refaire($('en-faces'), f.map(v => Math.round(v * 100)).join(), () => f.map((v, i) => { const j = el('i'); j.style.setProperty('--v', Math.max(0, Math.min(1, v))); j.style.setProperty('--n', couleur(v)); return el('li', {}, el('span', {}, noms[i]), j, el('b', {}, pct(v))); }));
    const w = (x.w?.weapons || []).map((a, i) => [(a.name || 'Arme ' + (i + 1)).replace(/_\d{6,}$/, '').replace(/_/g, ' '), a.ready_to_fire ? 'Prête' : a.is_powered ? 'Bloquée' : 'Éteinte']); $('en-bloc-armes').hidden = !w.length;
    refaire($('en-armes'), JSON.stringify(w), () => w.map(([n, e]) => el('li', { className: e === 'Prête' ? 'on' : '' }, el('span', {}, n), el('b', {}, e))));
  }
  $('pu-expert').onclick = () => { memoire.expert = !memoire.expert; garder(); energie(derniere); if (memoire.expert) $('pu-energie').scrollIntoView({ block: 'nearest' }); };

  /* ---------- Outils du mode de jeu ---------- */
  let signature = '';
  const nu = (t, tag = 'span') => el(tag, { 'data-brut': '' }, t), mot = t => el('p', { className: 'info' }, t), aller = (nom, vue) => { if (vue) Minage.montrer(vue); onglets.find(b => b.dataset.ecran === nom).click(); };
  const bloc = (titre, l, vide) => el('div', {}, el('h3', {}, titre), ...(l.length ? l : [mot(vide)])), rang = (a, b, c) => el('div', { className: 'mn-ligne' }, el('span', {}, a), b, ...(c ? [el('small', {}, ...[c].flat())] : []));
  const surCarte = o => el('button', { className: 'lien', title: 'Voir sur la carte', onclick: () => { Carte.montrer(o.nom, o.sys); aller('carte'); } }, nu(o.nom));
  const sansPrix = () => !Commerce.lu() ? mot('Chargement…') : el('div', {}, mot('Il faut d\u2019abord télécharger les prix et les gisements.'), el('button', { onclick: async e => { e.target.disabled = true; await Commerce.telecharger(); lent(); } }, 'Télécharger les prix'));
  const OUTILS = {
    minage: x => {
      if (!Minage.pret()) return [sansPrix()]; Minage.maj(x.t);
      const lieux = nom => Minage.ou(nom).slice(0, 4).map(g => rang(Minage.but(g), Minage.part(g.part), [Minage.loin(g), ...(g.sauts ? [', ', nu(g.sys)] : [])])), c = Minage.choix(), prevus = Plans.aMiner(), ici = Minage.ici(), etSys = g => [...(Minage.loin(g) ? [', ', el('span', {}, Minage.loin(g))] : []), ...(g.sauts ? [', ', nu(g.sys)] : [])];
      const nom = n => el('button', { className: 'lien', title: 'Voir où le trouver', onclick: () => { Minage.prendre(n); $('ou-minerai').value = n; outils(derniere, true); } }, nu(n));
      return [el('div', { className: 'mn-trois' }, bloc('Où en trouver', c ? lieux(c) : [], 'Choisissez un minerai.'),
        ...(prevus.length ? [bloc('Pour vos fabrications', prevus.map(n => { const g = Minage.ou(n)[0]; return rang(nom(n), g ? Minage.part(g.part) : '', g ? [Minage.but(g), ...etSys(g)] : []); }))] : []),
        bloc(!ici || ici.exact ? 'À miner ici' : 'À miner au plus près', [...(ici && !ici.exact ? [el('p', { className: 'ou-pres' }, Minage.but(ici), ...etSys(ici))] : []), ...(ici?.l || []).slice(0, 8).map(([n, genre, p]) => rang(nom(n), Minage.part(p), { vaisseau: 'Au vaisseau', roc: 'Au ROC', main: 'À la main' }[genre]))], 'Position inconnue.')), el('button', { onclick: () => aller('commerce', 'minage') }, 'Minerais, vente et raffinage')];
    },
    combat: x => {
      const f = x.v?.shields?.faces || [], noms = FACES[f.length] || f.map((_, i) => `Face ${i + 1}`), w = x.w?.weapons || [], porte = !x.v && etat.equipement || [], arme = porte.filter(p => /^wep_/.test(p.port || p[0])), soin = porte.filter(p => /^medpen/.test(p.port || p[0]));
      return x.v ? [el('div', { className: 'mn-trois' }, bloc('Boucliers', f.map((v, i) => rang(noms[i], nu(pct(v), 'b'))), 'Aucune donnée de bouclier.'), bloc('Armes', w.map((a, i) => rang(nu((a.name || `Arme ${i + 1}`).replace(/_\d{6,}$/, '').replace(/_/g, ' ')), el('b', {}, a.ready_to_fire ? 'Prête' : a.is_powered ? 'Bloquée' : 'Éteinte'))), 'Aucune arme annoncée par le jeu.'))]
        : [el('div', { className: 'mn-trois' }, bloc('Armes portées', arme.map(p => rang(nu(p.nom || p[1]), '')), 'Aucune arme portée connue.'), bloc('Soins', soin.length ? [rang('Stylos médicaux', nu(String(soin.length), 'b'))] : [], 'Aucun stylo médical connu.'))];
    },
    fret: x => {
      const l = (etat.contrats || []).filter(c => !c.etat), s = Carte.situation()?.sys || '';
      return [el('div', { className: 'mn-trois' }, bloc('Contrats en cours', l.slice(-4).reverse().map(c => el('div', { className: 'ou-contrat' }, nu(c.titre, 'b'), el('ul', {}, ...c.objectifs.map(o => el('li', { className: o.fait ? 'fait' : '', 'data-brut': '' }, o.texte))))), 'Aucun contrat en cours.'),
        Commerce.pret() ? bloc(s ? 'Meilleurs trajets de ce système' : 'Meilleurs trajets', Commerce.trajets(s).map(([p, a, v, q, gain]) => el('div', { className: 'ou-trajet' }, el('div', { className: 'ligne' }, nu(p, 'b'), nu(`+${num(gain, 0, 'aUEC')}`, 'b')), el('small', {}, el('span', {}, 'Acheter'), nu(` ${num(q)} SCU `)), Commerce.lieu(a), el('small', {}, 'Vendre'), Commerce.lieu(v))), 'Aucun trajet rentable avec ces réglages.') : sansPrix()), el('button', { onclick: () => aller('commerce', 'trajets') }, 'Régler la soute et le budget')];
    },
    recup: () => {
      const s = Carte.situation()?.sys || ''; if (!Commerce.pret()) return [sansPrix()];
      return [el('div', { className: 'mn-trois' }, ...['Recycled Material Composite', 'Construction Materials', 'Scrap'].map(n => { const l = Commerce.ventes(n, s), b = bloc(n, l.map(p => el('div', { className: 'co-prix' }, Commerce.lieu(p[1]), nu(num(p[3], 0, 'aUEC'), 'b'), el('small', {}, Commerce.age(p[6])))), 'Aucun relevé dans ce système.'); b.firstChild.setAttribute('data-brut', ''); return b; })), mot('Meilleurs prix de vente par SCU, dans votre système.')];
    },
    explo: () => { const l = Carte.stations(6); return [el('div', { className: 'mn-trois' }, bloc('Stations les plus proches', l.map(({ o, d }) => rang(surCarte(o), nu(dist(d), 'b'))), 'Position inconnue.')), el('button', { onclick: () => aller('carte') }, 'Ouvrir la carte')]; },
  };
  let outilVu = 0;
  function outils(x, tout) {
    const a = activite() || (situation(x) === 'foreuse' ? 'minage' : ''), m = performance.now(), n = $('pu-outil'); n.hidden = !a; if (!a || !tout && m - outilVu < 1000) return; outilVu = m; if (a !== 'explo' && a !== 'combat') Commerce.ouvrir();
    texte($('ou-titre'), MODES_JEU[a]); $('ou-soute').hidden = a !== 'minage';
    refaire($('ou-saisie'), a + (a === 'minage' && Minage.pret()), () => a !== 'minage' || !Minage.pret() ? [] : (() => {
      const rep = el('div', { 'aria-live': 'polite' }), radar = el('input', { type: 'number', min: 1, max: 200000, inputMode: 'numeric', placeholder: '12810', value: signature, oninput: e => { signature = e.target.value; rep.replaceChildren(...Minage.reponse(+signature)); } });
      const choix = el('select', { id: 'ou-minerai', 'aria-label': 'Minerai', onchange: e => { Minage.prendre(e.target.value); outils(derniere, true); } }, el('option', { value: '' }, 'Choisir un minerai'), ...Minage.noms().map(v => el('option', { value: v, 'data-brut': '' }, v))); choix.value = Minage.choix(); rep.replaceChildren(...Minage.reponse(+signature));
      avecRecherche(choix); return [el('div', { className: 'co-form' }, el('label', { className: 'champ' }, 'Signature lue sur le radar', ' ', radar), el('label', { className: 'champ' }, 'Minerai', ' ', choix.parentElement)), rep];
    })());
    /* Ne redessine que si le contenu change : un clic ne doit pas viser un bouton remplacé entre-temps */
    const neuf = el('div', {}, ...OUTILS[a](x)), corps = $('ou-corps'), f = a + neuf.textContent; if (corps._f !== f) { corps._f = f; corps.replaceChildren(...neuf.childNodes); }
  }
  function choixMode() { const a = activite(); for (const b of $('pu-modes').children) b.setAttribute('aria-pressed', b.dataset.mode === a); }
  $('pu-modes').append(...Object.entries(MODES_JEU).map(([k, n]) => el('button', { 'data-mode': k, onclick: () => { memoire.activite = k; garder(); choixMode(); outils(derniere, true); suivre(etat); if (ecran === 'pupitre') pupitre(derniere, situation(derniere)); } }, n))); choixMode();

  let aPeindre = '', seconde = 0;
  function pupitre(x, s) {
    $('pu-situation').dataset.s = s; texte($('pu-situation'), SITUATIONS[s][0]); texte($('pu-lieu'), s === 'voyage' && x.q.destination ? `Vers ${x.q.destination.display_name}` : x.e?.location?.hierarchy?.at(-1)?.display_name || ''); peindre(grand, x, s); $('pu-note').hidden = s !== 'route' || !!x.v; $('pu-minage').hidden = activite() === 'minage' || s !== 'route' && s !== 'minage'; energie(x); outils(x);
    const l = s === 'sol' ? controle(x) : []; $('pu-controle').hidden = !l.length;
    if (l.length) { const n = l.filter(a => !a[1]).length, f = l.join('|'); texte($('pu-pret'), n ? `${n} point${n > 1 ? 's' : ''} à voir avant de décoller` : 'Prêt au décollage'); $('pu-pret').className = n ? 'garde' : 'bon'; if ($('pu-liste')._f !== f) { $('pu-liste')._f = f; $('pu-liste').replaceChildren(...l.map(([t, ok]) => el('li', { className: ok ? 'ok' : 'non' }, t, el('span', {}, ok ? 'Bon' : 'À voir')))); } }
    if (Date.now() - seconde > 900 || !aPeindre) { seconde = Date.now(); aPeindre = 'fait'; lent(); }
  }
  const argent = n => memoire.discret ? '•••' : num(n, 0, 'aUEC'), signe = n => memoire.discret ? '•••' : (n > 0 ? '+' : '') + num(n, 0, 'aUEC');
  function lent() {
    Vol.peindre();
    const net = session.gains - session.frais, c = x => el('div', { className: 'ligne' }, el('span', {}, x[0]), el('b', {}, x[1]));
    $('pu-session').replaceChildren(...[['Résultat', signe(net)], ['Par heure', session.jeu > 300 ? signe(Math.round(net / session.jeu * 3600)) : 'Après 5 min de jeu'], ['Gagné', argent(session.gains)], ['Dépensé', argent(session.frais)], ['Temps de jeu', duree(session.jeu)], ['Dont en vol', duree(session.vol)], ['Sauts quantum', num(session.sauts)], ['Morts', num(session.morts)]].map(c));
    $('pu-mvts').replaceChildren(...session.mvts.slice(0, 6).map(m => c([`${new Date(m.t).toLocaleTimeString(Langue.region, { hour: '2-digit', minute: '2-digit' })} ${m.ou}`, signe(m.d)])));
    $('pu-minuteries').replaceChildren(...minuteries.map(k => el('div', { className: 'ligne' + (k.sonne ? ' sonne' : '') }, el('span', {}, k.nom), el('b', {}, k.sonne ? 'Terminé' : duree((k.fin - Date.now()) / 1000)), el('button', { className: 'cliq', title: `Retirer ${k.nom}`, onclick: () => { minuteries = minuteries.filter(o => o !== k); ecrire('minuteries', minuteries); lent(); } }, 'Retirer'))));
    if ($('pu-fil').open) $('pu-evts').replaceChildren(...(fil.length ? fil.slice(0, 40).map(e => el('div', { className: 'ligne' + (e.grave ? ' grave' : '') }, el('span', {}, new Date(e.t).toLocaleTimeString(Langue.region, { hour: '2-digit', minute: '2-digit' })), el('b', {}, e.txt))) : [el('p', { className: 'info' }, 'Alertes, arrivées et atterrissages s\u2019inscriront ici.')]));
    texte($('pu-voix'), !memoire.voix ? 'Activer la voix' : eveillee() ? 'Couper la voix' : 'Cliquez pour réveiller la voix'); $('pu-voix').setAttribute('aria-pressed', !!memoire.voix);
  }
  function bandeau(n, a) { n.className = 'bandeau' + (a ? ' ' + a.ton : ''); n.hidden = !a; if (a) texte(n, a.txt + (a.reste ? `, et ${a.reste} autre${a.reste > 1 ? 's' : ''}` : '')); }

  /* ---------- Mini-fenêtre toujours au premier plan (Chrome et Edge) ---------- */
  async function detacher() {
    if (fenetre) return fenetre.close();
    if (!('documentPictureInPicture' in window)) return dire('La mini-fenêtre demande Chrome ou Edge. Ouvrez-y cette page.', true);
    try { fenetre = await documentPictureInPicture.requestWindow({ width: 380, height: 400 }); } catch { return dire('Le navigateur a refusé d\u2019ouvrir la mini-fenêtre.', true); }
    const d = fenetre.document; d.documentElement.lang = Langue.code; d.title = tr('Pupitre'); d.head.append(el('link', { rel: 'stylesheet', href: new URL('style.css', location.href).href })); d.body.className = 'mini';
    petit = panneau(true); petit.alerte = el('div', { className: 'bandeau', hidden: true }); petit.titre = el('div', { className: 'mini-titre' }, el('b'), el('span'));
    d.body.append(petit.alerte, petit.titre, petit.chiffres, petit.touches); Langue.suivre(d.body); texte($('pu-mini'), 'Fermer la mini-fenêtre');
    fenetre.addEventListener('pagehide', () => { fenetre = petit = null; texte($('pu-mini'), 'Ouvrir la mini-fenêtre'); }); suivre(etat);
  }

  /* Appelé à chaque trame, même quand un autre onglet est ouvert */
  function suivre(n) {
    const x = derniere = vue(n.phase === 'direct' ? n.trame : null), s = situation(x);
    const pose = Vol.suivre(x, n.evenements || []); if (pose) annoncer('atterrissage', `Atterrissage ${pose.note} : ${num(pose.vz, 1, 'm/s')}`, `Atterrissage ${pose.note}`);
    changements(x); suivreSession(x, n.evenements || []); sonner(); const a = alerter(x); bandeau($('alerte'), a);
    if (petit) { fenetre.document.documentElement.style.setProperty('--t', document.documentElement.style.getPropertyValue('--t') || TEINTES.RSI); bandeau(petit.alerte, a); texte(petit.titre.children[0], SITUATIONS[s][0]); texte(petit.titre.children[1], $('pu-lieu').textContent && x.q?.destination && s === 'voyage' ? `Vers ${x.q.destination.display_name}` : x.e?.location?.hierarchy?.at(-1)?.display_name || ''); peindre(petit, x, s); }
  }

  /* Appel à l'aide : prépare un message et le copie, sur un clic. Le joueur le colle lui-même : la licence du SDK interdit à l'outil d'envoyer la télémétrie. */
  function appelAide(x) {
    const p = (n, v) => v === undefined ? null : `${tr(n)} ${pct(v)}`, lieux = [...new Set((x.e?.location?.hierarchy || []).map(h => h.display_name).filter(Boolean))];
    const etats = [p('Santé', ratio(x.vit.health)), x.v ? p('Coque', x.v.health) : p('Oxygène du sang', ratio(x.vit.oxygen)), p('Boucliers', x.v?.shields?.level), p('Hydrogène', x.i?.hydrogen_fuel)];
    const phrases = [lieux.join(' › ') || tr('Lieu inconnu'), [x.v?.name, tr(SITUATIONS[situation(x)][0])].filter(Boolean).join(', '), etats.filter(Boolean).join(', '), [...actives.values()].filter(a => a.dit && a.grave).map(a => tr(a.txt)).join(', ')];
    return `🆘 ${tr('À l\u2019aide !')} ${phrases.filter(Boolean).join('. ')}.`;
  }
  async function copier(txt) {
    try { await navigator.clipboard.writeText(txt); return true; } catch {}
    const z = el('textarea', { value: txt, readOnly: true }); z.style.cssText = 'position:fixed;opacity:0'; document.body.append(z); z.select(); /* tablette en Wi-Fi : pas de presse-papiers moderne sans HTTPS */
    try { return document.execCommand('copy'); } catch { return false; } finally { z.remove(); }
  }
  $('pu-aide').onclick = async () => { if (!derniere.vit) return dire('Connectez d\u2019abord le jeu.', true); const m = appelAide(derniere); await copier(m) ? dire(`Copié, collez-le dans Discord : ${m}`) : dire('Copie refusée', true); };

  $('pu-fil').ontoggle = () => lent();
  /* ---------- Choix des boutons ---------- */
  function editeur() {
    const s = $('bo-situation').value, l = listeDe(s), poser = n => { (memoire.pupitre ??= {})[s] = n; garder(); editeur(); }, bouger = (i, d) => { const n = [...l], j = i + d; if (j < 0 || j >= n.length) return; [n[i], n[j]] = [n[j], n[i]]; poser(n); };
    const petit = (t, nom, f) => { const b = el('button', { type: 'button', title: nom, onclick: f }, t); b.setAttribute('aria-label', nom); return b; };
    $('bo-liste').replaceChildren(...l.filter(cmd).map(k => { const i = l.indexOf(k), n = cmd(k)[1]; return el('div', { className: 'bo-rang' + (offerte(k) ? '' : ' absent') }, el('span', {}, n), petit('▲', 'Monter', () => bouger(i, -1)), petit('▼', 'Descendre', () => bouger(i, 1)), petit('✕', 'Retirer', () => poser(l.filter(x => x !== k)))); }));
    const pris = new Set(l.map(k => cmd(k)?.[0])), nommes = Object.keys(C).filter(k => offerte(k) && !l.includes(k)), connus = new Set(Object.values(C).map(c => c[0]));
    $('bo-ajout').replaceChildren(el('option', { value: '' }, 'Choisir…'), ...nommes.map(k => el('option', { value: k }, C[k][1])), ...actions.filter(a => !connus.has(a.action_name) && !pris.has(a.action_name)).map(a => el('option', { value: 'a:' + a.action_name }, joli(a.action_name))));
    $('bo-ajout').onchange = e => { if (e.target.value) poser([...l, e.target.value]); }; $('bo-defaut').disabled = !memoire.pupitre?.[s];
  }
  $('bo-situation').append(...Object.entries(SITUATIONS).filter(([k]) => k !== 'rien').map(([k, v]) => el('option', { value: k }, v[0]))); $('bo-situation').onchange = editeur; avecRecherche($('bo-ajout'));
  $('bo-defaut').onclick = () => { delete memoire.pupitre?.[$('bo-situation').value]; garder(); editeur(); };
  $('pu-editer').onclick = () => { const s = situation(derniere); $('bo-situation').value = s === 'rien' ? cadre('vol') : cadre(s); editeur(); $('dlg-boutons').showModal(); };

  $('pu-panneau').append(grand.chiffres, grand.touches);
  $('pu-mini').onclick = detacher;
  $('pu-voix').onclick = () => { if (!voixPrete()) return dire('Ce navigateur n\u2019a pas de voix.', true); const dort = memoire.voix && !vive; vive = true; memoire.voix = dort || !memoire.voix; garder(); if (memoire.voix) parler('Voix activée', true); else speechSynthesis.cancel(); lent(); };
  $('pu-volume').value = memoire.volume ?? 80; $('pu-volume').onchange = e => { memoire.volume = +e.target.value; garder(); biper(); parler('Volume réglé', true); };
  /* ---------- Fenêtre des alertes ---------- */
  function reglages() {
    const regler = (k, v) => { const a = memoire.alertes ||= {}; a[k] = { ...a[k], ...v }; garder(); }, options = () => Object.entries(FACONS).map(([v, n]) => el('option', { value: v }, n));
    $('al-liste').replaceChildren(...[['Alertes graves', ALERTES.filter(a => a[3])], ['Alertes simples', ALERTES.filter(a => !a[3])], ['Avis', AVIS]].flatMap(([titre, l]) => [el('h3', {}, titre), ...l.map(([k, nom, dit]) => {
      const b = borne(k), choix = el('select', { 'aria-label': 'Comment prévenir' }, ...options()), seuil = b && el('input', { type: 'number', min: b[2], max: b[3], step: 1, value: niveau(k), 'aria-label': 'Niveau', inputMode: 'numeric' });
      choix.value = facon(k); choix.onchange = () => { regler(k, { m: choix.value }); etatSon(); };
      if (b) seuil.onchange = () => { const v = Math.round(+seuil.value); if (v >= b[2] && v <= b[3]) regler(k, { s: v }); seuil.value = niveau(k); };
      const essai = el('button', { type: 'button', title: 'Essayer', 'aria-label': 'Essayer', onclick: () => { const f = facon(k); const non = f === 'off' ? 'Cette alerte est coupée.' : (f === 'voix' || f === 'tout') && !memoire.voix ? 'La voix est coupée. Activez-la dans cette fenêtre.' : ''; $('al-etat').textContent = non; if (f === 'off') return; vive = true; prevenir(k, titre === 'Avis' ? nom : dit, titre === 'Alertes graves' || k === 'minuterie'); } }, '▶');
      return el('div', { className: 'al-rang' }, el('span', {}, nom), b ? el('label', {}, el('span', {}, k === 'contrat' ? 'à' : 'sous'), ' ', seuil, ' ', el('span', { 'data-brut': '' }, b[1])) : el('span'), choix, essai);
    })])); $('al-rappel').value = memoire.rappel || 0; etatSon();
  }
  function etatSon() { $('al-etat').textContent = ''; $('al-voix').checked = !!memoire.voix; $('al-voix').disabled = !voixPrete(); }
  $('al-voix').onchange = e => { vive = true; $('al-etat').textContent = ''; memoire.voix = e.target.checked; garder(); if (memoire.voix) parler('Voix activée', true); else if (voixPrete()) speechSynthesis.cancel(); lent(); };
  $('al-rappel').onchange = e => { memoire.rappel = +e.target.value; garder(); };
  $('al-toutes').onchange = e => { if (!e.target.value) return; const a = memoire.alertes ||= {}; for (const [k] of [...ALERTES, ...AVIS]) a[k] = { ...a[k], m: e.target.value }; e.target.value = ''; garder(); reglages(); };
  $('al-toutes').append(...Object.entries(FACONS).map(([v, n]) => el('option', { value: v }, n)));
  $('al-defaut').onclick = () => { delete memoire.alertes; delete memoire.rappel; garder(); reglages(); };
  $('pu-alertes').onclick = () => { reglages(); $('dlg-alertes').showModal(); };
  $('pu-raz').onclick = () => { session = neuve(); ecrire('session', session); lent(); };
  $('pu-ajout').onsubmit = e => { e.preventDefault(); const f = new FormData(e.target), min = +f.get('min'); if (!(min > 0)) return; minuterie(f.get('nom').trim() || 'Minuterie', min); e.target.reset(); };
  $('pu-minage').onclick = () => { Minage.montrer('minage'); onglets.find(b => b.dataset.ecran === 'commerce').click(); };
  setInterval(() => { sonner(); if (ecran === 'pupitre') lent(); }, 1000); addEventListener('pagehide', () => ecrire('session', session));
  const onglet = document.querySelector('[data-ecran=pupitre]'); onglet.hidden = false;
  if (mobile) { $('pu-mini').hidden = $('pu-mobile').hidden = true; queueMicrotask(() => onglet.click()); /* une fois Jeu défini */
    /* Le navigateur n'accepte le plein écran et la vidéo qu'après un appui : l'écran de départ le demande une fois par chargement */
    const page = document.documentElement, plein = $('pu-plein'), depart = $('depart'), film = $('veille'), peut = !!page.requestFullscreen, etatPlein = () => plein.hidden = !peut || !!document.fullscreenElement;
    const agrandir = () => page.requestFullscreen({ navigationUI: 'hide' }).catch(() => dire('Le navigateur a refusé le plein écran.', true));
    /* Écran allumé : fonction du navigateur en USB ; en Wi-Fi elle est refusée, une vidéo noire et silencieuse qui couvre le fond la remplace */
    let commence = false;
    const eveiller = async () => { if (document.hidden || !commence) return; try { await navigator.wakeLock.request('screen'); film.pause(); } catch { film.src ||= 'veille.webm'; film.play().catch(() => {}); } };
    const partir = grand => { commence = true; if (grand) agrandir(); document.body.prepend(film); depart.hidden = true; eveiller(); };
    depart.hidden = false; $('depart-plein').hidden = !peut; $('depart-plein').onclick = () => partir(true); $('depart-sans').onclick = () => partir(false); if (!peut) $('depart-sans').textContent = 'Commencer';
    plein.onclick = agrandir; etatPlein(); document.addEventListener('fullscreenchange', etatPlein); document.addEventListener('visibilitychange', eveiller);
  }

  /* Accès téléphone : géré depuis le PC seulement */
  let releve = 0;
  function acces(r) {
    $('mo-ferme').hidden = $('mo-couper').hidden = false; $('mo-ferme').hidden = r.actif; $('mo-ouvert').hidden = $('mo-couper').hidden = !r.actif;
    texte($('mo-adresse'), r.adresse || 'Aucun réseau trouvé, utilisez l\u2019USB'); texte($('mo-usb-adresse'), `http://localhost:${r.port}`); texte($('mo-code'), r.code ? r.code.slice(0, 3) + '\u2009' + r.code.slice(3) : 'Code utilisé ou expiré');
    texte($('mo-etat'), [r.code && `Valable encore ${duree(r.reste)}.`, r.appareils ? `${r.appareils} appareil${r.appareils > 1 ? 's' : ''} relié${r.appareils > 1 ? 's' : ''}.` : 'Aucun appareil relié.'].filter(Boolean).join(' '));
    const qr = r.adresse && r.code ? `${r.adresse}/#${r.code}` : ''; if ($('mo-qr').dataset.t !== qr) { $('mo-qr').dataset.t = qr; if (qr) dessinerQR($('mo-qr'), qr); else $('mo-qr').setAttribute('hidden', ''); $('mo-qr-aide').hidden = !qr; }
    $('mo-garder').checked = r.garde; const V = r.visite, il = V && (V.depuis < 60 ? `il y a ${V.depuis} s` : `il y a ${Math.floor(V.depuis / 60)} min`);
    texte($('mo-visite'), !r.actif ? '' : !V ? 'Aucun appareil n\u2019a encore atteint ce PC. Vérifiez l\u2019adresse, et que l\u2019appareil est sur le même réseau.' : { contact: `Un appareil a atteint ce PC ${il}, sans ouvrir la page.`, https: 'L\u2019appareil a essayé en https. Tapez l\u2019adresse en entier, avec http:// au début.', page: `Un appareil a ouvert la page ${il}. Il attend le code.`, refuse: `Un code faux a été entré ${il}.`, expire: `Un code expiré ou déjà utilisé a été entré ${il}.`, trop: 'Cinq appareils sont déjà reliés. Coupez l\u2019accès, puis rouvrez-le.', relie: `Appareil relié ${il}.` }[V.quoi]);
    texte($('mo-ouvrir'), r.actif ? 'Nouveau code' : 'Ouvrir l\u2019accès'); texte($('mo-erreur'), { PORT: 'Le port est déjà pris par un autre programme.' }[r.erreur] || '');
    texte($('pu-mobile'), r.appareils ? `Téléphone ou tablette (${r.appareils})` : 'Téléphone ou tablette');
  }
  const demander = async corps => { try { acces(await appel('/api/mobile', corps)); } catch { texte($('mo-erreur'), 'La console est arrêtée. Relancez ConsoleDeBord.'); } };
  $('pu-mobile').onclick = () => { $('dlg-mobile').showModal(); demander(); releve = setInterval(demander, 2000); };
  $('dlg-mobile').onclose = () => clearInterval(releve);
  $('mo-usb').onclick = async e => {
    const b = e.currentTarget, m = $('mo-usb-etat'); b.disabled = true; texte(m, 'Liaison en cours\u2026'); let r; try { r = await appel('/api/usb', {}); } catch { r = {}; } b.disabled = false;
    texte(m, r.ok ? 'Tablette reliée. Ouvrez l\u2019adresse ci-dessus sur la tablette.' : { ADB_ABSENT: `Il manque l\u2019outil adb de Google. Téléchargez « SDK Platform-Tools » sur developer.android.com et placez le dossier platform-tools ici : ${r.dossier}`, NON_AUTORISEE: 'Acceptez le débogage USB sur la tablette, puis cliquez à nouveau.', TABLETTE_ABSENTE: 'Tablette introuvable. Vérifiez le câble et le débogage USB.' }[r.erreur] || 'La liaison a échoué. Débranchez la tablette, rebranchez-la et réessayez.');
  };
  $('mo-ouvrir').onclick = () => demander({ ouvrir: true }); $('mo-couper').onclick = () => demander({ ouvrir: false }); $('mo-garder').onchange = e => demander({ garder: e.target.checked });
  return { minuterie, parler, copier, terrestre, classeSol, suivre, maj: () => pupitre(derniere, situation(derniere)), _session: () => session, _actives: () => [...actives.keys()], _biper: biper, _sortie: () => sortie, _vue: vue, _aide: () => appelAide(derniere) };
})();
window.suivreJeu = Jeu.suivre;
