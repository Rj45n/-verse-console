'use strict';
/* Rangement : ordre, colonne et présence des panneaux du Cockpit et du Pupitre, propres à cet appareil */
const Rangement = (() => {
  const ECRANS = {
    cockpit: [['À gauche', ['Propulsion', 'Pilote']], ['À droite', ['Dégâts', 'Dernier vaisseau', 'Vaisseau', 'Quantum', 'Position à pied']], ['En bas', ['Position à bord', 'Assistances de vol', 'Énergie', 'Armement', 'Contrat suivi', 'Performances', 'Derniers événements']]],
    pupitre: [['Au centre', ['Énergie du vaisseau', 'Mesures et commandes', 'Outils du mode de jeu', 'Journal et historique']], ['Sur le côté', ['Avant le décollage', 'Session', 'Minuteries', 'Fil de la partie']]] };
  const HOTES = ['gauche', 'droite', 'soute'], PUPITRE = { 'Énergie du vaisseau': 'pu-energie', 'Mesures et commandes': 'pu-bord', 'Outils du mode de jeu': 'pu-outil', 'Journal et historique': 'vols', 'Avant le décollage': 'pu-controle', 'Session': 'pu-bloc-session', 'Minuteries': 'pu-bloc-minuteries', 'Fil de la partie': 'pu-fil' };
  const nomDe = b => b.id || b.titre.split(',')[0], garde = e => memoire.rangement?.[e];
  /* Ordre complet : celui de l'appareil, puis les panneaux qu'il ne connaît pas encore, à leur place d'origine */
  function ordre(e) {
    const g = garde(e), tous = ECRANS[e].map(z => z[1]); if (!g) return { zones: tous.map(z => [...z]), caches: [] };
    const connus = new Set(tous.flat()), vus = new Set(), zones = tous.map((_, i) => (g.zones?.[i] || []).filter(n => connus.has(n) && !vus.has(n) && vus.add(n)));
    tous.forEach((z, i) => z.forEach(n => { if (!vus.has(n)) zones[i].push(n); })); return { zones, caches: (g.caches || []).filter(n => connus.has(n)) };
  }
  /* Cockpit : redistribue les blocs calculés à chaque trame */
  function placer(z) {
    if (!garde('cockpit')) return z; const { zones, caches } = ordre('cockpit'), par = new Map(Object.values(z).flat().filter(Boolean).map(b => [nomDe(b), b]));
    return Object.fromEntries(HOTES.map((h, i) => [h, zones[i].filter(n => !caches.includes(n)).map(n => par.get(n)).filter(Boolean)]));
  }
  function pupitre() {
    const { zones, caches } = ordre('pupitre'), hotes = [...document.querySelector('#pupitre .deux').children];
    zones.forEach((z, i) => z.forEach((n, k) => { const b = $(PUPITRE[n]); if (hotes[i].children[k] !== b) hotes[i].insertBefore(b, hotes[i].children[k] || null); b.classList.toggle('retire', caches.includes(n)); }));
  }
  const appliquer = () => { pupitre(); dessiner(); };

  /* ---------- Fenêtre ---------- */
  const E = $('ra-ecran'), L = $('ra-liste');
  function noter() {
    (memoire.rangement ||= {})[E.value] = { zones: [...L.querySelectorAll('.ra-zone')].map(z => [...z.querySelectorAll('.ra-rang')].map(r => r.dataset.nom)), caches: [...L.querySelectorAll('.ra-rang.cache')].map(r => r.dataset.nom) }; garder(); appliquer();
  }
  function deplacer(r, sens) {
    const zones = [...L.querySelectorAll('.ra-zone')], i = zones.indexOf(r.parentElement), v = sens < 0 ? r.previousElementSibling : r.nextElementSibling;
    if (v?.classList.contains('ra-rang')) sens < 0 ? v.before(r) : v.after(r); else if (zones[i + sens]) sens < 0 ? zones[i - 1].append(r) : zones[i + 1].querySelector('h3').after(r); else return false;
    noter(); return true;
  }
  function rang(n, cache) {
    const oeil = el('button', { type: 'button', onclick: () => { r.classList.toggle('cache'); peindreOeil(); noter(); } }), peindreOeil = () => { const c = r.classList.contains('cache'); oeil.textContent = c ? 'Afficher' : 'Masquer'; };
    const fleche = (t, nom, s) => el('button', { type: 'button', title: nom, 'aria-label': nom, onclick: e => { if (deplacer(r, s)) e.currentTarget.focus(); } }, t), poignee = el('span', { className: 'ra-poignee', title: 'Glisser', 'aria-hidden': 'true' }, '⠿');
    const r = el('div', { className: 'ra-rang' + (cache ? ' cache' : '') }, poignee, el('span', {}, n), fleche('↑', 'Monter', -1), fleche('↓', 'Descendre', 1), oeil); r.dataset.nom = n; peindreOeil();
    /* On écoute la page entière : déplacer la ligne dans la liste ferait perdre la prise à la poignée */
    poignee.onpointerdown = e => {
      e.preventDefault(); r.classList.add('prise'); let bouge = false;
      const suivre = m => {
        if (m.pointerId !== e.pointerId) return; const bord = L.getBoundingClientRect(); if (m.clientY < bord.top + 30) L.scrollTop -= 12; else if (m.clientY > bord.bottom - 30) L.scrollTop += 12;
        const sous = document.elementFromPoint(bord.left + bord.width / 2, m.clientY), cible = sous?.closest('.ra-rang'), titre = sous?.closest('.ra-zone h3');
        if (cible && cible !== r) { const b = cible.getBoundingClientRect(), avant = m.clientY < b.top + b.height / 2; if ((avant ? cible.previousElementSibling : cible.nextElementSibling) !== r) { avant ? cible.before(r) : cible.after(r); bouge = true; } } else if (titre && titre.nextElementSibling !== r) { titre.after(r); bouge = true; }
      };
      const lacher = m => { if (m.pointerId !== e.pointerId) return; removeEventListener('pointermove', suivre); removeEventListener('pointerup', lacher); removeEventListener('pointercancel', lacher); r.classList.remove('prise'); if (bouge) noter(); };
      addEventListener('pointermove', suivre); addEventListener('pointerup', lacher); addEventListener('pointercancel', lacher);
    };
    return r;
  }
  function peindre() { const { zones, caches } = ordre(E.value); L.replaceChildren(...ECRANS[E.value].map(([titre], i) => el('div', { className: 'ra-zone' }, el('h3', {}, titre), ...zones[i].map(n => rang(n, caches.includes(n)))))); }
  E.onchange = peindre; $('ra-defaut').onclick = () => { if (memoire.rangement) delete memoire.rangement[E.value]; garder(); peindre(); appliquer(); };
  for (const b of ['ranger', 'pu-ranger']) $(b).onclick = () => { E.value = ecran === 'pupitre' ? 'pupitre' : 'cockpit'; peindre(); $('dlg-ranger').showModal(); };
  pupitre(); return { placer, _ordre: ordre };
})();

/* Nouvelles versions : rien n'est demandé à GitHub sans l'accord du joueur */
if (!mobile && !document.body.classList.contains('widget')) (() => {
  const B = $('maj-bandeau'), PAGE = 'https://github.com/Rj45n/-verse-console/releases/latest', debut = Date.now(); let d = null, attente = 0;
  const FAUTES = { RESEAU: 'Le téléchargement de la mise à jour a échoué. Réessayez plus tard.', FICHIER: 'Le fichier reçu n\u2019est pas celui publié : rien n\u2019a été installé.', ESSAI: 'La nouvelle version n\u2019a pas démarré à l\u2019essai : rien n\u2019a été installé.', ECRITURE: 'Windows empêche de remplacer le programme. Installez la nouvelle version à la main.' };
  const bouton = (t, f) => el('button', { type: 'button', onclick: f }, t), lien = () => el('a', { href: PAGE, target: '_blank', rel: 'noreferrer', className: 'bouton' }, 'Voir et télécharger');
  const plusTard = () => bouton('Plus tard', () => { memoire.versionVue = d.neuve; garder(); peindre(); });
  async function voir(corps) {
    clearTimeout(attente); const avant = d?.version, enCours = !!d?.maj?.etape; let r = null;
    try { r = await appel('/api/version', corps); } catch { if (!enCours) return; } /* pendant le redémarrage, la console ne répond pas : on attend */
    if (r && !('version' in r)) return; if (r && avant && r.version !== avant) return location.reload(); if (r) { d = r; peindre(); }
    if (enCours || d.maj?.etape || d.auto && Date.now() - debut < 15e3) attente = setTimeout(voir, 1000);
  }
  async function installer() { try { await appel('/api/version', { installer: true }); } catch { return; } d.maj = { etape: 'recherche', part: 0 }; peindre(); attente = setTimeout(voir, 1000); }
  const etape = m => m.etape === 'telechargement' ? `Mise à jour : téléchargement, ${Math.round(m.part * 100)} %` : m.etape === 'essai' ? 'Mise à jour : vérification du programme…' : m.etape === 'redemarrage' ? 'Mise à jour : la console redémarre…' : 'Mise à jour : recherche…';
  function peindre() {
    $('maj-choix').checked = !!d.choix; $('maj-auto').checked = !!d.auto; $('maj-auto-zone').hidden = !d.possible; const m = d.maj || {}, vue = memoire.versionVue === d.neuve;
    const quoi = m.etape ? [el('span', {}, etape(m))] : m.erreur && !vue ? [el('span', {}, FAUTES[m.erreur] || FAUTES.RESEAU), lien(), plusTard()]
      : d.neuve && !vue ? [el('span', {}, `La version ${d.neuve} est disponible, vous avez la ${d.version}.`), ...(d.possible ? [bouton('Installer et redémarrer la console', installer)] : []), lien(), plusTard()]
      : d.choix === null && d.possible ? [el('span', {}, 'Tenir la console à jour ? À son lancement, elle demandera le dernier numéro de version à GitHub et installera la nouvelle version, sans rien envoyer de votre partie.'), bouton('Oui, l\u2019installer seule', () => voir({ auto: true })), bouton('Me prévenir seulement', () => voir({ prevenir: true, auto: false })), bouton('Non', () => voir({ prevenir: false }))]
      : d.choix === null ? [el('span', {}, 'Être prévenu des nouvelles versions ? La console demandera une fois par jour le dernier numéro à GitHub, sans rien envoyer de votre partie.'), bouton('Oui', () => voir({ prevenir: true })), bouton('Non', () => voir({ prevenir: false }))] : [];
    B.hidden = !quoi.length; const f = quoi.map(n => n.textContent).join('|'); if (B._f !== f) { B._f = f; B.replaceChildren(...quoi); }
  }
  $('maj-choix').onchange = e => voir({ prevenir: e.target.checked }); $('maj-auto').onchange = e => voir({ auto: e.target.checked }); voir(); setInterval(() => { if (d?.choix && !d.maj?.etape) voir(); }, 36e5);
})();

/* Réglage « Game Telemetry » du jeu */
if (!mobile) (() => {
  const Z = $('tj'), FAUTES = { JEU_OUVERT: 'Le jeu est ouvert. Fermez-le, puis réessayez.', INTROUVABLE: 'Les réglages du jeu sont introuvables.', ILLISIBLE: 'Les réglages du jeu ont un format inattendu : rien n\u2019a été changé.', ECRITURE: 'Windows a refusé la modification : rien n\u2019a été changé.' }; let fait = false;
  async function voir(corps) {
    let d; try { d = await appel('/api/telemetrie', corps); } catch { return; } if (!('la' in d)) { Z.hidden = true; return; } Z.hidden = !d.la; if (!d.la) return; if (corps && !d.erreur) fait = true;
    const manque = !d.active || !d.actions, commandes = el('input', { type: 'checkbox', checked: true });
    $('tj-etat').textContent = d.erreur ? FAUTES[d.erreur] || 'Rien n\u2019a été changé.' : fait && !d.ouvert ? 'C\u2019est activé. Lancez le jeu, entrez dans l\u2019univers, puis revenez ici.' : !d.active ? d.ouvert ? 'Game Telemetry est coupée dans le jeu. Fermez-le pour que la console l\u2019active, ou suivez les étapes ci-dessous.' : 'Game Telemetry est coupée dans le jeu. La console peut l\u2019activer pour vous.'
      : !d.phrase ? 'Game Telemetry est activée, mais le jeu n\u2019a pas encore de phrase secrète. Suivez les étapes ci-dessous.' : d.actions ? 'Game Telemetry est déjà activée dans le jeu.' : 'Game Telemetry est activée, mais les commandes sont coupées.';
    const relie = etat.phase === 'direct', activer = manque && !d.ouvert, reprendre = d.active && d.phrase && !relie;
    $('tj-choix').replaceChildren(...(activer && !d.active ? [el('label', { className: 'case' }, commandes, ' Autoriser aussi les commandes depuis la console')] : []),
      ...(activer ? [el('button', { type: 'button', className: 'fort', onclick: () => voir({ activer: true, actions: d.active || commandes.checked }) }, d.active ? 'Activer les commandes' : 'Activer pour moi'), el('p', { className: 'info' }, 'La console change seulement ces réglages dans le fichier du jeu, et garde d\u2019abord une copie de l\u2019ancien.')] : []),
      ...(reprendre ? [el('button', { type: 'button', onclick: async () => { const r = await appel('/api/connecter', { du_jeu: true, garder: $('garder-phrase').checked }).catch(() => ({ erreur: 1 })); $('err-jeu').textContent = r.erreur ? 'La phrase du jeu est illisible. Collez-la à la main.' : 'Connexion…'; } }, 'Utiliser la phrase du jeu')] : []),
      ...(manque && d.ouvert ? [el('button', { type: 'button', onclick: () => voir() }, 'Vérifier à nouveau')] : []));
  }
  /* Dossier du jeu : trouvé tout seul, ou collé par le joueur */
  const REFUS = { CHEMIN: 'Collez un chemin complet, qui commence par la lettre du disque.', INTROUVABLE: 'Aucun Game.log dans ce dossier. Vérifiez-le, ou lancez le jeu une première fois.', DISQUE: 'Windows n\u2019arrive pas à lire ce disque. Vérifiez qu\u2019il est bien branché et en bon état.', ECRITURE: 'Dossier utilisé, mais la console n\u2019a pas pu le garder pour la prochaine fois.' };
  async function situer(corps) {
    let d; try { d = await appel('/api/jeu', corps); } catch { return; } const Z = $('dj'); if (!('dossier' in d)) { Z.hidden = true; return; } Z.hidden = false;
    if (!corps && !d.dossier) Z.open = true; $('dj-ok').hidden = $('dj-parcourir').hidden = d.fixe; $('dj-chemin').disabled = d.fixe; $('dj-auto').hidden = d.fixe || !d.choisi; if (!d.erreur || d.erreur === 'ECRITURE') $('dj-chemin').value = d.dossier;
    $('dj-etat').textContent = d.erreur ? REFUS[d.erreur] || 'Dossier refusé.' : d.dossier ? 'Jeu trouvé.' : d.illisibles ? 'Jeu introuvable, et un disque ne répond pas. Indiquez le dossier du jeu ci-dessous.' : 'Jeu introuvable. Indiquez son dossier ci-dessous.';
    if (corps && !d.erreur) voir();
  }
  $('dj-ok').onclick = () => { if ($('dj-chemin').value.trim()) situer({ dossier: $('dj-chemin').value }); }; $('dj-auto').onclick = () => situer({ dossier: '' });
  $('dj-parcourir').onclick = async e => { const b = e.currentTarget; b.disabled = true; try { await situer({ dossier: '', parcourir: true }); } finally { b.disabled = false; } };
  $('dj-chemin').onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); $('dj-ok').click(); } };
  const ouverte = () => { if ($('dlg-jeu').open) { voir(); situer(); } }; new MutationObserver(ouverte).observe($('dlg-jeu'), { attributes: true, attributeFilter: ['open'] }); ouverte();
})();
