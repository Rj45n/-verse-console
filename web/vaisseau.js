'use strict';
/* Hologramme façon affichage tête haute. Silhouettes originales aux dimensions réelles, ou modèle fourni par le joueur. */
const Vaisseau = (() => {
  const { fuseau, boite, normale } = Trois, toile = $('vaisseau3d'), calme = matchMedia('(prefers-reduced-motion:reduce)').matches, NS = 'http://www.w3.org/2000/svg';
  let dims = {}, v = null, w = null, classe = '', feux = [], taille = [1, 1, 1], cap = 0, haut = 1.02, saisi = null, tourne = false, avant = 0, jets = 0, perso = null, demi = [1, 1, 1], photos = null, vue = '';

  /* Repère : x à droite, y en haut, z vers l'avant, le tout dans une boîte de -1 à 1 */
  const deux = f => [...f(-1), ...f(1)];
  /* aile : attache (x0,y0) de z av0 à ar0, bout (x1,y1) de z av1 à ar1 */
  const aile = (x0, y0, av0, ar0, x1, y1, av1, ar1, e = .05) => deux(s => { const P = [[s * x0, y0, av0], [s * x1, y1, av1], [s * x1, y1, ar1], [s * x0, y0, ar0]], haut = P.map(([x, y, z], i) => [x, y + (i % 3 ? e * .4 : e), z]), bas = P.map(([x, y, z], i) => [x, y - (i % 3 ? e * .4 : e), z]); return [{ port: 'aile', p: haut }, { port: 'aile', p: bas }, ...[0, 1, 2, 3].map(i => ({ port: 'aile', p: [haut[i], haut[(i + 1) % 4], bas[(i + 1) % 4], bas[i]] }))]; });
  const derive = (x, y0, y1, av0, ar0, av1, ar1, pench = 0) => { const D = s => { const e = .02, P = [[s * x, y0, av0], [s * (x + pench), y1, av1], [s * (x + pench), y1, ar1], [s * x, y0, ar0]]; return [-e, e].map(d => ({ port: 'aile', p: P.map(([a, b, c]) => [a + d, b, c]) })); }; return x ? deux(D) : D(1); };
  const moteur = (x, y, z, r, l, ry = r * 1.7) => { const M = s => { feux.push([s * x, y, z - l, r * .75, ry * .75]); return fuseau('moteur', [[z + l, s * x, y, r * .55, ry * .55], [z + l * .7, s * x, y, r, ry], [z - l * .5, s * x, y, r, ry], [z - l, s * x, y, r * .8, ry * .8]], 10); }; return x ? deux(M) : M(1); };
  const verre = (z, y, l, a, b, x = 0) => fuseau('verre', [[z + l, x, y, a * .2, b * .2], [z + l * .45, x, y + b * .15, a * .8, b * .8], [z, x, y + b * .2, a, b], [z - l * .8, x, y + b * .1, a * .5, b * .4]], 8);
  const canons = (x, y, z, l) => deux(s => boite('arme', [s * x, y, z], [.012, .03, l]));
  const tourelle = (y, z) => [...fuseau('arme', [[z + .07, 0, y, .05, .08], [z, 0, y, .08, .13], [z - .07, 0, y, .05, .08]], 8), ...canons(.03, y, z + .13, .1)];

  const MARQUES = {
    CNOU: () => [...fuseau('coque', [[1, 0, .05, .02, .05], [.72, 0, .12, .12, .28], [.4, 0, .15, .14, .34], [.18, 0, .12, .1, .24]], 8), ...fuseau('coque', [[.2, 0, .1, .11, .25], [-.05, 0, .1, .26, .42], [-.55, 0, .1, .3, .44], [-.82, 0, .12, .2, .32]], 8, .35), ...verre(.6, .34, .3, .1, .25), ...aile(.25, .05, .12, -.55, .98, -.45, -.42, -.82), ...aile(.12, 0, .52, .32, .34, -.12, .34, .2, .03), ...derive(.24, .4, .98, -.35, -.75, -.7, -.98, .12), ...moteur(0, .1, -.82, .17, .15, .3), ...moteur(.24, -.05, -.72, .08, .16), ...canons(.6, -.3, .02, .26)],
    AEGS: () => [...fuseau('coque', [[1, 0, -.1, .02, .05], [.6, 0, 0, .1, .3], [.1, 0, .05, .2, .45], [-.5, 0, .05, .24, .45], [-.85, 0, .05, .16, .35]], 6), ...verre(.4, .32, .26, .085, .3), ...aile(.18, 0, .3, -.6, 1, -.12, -.35, -.78), ...aile(.3, .02, .5, .1, .44, 0, .15, -.1, .06), ...derive(.24, .3, 1, -.4, -.8, -.75, -1, .1), ...moteur(.13, .05, -.8, .1, .2), ...canons(.42, -.12, .25, .28)],
    ANVL: () => [...fuseau('coque', [[1, 0, -.1, .06, .16], [.7, 0, 0, .15, .4], [.2, 0, .05, .25, .55], [-.5, 0, .05, .3, .55], [-.8, 0, .05, .22, .4]], 8, .55), ...verre(.52, .4, .24, .1, .28), ...aile(.26, .1, .22, -.55, 1, -.2, -.12, -.52, .08), ...derive(.24, .4, 1, -.35, -.75, -.62, -.9, .16), ...moteur(.17, .1, -.78, .13, .22), ...aile(.2, .05, -.6, -.85, .58, 0, -.85, -1, .05), ...canons(.7, -.08, .05, .26), ...tourelle(.72, -.12)],
    DRAK: () => [...fuseau('coque', [[1, 0, -.1, .09, .22], [.72, 0, 0, .19, .45], [-.1, 0, .05, .26, .55], [-.75, 0, .05, .24, .52]], 8, .9), ...verre(.72, .32, .24, .15, .32), ...aile(.24, .15, .05, -.42, .66, .15, -.08, -.4, .1), ...moteur(.76, .12, -.28, .2, .42, .5), ...derive(.18, .5, 1, -.45, -.8, -.68, -1, .06), ...boite('coque', [0, -.4, -.35], [.2, .18, .4]), ...moteur(0, .15, -.8, .12, .14), ...canons(.32, -.12, .6, .26), ...tourelle(.66, -.05)],
    ORIG: () => [...fuseau('coque', [[1, 0, -.1, .015, .04], [.5, 0, 0, .12, .3], [0, 0, .06, .19, .45], [-.5, 0, .1, .21, .46], [-.95, 0, .1, .1, .25]], 14), ...verre(.28, .36, .34, .11, .32), ...aile(.17, 0, .15, -.6, .98, .1, -.62, -.85, .045), ...moteur(.34, .02, -.48, .1, .42, .22), ...moteur(0, .62, -.6, .1, .36, .26), ...derive(0, .5, 1, -.35, -.8, -.75, -1)],
    RSI: () => [...fuseau('coque', [[1, 0, -.05, .05, .12], [.75, 0, 0, .14, .36], [.45, 0, .05, .15, .4], [-.2, 0, .05, .2, .42], [-.8, 0, .05, .18, .4]], 8, .45), ...verre(.68, .24, .24, .11, .3), ...aile(.18, .15, 0, -.6, .74, .5, -.32, -.72, .06), ...aile(.18, -.1, 0, -.6, .74, -.5, -.32, -.72, .06), ...moteur(.82, .5, -.52, .12, .34, .28), ...moteur(.82, -.5, -.52, .12, .34, .28), ...moteur(0, .05, -.82, .13, .16), ...canons(.2, -.25, .55, .22)],
    MISC: () => [...fuseau('coque', [[1, 0, -.05, .08, .2], [.75, 0, 0, .2, .46], [.2, 0, .05, .27, .58], [-.5, 0, .1, .24, .54], [-.85, 0, .1, .14, .34]], 14), ...verre(.78, .12, .2, .19, .4), ...aile(.22, .2, -.12, -.6, .74, .3, -.28, -.6, .12), ...moteur(.8, .28, -.45, .18, .46, .42), ...moteur(0, .1, -.82, .13, .16), ...derive(0, .55, 1, -.45, -.8, -.75, -.98), ...canons(.36, -.2, .5, .22)],
    CRUS: () => [...fuseau('coque', [[1, 0, -.1, .1, .22], [.78, 0, 0, .24, .55], [.2, 0, .05, .3, .72], [-.45, 0, .1, .26, .62], [-.95, 0, .3, .08, .24]], 16), ...verre(.86, .16, .13, .17, .36), ...aile(.26, .25, .3, -.35, 1, .1, -.18, -.5, .1), ...moteur(.5, .12, .02, .11, .3, .36), ...moteur(.78, .08, -.16, .09, .26, .3), ...derive(.2, .5, 1, -.55, -.88, -.78, -1, .16)],
    ARGO: () => [...boite('coque', [0, 0, -.15], [.42, .62, .62]), ...fuseau('coque', [[1, 0, .05, .24, .3], [.75, 0, .1, .38, .58], [.45, 0, .1, .4, .6]], 8, .8), ...verre(.84, .25, .15, .27, .44), ...moteur(.74, .2, -.35, .22, .42, .52), ...aile(.4, .2, .1, -.5, .6, .2, 0, -.5, .16), ...boite('arme', [0, .8, -.3], [.12, .12, .36])],
    ESPR: () => [...fuseau('coque', [[1, 0, 0, .03, .08], [.5, 0, .05, .14, .36], [-.2, 0, .05, .2, .46], [-.8, 0, 0, .12, .3]], 6), ...verre(.36, .34, .22, .09, .24), ...aile(.16, 0, .15, -.6, .72, .35, .1, -.35, .08), ...aile(.7, .35, .15, -.35, 1, -.5, .72, .3, .06), ...derive(.15, .3, 1, -.4, -.85, -.65, -.95, .2), ...moteur(.18, .05, -.72, .12, .24), ...canons(.96, -.4, .75, .24)],
    XIAN: () => [...fuseau('coque', [[1, 0, .1, .06, .1], [.5, 0, 0, .22, .3], [-.3, 0, 0, .34, .34], [-1, 0, 0, .1, .14]], 14), ...verre(.5, .22, .24, .14, .16), ...aile(.2, .15, .25, -.4, .6, 1, -.2, -.7, .06), ...aile(.2, -.15, .25, -.4, .6, -1, -.2, -.7, .06), ...aile(.3, 0, .1, -.3, 1, 0, -.35, -.6, .05), ...moteur(.24, 0, -.75, .1, .22)],
  };
  Object.assign(MARQUES, { VNCL: MARQUES.ESPR, XNAA: MARQUES.XIAN, GAMA: MARQUES.XIAN, BANU: MARQUES.CRUS, MRAI: MARQUES.ORIG, KRIG: MARQUES.AEGS, GRIN: MARQUES.ARGO, GLSN: MARQUES.MISC });
  /* plaque mince à partir de points quelconques, des deux côtés */
  const plaque = (P, e) => deux(s => { const H = P.map(([x, y, z]) => [s * (x + e), y, z]), B = P.map(([x, y, z]) => [s * (x - e), y, z]); return [{ port: 'aile', p: H }, { port: 'aile', p: B }, ...P.map((_, k) => ({ port: 'aile', p: [H[k], H[(k + 1) % P.length], B[(k + 1) % P.length], B[k]] }))]; });
  const SPECIAUX = [
    /* cabine étroite, deux longues nacelles, lames vers l'avant, petites ailes en flèche */
    [/^CNOU_Mustang/, () => [...fuseau('coque', [[1, 0, 0, .03, .08], [.9, 0, .04, .09, .24], [.68, 0, .08, .13, .34], [.42, 0, .1, .19, .4], [.05, 0, .12, .17, .42], [-.4, 0, .1, .17, .4], [-.7, 0, .1, .12, .28]], 10, .3), ...verre(.72, .34, .22, .08, .24), ...boite('arme', [0, -.34, .74], [.07, .1, .1]), ...canons(.05, -.36, .92, .14), ...deux(s => { feux.push([s * .4, -.02, -1, .09, .2]); return [...fuseau('coque', [[.46, s * .34, .06, .07, .16], [.36, s * .37, .06, .11, .32], [-.1, s * .41, .04, .16, .46], [-.5, s * .41, .02, .145, .42], [-.82, s * .4, 0, .1, .3]], 10, .5), ...fuseau('moteur', [[-.8, s * .4, 0, .12, .32], [-1, s * .4, -.02, .1, .24]], 10), ...boite('aile', [s * .22, .08, .08], [.1, .1, .26])]; }), ...plaque([[.46, -.05, .8], [.56, -.3, .3], [.67, -.42, -.24], [.58, .12, -.2], [.52, .22, .25]], .012), ...aile(.52, 0, -.36, -.62, 1, -.3, -.78, -.9, .05), ...derive(.4, .4, .95, -.45, -.78, -.72, -.95, .06)]],
    [/^RSI_Constellation/, () => [...fuseau('coque', [[1, 0, -.1, .06, .12], [.78, 0, 0, .17, .4], [.3, 0, .05, .2, .5], [-.75, 0, .05, .24, .52]], 8, .7), ...verre(.82, .2, .16, .14, .34), ...deux(s => [.42, -.42].flatMap(y => boite('aile', [s * .42, y * .8, -.45], [.26, .06, .12], s * y * .3))), ...moteur(.78, .5, -.5, .17, .46, .32), ...moteur(.78, -.45, -.5, .17, .46, .32), ...tourelle(.72, .1), ...tourelle(-.72, .1), ...canons(.26, 0, .55, .28)]],
    [/^(AEGS_(Hammerhead|Javelin|Idris|Reclaimer)|RSI_(Polaris|Perseus|Bengal)|ANVL_Carrack|ORIG_890|MISC_Hull|DRAK_Kraken|RSI_Galaxy)/, () => [...fuseau('coque', [[1, 0, -.1, .12, .2], [.72, 0, 0, .3, .46], [.1, 0, 0, .4, .56], [-.7, 0, 0, .44, .56], [-.88, 0, 0, .36, .46]], 8, .6), ...boite('coque', [0, .7, -.3], [.16, .28, .22]), ...verre(.86, .1, .12, .2, .28), ...aile(.4, .05, .3, -.6, 1, -.1, -.2, -.6, .14), ...moteur(.24, .2, -.86, .13, .14, .22), ...moteur(.24, -.28, -.86, .13, .14, .22), ...moteur(.72, -.02, -.5, .12, .24, .2), ...tourelle(.66, .42), ...tourelle(-.64, .1)]],
  ];
  const SOL = () => [...fuseau('coque', [[1, 0, 0, .5, .16], [.55, 0, .1, .62, .34], [-.4, 0, .15, .62, .4], [-1, 0, .1, .55, .26]], 8, .9), ...verre(.2, .6, .4, .42, .4), ...[-.62, .62].flatMap(z => deux(s => Trois.fuseau('moteur', [[z + .24, s * .66, -.55, .19, .22], [z + .12, s * .66, -.55, .19, .45], [z - .12, s * .66, -.55, .19, .45], [z - .24, s * .66, -.55, .19, .22]], 8)))];
  const MOTO = () => [...fuseau('coque', [[1, 0, 0, .12, .16], [.5, 0, .05, .45, .4], [0, 0, 0, .3, .4], [-.6, 0, .1, .42, .42]], 8), ...boite('aile', [0, .55, -.1], [.16, .14, .4]), ...boite('arme', [0, .75, .36], [.7, .05, .04]), ...aile(.3, -.1, .8, .1, .9, -.4, .6, .1, .1), ...moteur(.35, .05, -.7, .2, .28, .3)];


  /* ---- WebGL : un seul format de sommet, position 3 + normale 3 + intensité 1 */
  const gl = toile.getContext('webgl', { antialias: true, alpha: true, premultipliedAlpha: true });
  const prog = gl && (() => {
    const S = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; }, p = gl.createProgram();
    gl.attachShader(p, S(gl.VERTEX_SHADER, `attribute vec3 p;attribute vec3 n;attribute float a;uniform mat3 R;uniform vec2 E;varying vec3 P;varying vec3 N;varying float A;
      void main(){vec3 q=R*p;P=p;N=R*n;A=a;gl_PointSize=2.;gl_Position=vec4(q.xy*E,-q.z*.3,1.-q.z/5.);}`));
    gl.attachShader(p, S(gl.FRAGMENT_SHADER, `precision highp float;varying vec3 P;varying vec3 N;varying float A;uniform vec4 C;uniform float F;uniform float D;uniform float B;
      float h(vec3 q){return fract(sin(dot(floor(q*9.),vec3(12.9,78.2,37.7)))*43758.5);}
      void main(){vec3 c=C.rgb;float k=C.a*A;if(F>.0){float f=1.-abs(normalize(N).z);k*=mix(1.,.12+1.1*f*f,F);}
      if(D>.0&&h(P)<D)c=mix(c,vec3(1.,.22,.16),.9);k*=1.+1.6*(1.-smoothstep(0.,.05,abs(P.z-B)));
      k*=.88+.12*sin(gl_FragCoord.y*2.1);gl_FragColor=vec4(c*k,k*.55);}`));
    gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p)); gl.useProgram(p); return p;
  })();
  const U = {}, Att = {}; if (gl) { for (const u of ['R', 'E', 'C', 'F', 'D', 'B']) U[u] = gl.getUniformLocation(prog, u); for (const a of ['p', 'n', 'a']) { Att[a] = gl.getAttribLocation(prog, a); gl.enableVertexAttribArray(Att[a]); } }
  const tampon = () => ({ b: gl.createBuffer(), n: 0 }), faces = gl && tampon(), traits = gl && tampon(), vif = gl && tampon(), panneaux = [], trainF = gl && tampon(), trainT = gl && tampon();
  const envoie = (t, d) => { gl.bindBuffer(gl.ARRAY_BUFFER, t.b); gl.bufferData(gl.ARRAY_BUFFER, d instanceof Float32Array ? d : new Float32Array(d), gl.DYNAMIC_DRAW); t.n = d.length / 7; };
  const trace = (t, mode, c, { F = 0, D = 0, B = 99 } = {}) => { if (!t.n) return; gl.bindBuffer(gl.ARRAY_BUFFER, t.b); gl.vertexAttribPointer(Att.p, 3, gl.FLOAT, false, 28, 0); gl.vertexAttribPointer(Att.n, 3, gl.FLOAT, false, 28, 12); gl.vertexAttribPointer(Att.a, 1, gl.FLOAT, false, 28, 24); gl.uniform4f(U.C, ...c); gl.uniform1f(U.F, F); gl.uniform1f(U.D, D); gl.uniform1f(U.B, B); gl.drawArrays(mode, 0, t.n); };
  const mi = (a, b, k = .5) => a.map((x, i) => x + (b[i] - x) * k);
  /* facettes -> triangles, contours, et lignes de tôle plus fines */
  function maille(F) {
    const T = [], L = [], S = (o, p, n, a) => o.push(...p, ...n, a);
    for (const f of F) { const p = f.p, n = normale(p), g = f.port === 'verre' ? 1.8 : 1, t = f.port === 'aile' || f.port === 'coque';
      for (let i = 1; i < p.length - 1; i++) for (const q of [p[0], p[i], p[i + 1]]) S(T, q, n, g);
      p.forEach((q, i) => { S(L, q, n, .8 * g); S(L, p[(i + 1) % p.length], n, .8 * g); });
      if (p.length === 4) for (const [k, a] of t ? [[.25, .22], [.5, .4], [.75, .22]] : [[.5, .35]]) for (const [a0, a1, b0, b1] of [[p[0], p[1], p[3], p[2]], [p[1], p[2], p[0], p[3]]]) { S(L, mi(a0, a1, k), n, a); S(L, mi(b0, b1, k), n, a); } }
    return [T, L];
  }
  /* modèle du joueur : arêtes vives seulement */
  function mailleBrute(p) {
    const N = p.length / 9, T = new Float32Array(N * 21), ids = new Map(), ar = new Map(), L = [], detail = N <= 4e5, n = new Float32Array(N * 3);
    const id = i => { const k = `${Math.round(p[i] * 4e3)},${Math.round(p[i + 1] * 4e3)},${Math.round(p[i + 2] * 4e3)}`; let r = ids.get(k); if (r === undefined) ids.set(k, r = ids.size); return r; };
    for (let t = 0; t < N; t++) { const o = t * 9, m = normale([[p[o], p[o + 1], p[o + 2]], [p[o + 3], p[o + 4], p[o + 5]], [p[o + 6], p[o + 7], p[o + 8]]]); n.set(m, t * 3); for (let k = 0; k < 3; k++) T.set([p[o + k * 3], p[o + k * 3 + 1], p[o + k * 3 + 2], ...m, 1], t * 21 + k * 7);
      if (detail) { const I = [id(o), id(o + 3), id(o + 6)]; for (let k = 0; k < 3; k++) { const a = I[k], b = I[(k + 1) % 3], c = Math.min(a, b) * 4194304 + Math.max(a, b), d = ar.get(c); if (d === undefined) ar.set(c, t * 3 + k); else { const u = Math.floor(d / 3); if (d >= 0 && Math.abs(m[0] * n[u * 3] + m[1] * n[u * 3 + 1] + m[2] * n[u * 3 + 2]) > .9) ar.set(c, -1); } } } }
    for (const d of ar.values()) if (d >= 0) { const t = Math.floor(d / 3), k = d % 3; for (const q of [k, (k + 1) % 3]) { const o = t * 9 + q * 3; L.push(p[o], p[o + 1], p[o + 2], n[t * 3], n[t * 3 + 1], n[t * 3 + 2], .5); } }
    return [T, new Float32Array(L)];
  }
  const boiteDe = (p, pas = 3) => { const a = [1e9, 1e9, 1e9], b = [-1e9, -1e9, -1e9]; for (let i = 0; i < p.length; i += pas) for (let k = 0; k < 3; k++) { const x = p[i + k]; if (x < a[k]) a[k] = x; if (x > b[k]) b[k] = x; } return [a, b]; };
  const echelle = () => .66 / Math.max(taille[0], taille[2]) * 2;

  function construire(nom) {
    const cle = dims[nom] ? nom : Object.keys(dims).filter(k => nom.startsWith(k)).sort((a, b) => b.length - a.length)[0] || Object.keys(dims).find(k => k.startsWith(nom)), d = dims[cle], genre = d?.[3] || { VEHICLE_TYPE_GROUND: 'sol', VEHICLE_TYPE_GRAVLEV: 'moto' }[v?.type] || 'vol';
    taille = d ? [d[1], d[2], d[0]] : [16, 6, 22]; const E = echelle(); demi = taille.map(x => x * E / 2); feux = [];
    let TL;
    if (perso) {
      /* axes associés aux vraies proportions, puis demi-tours choisis par le joueur */
      const [a, b] = boiteDe(perso.points), t = b.map((x, i) => x - a[i] || 1e-6), PERM = [[0, 1, 2], [1, 2, 0], [2, 0, 1], [0, 2, 1], [2, 1, 0], [1, 0, 2]], lg = x => x.map(Math.log), cible = lg(taille), note = P => { const l = lg(P.map(i => t[i])), m = l.reduce((s, x, i) => s + x - cible[i], 0) / 3; return l.reduce((s, x, i) => s + (x - cible[i] - m) ** 2, 0); };
      const P = PERM.slice().sort((x, y) => note(x) - note(y))[0], sg = [PERM.indexOf(P) > 2 ? -1 : 1, 1, 1]; if (perso.sens & 1) { sg[0] *= -1; sg[2] *= -1; } if (perso.sens & 2) { sg[0] *= -1; sg[1] *= -1; }
      const k = .66 / Math.max(t[P[0]], t[P[2]]) * 2, o = new Float32Array(perso.points.length); for (let i = 0; i < o.length; i += 3) for (let c = 0; c < 3; c++) o[i + c] = sg[c] * (perso.points[i + P[c]] - (a[P[c]] + b[P[c]]) / 2) * k;
      demi = P.map(i => t[i] * k / 2); TL = mailleBrute(o);
    } else {
      const F = (genre === 'sol' ? SOL : genre === 'moto' ? MOTO : SPECIAUX.find(([r]) => r.test(nom))?.[1] || MARQUES[nom.split('_')[0].toUpperCase()] || MARQUES.RSI)(), [mn, mx] = boiteDe(F.flatMap(f => f.p.flat())), M = p => p.slice(0, 3).map((x, i) => ((x - mn[i]) / (mx[i] - mn[i]) * 2 - 1) * demi[i]);
      feux = feux.map(f => ({ c: M(f), r: f[3] / (mx[0] - mn[0]) * 2 * demi[0], ry: f[4] / (mx[1] - mn[1]) * 2 * demi[1] })); TL = maille(F.map(f => ({ port: f.port, p: f.p.map(M) })));
    }
    if (gl) { envoie(faces, TL[0]); envoie(traits, TL[1]); const [x, y, z] = demi, g = maille([[0, .55], [-.3, -.4], [.3, -.4]].flatMap(([a, c]) => [...boite('t', [a * x, -y * 1.1, c * z], [.008, y * .35, .008]), ...boite('t', [a * x, -y * 1.45, c * z], [.022, .006, .04])])); envoie(trainF, g[0]); envoie(trainT, g[1]); }
    return TL;
  }

  /* Boucliers : quatre plaques courbes épaisses autour du vaisseau, dans l'ordre avant, arrière, gauche, droite */
  if (gl) for (const [az, la, el0] of [[0, .62, .3], [Math.PI, .62, .3], [Math.PI / 2, .66, .3], [-Math.PI / 2, .66, .3]]) {
    const pt = (u, h, r) => { const a = az + u * la, e = h * el0; return [Math.sin(a) * Math.cos(e) * r, Math.sin(e) * r, Math.cos(a) * Math.cos(e) * r]; }, T = [], L = [], S = (o, p, n, a) => o.push(...p, ...n, a), n = 14;
    for (const [r, a] of [[1, 1], [1.045, .7]]) { for (let i = 0; i < n; i++) { const u = i / n * 2 - 1, u2 = (i + 1) / n * 2 - 1, q = [pt(u, -1, r), pt(u2, -1, r), pt(u2, 1, r), pt(u, 1, r)], m = normale(q); for (const k of [0, 1, 2, 0, 2, 3]) S(T, q[k], m, a); S(L, q[0], m, a); S(L, q[1], m, a); S(L, q[2], m, a); S(L, q[3], m, a); if (i % 2) { S(L, q[1], m, .12); S(L, q[2], m, .12); } } for (const u of [-1, 1]) { S(L, pt(u, -1, r), [0, 0, 1], a); S(L, pt(u, 1, r), [0, 0, 1], a); } }
    for (const u of [-1, 1]) for (const h of [-1, 1]) { S(L, pt(u, h, 1), [0, 0, 1], .8); S(L, pt(u, h, 1.045), [0, 0, 1], .8); }
    const f = tampon(), t = tampon(); envoie(f, T); envoie(t, L); panneaux.push({ f, t, c: pt(0, 0, 1.02), v: 1, vu: 1, choc: 0 });
  }
  const txt = panneaux.map(() => { const e = document.createElementNS(NS, 'text'); e.setAttribute('text-anchor', 'middle'); e.setAttribute('font-size', 15); e.setAttribute('fill', '#fff'); $('anneau').append(e); return e; });

  /* Vraies photos : un angle de caméra par vue, pour que les boucliers suivent l'image */
  const VUES = { Perso: ['Ma photo', -2.36, .5], Above: ['Dessus', 0, 1.02], Isometric: ['Trois quarts', -2.36, .5], Front: ['Avant', -Math.PI, .15], Port: ['Côté', -Math.PI / 2, .15], Rear: ['Arrière', 0, .15], Below: ['Dessous', -Math.PI, -1.02] }, cadres = [...$('photo').querySelectorAll('img')]; let dessus = 0;
  const reel = () => photos && !perso, ecart = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));
  /* Photo prise dans un hangar : le bord de l'image est clair. Son décor est alors fondu dans le noir. */
  const mini = el('canvas'); mini.width = 48; mini.height = 27; const vue2d = mini.getContext('2d', { willReadFrequently: true });
  function decor(img) { vue2d.clearRect(0, 0, 48, 27); vue2d.drawImage(img, 0, 0, 48, 27); const d = vue2d.getImageData(0, 0, 48, 27).data, b = []; for (let y = 0; y < 27; y++) for (let x = 0; x < 48; x++) if (x < 3 || x > 44 || y < 2 || y > 24) { const o = (y * 48 + x) * 4; b.push(d[o] * .3 + d[o + 1] * .59 + d[o + 2] * .11); } return b.sort((m, n) => m - n)[b.length >> 1] > 40; }
  function montre(n) {
    if (!reel()) { $('photo').hidden = true; vue = ''; $('m-credit').hidden = true; return; } if (!photos[n]) n = photos.Perso ? 'Perso' : photos.Above ? 'Above' : photos.Isometric ? 'Isometric' : Object.keys(photos)[0];
    $('photo').hidden = false; if (n === vue) return; vue = n; const f = cadres[dessus ^= 1], ancien = cadres[dessus ^ 1]; f.onload = () => { f.classList.toggle('clair', decor(f)); f.classList.add('la'); ancien.classList.remove('la'); }; f.className = n === 'Above' || n === 'Below' ? 'plan' : ''; f.src = Visuels.adresse(photos[n]); f.alt = `${v?.name || 'Vaisseau'}, vue ${VUES[n][0].toLowerCase()}`;
    Visuels.crediter($('m-credit'), photos[n]); [...$('m-vues').children].forEach(b => b.setAttribute('aria-pressed', b.dataset.vue === n));
  }
  /* Le jeu ne dit pas quelle pièce est touchée : aucune marque n'est dessinée, l'image flashe seulement quand la coque perd des points. */
  let santeVue = null;
  function impact() { const s = v?.health ?? 1; if (santeVue !== null && s < santeVue - .002) { $('photo').classList.remove('touche'); void $('photo').offsetWidth; $('photo').classList.add('touche'); } santeVue = s; }
  const viser = n => { montre(n); };
  const proche = () => { if (haut > .8 && photos.Above) return 'Above'; if (vue === 'Perso' && !photos.Isometric && !photos.Front) return vue; if (haut < -.6 && photos.Below) return 'Below'; return Object.keys(photos).filter(n => n !== 'Above' && n !== 'Below').sort((a, b) => Math.abs(ecart(cap, VUES[a][1])) - Math.abs(ecart(cap, VUES[b][1])))[0] || vue; };
  function album() { photos = Visuels.vaisseau(classe); vue = ''; santeVue = null; cadres.forEach(c => c.classList.remove('la')); $('m-vues').replaceChildren(...(reel() ? Object.keys(VUES).filter(n => photos[n]) : []).map(n => { const b = el('button', { onclick: () => viser(n) }, VUES[n][0]); b.dataset.vue = n; return b; })); montre(''); if (vue) { cap = VUES[vue][1]; haut = VUES[vue][2]; } etatPhoto(); }
  const etatPhoto = () => { const a = Visuels.sienne(classe); $('m-photo').textContent = a ? 'Changer ma photo' : 'Mettre ma photo'; $('m-photo-retirer').hidden = !a; };
  Visuels.pret(() => { if (classe) album(); });

  const ZOOM = .67;
  function dessine(dt, t) {
    const k = devicePixelRatio || 1, W = Math.round(toile.clientWidth * k), H = Math.round(toile.clientHeight * k); if (!gl || !W || !v) return;
    if (toile.width !== W || toile.height !== H) { toile.width = W; toile.height = H; } gl.viewport(0, 0, W, H);
    const vrai = reel() && !!vue; if (vrai && !saisi) { const [, x, y] = VUES[vue], q = calme ? 1 : Math.min(1, dt * 7); cap += ecart(x, cap) * q; haut += (y - haut) * q; }
    const c0 = Math.min(W, H), a = cap + (calme || saisi || reel() ? 0 : Math.sin(t / 2600) * .1), sa = Math.sin(a), ca = Math.cos(a), se = Math.sin(haut), ce = Math.cos(haut);
    /* nez vers le haut de l'écran, vu d'en haut et de l'arrière ; x positif = gauche du vaisseau */
    const X = [-ca, 0, sa], Zp = [sa, 0, ca], Y = [se * Zp[0], ce, se * Zp[2]], D = [-ce * Zp[0], se, -ce * Zp[2]]; gl.uniformMatrix3fv(U.R, false, [X[0], Y[0], D[0], X[1], Y[1], D[1], X[2], Y[2], D[2]]); gl.uniform2f(U.E, ZOOM * c0 / W, ZOOM * c0 / H);
    gl.clearColor(0, 0, 0, 0); gl.clearDepth(1); gl.depthMask(true); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.lineWidth(1);
    const i = v.flight?.instruments, marche = v.power ? v.power.engines : true, qt = v.quantum_travel?.state === 'QUANTUM_TRAVEL_STATE_TRAVELING', voulu = marche ? .12 + Math.min(1, (i?.speed || 0) / 300) * .5 + (i?.boost?.engaged ? .7 : 0) : 0; jets += (voulu + (qt ? 1 : 0) - jets) * Math.min(1, dt * 5);
    const furtif = v.master_mode?.mode === 'VEHICLE_MASTER_MODE_STEALTH' ? .45 : 1, abime = 0, balai = calme ? 99 : 1 - (t / 4200 % 1) * 2.4, B = [.84, .93, 1], train = fin(v.flight?.state?.gear, 'VEHICLE_COMPONENT_DEPLOYMENT_STATE_'), sorti = train && !['RETRACTED', 'UNSPECIFIED'].includes(train);
    if (!vrai) {
    /* profondeur seule, puis voile, puis traits : nets devant, estompés derrière */
    gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.colorMask(false, false, false, false); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1.5, 2); trace(faces, gl.TRIANGLES, [0, 0, 0, 0]); gl.colorMask(true, true, true, true); gl.disable(gl.POLYGON_OFFSET_FILL); gl.depthMask(false);
    trace(faces, gl.TRIANGLES, [...B, .34 * furtif], { F: .85, D: abime, B: balai }); trace(traits, gl.LINES, [...B, .85 * furtif], { D: abime, B: balai });
    gl.disable(gl.DEPTH_TEST); trace(traits, gl.LINES, [...B, .09 * furtif], { D: abime });
    if (sorti) { const q = train === 'DEPLOYED' ? 1 : .5; trace(trainF, gl.TRIANGLES, [...B, .3 * q]); trace(trainT, gl.LINES, [...B, .7 * q]); }
    const vifs = [], V = (p, a) => vifs.push(...p, 0, 0, 1, a);
    if (jets > .02) for (const f of feux) { const n = demi[2] * .75 * jets * (calme ? 1 : .92 + .08 * Math.sin(t / 37)), b = [f.c[0], f.c[1], f.c[2] - n]; for (let k = 0; k < 10; k++) { for (const m of [k, k + 1]) V([f.c[0] + Math.cos(m * .6283) * f.r, f.c[1] + Math.sin(m * .6283) * f.ry, f.c[2]], .5); V(b, 0); } }
    if (v.lights_enabled) { const z = demi[2]; for (const s of [-1, 1]) { V([s * .02, 0, z], .3); V([s * .02 - .1, 0, z + .34], 0); V([s * .02 + .1, 0, z + .34], 0); } }
    envoie(vif, vifs); trace(vif, gl.TRIANGLES, [.55, .8, 1, .9]);
    }
    if (qt && !calme) { const l = []; for (let k = 0; k < 40; k++) { const x = Math.sin(k * 12.9) * .85, y = Math.cos(k * 7.3) * .3, z = 1 - ((t / 420 + k * .137) % 1) * 2; l.push(x, y, z, 0, 0, 1, .8, x, y, z - .35, 0, 0, 1, 0); } envoie(vif, l); trace(vif, gl.LINES, [.6, .85, 1, .8]); }
    if (vrai) impact();
    const F = v.shields?.faces || []; const voile = vrai && vue !== 'Above' && vue !== 'Below' ? .38 : 1;
    panneaux.forEach((p, k) => { const x = F.length === 1 ? F[0] : F[k]; txt[k].style.display = x === undefined || (F.length === 1 && k) ? 'none' : ''; if (x === undefined) return;
      if (x < p.v - .004) p.choc = 1; p.v = x; p.vu += (x - p.vu) * Math.min(1, dt * 6); p.choc = Math.max(0, p.choc - dt * 2.5);
      const c = p.vu > .5 ? [.8, .88, .95] : p.vu > .2 ? [1, .72, .25] : [1, .25, .2]; trace(p.f, gl.TRIANGLES, [...c, (.02 + .11 * p.vu) * voile + .3 * p.choc]); trace(p.t, gl.LINES, [...c, (.16 + .3 * p.vu) * voile + .5 * p.choc]);
      const s = pct(x); if (txt[k].textContent !== s) txt[k].textContent = s; const m = M => M[0] * p.c[0] + M[1] * p.c[1] + M[2] * p.c[2], g = 300 * ZOOM / (1 - m(D) / 5); txt[k].setAttribute('x', (300 + m(X) * g).toFixed(1)); txt[k].setAttribute('y', (305 - m(Y) * g).toFixed(1)); });
  }
  const vide = () => { if (gl) { gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); } txt.forEach(e => e.style.display = 'none'); };
  function boucle(t) { if ($('cockpit').hidden || !v) { tourne = false; avant = 0; if (!v) vide(); return; } const dt = avant ? Math.min(.1, (t - avant) / 1000) : 0; avant = t; dessine(dt, t); requestAnimationFrame(boucle); }
  toile.onpointerdown = e => { saisi = [e.clientX, e.clientY]; toile.setPointerCapture(e.pointerId); }; toile.onpointermove = e => { if (saisi) { cap -= (e.clientX - saisi[0]) * .01; haut = Math.max(reel() ? -1.1 : .1, Math.min(1.5, haut + (e.clientY - saisi[1]) * .006)); saisi = [e.clientX, e.clientY]; if (reel()) montre(proche()); } }; toile.onpointerup = toile.onpointercancel = () => saisi = null; toile.ondblclick = () => { if (reel()) viser('Above'); else { cap = 0; haut = 1.02; } };

  /* Modèle fourni par le joueur */
  const barre = $('modele3d'), dit = (m, e) => { $('m-info').textContent = m; $('m-info').classList.toggle('err', !!e); };
  const etatBarre = () => { $('m-sens').hidden = $('m-retirer').hidden = !perso; $('m-charger').textContent = perso ? 'Changer de modèle' : 'Charger un modèle 3D'; };
  async function charge(nom) { let x = null; try { const r = await Modeles3D.prendre(nom); if (r) x = { points: Modeles3D.lire(r.nom, r.octets), sens: r.sens, brut: r }; } catch (e) { dit(e.message || 'Modèle illisible.', true); } if (nom !== classe) return; perso = x; if (x) { construire(nom); cap = 0; haut = 1.02; } album(); etatBarre(); }
  $('m-charger').onclick = () => $('m-fichier').click();
  $('m-fichier').onchange = async e => { const f = e.target.files[0], pour = classe; e.target.value = ''; if (!f || !pour) return; try { const octets = await f.arrayBuffer(); Modeles3D.lire(f.name, octets); await Modeles3D.garder(pour, { nom: f.name, octets, sens: 0 }); dit(`${f.name} est enregistré dans ce navigateur.`); await charge(pour); } catch (x) { dit(x.message || 'Ce fichier est illisible.', true); } };
  $('m-sens').onclick = async () => { if (!perso) return; perso.sens = perso.brut.sens = (perso.sens + 1) % 4; construire(classe); await Modeles3D.garder(classe, perso.brut); };
  $('m-retirer').onclick = async () => { await Modeles3D.retirer(classe); perso = null; dit(''); construire(classe); album(); etatBarre(); };

  /* Photo choisie par le joueur : réduite ici, puis rangée par la console sur ce PC. La tablette la reçoit aussi. */
  async function poser(pour, image) { const r = await fetch('/api/photo', { method: 'POST', headers: { 'X-Console': '1', 'Content-Type': 'application/json' }, body: JSON.stringify({ classe: pour, image }) }); if (!r.ok) throw 0; await Visuels.relire(); }
  $('m-photo').onclick = () => $('m-image').click();
  $('m-image').onchange = async e => {
    const f = e.target.files[0], pour = classe; e.target.value = ''; if (!f || !pour) return;
    try { const b = await createImageBitmap(f), k = Math.min(1, 1600 / Math.max(b.width, b.height)), c = el('canvas'); c.width = Math.round(b.width * k); c.height = Math.round(b.height * k); c.getContext('2d').drawImage(b, 0, 0, c.width, c.height); await poser(pour, c.toDataURL('image/jpeg', .88).split(',')[1]); dit('Photo enregistrée sur ce PC. La tablette la montrera aussi.'); }
    catch { dit('Cette image est illisible.', true); }
  };
  $('m-photo-retirer').onclick = async () => { try { await poser(classe, ''); dit(''); } catch { dit('La photo n\u2019a pas pu être retirée.', true); } };

  fetch('/vaisseaux.json').then(r => r.ok ? r.json() : Promise.reject()).then(d => { dims = d; classe = ''; }).catch(() => {});
  function maj(etatV, armes) { v = etatV || null; w = armes || null; toile.style.pointerEvents = v ? '' : 'none'; barre.hidden = !v || !gl; if (v && v.class_name !== classe) { classe = v.class_name; perso = null; dit(''); etatBarre(); construire(classe); album(); charge(classe); Visuels.relire(); }
    if (!v) { $('photo').hidden = true; vue = ''; classe = ''; } if (v && !tourne) { tourne = true; requestAnimationFrame(boucle); } }
  return { maj, dims: n => dims[n], _tout: () => { const r = Object.keys(dims).filter(k => construire(k).some(l => !l.length || l.some(x => !Number.isFinite(x)))); classe = ''; return [Object.keys(dims).length, r]; }, _rendu: (n, s) => { const o = v; perso = null; v = s; construire(n); dessine(1, 0); v = o; classe = ''; return toile; } };
})();
