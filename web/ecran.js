/* Hologramme réel : le navigateur partage la fenêtre du jeu, avec l'accord du joueur, et n'en montre que la zone choisie. L'image reste dans cette page. */
const Ecran = (() => {
  const boite = document.querySelector('.boite-anneau'), cadre = $('direct'), video = $('direct-video'), choix = $('zone-video'), rect = $('zone-rect'), dlg = $('dlg-zone'), info = $('m-info');
  let flux = null, zone = null, debut = null, brouillon = null;
  const actif = () => !!flux;
  function placer() {
    if (!zone || !video.videoWidth) return; const [x, y, l, h] = zone, r = l * video.videoWidth / (h * video.videoHeight);
    cadre.style.aspectRatio = r; cadre.style.width = (r >= 1 ? 74 : 74 * r) + '%';
    Object.assign(video.style, { width: 100 / l + '%', height: 100 / h + '%', left: -x / l * 100 + '%', top: -y / h * 100 + '%' });
  }
  function montrer() { const la = actif() && !!zone; boite.classList.toggle('en-direct', la); cadre.hidden = !la; $('m-direct').textContent = actif() ? 'Arrêter le direct' : 'Voir l\u2019hologramme du jeu'; $('m-zone').hidden = !actif(); if (la) placer(); }
  function tracer(z) { rect.hidden = !z; if (z) Object.assign(rect.style, { left: z[0] * 100 + '%', top: z[1] * 100 + '%', width: z[2] * 100 + '%', height: z[3] * 100 + '%' }); $('zone-ok').disabled = !z || z[2] < .02 || z[3] < .02; }
  function choisir() { brouillon = zone; choix.srcObject = flux; choix.play().catch(() => {}); tracer(zone); dlg.showModal(); }
  function arreter() { flux?.getTracks().forEach(p => p.stop()); flux = null; video.srcObject = choix.srcObject = null; if (dlg.open) dlg.close(); montrer(); }
  async function demarrer() {
    if (!navigator.mediaDevices?.getDisplayMedia) { info.textContent = 'Ce navigateur ne sait pas partager une fenêtre. Ouvrez la page dans Chrome, Edge ou Firefox.'; return; }
    try { flux = await navigator.mediaDevices.getDisplayMedia({ video: { frameRate: { max: 20 } }, audio: false }); }
    catch (e) { info.textContent = e.name === 'NotAllowedError' ? 'Partage annulé.' : 'Partage impossible ici. Ouvrez la page dans Chrome, Edge ou Firefox.'; return; }
    info.textContent = ''; flux.getVideoTracks()[0].onended = arreter; video.srcObject = flux; video.play().catch(() => {});
    zone = memoire.zone || null; montrer(); if (!zone) choisir();
  }
  const point = e => { const r = choix.getBoundingClientRect(); return [Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)), Math.max(0, Math.min(1, (e.clientY - r.top) / r.height))]; };
  const surface = $('zone-surface');
  surface.onpointerdown = e => { e.preventDefault(); debut = point(e); surface.setPointerCapture(e.pointerId); };
  surface.onpointermove = e => { if (!debut) return; const p = point(e); brouillon = [Math.min(p[0], debut[0]), Math.min(p[1], debut[1]), Math.abs(p[0] - debut[0]), Math.abs(p[1] - debut[1])]; tracer(brouillon); };
  surface.onpointerup = surface.onpointercancel = () => debut = null;
  $('zone-ok').onclick = () => { zone = memoire.zone = brouillon; garder(); dlg.close(); montrer(); };
  dlg.onclose = () => { choix.srcObject = null; if (actif() && !zone) arreter(); };
  video.onloadedmetadata = video.onresize = placer;
  $('m-direct').onclick = () => actif() ? arreter() : demarrer(); $('m-zone').onclick = choisir;
  return { actif, _essai: f => { flux = f; video.srcObject = f; video.play().catch(() => {}); zone = null; choisir(); } };
})();
