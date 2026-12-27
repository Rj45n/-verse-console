'use strict';
/* Petit moteur 3D partagé : volumes à facettes, triés du plus loin au plus proche */
const Trois = (() => {
  const prepare = c => { const k = devicePixelRatio || 1, W = c.clientWidth, H = c.clientHeight; if (c.width !== Math.round(W * k) || c.height !== Math.round(H * k)) { c.width = Math.round(W * k); c.height = Math.round(H * k); } const g = c.getContext('2d'); g.setTransform(k, 0, 0, k, 0, 0); g.clearRect(0, 0, W, H); return [g, W, H]; };
  const anneaux = (port, P) => { const F = [], n = P[0].length; for (let j = 0; j < P.length - 1; j++) for (let i = 0; i < n; i++) F.push({ port, p: [P[j][i], P[j][(i + 1) % n], P[j + 1][(i + 1) % n], P[j + 1][i]] }); F.push({ port, p: P[0] }, { port, p: P[P.length - 1] }); return F; };
  /* anneaux verticaux [y, x, z, rayon x, rayon z] */
  const tube = (port, A, k = 1, n = 12) => anneaux(port, A.map(([y, x, z, a, b]) => Array.from({ length: n }, (_, i) => { const t = i / n * Math.PI * 2; return [x + Math.cos(t) * a * k, y, z + Math.sin(t) * b * k]; })));
  /* anneaux le long du vaisseau [z, x, y, rayon x, rayon y] ; « carre » donne des flancs plats */
  const fuseau = (port, A, n = 8, carre = 0) => anneaux(port, A.map(([z, x, y, a, b]) => Array.from({ length: n }, (_, i) => { const t = (i + .5) / n * Math.PI * 2, c = Math.cos(t), s = Math.sin(t), q = 1 + carre * (1 / Math.max(Math.abs(c), Math.abs(s)) - 1); return [x + c * q * a, y + s * q * b, z]; })));
  const boite = (port, c, d, incl = 0) => { const s = Math.sin(incl), o = Math.cos(incl), S = [[-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1], [-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]].map(([a, b, e]) => { const x = a * d[0], y = b * d[1]; return [c[0] + x * o - y * s, c[1] + x * s + y * o, c[2] + e * d[2]]; }); return [[0, 1, 2, 3], [4, 5, 6, 7], [0, 1, 5, 4], [2, 3, 7, 6], [1, 2, 6, 5], [0, 3, 7, 4]].map(f => ({ port, p: f.map(i => S[i]) })); };
  const normale = ([a, b, c]) => { const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(...n) || 1; return n.map(x => x / l); };
  return { prepare, tube, fuseau, boite, normale };
})();
