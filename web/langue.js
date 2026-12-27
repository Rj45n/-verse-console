'use strict';
/* Langue de l'interface : celle du jeu, sauf choix contraire. Le code est écrit en français, langues.js donne les autres. */
const Langue = (() => {
  const DISPO = ['fr', 'en', 'de', 'es'], racine = document.documentElement, connue = l => DISPO.includes(l) ? l : null;
  let choix = null; try { choix = connue(JSON.parse(localStorage.console || '{}').langue); } catch {}
  const jeu = connue(racine.dataset.langue), code = choix || jeu || connue((navigator.language || '').slice(0, 2)) || 'en';
  const region = { fr: 'fr-FR', en: 'en-GB', de: 'de-DE', es: 'es-ES' }[code], rang = DISPO.indexOf(code), exacts = new Map(), modeles = [], memo = new Map(), manques = new Set();
  const simple = s => s.replace(/\s+/g, ' ').replace(/\u2019/g, "'").trim();
  if (rang) {
    for (const l of TEXTES.trim().split('\n')) { const c = l.split('|'); if (/\{\d\}/.test(c[0])) modeles.push(c); else exacts.set(simple(c[0]), c[rang]); }
    /* Du plus précis au plus général */
    modeles.sort((a, b) => b[0].replace(/\{\d\}/g, '').length - a[0].replace(/\{\d\}/g, '').length);
    modeles.forEach((c, i) => { modeles[i] = [new RegExp('^' + simple(c[0]).replace(/[.*+?^$()[\]\\]/g, '\\$&').replace(/\{\d\}/g, '(.+?)') + '$'), c[rang]]; });
  }
  function chercher(s) {
    const n = simple(s), e = exacts.get(n); if (e !== undefined) return e;
    for (const [r, t] of modeles) { const m = r.exec(n); if (m) return t.replace(/\{(\d)\}/g, (_, i) => { const x = m[+i + 1]; return chercher(x) ?? x; }); }
    if (n.includes(', ')) { let vu = false; const p = n.split(', ').map(x => { const y = chercher(x); vu ||= y !== null; return y ?? x; }); if (vu) return p.join(', '); }
    return null;
  }
  /* Texte traduit, ou le texte lui-même s'il n'a pas de traduction (noms du jeu) */
  function tr(s) {
    if (!rang || typeof s !== 'string' || !/[a-zà-ÿ]/i.test(s)) return s;
    let t = memo.get(s); if (t !== undefined) return t;
    t = chercher(s); if (t === null) { t = s; if (manques.size < 2000) manques.add(s); } else t = s.match(/^\s*/)[0] + t + s.match(/\s*$/)[0];
    if (memo.size > 5000) memo.clear(); memo.set(s, t); return t;
  }
  const ATTR = ['title', 'aria-label', 'placeholder', 'alt'], faits = new WeakMap();
  const noeud = n => { if (n.parentElement?.closest('[data-brut],script,style') || faits.get(n) === n.data) return; const t = tr(n.data); faits.set(n, t); if (t !== n.data) n.data = t; };
  const attribut = (e, a) => { const v = e.getAttribute(a), k = faits.get(e) || {}; if (!v || k[a] === v) return; const t = tr(v); k[a] = t; faits.set(e, k); if (t !== v) e.setAttribute(a, t); };
  function parcourir(r) {
    if (r.nodeType === 3) return noeud(r); if (r.nodeType !== 1) return;
    for (const e of [r, ...r.querySelectorAll('[title],[aria-label],[placeholder],[alt]')]) for (const a of ATTR) attribut(e, a);
    const w = r.ownerDocument.createTreeWalker(r, 4); while (w.nextNode()) noeud(w.currentNode);
  }
  /* Traduit la page, puis tout ce qui y change, avant l'affichage */
  function suivre(r) {
    if (!rang) return; parcourir(r);
    new MutationObserver(l => { for (const m of l) m.type === 'attributes' ? attribut(m.target, m.attributeName) : m.type === 'characterData' ? noeud(m.target) : m.addedNodes.forEach(parcourir); })
      .observe(r, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTR });
  }
  racine.lang = code; document.title = tr(document.title); suivre(document.body);
  return { code, region, jeu, choix, tr, suivre, manques };
})();
const tr = Langue.tr;
