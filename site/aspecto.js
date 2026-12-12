// ---- aspecto del personaje: tono de piel y color de la ropa, elegidos en la pantalla de clase
// Los modelos llevan el color pintado en cada vértice. La piel es el color dominante de la cara (y todo lo que se le parece:
// manos, brazos); la ropa es el color con más color del torso. Metales y cueros oscuros no se tocan.
const PIEL = [{ n: 'Original' }, { n: 'Clara', c: '#f0c9a8' }, { n: 'Tostada', c: '#d39a72' }, { n: 'Morena', c: '#a36846' }, { n: 'Oscura', c: '#6a4230' }, { n: 'Pálida', c: '#d8d2c0' }, { n: 'Ceniza', c: '#9a9a94' }];
const ROPA = [{ n: 'Original' }, { n: 'Carmesí', h: .995, c: '#8a1c22' }, { n: 'Musgo', h: .27, c: '#4f6a2a' }, { n: 'Añil', h: .62, c: '#2a3f7a' }, { n: 'Púrpura', h: .78, c: '#5a2a78' }, { n: 'Ocre', h: .1, c: '#9a6a24' }, { n: 'Negro', dark: 1, c: '#1c1a1e' }, { n: 'Hueso', bone: 1, c: '#cfc6ad' }];
const LKI = {};
const hueD = (a, b) => { const d = Math.abs(a - b) % 1; return Math.min(d, 1 - d); };
function lookInfo(ch, geo) {
  if (LKI[ch]) return LKI[ch];
  const c = geo.getAttribute('color'), si = geo.getAttribute('skinIndex'), sw = geo.getAttribute('skinWeight'), names = RIG.bones.map(b => b[0]), HEAD = names.indexOf('head'), BODY = ['spine', 'chest', 'hips'].map(n => names.indexOf(n));
  const col = new THREE.Color(), t = {}, V = [];
  for (let i = 0; i < c.count; i++) { col.setRGB(c.getX(i), c.getY(i), c.getZ(i)); col.getHSL(t); let b = si.getX(i), w = sw.getX(i); for (const [k, q] of [[si.getY(i), sw.getY(i)], [si.getZ(i), sw.getZ(i)], [si.getW(i), sw.getW(i)]]) if (q > w) { w = q; b = k; } V.push([t.h, t.s, t.l, b]); }
  const mode = (list, key) => { const m = new Map(); for (const v of list) { const k = key(v); m.set(k, (m.get(k) || []).concat([v])); } let best = []; for (const g of m.values()) if (g.length > best.length) best = g; return best.length ? best.reduce((a, v) => [a[0] + v[0] / best.length, a[1] + v[1] / best.length, a[2] + v[2] / best.length], [0, 0, 0]) : null; };
  // los colores de los vértices son muy oscuros (la textura los aclara): se comparan tono y saturación, y la luz solo en proporción
  const sRef = mode(V.filter(v => v[3] === HEAD && v[0] > .03 && v[0] < .14 && v[1] > .12 && v[1] < .55), v => Math.round(v[0] * 36) + '|' + Math.round(v[1] * 10));
  const isSkin = v => sRef && hueD(v[0], sRef[0]) < .03 && Math.abs(v[1] - sRef[1]) < .15 && v[2] > sRef[2] * .35 && v[2] < sRef[2] * 3;
  const leather = v => v[0] > .02 && v[0] < .095; /* marrones y naranjas: cuero y correas, no se tiñen */
  const cRef = mode(V.filter(v => BODY.includes(v[3]) && !isSkin(v) && !leather(v) && v[1] > .35), v => Math.round(v[0] * 24));
  const skin = [], cloth = []; V.forEach((v, i) => { if (isSkin(v)) skin.push(i); else if (cRef && !leather(v) && hueD(v[0], cRef[0]) < .06 && v[1] > .25) cloth.push(i); });
  return LKI[ch] = { V, sRef, cRef, skin, cloth };
}
const myLook = (cls = opt.cls) => { const l = (opt.look || {})[cls]; return Array.isArray(l) ? [num(l[0], 0, PIEL.length - 1) | 0, num(l[1], 0, ROPA.length - 1) | 0] : [0, 0]; };
const lookKey = lk => Array.isArray(lk) ? (lk[0] | 0) + '-' + (lk[1] | 0) : '0-0';
// aplica el aspecto a un modelo de héroe ya creado (vista previa o compañero)
function applyLook(m, lk) {
  if (!m || !m.skin || !Array.isArray(lk)) return; const s = num(lk[0], 0, PIEL.length - 1) | 0, k = num(lk[1], 0, ROPA.length - 1) | 0; if (!s && !k) return;
  let mesh = null; m.g.traverse(o => { if (!mesh && o.isSkinnedMesh && o.castShadow) mesh = o; }); if (!mesh) return;
  const info = lookInfo(m.skin.K.ch, mesh.geometry), geo = mesh.geometry.clone(), c = geo.getAttribute('color'), col = new THREE.Color(), t = {};
  if (s && info.sRef) { new THREE.Color(PIEL[s].c).getHSL(t); const T = { ...t }; for (const i of info.skin) { const v = info.V[i]; col.setHSL(T.h, clamp(T.s * .8, 0, 1), clamp(v[2] * T.l / .62, 0, .95)); c.setXYZ(i, col.r, col.g, col.b); } } /* misma oscuridad relativa, otro tono */
  if (k && info.cRef) { const R = ROPA[k]; for (const i of info.cloth) { const v = info.V[i]; if (R.dark) col.setHSL(v[0], v[1] * .2, v[2] * .4); else if (R.bone) col.setHSL(.11, .16, clamp(v[2] * 3 + .05, 0, .8)); else col.setHSL((R.h + (v[0] - info.cRef[0]) + 1) % 1, clamp(Math.max(v[1], .55), 0, .95), v[2]); c.setXYZ(i, col.r, col.g, col.b); } }
  c.needsUpdate = true; mesh.geometry = geo; mesh.userData.ownGeo = 1;
}
// selector en la pantalla de clase y en Multijugador
function lookUI() {
  for (const [sec, anchor] of [['#select', '#cwep'], ['#coop', '#cwep2']]) {
    const a = $(anchor); if (!a) continue; let box = $(sec + ' .look'); if (!box) { box = el('div', 'look'); a.after(box); }
    const [s, k] = myLook(); box.innerHTML = '';
    for (const [lab, list, cur, idx] of [['Piel', PIEL, s, 0], ['Ropa', ROPA, k, 1]]) {
      const row = el('div', 'lkrow'); row.append(el('span', 'lkl', lab)); const g = el('div', 'lksw'); g.setAttribute('role', 'radiogroup'); g.setAttribute('aria-label', lab);
      list.forEach((o, i) => { const b = el('button', 'sw' + (i === cur ? ' on' : '')); b.type = 'button'; b.title = o.n; b.setAttribute('aria-label', lab + ': ' + o.n); b.setAttribute('aria-checked', i === cur); b.setAttribute('role', 'radio'); b.style.setProperty('--c', o.c || 'transparent'); if (!o.c) b.classList.add('orig'); b.onclick = () => { opt.look = opt.look || {}; const l = myLook(); l[idx] = i; opt.look[opt.cls] = l; store.set('opt', opt); lookUI(); }; g.append(b); });
      row.append(g, el('span', 'lkn', list[cur].n)); box.append(row);
    }
  }
}
{ const csK = charState; charState = function () { const o = csK(), l = myLook(); if (l[0] || l[1]) o.lk = l; return o; }; }
lookUI(); setInterval(() => { const k = opt.cls + '|' + lookKey(myLook()); if (lookUI.k !== k) { lookUI.k = k; lookUI(); } }, 300);
// deslizadores: la parte rellena en dorado
{ const fill = r => r.style.setProperty('--v', ((r.value - (r.min || 0)) / ((r.max || 100) - (r.min || 0)) * 100) + '%'); document.querySelectorAll('input[type=range]').forEach(r => { fill(r); r.addEventListener('input', () => fill(r)); }); setInterval(() => document.querySelectorAll('.box input[type=range]').forEach(fill), 1000); }
