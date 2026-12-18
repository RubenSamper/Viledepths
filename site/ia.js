// Inteligencia de los enemigos: huecos alrededor del jugador (rodean y esperan turno),
// velocidad de los jugadores (para anticiparse) y la Plañidera, que cura a los demás.

// ---- antes de mover a los enemigos (solo en el anfitrión)
function iaPrep(pl, dt) {
  const V = G.pvel || (G.pvel = new Map());
  for (const p of pl) {
    let o = V.get(p.id);
    if (!o) V.set(p.id, (o = { x: p.x, z: p.z, vx: 0, vz: 0 }));
    else if (dt > 0) {
      const vx = (p.x - o.x) / dt,
        vz = (p.z - o.z) / dt,
        ok = Math.hypot(vx, vz) < 22;
      o.vx = ok ? lerp(o.vx, vx, 0.2) : 0;
      o.vz = ok ? lerp(o.vz, vz, 0.2) : 0;
      o.x = p.x;
      o.z = p.z;
    }
    p.vx = o.vx;
    p.vz = o.vz;
  }
  G.slotT = (G.slotT || 0) - dt;
  if (G.slotT > 0) return;
  G.slotT = 0.3;
  // cada enemigo cuerpo a cuerpo coge un hueco: los más cercanos atacan, el resto espera un poco más atrás
  const byP = new Map();
  for (const e of G.en.values()) {
    const T = ET[e.t];
    if (!(T.ai === "melee" || T.ai === "slam") || T.boss || e.st === ST_SPAWN) {
      e.slot = null;
      continue;
    }
    let tg = null,
      bd = 1e9;
    for (const p of pl) {
      const d =
        Math.hypot(p.x - e.x, p.z - e.z) +
        (roomOf(p.x, p.z) === e.room ? 0 : 50);
      if (d < bd) {
        bd = d;
        tg = p;
      }
    }
    if (!tg || bd > 40) {
      e.slot = null;
      continue;
    }
    if (!byP.has(tg)) byP.set(tg, []);
    byP.get(tg).push([e, bd]);
  }
  const maxA = AGR.ata + (G.dif >= 3 ? 1 : 0);
  for (const [p, L] of byP) {
    L.sort((a, b) => a[1] - b[1]);
    const place = (arr, ring) => {
      const n = arr.length;
      if (!n) return;
      const ang = arr.map(([e]) => Math.atan2(e.x - p.x, e.z - p.z)),
        ord = arr.map((x, i) => i).sort((a, b) => ang[a] - ang[b]),
        step = TAU / n;
      let s = 0,
        c = 0;
      ord.forEach((i, j) => {
        s += Math.sin(ang[i] - j * step);
        c += Math.cos(ang[i] - j * step);
      });
      const base = Math.atan2(s, c);
      ord.forEach((i, j) => {
        const e = arr[i][0];
        e.slot = { a: base + j * step, on: !ring, ring };
      });
    };
    place(L.slice(0, maxA), 0);
    place(L.slice(maxA, maxA + 6), 1);
    place(L.slice(maxA + 6), 2);
  }
}

// ---- la Plañidera: se queda detrás de los suyos, dispara almas y, cada pocos segundos,
// canaliza una curación fuerte que devuelve vida a todos los heridos de alrededor (y a ella misma)
const HEAL_T = 1.1,
  HEAL_R = 11;
function healList(e) {
  const l = [];
  for (const o of G.en.values())
    if (
      o !== e &&
      o.room === e.room &&
      o.st !== ST_SPAWN &&
      ET[o.t].ai !== "heal" &&
      (o.f ?? 1) < 0.9 &&
      Math.hypot(o.x - e.x, o.z - e.z) < HEAL_R
    )
      l.push(o);
  return l;
}
function healTgt(e) {
  let best = null;
  for (const o of healList(e))
    if (!best || (o.f ?? 1) < (best.f ?? 1)) best = o;
  return best;
}
function healCast(e, dt) {
  const h = healTgt(e),
    tg = h || e.tg;
  if (tg)
    e.yaw += clamp(
      angDiff(Math.atan2(tg.x - e.x, tg.z - e.z), e.yaw),
      -4 * dt,
      4 * dt,
    );
  if (e.stT < HEAL_T) return;
  const k = e.elite ? 1.4 : 1;
  for (const o of healList(e)) {
    o.hp = Math.min(o.max, o.hp + o.max * (ET[o.t].boss ? 0.06 : 0.35) * k);
    o.f = o.hp / o.max;
  }
  e.hp = Math.min(e.max, e.hp + e.max * 0.25 * k);
  e.f = e.hp / e.max;
  setSt(e, ST_REC);
}
function healShot(e, want, d) {
  const T = ET[e.t],
    v = T.ps * (1 + Math.min(0.4, G.floor * 0.03)),
    n = e.elite ? 3 : 1;
  for (let i = 0; i < n; i++) {
    const a = want + (i - (n - 1) / 2) * 0.2;
    foeShot(
      T.pk,
      e.x + Math.sin(a) * 0.7,
      1.5,
      e.z + Math.cos(a) * 0.7,
      Math.sin(a) * v,
      (-0.4 / d) * v,
      Math.cos(a) * v,
      eDmg(e),
    );
  }
}
function healAI(e, dt, tg, d, k) {
  const T = ET[e.t],
    spd = T.sp * k,
    inR = roomOf(tg.x, tg.z) === e.room;
  // qué hace: curar si hay heridos (o ella va mal), si no, atacar
  e.hc = (e.hc ?? 1.5) - dt;
  if (e.hc <= 0 && (healList(e).length || e.f < 0.6)) {
    e.hc = 5.5;
    e.vx = e.vz = 0;
    setSt(e, ST_CAST);
    return;
  }
  if (e.cd <= 0 && inR && d < T.rng && seeLine(e, tg, 0.3, true)) {
    e.yaw = Math.atan2(tg.x - e.x, tg.z - e.z);
    setSt(e, ST_WIND);
    return;
  }
  // dónde ponerse: detrás de los suyos, lejos del jugador; sola, a media distancia para disparar
  let ax = 0,
    az = 0,
    n = 0;
  for (const o of G.en.values())
    if (o !== e && o.room === e.room && ET[o.t].ai !== "heal") {
      ax += o.x;
      az += o.z;
      n++;
    }
  const c = n ? { x: ax / n, z: az / n } : null,
    fx = e.x - tg.x,
    fz = e.z - tg.z,
    fl = Math.hypot(fx, fz) || 1;
  let gx, gz;
  if (c) {
    const ux = c.x - tg.x,
      uz = c.z - tg.z,
      ul = Math.hypot(ux, uz) || 1,
      R = Math.max(7, ul + 3.5);
    gx = tg.x + (ux / ul) * R;
    gz = tg.z + (uz / ul) * R;
  } else {
    e.sdT = (e.sdT || 0) - dt;
    if (e.sdT <= 0) {
      e.sdT = 1.5 + Math.random() * 1.5;
      if (Math.random() < 0.5) e.sd *= -1;
    }
    gx = tg.x + (fx / fl) * 8 - (fz / fl) * e.sd * 3;
    gz = tg.z + (fz / fl) * 8 + (fx / fl) * e.sd * 3;
  }
  if (d < 5.5) {
    gx = e.x + (fx / fl) * 4;
    gz = e.z + (fz / fl) * 4;
  } /* huye si te acercas */
  if (roomOf(gx, gz) !== e.room) {
    const w = navTo(e, c && roomOf(c.x, c.z) === e.room ? c : tg);
    gx = w[0];
    gz = w[1];
  }
  let mx = gx - e.x,
    mz = gz - e.z;
  const l0 = Math.hypot(mx, mz);
  if (l0 < 0.6) mx = mz = 0;
  else {
    const s = Math.min(1, l0 / 1.5) / l0;
    mx *= s;
    mz *= s;
  }
  for (const o of G.en.values())
    if (o !== e && o.room === e.room) {
      const q = dist(e, o),
        m = (T.r * e.sc + ET[o.t].r * o.sc) * 1.1;
      if (q < m && q > 0.01) {
        mx += (e.x - o.x) / q;
        mz += (e.z - o.z) / q;
      }
    }
  const l = Math.hypot(mx, mz),
    v = l > 0.05 ? (spd * Math.min(1, l)) / l : 0,
    a = 1 - Math.exp(-dt * 7);
  e.vx = (e.vx || 0) + (mx * v - (e.vx || 0)) * a;
  e.vz = (e.vz || 0) + (mz * v - (e.vz || 0)) * a;
  if (
    Math.abs(e.vx) + Math.abs(e.vz) > 0.04 &&
    slide(e, e.vx * dt, e.vz * dt, T.r * 0.85, e.room)
  ) {
    e.vx *= 0.5;
    e.vz *= 0.5;
  }
  e.yaw += clamp(
    angDiff(Math.atan2(tg.x - e.x, tg.z - e.z), e.yaw),
    -6 * dt,
    6 * dt,
  );
}

// ---- lo que se ve en todas las pantallas: mientras canaliza, luz verde que sube; al soltarla, haces a cada herido
{
  const te0 = tickEnemy;
  tickEnemy = function (e, dt) {
    te0(e, dt);
    if (ET[e.t].ai !== "heal") return;
    const was = e.pst;
    e.pst = e.st;
    if (e.st === ST_CAST) {
      if (Math.random() < dt * 30) {
        const a = Math.random() * TAU,
          r = 0.4 + Math.random() * 0.5;
        part(
          e.x + Math.sin(a) * r,
          0.2 + Math.random() * 0.6,
          e.z + Math.cos(a) * r,
          0,
          2 + Math.random() * 1.5,
          0,
          0x6dff8a,
          0.14,
          0.7,
        );
      }
      e.m.mat.emissive.g += 0.35;
      e.m.mat.emissive.r += 0.05;
    }
    if (was === ST_CAST && e.st !== ST_CAST && e.st !== ST_STAG) {
      const y0 = T_h(e) * 0.8;
      ringFx(e.x, e.z, HEAL_R * 0.8, 0x58ff88);
      burst(e.x, y0, e.z, 30, 0x6dff8a, 3, 0.12, 0.6);
      for (const o of healList(e).concat(
        [...G.en.values()]
          .filter(
            (o) =>
              o !== e &&
              o.room === e.room &&
              ET[o.t].ai !== "heal" &&
              Math.hypot(o.x - e.x, o.z - e.z) < HEAL_R,
          )
          .slice(0, 8),
      )) {
        const y1 = T_h(o) * 0.6;
        beam("luz", [e.x, y0, e.z], [o.x, y1, o.z], 0.45);
        burst(o.x, y1, o.z, 10, 0x6dff8a, 1.6, 0.1, 0.6);
      }
      if (typeof sfx === "function") sfx("heal");
    }
  };
}

// ---- el enemigo nuevo: modelo, voz
MONS.planidera = {
  m: "wizard",
  h: 1.85,
  atk: "atk",
  hit: 0.6,
  fly: 0.3,
  tint: 0xb8ffc4,
  op: 0.85,
  glow: 0x0c3a18,
};
VOX.planidera = [
  ["wizard_wsight", null, "wizard_wpain", "wizard_wdeath", "wizard_widle2"],
  1.3,
];
