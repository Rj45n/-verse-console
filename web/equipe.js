'use strict';
/* Équipe : ce que les joueurs saisissent, partagé entre leurs consoles. Rien ne vient de la télémétrie, et rien n'agit sur le jeu sans un clic. */
const Equipe = (() => {
  const ROLES = { '': 'Sans rôle', pilote: 'Pilote', tireur: 'Tireur', soigneur: 'Soigneur', ingenieur: 'Ingénieur', mineur: 'Mineur', transporteur: 'Transporteur', infanterie: 'Infanterie', eclaireur: 'Éclaireur' };
  const ERREURS = { CODE_INVALIDE: 'Ce code n\u2019est pas complet. Il compte 16 lettres et chiffres.', RELAIS_SATURE: 'Le relais limite les envois pour le moment. Réessayez dans quelques minutes.', RELAIS_REFUS: 'Le relais a refusé le message.', RELAIS_INJOIGNABLE: 'Le relais ne répond pas. Vérifiez votre connexion Internet.', TROP: 'La liste est pleine.', REQUETE_INVALIDE: 'Vérifiez ce que vous avez saisi.', INTERDIT: 'Faites-le depuis le PC.', SANS_EQUIPE: 'Vous n\u2019êtes dans aucune équipe.' };
  let e = { etat: 'arret' }, ecart = 0, signature = '', vus = null, ignores = new Set(), dit = null;
  const brut = (t, tag = 'b') => el(tag, { 'data-brut': '' }, t), nombre = n => n.toLocaleString(Langue.region), id = () => [...crypto.getRandomValues(new Uint8Array(6))].map(x => x.toString(16).padStart(2, '0')).join('');
  const moi = () => e.membres?.find(m => m.moi), nomDe = i => e.membres?.find(m => m.id === i)?.nom || '?', dedans = () => e.etat !== 'arret';

  async function envoyer(geste, d, bouton) {
    if (bouton) bouton.disabled = true;
    try {
      const r = await fetch('/api/equipe', { method: 'POST', headers: { 'X-Console': '1', 'Content-Type': 'application/json' }, body: JSON.stringify({ geste, ...(geste === 'entrer' ? d : { d }) }) });
      if (r.ok) return true; dire(ERREURS[(await r.json()).erreur] || 'Action refusée', true);
    } catch { dire('Le PC ne répond pas. Vérifiez que la console est ouverte.', true); } finally { if (bouton) bouton.disabled = false; }
    return false;
  }

  /* ---------- Entrer ---------- */
  $('eq-role').append(...Object.entries(ROLES).map(([k, n]) => el('option', { value: k }, n)));
  $('eq-nom').value = memoire.equipeNom || '';
  async function entrer(code, b) {
    const nom = $('eq-nom').value.trim(); if (!nom) { $('eq-nom').focus(); return dire('Choisissez d\u2019abord le nom que verront vos coéquipiers.', true); }
    memoire.equipeNom = nom; garder(); if (await envoyer('entrer', { nom, code }, b)) $('eq-code-saisi').value = '';
  }
  $('eq-creer').onclick = ev => entrer(null, ev.currentTarget);
  $('eq-rejoindre').onsubmit = ev => { ev.preventDefault(); entrer($('eq-code-saisi').value || ' ', ev.submitter); };
  $('eq-quitter').onclick = ev => { const b = ev.currentTarget; if (!(+b.dataset.sur > performance.now())) { b.dataset.sur = performance.now() + 3000; return dire('Cliquez à nouveau pour quitter l\u2019équipe.', true); } b.dataset.sur = 0; envoyer('quitter', null, b); };
  $('eq-copier').onclick = async ev => { const b = ev.currentTarget; b.textContent = await Jeu.copier(e.code) ? 'Copié' : 'Copie refusée'; setTimeout(() => b.textContent = 'Copier', 1500); };
  const moiPlus = d => { const m = moi(); return m && envoyer('moi', { nom: m.nom, role: m.role, pret: m.pret, ...d }); };
  $('eq-role').onchange = ev => moiPlus({ role: ev.target.value }); $('eq-pret').onclick = () => moiPlus({ pret: !moi()?.pret });

  /* ---------- Rendez-vous et secours : le lieu est choisi par le joueur ---------- */
  const chercher = ev => { const l = Carte.chercher(ev.target.value); $('eq-lieux').replaceChildren(...l.map(o => el('option', { value: o.nom, 'data-brut': '' }, o.parent?.nom || ''))); };
  for (const f of ['eq-rdv', 'eq-sos']) {
    const F = $(f), genre = f.slice(3); F.lieu.oninput = chercher;
    F.onsubmit = async ev => { ev.preventDefault(); const lieu = F.lieu.value.trim(), o = Carte.trouverLieu(lieu); if (lieu && await envoyer(genre, { lieu: o?.nom || lieu, sys: o?.sys || '', note: F.note.value }, ev.submitter)) { F.reset(); F.closest('details').open = false; } };
  }
  function ouvrirCarte(l) { if (!Carte.montrer(l.lieu, l.sys)) return dire('Ce lieu n\u2019est pas sur la carte.', true); onglets.find(o => o.dataset.ecran === 'carte').click(); }
  const boutonsLieu = l => { const a = action('v_starmap'); return [...(Carte.trouverLieu(l.lieu, l.sys) ? [el('button', { onclick: () => ouvrirCarte(l) }, 'Voir sur la carte')] : []), ...(a ? [el('button', { onclick: ev => tirer(a, ev.currentTarget) }, 'Ouvrir la carte du jeu')] : [])]; };
  const secourir = (s, b) => envoyer('secours', { pour: s.de }, b).then(ok => { if (ok && Carte.trouverLieu(s.lieu, s.sys)) ouvrirCarte(s); });
  const heure = t => new Date(t - ecart).toLocaleTimeString(Langue.region, { hour: '2-digit', minute: '2-digit' });
  /* Proposé par la fiche d'un lieu, sur la carte */
  const proposer = o => { onglets.find(b => b.dataset.ecran === 'equipe').click(); $('eq-rdv').closest('details').open = true; $('eq-rdv').lieu.value = o.nom; $('eq-rdv').note.focus(); };

  /* ---------- Fiche d'opération ---------- */
  $('eq-titre').onchange = ev => envoyer('titre', { texte: ev.target.value });
  const tache = texte => envoyer('tache', { id: id(), texte, fait: false, ordre: Date.now() });
  $('eq-ajout').onsubmit = async ev => { ev.preventDefault(); const c = ev.target.texte; if (c.value.trim() && await tache(c.value)) c.value = ''; };
  $('eq-modele').onclick = async ev => { const b = ev.currentTarget; b.disabled = true; let n = 0; for (const t of ['Carburant hydrogène et quantum pleins', 'Munitions et missiles', 'Matériel médical', 'Casques et oxygène', 'Point de réapparition réglé']) if (!await envoyer('tache', { id: id(), texte: tr(t), fait: false, ordre: Date.now() + n++ })) break; b.disabled = false; };

  /* ---------- Départ synchronisé ---------- */
  $('eq-dans').onclick = ev => { const m = +ev.target.dataset?.min; if (m) envoyer('depart', { a: Math.round(Date.now() + ecart + m * 60000) }, ev.target); };
  $('eq-stop').onclick = ev => envoyer('depart', { a: 0 }, ev.currentTarget);
  const reste = () => e.depart ? Math.ceil((e.depart - Date.now() - ecart) / 1000) : null, horloge = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  const ANNONCES = new Set([60, 30, 10, 5, 4, 3, 2, 1]);
  function battre() {
    const r = dedans() ? reste() : null, en = r !== null && r > -10;
    $('eq-compte').textContent = !en ? '' : r > 0 ? horloge(r) : 'Partez !'; $('eq-stop').hidden = !en || r <= 0; $('eq-dans').hidden = en && r > 0;
    if (en && r !== dit) { if (ANNONCES.has(r)) Jeu.parler(r >= 30 ? `Départ dans ${r} secondes` : String(r), true); else if (r === 0) Jeu.parler('Partez !', true); dit = r; }
    bandeau(en && r <= 60 ? r : null);
  }
  function bandeau(r) {
    const s = dedans() && (e.sos || []).find(s => s.de !== e.moi && !ignores.has(s.de + s.t) && !s.secours.includes(e.moi)), b = $('eq-bandeau'), k = s ? s.de + s.t : r === null ? '' : 'd' + r;
    if (b.dataset.k === k) return; b.dataset.k = k; b.hidden = !k; b.className = 'bandeau hors-widget ' + (s ? 'grave' : 'avis');
    b.replaceChildren(...(s ? [brut(nomDe(s.de)), el('span', {}, 'demande de l\u2019aide :'), brut(s.lieu), el('button', { onclick: ev => secourir(s, ev.currentTarget) }, 'Secourir'), el('button', { onclick: () => { ignores.add(s.de + s.t); battre(); } }, 'Ignorer')] : k ? [el('span', {}, r > 0 ? `Départ dans ${r} s` : 'Partez !')] : []));
  }
  setInterval(battre, 200);

  /* ---------- Partage du butin ---------- */
  const B = $('eq-butin'), lireButin = () => { const [g, f, p] = ['gain', 'frais', 'parts'].map(k => Math.max(0, Math.floor(+B[k].value || 0))); return { gain: g, frais: f, parts: Math.max(1, p) }; };
  function calculer() { const { gain, frais, parts } = lireButin(), net = gain - frais, part = Math.trunc(net / parts), l = (n, v) => el('div', { className: 'ligne' }, el('span', {}, n), brut(v)); $('eq-parts').replaceChildren(...(gain || frais ? [l(net < 0 ? 'Perte à répartir' : 'À partager', `${nombre(net)} aUEC`), l('Part de chacun', `${nombre(part)} aUEC`), ...(net - part * parts ? [l('Reste', `${nombre(net - part * parts)} aUEC`)] : []), ...(frais ? [el('p', { className: 'info' }, 'Remboursez d\u2019abord les frais à ceux qui les ont payés.')] : [])] : [])); }
  B.oninput = calculer; B.onsubmit = ev => { ev.preventDefault(); envoyer('butin', lireButin(), ev.submitter); };

  /* ---------- Affichage : refait seulement quand quelque chose change ---------- */
  function suivre(n) {
    if (!n) return; const avant = e; e = n; if (n.heure) ecart = Math.abs(n.heure - Date.now() - ecart) > 300 ? n.heure - Date.now() : ecart;
    const { heure: _, ...reste } = n, k = JSON.stringify(reste) + actions.length + !!memoire.discret + Carte.pret(); if (k === signature) return; signature = k; peindre(avant);
  }
  function peindre(avant) {
    $('eq-relais').textContent = e.relais; $('eq-dehors').hidden = dedans(); $('eq-dedans').hidden = !dedans(); if (!dedans()) { vus = null; return battre(); }
    $('eq-etat').textContent = { connexion: 'Connexion…', direct: 'Équipe reliée', attente: ERREURS[e.erreur] || 'Connexion…' }[e.etat]; $('eq-etat').className = 'info' + (e.etat === 'attente' ? ' danger' : '');
    $('eq-code').textContent = memoire.discret ? '••••-••••-••••-••••' : e.code; const m = moi(); if (m && document.activeElement !== $('eq-role')) $('eq-role').value = m.role;
    $('eq-pret').setAttribute('aria-pressed', !!m?.pret); $('eq-pret').textContent = m?.pret ? 'Je suis prêt' : 'Me déclarer prêt';
    $('eq-membres').replaceChildren(...e.membres.map(x => el('div', { className: 'ligne' + (x.pret ? ' pret' : '') }, el('span', {}, brut(x.nom), x.moi ? el('em', {}, 'vous') : ''), el('span', {}, ROLES[x.role]), el('b', {}, x.pret ? 'Prêt' : 'Pas prêt'))));
    $('eq-tous').textContent = `${e.membres.filter(x => x.pret).length} prêts sur ${e.membres.length}`;
    $('eq-rdv-vu').replaceChildren(...(e.rdv ? [el('div', { className: 'eq-lieu' }, brut(e.rdv.lieu, 'strong'), e.rdv.note ? brut(e.rdv.note, 'p') : '', el('p', { className: 'info' }, 'Proposé par ', brut(nomDe(e.rdv.par), 'span'), brut(' ' + heure(e.rdv.t), 'span')), el('div', { className: 'boutons gauche' }, ...boutonsLieu(e.rdv), el('button', { onclick: ev => envoyer('rdv', { lieu: '' }, ev.currentTarget) }, 'Retirer')))] : [el('p', { className: 'info' }, 'Aucun point de rendez-vous.')]));
    $('eq-sos-vu').replaceChildren(...e.sos.map(s => el('div', { className: 'eq-lieu grave' }, el('p', {}, brut(nomDe(s.de)), ' ', el('span', {}, 'demande de l\u2019aide'), brut(' ' + heure(s.t), 'span')), brut(s.lieu, 'strong'), s.note ? brut(s.note, 'p') : '',
      s.secours.length ? el('p', {}, el('span', {}, 'En route :'), brut(' ' + s.secours.map(nomDe).join(', '))) : '',
      el('div', { className: 'boutons gauche' }, ...(s.de === e.moi ? [el('button', { onclick: ev => envoyer('sos', { lieu: '' }, ev.currentTarget) }, 'Je suis tiré d\u2019affaire')] : [s.secours.includes(e.moi) ? el('button', { onclick: ev => envoyer('secours', { pour: '' }, ev.currentTarget) }, 'Je ne viens plus') : el('button', { className: 'fort', onclick: ev => secourir(s, ev.currentTarget) }, 'Secourir'), ...boutonsLieu(s)])))));
    if (document.activeElement !== $('eq-titre')) $('eq-titre').value = e.titre;
    $('eq-taches').replaceChildren(...e.taches.map(t => { const c = el('input', { type: 'checkbox', checked: t.fait, onchange: () => envoyer('tache', { ...t, fait: c.checked }).then(ok => { if (!ok) c.checked = t.fait; }) }), x = el('button', { type: 'button', title: 'Retirer', onclick: ev => envoyer('tache', { ...t, ote: true }, ev.currentTarget) }, '✕'); x.setAttribute('aria-label', 'Retirer'); return el('div', { className: 'eq-tache' }, el('label', {}, c, brut(t.texte, 'span')), x); }));
    $('eq-fait').textContent = e.taches.length ? `${e.taches.filter(t => t.fait).length} faits sur ${e.taches.length}` : ''; $('eq-modele').hidden = e.taches.length > 0;
    if (e.butin && JSON.stringify(e.butin) !== JSON.stringify(avant.butin)) for (const c of ['gain', 'frais', 'parts']) B[c].value = e.butin[c]; else if (!e.butin && !B.contains(document.activeElement) && !+B.gain.value) B.parts.value = e.membres.length; calculer();
    /* Voix : seulement ce qui arrive après l'ouverture de la page */
    const sos = new Set(e.sos.map(s => s.de + s.t)); if (vus) for (const s of e.sos) if (s.de !== e.moi && !vus.has(s.de + s.t)) Jeu.parler(`${nomDe(s.de)} demande de l\u2019aide`, true); vus = sos;
    battre();
  }
  /* Raccourci clavier : l'appel part sans lieu, que la console ne transmet jamais d'elle-même ; le formulaire s'ouvre pour le donner */
  async function aide() {
    if (!dedans()) return Jeu.parler('Appel non envoyé : vous n\u2019êtes dans aucune équipe', true);
    const ok = await envoyer('sos', { lieu: tr('Lieu à préciser'), sys: '', note: '' }); Jeu.parler(ok ? 'Appel à l\u2019aide envoyé' : 'Appel à l\u2019aide non envoyé', true);
    if (ok) { onglets.find(b => b.dataset.ecran === 'equipe').click(); $('eq-sos').closest('details').open = true; $('eq-sos').lieu.focus(); }
  }
  return { suivre, proposer, dedans, aide };
})();
window.suivreEquipe = Equipe.suivre; window.equipeActive = Equipe.dedans;
