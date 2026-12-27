document.getElementById('entrer').onsubmit = async e => {
  e.preventDefault(); const c = document.getElementById('code'), b = e.target.querySelector('button'), m = document.getElementById('refus'); b.disabled = true; m.textContent = '';
  try { const r = await fetch('/api/code', { method: 'POST', headers: { 'X-Console': '1' }, body: JSON.stringify({ code: c.value }) }); if (r.ok) return location.reload(); m.textContent = { CODE_EXPIRE: 'Ce code a expiré ou a déjà servi. Cliquez sur « Nouveau code » sur le PC.', TROP_APPAREILS: 'Cinq appareils sont déjà reliés. Coupez l\u2019accès sur le PC, puis rouvrez-le.' }[(await r.json().catch(() => ({}))).erreur] || 'Ce code est faux. Vérifiez-le sur le PC.'; c.value = ''; c.focus(); }
  catch { m.textContent = 'Le PC ne répond pas. Vérifiez que la console est ouverte.'; }
  b.disabled = false;
};
/* QR code : le code à usage unique est dans l'adresse, après le # : il n'est jamais envoyé avec la demande de page */
if (/^#\d{6}$/.test(location.hash)) { document.getElementById('code').value = location.hash.slice(1); history.replaceState(null, '', '/'); document.getElementById('entrer').querySelector('button').click(); }
