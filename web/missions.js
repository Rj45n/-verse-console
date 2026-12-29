/* Missions : contrats lus dans le journal du jeu, catalogue public, et rangs notés par le joueur */
const Missions = (() => {
  const FINS = { COMPLETED: 'Terminé', FAILED: 'Échoué', ABANDONED: 'Abandonné', WITHDRAWN: 'Retiré', EXPIRED: 'Expiré' }, PAS = 60; let max = PAS;
  let cat = null, sceau = '', demande = false, place = null;
  /* Missions que le catalogue situe à l'endroit du joueur ou sur l'astre et le système qui l'entourent */
  const proposee = m => cat.zones[m[9]].some(z => cat.lieux[place.i].includes(z));
  const rangs = () => memoire.rangs ||= {}, choisies = () => memoire.missions ||= [];
  const cle = m => m[0] + '|' + m[1] + '|' + m[5];
  const nb = (n, un, des) => `${num(n)} ${n > 1 ? des : un}`;
  /* true : accessible, false : rang trop bas, null : on ne sait pas */
  function accessible(m) { const r = rangs()[m[1]], e = cat.rangs[m[1]]; if (!m[5]) return null; if (r === undefined || !e || !e.some(x => x[0] === m[5])) return null; return e[r][1] >= m[6]; }
  function contrats(liste, suivi) {
    const s = JSON.stringify([liste, suivi]); if (s === sceau) return; sceau = s;
    const carte = c => { const la = suivi && suivi.title === c.titre; return el('article', { className: 'contrat ' + (c.etat ? 'fini' : la ? 'suivi' : '') }, el('h3', {}, c.titre), el('p', {}, [c.donneur || (la && suivi.giver_name), c.etat ? FINS[c.etat] || c.etat : la ? 'Suivi en jeu' : 'En cours'].filter(Boolean).join(', ')),
      ...(c.etat ? [] : [el('ul', {}, ...c.objectifs.map(o => el('li', { className: o.fait ? 'fait' : '' }, o.texte)))])); };
    const l = [...liste].reverse(); if (suivi?.title && !l.some(c => c.titre === suivi.title && !c.etat)) l.unshift({ titre: suivi.title, donneur: suivi.giver_name, etat: '', objectifs: suivi.current_objective ? [{ texte: suivi.current_objective.text }] : [] });
    $('mes-contrats').replaceChildren(...(l.length ? l.sort((a, b) => !!a.etat - !!b.etat).map(carte) : [el('p', { className: 'info' }, 'Aucun contrat accepté depuis le lancement du jeu.')]));
  }
  function ligne(m) {
    const k = cle(m), la = choisies().includes(k), a = accessible(m);
    return el('article', { className: 'mission' + (a === false ? ' loin' : '') },
      el('div', {}, el('h3', {}, m[0]), el('p', {}, [m[1] || 'Donneur inconnu', m[2], m[3].join(` ${tr('et')} `), m[8] && 'Illégal'].filter(Boolean).join(', '))),
      el('p', {}, m[5] ? `Rang requis : ${m[5]}${a === false ? ' (trop haut pour vous)' : ''}` : 'Rang requis non indiqué', el('br'), [m[4] ? num(m[4], 0, 'aUEC') : 'Prime calculée en jeu', ...m[7].map(([n, v]) => `${v > 0 ? '+' : ''}${num(v)} réputation${n === m[1] ? '' : ' ' + n}`)].join(', ')),
      el('button', { 'aria-pressed': la, onclick: () => { memoire.missions = la ? choisies().filter(x => x !== k) : [...choisies(), k]; garder(); catalogue(); } }, la ? 'Retirer' : 'À faire'));
  }
  function catalogue() {
    if (!cat) return; const f = $('mi-texte').value.trim().toLowerCase(), fa = $('mi-faction').value, ty = $('mi-type').value, ou = $('mi-systeme').value, ici = ou === 'ici' && place, sy = ou === 'ici' ? '' : ou, seul = $('mi-choisies').checked, port = $('mi-portee').checked;
    const l = cat.missions.filter(m => (!f || (m[0] + ' ' + m[1]).toLowerCase().includes(f)) && (!fa || m[1] === fa) && (!ty || m[2] === ty) && (!sy || m[3].includes(sy)) && (!seul || choisies().includes(cle(m))) && (!port || accessible(m) !== false) && (!ici || proposee(m)));
    if (ici) l.sort((a, b) => cat.zones[a[9]].length - cat.zones[b[9]].length);
    $('mi-ici').textContent = ou !== 'ici' ? '' : place ? `Missions que le catalogue propose à votre position : ${place.nom}. Votre rang, votre CrimeStat et le serveur peuvent en masquer dans le mobiGlas.` : 'Position inconnue : toutes les missions sont affichées. Connectez le jeu et entrez dans l\u2019univers.';
    $('mi-nombre').textContent = l.length ? nb(l.length, 'mission', 'missions') + (l.length > max ? `, les ${max} premières sont affichées` : '') : seul ? 'Aucune mission à faire. Cliquez sur « À faire » dans la liste.' : 'Aucune mission ne correspond.';
    $('mi-liste').replaceChildren(...l.slice(0, max).map(ligne), ...(l.length > max ? [el('button', { onclick: () => { max += PAS; catalogue(); } }, 'Afficher la suite')] : []));
  }
  function reputations() {
    $('reputations').replaceChildren(...Object.entries(cat.rangs).map(([n, e]) => {
      const r = rangs()[n], s = el('select', { 'aria-label': `Votre rang chez ${n}`, onchange: () => { if (s.value === '') delete rangs()[n]; else rangs()[n] = +s.value; garder(); reputations(); catalogue(); } }, el('option', { value: '' }, 'Rang non noté'), ...e.map((x, i) => el('option', { value: i }, x[0]))); s.value = r ?? '';
      const suite = r === undefined ? '' : e[r + 1] ? `Prochain rang : ${e[r + 1][0]}, à ${num(e[r + 1][1])} points` : 'Rang maximal';
      const barre = el('i'); barre.style.setProperty('--v', r === undefined ? 0 : r / (e.length - 1));
      return el('div', { className: 'jauge rep' }, el('div', {}, el('button', { className: 'lien', title: 'Voir ses missions', onclick: () => { $('mi-faction').value = [...$('mi-faction').options].some(o => o.value === n) ? n : ''; catalogue(); $('mi-texte').scrollIntoView({ block: 'center' }); } }, n), s), barre, el('small', {}, suite));
    }));
  }
  const options = (id, tous, l) => $(id).replaceChildren(el('option', { value: '' }, tous), ...[...new Set(l)].filter(Boolean).sort((a, b) => a.localeCompare(b, 'fr')).map(x => el('option', { value: x }, x)));
  async function charger() {
    demande = true; try { const r = await fetch('/missions.json'); if (!r.ok) throw 0; cat = await r.json(); } catch { $('mi-nombre').textContent = 'Le catalogue n\u2019est pas encore téléchargé. Utilisez le bouton en haut de la page, sur le PC.'; return; }
    options('mi-faction', 'Tous les donneurs', cat.missions.map(m => m[1])); options('mi-type', 'Tous les types', cat.missions.map(m => m[2])); options('mi-systeme', 'Tous les systèmes', cat.missions.flatMap(m => m[3])); $('mi-systeme').prepend(el('option', { value: 'ici' }, 'Là où je suis')); $('mi-systeme').value = 'ici';
    place = Carte.ici(); $('mi-version').textContent = `Catalogue de la version ${cat.version} du jeu, fourni par Star Citizen Wiki, en anglais. Il liste ce qui peut exister, pas ce qui vous est proposé en ce moment.`; reputations(); catalogue();
  }
  for (const i of ['mi-texte', 'mi-faction', 'mi-type', 'mi-systeme', 'mi-choisies', 'mi-portee']) $(i).oninput = () => { max = PAS; catalogue(); };
  $('mi-mobiglas').onclick = async e => { const a = actions.find(x => x.action_name === 'mobiglas'); if (!a) return dire('Connectez le jeu pour ouvrir le mobiGlas.', true); const t = await tirer(a, e.currentTarget); dire(t === 'Envoyée' ? 'mobiGlas : commande envoyée' : `mobiGlas : ${t}`, t !== 'Envoyée'); };
  avecRecherche($('mi-faction'));
  return { maj: e => { if (!demande) charger(); const p = Carte.ici(); if (p !== place) { place = p; max = PAS; catalogue(); } contrats(e.contrats || [], e.trame?.actor?.state?.tracked_contract?.details); } };
})();
