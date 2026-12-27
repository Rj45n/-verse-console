'use strict';
/* QR code d'une adresse courte : version 3, correction M, 42 octets au plus (norme ISO/IEC 18004) */
function codeQR(texte) {
  const o = [...new TextEncoder().encode(texte)], N = 29; if (o.length > 42) return null;
  const bits = [0, 1, 0, 0], met = (v, n) => { for (let i = n - 1; i >= 0; i--) bits.push(v >> i & 1); }; met(o.length, 8); o.forEach(b => met(b, 8)); met(0, Math.min(4, 352 - bits.length)); while (bits.length % 8) bits.push(0); for (let i = 0; bits.length < 352; i++) met(i % 2 ? 17 : 236, 8);
  const data = Array.from({ length: 44 }, (_, i) => parseInt(bits.slice(i * 8, i * 8 + 8).join(''), 2));
  /* Reed-Solomon : 26 octets de correction */
  const mul = (a, b) => { let r = 0; for (let i = 7; i >= 0; i--) { r = r << 1 ^ (r >> 7) * 285; r ^= (b >> i & 1) * a; } return r; };
  let g = [1], x = 1; for (let i = 0; i < 26; i++) { const s = [...g, 0]; g.forEach((c, j) => s[j + 1] ^= mul(c, x)); g = s; x = mul(x, 2); }
  const reste = [...data, ...Array(26).fill(0)]; for (let i = 0; i < 44; i++) { const c = reste[i]; if (c) g.forEach((k, j) => reste[i + j] ^= mul(k, c)); } const tout = [...data, ...reste.slice(44)];
  const m = Array.from({ length: N }, () => Array(N).fill(0)), fixe = Array.from({ length: N }, () => Array(N).fill(false)), pose = (l, c, v) => { if (l >= 0 && c >= 0 && l < N && c < N) { m[l][c] = +v; fixe[l][c] = true; } };
  for (let i = 0; i < N; i++) { pose(6, i, i % 2 === 0); pose(i, 6, i % 2 === 0); }
  for (const [a, b] of [[3, 3], [3, N - 4], [N - 4, 3]]) for (let i = -4; i <= 4; i++) for (let j = -4; j <= 4; j++) { const r = Math.max(Math.abs(i), Math.abs(j)); pose(a + i, b + j, r !== 2 && r !== 4); }
  for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) pose(22 + i, 22 + j, Math.max(Math.abs(i), Math.abs(j)) !== 1);
  const FORMATS = [0x5412, 0x5125, 0x5E7C, 0x5B4B, 0x45F9, 0x40CE, 0x4F97, 0x4AA0];
  const format = k => { const f = i => FORMATS[k] >> i & 1; for (let i = 0; i < 6; i++) pose(i, 8, f(i)); pose(7, 8, f(6)); pose(8, 8, f(7)); pose(8, 7, f(8)); for (let i = 9; i < 15; i++) pose(8, 14 - i, f(i)); for (let i = 0; i < 8; i++) pose(8, N - 1 - i, f(i)); for (let i = 8; i < 15; i++) pose(N - 15 + i, 8, f(i)); pose(N - 8, 8, 1); };
  format(0); let i = 0;
  for (let d = N - 1; d >= 1; d -= 2) { if (d === 6) d = 5; for (let v = 0; v < N; v++) for (let j = 0; j < 2; j++) { const c = d - j, l = (d + 1 & 2) === 0 ? N - 1 - v : v; if (!fixe[l][c]) { m[l][c] = i < 560 ? tout[i >> 3] >> 7 - (i & 7) & 1 : 0; i++; } } }
  const MASQUES = [(l, c) => (l + c) % 2, l => l % 2, (l, c) => c % 3, (l, c) => (l + c) % 3, (l, c) => ((l >> 1) + Math.floor(c / 3)) % 2, (l, c) => l * c % 2 + l * c % 3, (l, c) => (l * c % 2 + l * c % 3) % 2, (l, c) => ((l + c) % 2 + l * c % 3) % 2];
  const applique = k => { for (let l = 0; l < N; l++) for (let c = 0; c < N; c++) if (!fixe[l][c] && !MASQUES[k](l, c)) m[l][c] ^= 1; };
  /* Le masque qui évite le mieux les longues suites et les pavés */
  const note = () => { let p = 0; for (const f of [(a, b) => m[a][b], (a, b) => m[b][a]]) for (let a = 0; a < N; a++) for (let b = 1, s = 1; b < N; b++) { s = f(a, b) === f(a, b - 1) ? s + 1 : 1; p += s === 5 ? 3 : s > 5 ? 1 : 0; } for (let a = 1; a < N; a++) for (let b = 1; b < N; b++) if (m[a][b] === m[a - 1][b] && m[a][b] === m[a][b - 1] && m[a][b] === m[a - 1][b - 1]) p += 3; return p; };
  let mieux = 0, bas = Infinity; for (let k = 0; k < 8; k++) { applique(k); format(k); const p = note(); if (p < bas) { bas = p; mieux = k; } applique(k); } applique(mieux); format(mieux); return m;
}
function dessinerQR(svg, texte) {
  const m = codeQR(texte); svg.toggleAttribute('hidden', !m); if (!m) return; svg.setAttribute('viewBox', '-4 -4 37 37'); const p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('d', m.flatMap((l, y) => l.map((v, x) => v ? `M${x} ${y}h1v1h-1z` : '')).join('')); p.setAttribute('fill', '#000'); svg.replaceChildren(p);
}
