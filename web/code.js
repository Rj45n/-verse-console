document.getElementById('entrer').onsubmit = async e => {
  e.preventDefault(); const c = document.getElementById('code'), b = e.target.querySelector('button'), m = document.getElementById('refus'); b.disabled = true; m.textContent = '';
  try { const r = await fetch('/api/code', { method: 'POST', headers: { 'X-Console': '1' }, body: JSON.stringify({ code: c.value }) }); if (r.ok) return location.reload(); m.textContent = 'Code refusé ou expiré. Vérifiez-le, ou demandez un nouveau code sur le PC.'; c.value = ''; c.focus(); }
  catch { m.textContent = 'Le PC ne répond pas. Vérifiez que la console est ouverte.'; }
  b.disabled = false;
};
