'use strict';
/* Lit un modèle 3D fourni par le joueur (GLB, OBJ, STL). Le fichier reste dans ce navigateur. */
const Modeles3D = (() => {
  const err = m => { throw new Error(m); };
  function stl(b) {
    const d = new DataView(b), n = b.byteLength >= 84 ? d.getUint32(80, true) : 0;
    if (n && 84 + n * 50 === b.byteLength) { const p = new Float32Array(n * 9); for (let i = 0; i < n; i++) for (let k = 0; k < 9; k++) p[i * 9 + k] = d.getFloat32(84 + i * 50 + 12 + k * 4, true); return p; }
    const p = []; for (const m of new TextDecoder().decode(b).matchAll(/vertex\s+(\S+)\s+(\S+)\s+(\S+)/g)) p.push(+m[1], +m[2], +m[3]); return new Float32Array(p);
  }
  function obj(b) {
    const s = [], p = [];
    for (const l of new TextDecoder().decode(b).split('\n')) {
      if (l.startsWith('v ')) { const a = l.trim().split(/\s+/); s.push([+a[1], +a[2], +a[3]]); }
      else if (l.startsWith('f ')) { const f = l.trim().split(/\s+/).slice(1).map(x => { const i = parseInt(x); return s[i < 0 ? s.length + i : i - 1]; }); for (let i = 1; i < f.length - 1; i++) if (f[0] && f[i] && f[i + 1]) p.push(...f[0], ...f[i], ...f[i + 1]); }
    }
    return new Float32Array(p);
  }
  function glb(b) {
    const d = new DataView(b); let o = 12, j, bin = 0; if (d.getUint32(0, true) !== 0x46546C67) err('Ce fichier GLB est illisible.');
    while (o < b.byteLength) { const n = d.getUint32(o, true), t = d.getUint32(o + 4, true); if (t === 0x4E4F534A) j = JSON.parse(new TextDecoder().decode(new Uint8Array(b, o + 8, n))); else if (t === 0x004E4942) bin = o + 8; o += 8 + n; }
    if ((j.extensionsRequired || []).some(x => /draco|meshopt|quantization/i.test(x))) err('Ce GLB est compressé. Réexportez-le sans compression, depuis Blender par exemple.');
    const lit = i => { const a = j.accessors[i], v = j.bufferViews[a.bufferView], [T, f] = { 5121: [1, 'getUint8'], 5123: [2, 'getUint16'], 5125: [4, 'getUint32'], 5126: [4, 'getFloat32'] }[a.componentType] || err('Format de points inconnu.'), n = a.type === 'VEC3' ? 3 : 1, pas = v.byteStride || T * n, r = new Float64Array(a.count * n), z = bin + (v.byteOffset || 0) + (a.byteOffset || 0); for (let k = 0; k < a.count; k++) for (let c = 0; c < n; c++) r[k * n + c] = d[f](z + k * pas + c * T, true); return r; };
    const mul = (a, c) => { const r = Array(16).fill(0); for (let x = 0; x < 4; x++) for (let y = 0; y < 4; y++) for (let k = 0; k < 4; k++) r[x * 4 + y] += a[k * 4 + y] * c[x * 4 + k]; return r; };
    const locale = n => { if (n.matrix) return n.matrix; const [x, y, z, w] = n.rotation || [0, 0, 0, 1], [a, c, e] = n.scale || [1, 1, 1], t = n.translation || [0, 0, 0]; return [(1 - 2 * (y * y + z * z)) * a, 2 * (x * y + z * w) * a, 2 * (x * z - y * w) * a, 0, 2 * (x * y - z * w) * c, (1 - 2 * (x * x + z * z)) * c, 2 * (y * z + x * w) * c, 0, 2 * (x * z + y * w) * e, 2 * (y * z - x * w) * e, (1 - 2 * (x * x + y * y)) * e, 0, ...t, 1]; };
    const lots = [], va = (i, m) => { const n = j.nodes[i], M = mul(m, locale(n)); if (n.mesh !== undefined) for (const q of j.meshes[n.mesh].primitives) { if ((q.mode ?? 4) !== 4) continue; const s = lit(q.attributes.POSITION), I = q.indices === undefined ? null : lit(q.indices), N = I ? I.length : s.length / 3, p = new Float32Array(N * 3); for (let k = 0; k < N; k++) { const a = (I ? I[k] : k) * 3, x = s[a], y = s[a + 1], z = s[a + 2]; for (let c = 0; c < 3; c++) p[k * 3 + c] = M[c] * x + M[4 + c] * y + M[8 + c] * z + M[12 + c]; } lots.push(p); } (n.children || []).forEach(k => va(k, M)); };
    (j.scenes?.[j.scene || 0]?.nodes || j.nodes.map((_, i) => i)).forEach(i => va(i, [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]));
    const r = new Float32Array(lots.reduce((s, l) => s + l.length, 0)); let k = 0; for (const l of lots) { r.set(l, k); k += l.length; } return r;
  }
  function lire(nom, b) { const f = { glb, obj, stl }[nom.split('.').pop().toLowerCase()] || err('Formats acceptés : GLB, OBJ et STL.'); const p = f(b); if (p.length < 9) err('Ce fichier ne contient aucune surface.'); if (p.length > 9 * 1.5e6) err('Ce modèle dépasse 1,5 million de triangles. Allégez-le avant de le charger.'); if (!p.every(Number.isFinite)) err('Ce modèle contient des points invalides.'); return p; }

  const base = () => new Promise((ok, ko) => { const r = indexedDB.open('modeles3d', 1); r.onupgradeneeded = () => r.result.createObjectStore('m'); r.onsuccess = () => ok(r.result); r.onerror = () => ko(r.error); });
  const op = async (mode, f) => { const d = await base(); try { return await new Promise((ok, ko) => { const t = d.transaction('m', mode), r = f(t.objectStore('m')); t.oncomplete = () => ok(r.result); t.onerror = t.onabort = () => ko(t.error); }); } finally { d.close(); } };
  return { lire, prendre: c => op('readonly', s => s.get(c)), garder: (c, x) => op('readwrite', s => s.put(x, c)), retirer: c => op('readwrite', s => s.delete(c)) };
})();
