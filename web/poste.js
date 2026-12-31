'use strict';
/* Raccourcis clavier reçus de Windows par la console, premier lancement guidé, réglages Windows */
{
  let vu = null;
  const voisin = pas => { const l = onglets.filter(o => !o.hidden), i = l.findIndex(o => o.dataset.ecran === ecran); l[(i + pas + l.length) % l.length].click(); };
  const GESTES = { precedent: () => voisin(-1), suivant: () => voisin(1), aide: () => Equipe.aide() };
  window.suivreGestes = l => {
    if (document.body.classList.contains('widget')) return; l ||= []; const fin = l.length ? l[l.length - 1][0] : 0; if (vu === null) { vu = fin; return; }
    for (const [n, nom, cible] of l) if (n > vu && (!cible || cible === (mobile ? 'tablette' : 'pc'))) GESTES[nom]?.(); vu = Math.max(vu, fin);
  };
}
const Guide = mobile || document.body.classList.contains('widget') ? null : (() => {
  const D = $('dlg-guide'); let releve = 0, tour = 0, poste = {};
  const brut = (t, tag = 'span') => el(tag, { 'data-brut': '' }, t), lire = u => appel(u).catch(() => ({}));
  const relier = async e => { const b = e.currentTarget; b.disabled = true; const r = await appel('/api/connecter', { du_jeu: true, garder: true }).catch(() => ({ erreur: 1 })); b.disabled = false; if (r.erreur) $('dlg-jeu').showModal(); };
  const parcourir = async e => { const b = e.currentTarget; b.disabled = true; const r = await appel('/api/jeu', { dossier: '', parcourir: true }).catch(() => ({})); b.disabled = false; if (r.erreur) { $('dlg-jeu').showModal(); $('dj').open = true; $('dj-etat').textContent = 'Aucun Game.log dans ce dossier. Vérifiez-le, ou lancez le jeu une première fois.'; } voir(); };
  async function voir() {
    const n = ++tour, [jeu, tele, mob] = await Promise.all([lire('/api/jeu'), lire('/api/telemetrie'), lire('/api/mobile')]); if (n !== tour) return; const direct = etat.phase === 'direct';
    const ouvrir = () => $('dlg-jeu').showModal(), etapes = [
      ['Dossier du jeu', !!jeu.dossier || demo, jeu.dossier || demo ? 'Jeu trouvé.' : 'Jeu introuvable. Indiquez où il est installé.', jeu.fixe || demo ? null : ['Parcourir…', parcourir]],
      ['Télémétrie du jeu', direct || !!tele.active, direct || tele.active ? tele.la && !tele.actions ? 'Activée, mais les commandes sont coupées.' : 'Activée dans les options du jeu.' : 'C\u2019est elle qui envoie vos données à la console, sur ce PC seulement.', direct && tele.actions !== false ? null : tele.active && tele.actions ? null : ['Activer', ouvrir]],
      ['Connexion', direct, direct ? 'La console reçoit le jeu.' : tele.phrase ? 'Lancez le jeu et entrez dans l\u2019univers, puis reliez la console.' : 'Collez la phrase secrète affichée dans les options du jeu.', direct ? null : tele.phrase ? ['Relier', relier] : ['Connecter', ouvrir]],
      ['Tablette ou téléphone', mob.appareils > 0, mob.appareils > 0 ? 'Un appareil est relié.' : 'Facultatif : le Pupitre et ses boutons sur un autre écran.', ['Relier un appareil', () => $('pu-mobile').click()]]];
    const reste = etapes.slice(0, 3).filter(e => !e[1]).length, f = JSON.stringify([etapes.map(e => [e[1], e[2], e[3]?.[0]]), reste]);
    $('gu-etat').textContent = reste ? 'Suivez ces étapes dans l\u2019ordre. Chaque coche s\u2019allume toute seule.' : 'Tout est prêt. Bon vol !';
    if (D._f !== f) { D._f = f; $('gu-etapes').replaceChildren(...etapes.map(([nom, fait, texte, b]) => el('li', { className: fait ? 'fait' : '' }, el('span', { role: 'img', ariaLabel: fait ? 'Étape faite' : 'Étape à faire' }, fait ? '✓' : '○'), el('div', {}, el('b', {}, nom), el('p', {}, texte)), b ? el('button', { type: 'button', onclick: b[1] }, b[0]) : ''))); }
  }

  /* ---------- Réglages Windows ---------- */
  const NOMS = { precedent: 'Écran précédent', suivant: 'Écran suivant', montrer: 'Montrer la console', aide: 'Appeler mon équipe à l\u2019aide' }, FAUTES = { DOUBLE: 'Ce raccourci sert déjà à une autre action.', REFUS: 'Windows a refusé ce réglage.' };
  const TOUCHES = { 32: 'Espace', 33: 'Page préc.', 34: 'Page suiv.', 35: 'Fin', 36: 'Début', 37: '←', 38: '↑', 39: '→', 40: '↓', 45: 'Inser', 46: 'Suppr' }; let attente = null;
  const touche = v => TOUCHES[v] || (v >= 112 && v <= 135 ? 'F' + (v - 111) : v >= 96 && v <= 105 ? 'Pavé ' + (v - 96) : v >= 48 && v <= 90 ? String.fromCharCode(v) : 'Touche ' + v);
  const ecrire = t => t ? [t[0] & 2 && 'Ctrl', t[0] & 1 && 'Alt', t[0] & 4 && 'Maj', touche(t[1])].filter(Boolean).flatMap((m, i) => [i ? brut(' + ', 'span') : '', el('span', {}, m)]) : ['Aucun'];
  function peindre(d) {
    if (!('retenir' in d)) return; poste = d; for (const i of ['po-jeu', 'gu-jeu']) $(i).checked = d.avec_jeu; $('po-jeu-zone').hidden = $('po-jeu-aide').hidden = $('gu-jeu-zone').hidden = !d.possible; $('po-retenir').checked = d.retenir; $('po-raccourcis').checked = d.raccourcis;
    $('po-touches').hidden = !d.raccourcis; $('po-etat').textContent = d.erreur ? FAUTES[d.erreur] || FAUTES.REFUS : d.refusees.length ? 'Un autre programme utilise déjà un de ces raccourcis. Choisissez-en un autre.' : '';
    $('po-touches').replaceChildren(...Object.keys(NOMS).flatMap(n => [el('span', { className: d.refusees.includes(n) ? 'danger' : '' }, NOMS[n]), el('button', { type: 'button', id: 'po-t-' + n, onclick: () => { attente = attente === n ? null : n; peindre(poste); $('po-t-' + n).focus(); } }, ...(attente === n ? ['Appuyez sur les touches…'] : ecrire(d.touches[n]))), el('button', { type: 'button', disabled: !d.touches[n], onclick: () => regler({ touches: { [n]: null } }) }, 'Retirer')]));
  }
  const regler = async c => { attente = null; try { const d = await appel('/api/poste', c); peindre('retenir' in d ? d : { ...poste, erreur: 'REFUS' }); } catch { peindre({ ...poste, erreur: 'REFUS' }); } };
  $('dlg-poste').addEventListener('keydown', e => {
    if (!attente) return; e.preventDefault(); e.stopPropagation(); if ([16, 17, 18, 91, 92, 225].includes(e.keyCode)) return; if (e.keyCode === 27) { attente = null; return peindre(poste); }
    const m = e.ctrlKey * 2 + e.altKey * 1 + e.shiftKey * 4, v = e.keyCode; if (!(m & 3) && !(v >= 112 && v <= 135)) { $('po-etat').textContent = 'Ajoutez Ctrl ou Alt : seule, cette touche manquerait au jeu.'; return; } regler({ touches: { [attente]: [m, v] } });
  }, true);
  for (const i of ['po-jeu', 'gu-jeu']) $(i).onchange = e => regler({ avec_jeu: e.target.checked }); $('po-retenir').onchange = e => regler({ retenir: e.target.checked }); $('po-raccourcis').onchange = e => regler({ raccourcis: e.target.checked });
  const charger = () => lire('/api/poste').then(peindre);
  $('poste-voir').onclick = () => { attente = null; charger(); $('dlg-poste').showModal(); }; $('poste-voir').hidden = $('guide-voir').hidden = false;
  D.onclose = () => clearInterval(releve);
  function showModal() { if (D.open) return; charger(); voir(); clearInterval(releve); releve = setInterval(voir, 2000); D.showModal(); }
  $('guide-voir').onclick = showModal;
  return { showModal };
})();
