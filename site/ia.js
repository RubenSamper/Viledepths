// Inteligencia de los enemigos: huecos alrededor del jugador (rodean y esperan turno),
// velocidad de los jugadores (para anticiparse) y la Plañidera, que cura a los demás.

// ---- antes de mover a los enemigos (solo en el anfitrión)
function iaPrep(pl, dt) {
  const V = G.pvel || (G.pvel = new Map());
  for (const p of pl) {
    let o = V.get(p.id);
    if (!o) V.set(p.id, o = { x: p.x, z: p.z, vx: 0, vz: 0 });
    else if (dt > 0) { const vx = (p.x - o.x) / dt, vz = (p.z - o.z) / dt, ok = Math.hypot(vx, vz) < 22; o.vx = ok ? lerp(o.vx, vx, .2) : 0; o.vz = ok ? lerp(o.vz, vz, .2) : 0; o.x = p.x; o.z = p.z; }
    p.vx = o.vx; p.vz = o.vz;
  }
  G.slotT = (G.slotT || 0) - dt; if (G.slotT > 0) return; G.slotT = .3;
  // cada enemigo cuerpo a cuerpo coge un hueco: los más cercanos atacan, el resto espera un poco más atrás
  const byP = new Map();
  for (const e of G.en.values()) {
    const T = ET[e.t]; if (!(T.ai === 'melee' || T.ai === 'slam') || T.boss || e.st === ST_SPAWN) { e.slot = null; continue; }
    let tg = null, bd = 1e9; for (const p of pl) { const d = Math.hypot(p.x - e.x, p.z - e.z) + (roomOf(p.x, p.z) === e.room ? 0 : 50); if (d < bd) { bd = d; tg = p; } }
    if (!tg || bd > 40) { e.slot = null; continue; }
    if (!byP.has(tg)) byP.set(tg, []); byP.get(tg).push([e, bd]);
  }
  const maxA = 3 + (G.dif >= 3 ? 1 : 0);
  for (const [p, L] of byP) {
    L.sort((a, b) => a[1] - b[1]);
    const place = (arr, ring) => {
      const n = arr.length; if (!n) return; const ang = arr.map(([e]) => Math.atan2(e.x - p.x, e.z - p.z)), ord = arr.map((x, i) => i).sort((a, b) => ang[a] - ang[b]), step = TAU / n;
      let s = 0, c = 0; ord.forEach((i, j) => { s += Math.sin(ang[i] - j * step); c += Math.cos(ang[i] - j * step); }); const base = Math.atan2(s, c);
      ord.forEach((i, j) => { const e = arr[i][0]; e.slot = { a: base + j * step, on: !ring, ring }; });
    };
    place(L.slice(0, maxA), 0); place(L.slice(maxA, maxA + 6), 1); place(L.slice(maxA + 6), 2);
  }
}

// ---- la Plañidera: no ataca; se queda detrás de los suyos y les devuelve la vida con un haz
function healTgt(e) {
  let best = null, bs = 1e9;
  for (const o of G.en.values()) {
    if (o === e || o.room !== e.room || o.st === ST_SPAWN || ET[o.t].ai === 'heal') continue;
    const f = o.f ?? 1, d = Math.hypot(o.x - e.x, o.z - e.z); if (f > .985 || d > 13) continue;
    const s = f + d * .015; if (s < bs) { bs = s; best = o; }
  }
  return best;
}
function healAI(e, dt, tg, d, k) {
  const T = ET[e.t], h = healTgt(e), spd = T.sp * k;
  if (h) { const rate = ET[h.t].boss ? .007 : .05; h.hp = Math.min(h.max, h.hp + h.max * rate * dt * (e.elite ? 1.5 : 1)); h.f = h.hp / h.max; }
  else if (e.hp < e.max) { e.hp = Math.min(e.max, e.hp + e.max * .02 * dt); e.f = e.hp / e.max; }
  // dónde ponerse: cerca de a quien cura (o del grupo), por el lado contrario al jugador, y lejos de él
  let ax = 0, az = 0, n = 0; for (const o of G.en.values()) if (o !== e && o.room === e.room && ET[o.t].ai !== 'heal') { ax += o.x; az += o.z; n++; }
  const c = h || (n ? { x: ax / n, z: az / n } : null), fx = e.x - tg.x, fz = e.z - tg.z, fl = Math.hypot(fx, fz) || 1;
  let gx, gz; if (c) { const ux = c.x - tg.x, uz = c.z - tg.z, ul = Math.hypot(ux, uz) || 1, R = Math.max(7, ul + 3.5); gx = tg.x + ux / ul * R; gz = tg.z + uz / ul * R; } else { gx = tg.x + fx / fl * 10; gz = tg.z + fz / fl * 10; }
  if (d < 5.5) { gx = e.x + fx / fl * 4; gz = e.z + fz / fl * 4; } /* huye si te acercas */
  if (roomOf(gx, gz) !== e.room) { const w = navTo(e, c && roomOf(c.x, c.z) === e.room ? c : tg); gx = w[0]; gz = w[1]; }
  let mx = gx - e.x, mz = gz - e.z; const l0 = Math.hypot(mx, mz); if (l0 < .6) mx = mz = 0; else { const s = Math.min(1, l0 / 1.5) / l0; mx *= s; mz *= s; }
  for (const o of G.en.values()) if (o !== e && o.room === e.room) { const q = dist(e, o), m = (T.r * e.sc + ET[o.t].r * o.sc) * 1.1; if (q < m && q > .01) { mx += (e.x - o.x) / q; mz += (e.z - o.z) / q; } }
  const l = Math.hypot(mx, mz), v = l > .05 ? spd * Math.min(1, l) / l : 0, a = 1 - Math.exp(-dt * 7); e.vx = (e.vx || 0) + (mx * v - (e.vx || 0)) * a; e.vz = (e.vz || 0) + (mz * v - (e.vz || 0)) * a;
  if (Math.abs(e.vx) + Math.abs(e.vz) > .04 && slide(e, e.vx * dt, e.vz * dt, T.r * .85, e.room)) { e.vx *= .5; e.vz *= .5; }
  const look = h || tg, want = Math.atan2(look.x - e.x, look.z - e.z); e.yaw += clamp(angDiff(want, e.yaw), -6 * dt, 6 * dt);
}

// ---- lo que se ve en todas las pantallas: el haz de curación y una luz verde
{ const te0 = tickEnemy; tickEnemy = function (e, dt) {
  te0(e, dt); if (ET[e.t].ai !== 'heal' || e.st === ST_SPAWN) return;
  e.bT = (e.bT || 0) - dt; if (e.bT > 0) return; e.bT = .22;
  const h = healTgt(e); if (!h) return; const y0 = T_h(e) * .75, y1 = T_h(h) * .6;
  beam('luz', [e.x + Math.sin(e.yaw) * .35, y0, e.z + Math.cos(e.yaw) * .35], [h.x, y1, h.z], .26);
  if (Math.random() < .6) part(h.x + (Math.random() - .5) * .8, y1 * (.5 + Math.random()), h.z + (Math.random() - .5) * .8, 0, 1.4, 0, 0x6dff8a, .16, .6);
}; }

// ---- el enemigo nuevo: modelo, voz
MONS.planidera = { m: 'wizard', h: 1.85, atk: 'atk', hit: .6, fly: .3, tint: 0xb8ffc4, op: .85, glow: 0x0c3a18 };
VOX.planidera = [['wizard_wsight', null, 'wizard_wpain', 'wizard_wdeath', 'wizard_widle2'], 1.3];
