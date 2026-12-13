// Enemigos más agresivos y ataques en área. Todo lo decide el anfitrión y lo manda a los demás
// como zonas marcadas en el suelo (círculo rojo y, al cumplirse el tiempo, estallido).
const AGR = { cd: .6, sp: 1.12, ata: 4 };   // recarga entre ataques ×0,6 · velocidad ×1,12 · 4 atacan a la vez
// límite de zonas nuevas por segundo para que el caos no sea injusto
const CAOS = { b: 8, max: 8, rate: 7 };
function areaNet(x, z, r, d, dmg) {
  const id = roomOf(x, z); if (CAOS.b < 1 || id < 0 || !inside({ x, z }, id, .2)) return false; CAOS.b--;
  const a = [+x.toFixed(1), +z.toFixed(1), +r.toFixed(2), +d.toFixed(2), +dmg.toFixed(1)]; Net.emit('ar', ...a); addArea(...a); return true;
}
const cRnd = (a, b) => a + Math.random() * (b - a);
function caosAt(e, s) {
  const T = ET[e.t]; if (T.boss || !e.tg) return; const tg = e.tg, el = !!e.elite, dm = eDmg(e), fw = [Math.sin(e.yaw), Math.cos(e.yaw)], pv = (G.pvel && G.pvel.get(tg.id)) || { vx: 0, vz: 0 };
  if (s === ST_WIND) {
    if (T.ai === 'melee' && Math.random() < (el ? .5 : .32)) {
      if (Math.random() < .5) areaNet(tg.x + cRnd(-.6, .6), tg.z + cRnd(-.6, .6), 1.7, T.wind + .15, dm * .7); /* golpe que retumba donde estás */
      else for (const a of [-.65, 0, .65]) { const c = Math.cos(a), sn = Math.sin(a), dx = fw[0] * c + fw[1] * sn, dz = -fw[0] * sn + fw[1] * c; areaNet(e.x + dx * 2.3, e.z + dz * 2.3, 1.2, T.wind + .08, dm * .6); } /* tajo en abanico */
    }
    if (T.ai === 'slam') { const o = T.off * e.sc / (T.sc || 1); for (let k = 1; k <= (el ? 4 : 3); k++) areaNet(e.x + fw[0] * (o + 2.1 * k), e.z + fw[1] * (o + 2.1 * k), 1.5, T.wind + .2 * k, dm * .6); } /* onda que avanza */
    if (T.ai === 'pounce') { const q = T.lsp * T.lt, x = e.x + fw[0] * q, z = e.z + fw[1] * q; for (let k = 0; k < 4; k++) { const a = k / 4 * TAU + .4; areaNet(x + Math.sin(a) * 2.6, z + Math.cos(a) * 2.6, 1.3, T.wind + T.lt + .35, dm * .5); } }
    if (T.ai === 'bomb') for (let k = 0; k < 4; k++) { const a = k / 4 * TAU + cRnd(0, 1); areaNet(e.x + Math.sin(a) * 2.8, e.z + Math.cos(a) * 2.8, 1.4, T.wind + .5 + k * .15, dm * .45); } /* reventón que salpica */
    if ((T.ai === 'ranged' || T.ai === 'support') && Math.random() < (el ? .55 : .35)) { /* lluvia: marcan donde estás, donde vas a estar y alrededor */
      const d = T.wind + .75, lx = tg.x + pv.vx * d * .6, lz = tg.z + pv.vz * d * .6;
      if (areaNet(tg.x, tg.z, 1.5, d, dm * .8)) e.lluvia = 1; areaNet(lx, lz, 1.5, d + .15, dm * .8); for (let k = 0; k < (el ? 3 : 2); k++) areaNet(tg.x + cRnd(-2.8, 2.8), tg.z + cRnd(-2.8, 2.8), 1.3, d + cRnd(.1, .5), dm * .7);
    }
  }
  if (s === ST_RUSH && T.ai === 'leap' && Math.random() < (el ? .7 : .4)) { const q = T.lsp * T.lt; areaNet(e.x + fw[0] * q, e.z + fw[1] * q, 1.5, T.lt + .15, dm * .6); }
}
{ const ss0 = setSt; setSt = function (e, s) { ss0(e, s); if (isHost()) try { caosAt(e, s); } catch (err) { } }; }
{ const ht0 = hostTick; hostTick = function (dt) { CAOS.b = Math.min(CAOS.max, CAOS.b + dt * CAOS.rate); ht0(dt); }; }
