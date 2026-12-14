// Panel de personaje (tecla C) con pestañas. Al abrirlo se suelta el ratón para poder pulsar las pestañas;
// al cerrarlo (C, Esc, el botón o fuera del panel) se vuelve a capturar.
const PANEL = { tab: 'pj' };
function pTabs() {
  const allies = [...G.allies.values()].filter(a => a.gear);
  return [['pj', 'Personaje'], ['eq', 'Equipo'], ['st', 'Estadísticas'], ['do', 'Dones']].concat(allies.length ? [['gr', 'Grupo']] : []);
}
// un personaje (tú o un amigo): habilidad arriba, luego las dos armas con su clic derecho
function pChar(o) {
  const box = el('div', 'ppj'), C = CLS[o.cls], A = C.ab, col = '#' + new THREE.Color(A.c).getHexString();
  const ab = el('div', 'pab'), t = el('div', 'pabt'); ab.style.setProperty('--ac', col);
  t.append(el('b', '', A.n), el('span', '', A.d), el('small', '', 'Recarga ' + String(o.me ? Math.round(S.abCd * 10) / 10 : A.cd).replace('.', ',') + ' s'));
  ab.append(icon('a' + o.cls, col), t); if (o.me) ab.append(el('kbd', '', keyName(B.hab)));
  box.append(el('h4', '', o.me ? 'Tu habilidad' : 'Habilidad'), ab, el('h4', '', o.me ? 'Tus armas' : 'Armas'));
  const ws = el('div', 'pws');
  o.w.forEach((q, i) => {
    const dw = WP[q.b]; if (!dw) return; const r = el('div', 'pw' + (i === o.cur ? ' cur' : '')), e = (dw.e || '').replace(/\.? ?(Clic derecho:|Right click:|Con el botón secundario).*$/, ''), n = el('b', '', wName(q)); n.style.color = RAR[q.r].c;
    const st = (dw.heal ? 'Cura, sin daño' : Math.round(wDmg(q)) + ' de daño') + ' · ' + (dw.mana ? String(dw.mana).replace('.', ',') + ' de maná' : dw.st + ' de aguante');
    const al = el('div', 'palt'); al.append(el('kbd', '', o.me ? keyName(B.alt) : 'Clic derecho'), el('span', '', altDescW(q.b)));
    const h = el('div', 'pwh'); h.append(icon('w_' + q.b, RAR[q.r].c), n, el('em', '', i === o.cur ? 'En la mano' : 'A la espalda' + (o.me ? ' · ' + keyName(B.swap) : '')));
    r.append(h, el('p', 'pwq', RAR[q.r].n + ' · ' + st), el('p', '', e), al); ws.append(r);
  });
  box.append(ws);
  if (o.me) box.append(el('p', 'phint', 'Atacar: ' + keyName(B.fire) + ' · Esquivar: ' + keyName(B.dash) + ' · Frasco: ' + keyName(B.flask) + ' · Usar: ' + keyName(B.use) + ' · Mapa: ' + keyName(B.map)));
  return box;
}
function pDones(bo) {
  const e = Object.entries(bo || {}); if (!e.length) return el('p', 'pvac', 'Todavía no tiene dones. Se consiguen al subir de nivel, en cofres y en el altar.');
  const b = el('div', 'pdon'); for (const [k, n] of e) { if (!BOONS[k]) continue; const r = el('div', 'pd1'), h = el('div', 'pdh'); h.append(icon(k), el('b', '', BOONS[k].n), el('em', '', BOONS[k].v(n))); r.append(h, el('p', '', BOONS[k].d)); b.append(r); } return b;
}
const pMe = () => ({ me: true, name: opt.name || 'Tú', cls: P.cls, lv: P.lv, w: P.w, cur: P.cur, bo: P.boons, eq: P.eq });
const pAllies = () => [...G.allies.values()].filter(a => a.gear).map(a => ({ me: false, name: a.name, cls: a.k, lv: a.lv, w: a.gear.w, cur: a.gear.cur, bo: readGear({ wp: [], bo: a.bo }).bo, eq: readEq(a.eq) }));
// pestaña Grupo: un botón por amigo y, debajo, su ficha completa en dos columnas
function pGrupo() {
  const L = pAllies(), d = el('div', 'pgr'); if (!L.length) return el('p', 'pvac', 'No hay nadie más en la partida.');
  PANEL.ally = Math.min(PANEL.ally || 0, L.length - 1); const o = L[PANEL.ally];
  const row = el('div', 'pchips'); L.forEach((a, i) => { const c = el('button', i === PANEL.ally ? 'on' : ''), dot = el('i'); dot.style.background = CLS[a.cls].col; c.append(dot, a.name + ' · ' + CLS[a.cls].n + ' ' + a.lv); c.onclick = ev => { ev.stopPropagation(); PANEL.ally = i; sfx('clic'); drawInfo(); }; row.append(c); });
  const cols = el('div', 'pcols'), l = el('div'), r = el('div'); l.append(pChar(o)); r.append(el('h4', '', 'Equipo'), eqBox(o.eq), el('h4', '', 'Dones'), pDones(o.bo)); cols.append(l, r);
  d.append(row, cols); return d;
}
function pBody(tab) {
  if (tab === 'eq') return eqBox(P.eq);
  if (tab === 'st') { const d = el('div'); d.append(el('h4', '', 'Con ' + WP[P.w[P.cur].b].n.toLowerCase() + ' en la mano'), statBox()); return d; }
  if (tab === 'do') return pDones(P.boons);
  if (tab === 'gr') return pGrupo();
  return pChar(pMe());
}
drawInfo = function () {
  const b = $('#info'), tabs = pTabs(); if (!tabs.some(t => t[0] === PANEL.tab)) PANEL.tab = 'pj';
  const head = el('div', 'phead'), who = el('div', 'pwho'), nm = el('h3', '', opt.name || 'Tú'); nm.style.color = CLS[P.cls].col; who.append(nm, el('span', '', CLS[P.cls].n + ' · nivel ' + P.lv));
  const tl = el('div', 'ptabs'); tl.setAttribute('role', 'tablist');
  for (const [k, n] of tabs) { const t = el('button', k === PANEL.tab ? 'on' : '', n); t.setAttribute('role', 'tab'); t.setAttribute('aria-selected', k === PANEL.tab); t.onclick = ev => { ev.stopPropagation(); PANEL.tab = k; sfx('clic'); drawInfo(); }; tl.append(t); }
  const x = el('button', 'pclose', 'Cerrar · ' + keyName(B.info)); x.onclick = ev => { ev.stopPropagation(); toggleInfo(); };
  head.append(who, tl, x);
  const pane = el('div', 'ipane'), y = b.querySelector('.ipane') && b.dataset.tab === PANEL.tab ? b.querySelector('.ipane').scrollTop : 0; pane.append(pBody(PANEL.tab));
  b.dataset.tab = PANEL.tab; b.replaceChildren(head, pane); pane.scrollTop = y; b.classList.remove('more');
};
toggleInfo = function () {
  G.info = !G.info;
  if (G.info) { for (const k in keys) keys[k] = false; inp.fire = inp.alt = false; inp.mx = inp.my = 0; }
  $('#info').hidden = !G.info; $('#infobg').hidden = !G.info; document.body.classList.toggle('infoopen', G.info); G.infoT = .5;
  if (G.info) { drawInfo(); if (document.pointerLockElement) document.exitPointerLock(); }
  else if (G.mode === 'play' && !G.menu) { G.resAt = performance.now(); lock(true); }
};
addEventListener('DOMContentLoaded', () => {
  const bg = document.createElement('div'); bg.id = 'infobg'; bg.hidden = true; document.body.insertBefore(bg, $('#info'));
  bg.addEventListener('mousedown', e => { e.stopPropagation(); if (G.info) toggleInfo(); });
  $('#info').addEventListener('mousedown', e => e.stopPropagation());
  // Esc cierra el panel antes de abrir la pausa
  addEventListener('keydown', e => { if (G.info && e.code === 'Escape') { e.preventDefault(); e.stopPropagation(); toggleInfo(); } }, true);
});
