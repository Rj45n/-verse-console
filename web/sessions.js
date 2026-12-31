'use strict';
/* Sessions passées : la console du PC les garde dans sa base de données, cette page les affiche */
const Sessions = (() => {
  const brut = (t, tag = 'span') => el(tag, { 'data-brut': '' }, t), info = t => el('p', { className: 'info' }, t), INERTE = 'Matière inerte', PAS = 15;
  const FINS = { COMPLETED: 'Terminé', FAILED: 'Échoué', ABANDONED: 'Abandonné', WITHDRAWN: 'Retiré', EXPIRED: 'Expiré' }, GENRES = { lieu: 'Lieu', argent: 'Argent', contrat: 'Contrat', mort: 'Mort', perte: 'Vaisseau perdu', plan: 'Plan obtenu' };
  const argent = n => memoire.discret ? '•••' : num(n, 0, 'aUEC'), signe = n => memoire.discret ? '•••' : (n > 0 ? '+' : '') + num(n, 0, 'aUEC'), scu = v => num(v, 2, 'SCU');
  const date = (t, o) => new Date(t * 1000).toLocaleString(Langue.region, o), jour = t => date(t, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' }), heure = t => date(t, { hour: '2-digit', minute: '2-digit' });
  const temps = s => s >= 3600 ? duree(Math.round(s / 60) * 60) : s >= 60 ? `${Math.round(s / 60)} min` : '< 1 min', hote = () => $('hi-corps'), visible = () => $('hi-vues').querySelector('[data-vue=sessions]').getAttribute('aria-pressed') === 'true';
  let liste = null, panne = false, rate = false, ouverte = null, detail = null, vus = PAS, demandee = 0, version = null;
  const ligne = (n, v) => el('div', { className: 'ligne' }, el('span', {}, n), typeof v === 'string' ? brut(v, 'b') : v), minerai = n => !n ? brut('?') : n === INERTE ? el('span', {}, n) : brut(n);
  function etape(e) {
    const texte = e.genre === 'argent' ? [brut(signe(e.valeur), 'b'), e.texte ? brut(e.texte) : ''] : e.genre === 'contrat' ? [brut(e.texte, 'b'), el('span', {}, e.detail ? FINS[e.detail] || e.detail : 'Accepté')] : e.genre === 'perte' ? [brut(e.texte, 'b')] : [e.texte ? brut(e.texte, 'b') : '', brut(e.detail)];
    return el('li', {}, brut(heure(e.t), 'time'), el('span', {}, GENRES[e.genre] || e.genre), el('div', {}, ...texte));
  }
  function fiche(s) {
    const d = detail, vieux = s.source === 'journal'; if (!d || d.id !== s.id) return [info('Chargement…')]; const net = s.gains - s.frais, bloc = (t, l) => l.length ? el('div', {}, el('h3', {}, t), ...l) : '';
    return [el('div', { className: 'se-blocs' },
      bloc('Bilan', [...(vieux ? [ligne('Achats en boutique', argent(s.frais))] : [ligne('Résultat', signe(net)), ligne('Gagné', argent(s.gains)), ligne('Dépensé', argent(s.frais))]), ...(s.jeu > 300 && !vieux ? [ligne('Par heure', signe(Math.round(net / s.jeu * 3600)))] : []), ligne('Temps de jeu', temps(s.jeu)), ...(vieux ? [] : [ligne('Dont en vol', temps(s.vol))]), ligne('Sauts quantum', num(s.sauts)), ligne('Contrats terminés', num(s.contrats)), ligne('Morts', num(s.morts)), ligne('Vaisseaux perdus', num(s.pertes))]),
      bloc('Miné', d.minerais.map(m => el('div', { className: 'ligne' }, minerai(m.nom), brut(scu(m.scu), 'b')))),
      bloc('Vaisseaux', d.bord.map(b => el('div', { className: 'ligne' }, brut(b.nom), brut(vieux ? '' : temps(b.s), 'b')))),
      bloc('Dernière soute lue', d.soute.map(m => el('div', { className: 'ligne' }, el('span', {}, minerai(m.nom), m.qualite ? brut(` ${m.qualite}`) : ''), brut(scu(m.q), 'b'))))),
      ...(vieux ? [info('Partie jouée sans la console, reconstituée d\u2019après les journaux du jeu. L\u2019argent gagné, les minerais et le temps à bord n\u2019y figurent pas.')] : []), el('h3', {}, 'Déroulé'), d.evenements.length ? el('ol', { className: 'se-fil', tabIndex: 0 }, ...d.evenements.map(etape)) : info('Rien de noté pendant cette session.'),
      ...(mobile || s.ici ? [] : [el('button', { onclick: supprimer(s.id) }, 'Supprimer cette session')])];
  }
  const supprimer = id => async e => {
    const b = e.currentTarget; if (!b.dataset.sur) { b.dataset.sur = 1; b.textContent = 'Confirmer la suppression ?'; setTimeout(() => { delete b.dataset.sur; b.textContent = 'Supprimer cette session'; }, 4000); return; }
    try { recevoir(await appel('/api/sessions', { supprimer: id })); ouverte = detail = null; } catch { dire('La session n\u2019a pas pu être supprimée.', true); } peindre();
  };
  function ouvrir(s) {
    return e => { e.preventDefault(); if (ouverte === s.id) ouverte = null; else { ouverte = s.id; if (detail?.id !== s.id) detail = null; lire(s.id); } peindre(); hote().querySelector(`[data-id="${s.id}"] summary`)?.focus(); };
  }
  function carte(s) {
    const net = s.gains - s.frais, ou = [s.vaisseau, s.lieu].filter(Boolean).join(' › ');
    return el('details', { className: 'se-session', open: s.id === ouverte, 'data-id': s.id }, el('summary', { onclick: ouvrir(s) }, el('div', {}, brut(jour(s.debut), 'b'), s.ici ? el('em', {}, 'En cours') : ''), s.source === 'journal' ? el('span', {}, 'Reconstituée') : brut(signe(net), 'b'), brut(ou), brut([temps(s.jeu), s.scu ? scu(s.scu) : ''].filter(Boolean).join('   '))),
      ...(s.id === ouverte ? fiche(s) : []));
  }
  function peindre() {
    if (!visible()) return; if (rate) return hote().replaceChildren(info('Les sessions n\u2019ont pas pu être lues. Rechargez la page.')); if (panne) return hote().replaceChildren(info('La base des sessions n\u2019a pas pu être ouverte sur ce PC.')); if (!liste) return hote().replaceChildren(info('Chargement…'));
    if (!liste.length) return hote().replaceChildren(info('Votre prochaine session de jeu s\u2019inscrira ici.'));
    const somme = f => liste.reduce((t, s) => t + f(s), 0), fil = hote().querySelector('.se-fil')?.scrollTop || 0;
    hote().replaceChildren(el('div', { className: 'se-totaux' }, ...[['Sessions', num(liste.length)], ['Temps de jeu', temps(somme(s => s.jeu))], ['Résultat', signe(somme(s => s.source ? 0 : s.gains - s.frais))], ['Miné', scu(somme(s => s.scu))]].map(([n, v]) => el('div', {}, el('span', {}, n), brut(v, 'b')))),
      ...liste.slice(0, vus).map(carte), el('div', { className: 'so-gestes' }, ...(liste.length > vus ? [el('button', { onclick: () => { vus += PAS; peindre(); } }, 'Afficher la suite')] : []), el('button', { onclick: exporter }, 'Exporter en CSV')),
      info('Une session se termine après une demi-heure sans jeu. Tout reste sur ce PC, dans le fichier donnees/sessions.db.'));
    const f = hote().querySelector('.se-fil'); if (f) f.scrollTop = fil;
  }
  function exporter() {
    const c = v => { v = String(v ?? ''); return `"${(/^[=+@]/.test(v) ? "'" + v : v).replace(/"/g, '""')}"`; }, iso = t => new Date(t * 1000).toISOString(), sou = v => memoire.discret ? '' : v;
    const l = [['debut', 'fin', 'reconstituee', 'jeu_s', 'vol_s', 'gagne_auec', 'depense_auec', 'mine_scu', 'sauts', 'contrats', 'morts', 'vaisseaux_perdus', 'vaisseau', 'lieu'], ...liste.map(s => [iso(s.debut), iso(s.fin), s.source ? 1 : 0, Math.round(s.jeu), Math.round(s.vol), sou(s.gains), sou(s.frais), s.scu, s.sauts, s.contrats, s.morts, s.pertes, s.vaisseau, s.lieu])];
    const u = URL.createObjectURL(new Blob(['\ufeff' + l.map(r => r.map(c).join(';')).join('\r\n')], { type: 'text/csv' })); el('a', { href: u, download: 'sessions.csv' }).click(); setTimeout(() => URL.revokeObjectURL(u), 1000);
  }
  function recevoir(r) { panne = !!r.erreur; liste = r.sessions; }
  async function lire(id) { try { const r = await appel(`/api/sessions?id=${id}`); if (ouverte === id) { detail = r; peindre(); } } catch { if (ouverte === id && !detail) { ouverte = null; peindre(); } } }
  async function charger() { demandee = Date.now(); try { recevoir(await appel('/api/sessions')); rate = false; } catch { rate = !liste; } peindre(); if (ouverte && liste.find(s => s.id === ouverte)?.ici) lire(ouverte); }
  /* Appelé à chaque message : la liste est relue quand une session commence, et chaque minute pour celle en cours */
  function maj(v) { if (v === undefined || document.hidden || !visible()) return; if (v !== version && Date.now() - demandee > 2000 || Date.now() - demandee > 6e4) { version = v; charger(); } }
  $('pu-anciennes').onclick = () => { $('vols').classList.remove('retire'); /* le joueur le demande : même masqué dans sa disposition */ $('hi-vues').querySelector('[data-vue=sessions]').click(); $('vols').scrollIntoView({ block: 'start' }); };
  $('pu-raz').addEventListener('click', () => { if (!mobile) appel('/api/sessions', { nouvelle: true }).then(r => { recevoir(r); peindre(); }).catch(() => {}); });
  return { maj, montrer: () => { peindre(); charger(); }, peindre };
})();
