// Rayos, curación, habilidades de clase, tienda y cambio de cartas
const handPos = (x, y, z, yaw, s = 0.26) => [
  x + Math.cos(yaw) * s - Math.sin(yaw) * 0.55,
  y + 1.36,
  z - Math.sin(yaw) * s - Math.cos(yaw) * 0.55,
];
const NVC = [0xbfe6ff, 0xffe08a, 0xa050ff, 0xff7a30, 0x58ff88];
function novaFx(x, z, r, c, net) {
  ringFx(x, z, r, NVC[c]);
  if (net) Net.emit("nv", +x.toFixed(1), +z.toFixed(1), r, c);
}
// a qué apunta el jugador: el enemigo (o compañero) más centrado, sin pared por medio
function rayAim(rng, ally, noFoe) {
  const f = fwd(),
    o = [P.x, PW() + 1.55, P.z];
  let wall = rng;
  for (let d = 0.4; d < rng; d += 0.3) {
    const x = o[0] + f[0] * d,
      y = o[1] + f[1] * d,
      z = o[2] + f[2] * d,
      c = G.F.cellAt(x, z);
    if (
      c === -1 ||
      y < 0.05 ||
      y > 9 ||
      (c < 1000 &&
        G.F.rooms[c].cols.some(
          (q) => q.t === "col" && Math.hypot(x - q.x, z - q.z) < q.r,
        ))
    ) {
      wall = d;
      break;
    }
  }
  let best = null,
    bs = 1;
  const look = (x, y, z, R, t, bonus) => {
    const dx = x - o[0],
      dy = y - o[1],
      dz = z - o[2],
      d = Math.hypot(dx, dy, dz) || 1;
    if (d - R > rng) return;
    const an = Math.acos(clamp((dx * f[0] + dy * f[1] + dz * f[2]) / d, -1, 1)),
      lim = 0.07 + Math.atan((R * 1.25) / d) + bonus,
      s = an / lim;
    if (s >= bs) return;
    for (let k = 0.5; k < d - R; k += 0.5)
      if (G.F.cellAt(o[0] + (dx / d) * k, o[2] + (dz / d) * k) === -1) return;
    bs = s;
    best = { ...t, x, y, z };
  };
  if (noFoe) {
    /* luz sanadora: tiro de habilidad, sin ayuda al apuntar; solo cura si el rayo toca el cuerpo del compañero */
    const fh = f[0] * f[0] + f[2] * f[2] || 1e-6;
    let bt = Math.min(rng, wall),
      hit = null;
    for (const [id, a] of G.allies) {
      if (a.down) continue;
      const t = ((a.x - o[0]) * f[0] + (a.z - o[2]) * f[2]) / fh;
      if (t < 0.3 || t > bt) continue;
      const y = o[1] + f[1] * t;
      if (
        Math.hypot(o[0] + f[0] * t - a.x, o[2] + f[2] * t - a.z) < 0.4 &&
        y > a.y + 0.05 &&
        y < a.y + 1.95
      ) {
        bt = t;
        hit = { a, id, x: o[0] + f[0] * t, y, z: o[2] + f[2] * t };
      }
    }
    return (
      hit || {
        x: o[0] + f[0] * wall,
        y: o[1] + f[1] * wall,
        z: o[2] + f[2] * wall,
      }
    );
  }
  if (!noFoe)
    for (const e of G.en.values())
      if (e.st !== ST_SPAWN)
        look(e.x, T_h(e) * 0.6, e.z, ET[e.t].r * e.sc + 0.15, { e }, 0);
  if (ally)
    for (const [id, a] of G.allies)
      if (!a.down) look(a.x, a.y + 1.2, a.z, 0.6, { a, id }, 0.06);
  return (
    best || {
      x: o[0] + f[0] * wall,
      y: o[1] + f[1] * wall,
      z: o[2] + f[2] * wall,
    }
  );
}
function sendBeam(k, a, b, life) {
  beam(k, a, b, life);
  Net.emit("ry", RAYK.indexOf(k), ...[...a, ...b].map((v) => +v.toFixed(1)));
}
function rayAtk(W, wd, pw) {
  const cont = !!wd.cont,
    hs = cont ? 0 : P.an % 2,
    t = rayAim(wd.rng, wd.heal, wd.heal),
    /* la luz solo busca compañeros */ from = handPos(
      P.x,
      P.y,
      P.z,
      P.yaw,
      hs ? -0.24 : 0.26,
    ),
    k = W.b,
    to = [t.x, t.y, t.z];
  P.atk = {
    t: 0,
    dur: cont ? wd.rate * 1.3 : Math.min(0.35, wd.rate * 0.8),
    hd: 9,
    done: true,
    alt: hs,
  }; /* haz continuo: sale mientras se mantiene pulsado */
  const life = cont ? wd.rate * 1.6 : 0.2;
  sendBeam(k, from, to, life);
  if (cont && k === "drenar")
    sendBeam(k, handPos(P.x, P.y, P.z, P.yaw, -0.24), to, life);
  if (!cont || P.an % 3 === 0) sfx(wd.snd);
  flashL(...to, wd.hand, cont ? 7 : 20);
  burst(...to, cont ? 4 : 14, wd.hand, 3, 0.13, 0.35);
  if (t.a) {
    const fr =
      0.055 *
      S.heal *
      (1 + 0.03 * (W.lvl - 1)) *
      RAR[W.r].m ** 0.5 *
      (cont ? (wd.rate / 0.6) * 1.15 : 1);
    Net.emit("hl", t.id, Math.round(Math.min(0.2, fr) * 1000));
    logSum("cura", Math.min(0.2, fr));
    P.healAcc = (P.healAcc || 0) + fr;
    if (!cont || P.an % 4 === 0) {
      healFx(t.a.x, t.a.y, t.a.z);
      G.floats.push({
        x: t.x,
        y: t.y + 0.6,
        z: t.z,
        t: 0,
        s: "+" + Math.round(P.healAcc * 100) + " %",
        c: "#6dff8a",
        b: 0,
      });
      P.healAcc = 0;
    }
    return;
  }
  if (!t.e || wd.heal) return;
  const d0 = wDmg(W) * pw;
  /* la luz sanadora no hace daño */ strike(t.e, d0, W, k === "rayo" ? 2 : 1);
  if (wd.drain) {
    P.hp = Math.min(S.hp, P.hp + d0 * S.dmg * wd.drain * S.hambre);
    part(
      t.x,
      t.y,
      t.z,
      (P.x - t.x) * 1.6,
      (PW() + 1.2 - t.y) * 1.6,
      (P.z - t.z) * 1.6,
      0xff5070,
      0.2,
      0.6,
    );
  }
  if (wd.chain) {
    const hit = new Set([t.e.id]);
    let c = t.e,
      p = to;
    for (let i = 0; i < wd.chain + S.cadena; i++) {
      let n = null,
        bd = 6;
      for (const e of G.en.values()) {
        if (hit.has(e.id) || e.st === ST_SPAWN || e.room !== c.room) continue;
        const d = dist(e, c);
        if (d < bd) {
          bd = d;
          n = e;
        }
      }
      if (!n) break;
      hit.add(n.id);
      const q = [n.x, T_h(n) * 0.6, n.z];
      sendBeam("rayo", p, q, 0.22);
      burst(...q, 8, wd.hand, 3, 0.1, 0.3);
      strike(n, d0 * 0.7 ** (i + 1), W, 1);
      c = n;
      p = q;
    }
  }
}
function healFx(x, y, z) {
  fxHeal(x, y + 0.8, z);
  for (let i = 0; i < 22; i++) {
    const a = Math.random() * TAU,
      r = 0.3 + Math.random() * 0.5;
    part(
      x + Math.cos(a) * r,
      y + Math.random() * 1.2,
      z + Math.sin(a) * r,
      0,
      1 + Math.random() * 1.2,
      0,
      i % 3 ? 0x3dff6a : 0xd8ffd0,
      0.16,
      0.9,
    );
  }
  ringFx(x, z, 1.6, NVC[4], 0, 4);
}
function selfHeal() {
  const c = 30,
    W = P.w[P.cur];
  if (P.mp < c || P.hp >= S.hp) {
    sfx("no");
    P.cd = P.cdMax = 0.35;
    if (P.mp < c) P.tired = G.time;
    return;
  }
  P.mp -= c;
  P.altFl = G.time + 0.25;
  P.cd = P.cdMax = 1.1;
  P.an++;
  P.atk = { t: 0, dur: 0.5, hd: 9, done: true, alt: 0 };
  const v = S.hp * Math.min(0.4, 0.24 * S.heal * (1 + 0.03 * (W.lvl - 1)));
  /* un cuarto de la vida por 30 de maná */ P.hp = Math.min(S.hp, P.hp + v);
  sfx("heal");
  healFx(P.x, P.y, P.z);
  GFX.heal = 0.5;
  Net.emit("ab", 5, +P.x.toFixed(1), +P.z.toFixed(1));
  msg("+" + Math.round(v) + " de vida", "#6dff8a");
}
// ---------- ataque secundario de las armas sin escudo
function altAtk(W, wd) {
  if (P.altCd > 0 || P.spin > 0 || P.chg || P.swap > 0) return;
  if (P.st < stC(ALT_ST)) {
    sfx("no");
    P.tired = G.time;
    P.altCd = 0.3;
    return;
  }
  P.st -= stC(ALT_ST);
  P.stDelay = 0.6;
  P.altCd = ALT_CD * (S.cdr || 1);
  P.atk = null;
  P.combo = 0;
  P.an++;
  const x = +P.x.toFixed(1),
    z = +P.z.toFixed(1),
    R = (wd.rng + 0.9) * S.reach;
  if (wd.alt === "giro") {
    P.spin = SPIN_T;
    P.cd = P.cdMax = SPIN_T + 0.08;
    P.inv = Math.max(P.inv, 0.4);
    P.spinS = {
      hit: new Set(),
      yaw: P.yaw,
      R,
      k: wd.dual ? 1.9 : wd.heavy ? 0.95 : 1.35,
    };
    sfx("heavy");
    Net.emit("ab", 6, x, z);
    swoosh(P.x, PW() + 1.12, P.z, P.yaw, R, wd.col, SPIN_T, true, 0);
    fxSpin(P.x, PW() + 1.05, P.z, R, wd.col || 0xbcd4ff, SPIN_T, P);
  } else if (wd.alt === "salto") {
    P.leapT = LEAP_T;
    P.cd = P.cdMax = LEAP_T + 0.35;
    P.inv = Math.max(P.inv, LEAP_T + 0.1);
    P.vy = (21 * LEAP_T) / 2;
    P.y = 0.01;
    P.leap = { x: -Math.sin(P.yaw), z: -Math.cos(P.yaw), R: R + 0.8 };
    P.spinS = { hit: new Set(), yaw: P.yaw, R, k: 0.5 };
    sfx("heavy");
    sfx("jump");
    Net.emit("ab", 8, x, z);
    swoosh(P.x, PW() + 1.12, P.z, P.yaw, R, wd.col, LEAP_T * 0.72, true, 0);
    fxSpin(
      P.x,
      PW() + 1.05,
      P.z,
      R * 0.85,
      wd.col || 0xb070ff,
      LEAP_T * 0.72,
      P,
    );
  } else {
    P.dx = -Math.sin(P.yaw);
    P.dz = -Math.cos(P.yaw);
    P.dash = 0.36;
    P.inv = Math.max(P.inv, 0.42);
    P.chg = new Set();
    P.cd = P.cdMax = 0.55;
    sfx("dash");
    sfx("swing");
    Net.emit("ab", 7, +P.x.toFixed(1), +P.z.toFixed(1));
  }
}
// el filo da la vuelta y golpea a cada enemigo cuando pasa por él
function tickSpin(W, wd) {
  const s = P.spinS,
    a = bodyTurn(),
    end = !(P.spin > 0 || P.leapT > LEAP_T * 0.28);
  for (const e of [...G.en.values()]) {
    if (
      e.st === ST_SPAWN ||
      s.hit.has(e.id) ||
      dist(e, P) > s.R + ET[e.t].r * e.sc
    )
      continue;
    let q = angDiff(Math.atan2(-(e.x - P.x), -(e.z - P.z)), s.yaw);
    if (q < -0.5) q += TAU;
    if (q <= a || end) {
      s.hit.add(e.id);
      strike(e, wDmg(W) * s.k, W, 20, true);
      G.shake = Math.max(G.shake, 0.3);
    }
  }
  for (const p of G.projs)
    if (p.own === "foe" && Math.hypot(p.x - P.x, p.z - P.z) < s.R) {
      p.life = 0;
      burst(p.x, p.y, p.z, 8, 0xffe0a0, 4, 0.08, 0.3);
    }
  const w = s.yaw + a;
  part(
    P.x - Math.sin(w) * s.R * 0.9,
    PW() + 1.1,
    P.z - Math.cos(w) * s.R * 0.9,
    0,
    0.4,
    0,
    wd.col,
    0.16,
    0.35,
  );
  if (end) P.spinS = null;
}
// caída: la guadaña se clava en el suelo
function leapLand() {
  const L = P.leap,
    W = P.w[P.cur],
    wd = WP[W.b];
  P.leap = null;
  P.leapT = 0;
  P.spinS = null;
  P.slamT = 0.4;
  const x = P.x + L.x * 1.3,
    z = P.z + L.z * 1.3;
  fxSlam(x, z, L.R, wd.col || 0xb070ff);
  novaFx(x, z, L.R, 2, 0);
  ringFx(x, z, L.R * 0.6, wd.col || 0xb070ff);
  Net.emit("ab", 9, +x.toFixed(1), +z.toFixed(1));
  sfx("slam");
  sfx("boom", 5);
  G.shake = 0.9;
  flashL(x, 0.8, z, 0xa050ff, 34);
  burst(x, 0.1, z, 46, 0x8a7a60, 7, 0.16, 0.9, 10, 1);
  burst(x, 0.3, z, 30, 0xb070ff, 6, 0.18, 0.7, 4);
  for (const e of [...G.en.values()])
    if (
      e.st !== ST_SPAWN &&
      Math.hypot(e.x - x, e.z - z) < L.R + ET[e.t].r * e.sc
    )
      strike(e, wDmg(W) * 1.35, W, 14, true);
}
// embestida: atropella a todo lo que encuentra
function tickCharge(W, wd) {
  for (const e of [...G.en.values()])
    if (
      e.st !== ST_SPAWN &&
      !P.chg.has(e.id) &&
      dist(e, P) < 1.5 + ET[e.t].r * e.sc
    ) {
      P.chg.add(e.id);
      strike(e, wDmg(W) * (wd.dual ? 2.2 : wd.heavy ? 1.05 : 1.5), W, 16, true);
      G.shake = Math.max(G.shake, 0.35);
    }
  fxCharge(P.x, P.z, P.yaw, wd.col || 0xffb070);
  part(
    P.x,
    0.2,
    P.z,
    Math.random() - 0.5,
    1,
    Math.random() - 0.5,
    0x9a8a70,
    0.16,
    0.5,
    4,
    1,
  );
  if (P.dash <= 0) {
    P.chg = null;
    ringFx(P.x, P.z, 2, wd.col, 0, 9);
  }
}
// ---------- habilidad de clase
G.meteors = [];
function around(r, fn) {
  let n = 0;
  for (const e of [...G.en.values()])
    if (e.st !== ST_SPAWN && dist(e, P) < r + ET[e.t].r * e.sc) {
      fn(e);
      n++;
    }
  return n;
}
function doAbility() {
  if (!P || P.down || G.mode !== "play") return;
  if (P.ab > 0) {
    sfx("no");
    return;
  }
  const A = CLS[P.cls].ab,
    W = P.w[P.cur],
    lv = 1 + 0.11 * (Math.max(P.w[0].lvl, P.w[1].lvl) - 1),
    pow = S.ab * lv,
    x = +P.x.toFixed(1),
    z = +P.z.toFixed(1);
  P.ab = S.abCd;
  P.an++;
  G.shake = 0.5;
  flashL(P.x, 1.4, P.z, A.c, 34);
  let ex = x,
    ez = z;
  if (P.cls === 0) {
    sfx("holy");
    sfx("slam");
    novaFx(x, z, 6.5, 1, 0);
    ringFx(x, z, 4, NVC[1]);
    column(x, z, A.c);
    around(6.5, (e) => strike(e, 46 * pow, { a: [] }, 12, true));
    P.hp = Math.min(S.hp, P.hp + S.hp * 0.1);
    P.guard = 5;
  }
  if (P.cls === 1) {
    sfx("dark");
    msg("Los enemigos te pierden de vista", "#7fe8a8");
    P.sombra = 4 + S.abN;
    P.dashU = 0;
    P.inv = Math.max(P.inv, 0.6);
    burst(x, 1, z, 50, 0x1c5a38, 4, 0.3, 0.9);
    burst(x, 1, z, 20, A.c, 5, 0.12, 0.6);
  }
  if (P.cls === 2) {
    const t = rayAim(16);
    let y = t.e ? [t.e.x, t.e.z] : [t.x - fwd()[0] * 0.6, t.z - fwd()[2] * 0.6];
    ex = +y[0].toFixed(1);
    ez = +y[1].toFixed(1);
    meteor(ex, ez, 78 * pow);
  }
  if (P.cls === 3) {
    sfx("rage");
    novaFx(x, z, 7, 3, 0);
    P.furia = 7 + 1.5 * S.abN;
    around(7, (e) => strike(e, 12 * pow, { a: [] }, 9, true));
    burst(x, 1, z, 40, A.c, 6, 0.2, 0.7);
  }
  if (P.cls === 4) {
    sfx("dark");
    sfx("bone");
    novaFx(x, z, 7.5, 2, 0);
    const n = around(7.5, (e) => {
      strike(e, 40 * pow, { a: ["hielo"] }, 2, true);
      soulFx(e.x, T_h(e) * 0.6, e.z);
    });
    P.hp = Math.min(S.hp, P.hp + S.hp * Math.min(0.36, 0.06 * n));
  }
  Net.emit("ab", P.cls, ex, ez);
}
function soulFx(x, y, z) {
  beam("alma", [x, y, z], [P.x, PW() + 1.1, P.z], 0.5);
  for (let i = 0; i < 6; i++)
    part(
      x,
      y,
      z,
      (P.x - x) * 1.5 + Math.random() - 0.5,
      1,
      (P.z - z) * 1.5 + Math.random() - 0.5,
      0xc890ff,
      0.2,
      0.7,
    );
}
function column(x, z, c) {
  for (let i = 0; i < 90; i++) {
    const a = Math.random() * TAU,
      r = Math.random() * 0.9;
    part(
      x + Math.cos(a) * r,
      Math.random() * 6,
      z + Math.sin(a) * r,
      0,
      2 + Math.random() * 3,
      0,
      c,
      0.22,
      0.9,
    );
  }
}
// lo que ven los demás cuando un compañero usa su habilidad
function allyAbility(c, x, z) {
  if (c === 7) {
    for (let i = 0; i < 6; i++) fxCharge(x, z, 0, 0xffb070);
    sfx("dash", Math.hypot(x - P.x, z - P.z));
    burst(x, 0.3, z, 14, 0x9a8a70, 3, 0.14, 0.5, 5, 1);
    return;
  }
  if (c === 5) {
    healFx(x, 0, z);
    sfx("heal", Math.hypot(x - P.x, z - P.z));
    return;
  }
  const A = CLS[c] && CLS[c].ab;
  if (!A) return;
  const d = Math.hypot(x - P.x, z - P.z);
  if (c === 2) {
    meteor(x, z, 0);
    return;
  }
  flashL(x, 1.4, z, A.c, 30);
  sfx(["holy", "dark", "", "rage", "dark"][c], d);
  if (c === 0) {
    ringFx(x, z, 6.5, A.c);
    column(x, z, A.c);
  }
  if (c === 1) burst(x, 1, z, 50, 0x1c5a38, 4, 0.3, 0.9);
  if (c === 3) ringFx(x, z, 7, A.c);
  if (c === 4) ringFx(x, z, 7.5, A.c);
}
function meteor(x, z, dmg) {
  const m = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.75, 1),
    glowMat(0xff5a1a),
  );
  scene.add(m);
  const q = {
    x,
    z,
    dmg,
    t: 0,
    m,
    mk: new THREE.Mesh(
      discGeo,
      new THREE.MeshBasicMaterial({
        color: new THREE.Color(0xff7a20),
        transparent: true,
        opacity: 0.22,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    ),
  };
  q.mk.position.set(x, 0.08, z);
  q.mk.scale.set(4.4, 1, 4.4);
  scene.add(q.mk);
  G.meteors.push(q);
  sfx("meteor", Math.hypot(x - P.x, z - P.z));
}
function dropMeteor(i) {
  const q = G.meteors.splice(i, 1)[0];
  scene.remove(q.m, q.mk);
  q.m.geometry.dispose();
  q.mk.material.dispose();
}
function tickMagic(dt) {
  tickBeams(dt);
  for (let i = G.meteors.length - 1; i >= 0; i--) {
    const q = G.meteors[i];
    q.t += dt;
    const k = q.t / 0.75,
      h = Math.max(0, 1 - k);
    q.m.position.set(q.x + h * 5, 0.4 + h * 10, q.z + h * 3);
    q.m.rotation.set(q.t * 5, q.t * 7, 0);
    for (let n = 0; n < 4; n++)
      part(
        q.m.position.x + Math.random() - 0.5,
        q.m.position.y + Math.random() - 0.5,
        q.m.position.z + Math.random() - 0.5,
        1.5,
        3,
        1,
        n % 2 ? 0xff6a20 : 0xffc050,
        0.5,
        0.6,
      );
    if (k >= 1) {
      const d = dist(q, P);
      sfx("boom", d);
      G.shake = Math.max(G.shake, clamp(1 - d * 0.05, 0, 0.8));
      flashL(q.x, 1.2, q.z, 0xff6a20, 60);
      ringFx(q.x, q.z, 5, 0xff7a30);
      burst(q.x, 0.5, q.z, 80, 0xff6a20, 8, 0.34, 0.9, 6);
      burst(q.x, 0.3, q.z, 30, 0x5a4a3a, 6, 0.16, 1.1, 12, 1);
      if (q.dmg)
        for (const e of [...G.en.values()])
          if (e.st !== ST_SPAWN && dist(e, q) < 4.4 + ET[e.t].r * e.sc)
            strike(e, q.dmg, { a: ["fuego"] }, 8, true);
      dropMeteor(i);
    }
  }
  if (P.sombra > 0 && Math.random() < dt * 40)
    part(
      P.x + Math.random() - 0.5,
      Math.random() * 1.2,
      P.z + Math.random() - 0.5,
      0,
      0.6,
      0,
      0x2a8a55,
      0.24,
      0.6,
    );
  if (P.furia > 0 && Math.random() < dt * 24)
    part(
      P.x + (Math.random() - 0.5) * 1.6,
      0.1 + Math.random(),
      P.z + (Math.random() - 0.5) * 1.6,
      0,
      1.6,
      0,
      0xff7a30,
      0.14,
      0.6,
    );
  if (P.guard > 0 && Math.random() < dt * 20) {
    const a = Math.random() * TAU;
    part(
      P.x + Math.cos(a),
      0.1 + Math.random() * 1.6,
      P.z + Math.sin(a),
      0,
      0.5,
      0,
      0xffe08a,
      0.12,
      0.7,
    );
  }
  if (G.npc) {
    G.npcT = (G.npcT || 0) + dt;
    G.npcW = Math.max(0, (G.npcW || 0) - dt);
    animate(
      G.npc.skin,
      G.npcW > 0 ? "cheer" : "stand",
      G.npcW > 0 ? 1.6 - G.npcW : G.npcT,
      !(G.npcW > 0),
      1 - Math.exp(-dt * 9),
    );
    if (Math.hypot(P.x - G.npc.g.position.x, P.z - G.npc.g.position.z) < 9)
      G.npc.g.rotation.y += clamp(
        angDiff(
          Math.atan2(P.x - G.npc.g.position.x, P.z - G.npc.g.position.z),
          G.npc.g.rotation.y,
        ),
        -dt * 2,
        dt * 2,
      );
  }
}
// estallido de cadáver del nigromante
function corpseBoom(x, z) {
  if (
    !S.estalla ||
    P.down ||
    Math.hypot(x - P.x, z - P.z) > 16 ||
    Math.random() > S.estalla
  )
    return;
  setTimeout(() => {
    if (G.mode !== "play") return;
    novaFx(x, z, 3, 2, 1);
    sfx("bone", Math.hypot(x - P.x, z - P.z));
    burst(x, 0.8, z, 26, 0xe8dcb0, 6, 0.1, 0.8, 10, 1);
    for (const e of [...G.en.values()])
      if (e.st !== ST_SPAWN && Math.hypot(e.x - x, e.z - z) < 3 + ET[e.t].r)
        strike(e, 20 * (1 + 0.11 * (P.w[P.cur].lvl - 1)), null, 4, false, true);
  }, 160);
}
// ---------- tienda: el género sale de la semilla, la planta y tu clase; lo que compras queda guardado
function shopStock() {
  const R = rng(hash2((G.seed ^ 0x7a31) + P.cls * 7919, G.floor * 31 + 5)),
    f = G.floor,
    a = rollW(false, R);
  let b = rollW(true, R),
    n = 0;
  while (b.b === a.b && n++ < 9) b = rollW(true, R);
  if (b.r < 1) {
    b.r = 1;
    b.a = WP[b.b].heal
      ? []
      : [Object.keys(AFX)[R.i(0, Object.keys(AFX).length - 1)]];
  }
  const pr = (w) =>
      Math.round(
        ((38 + 13 * f) * RAR[w.r].m ** 2.2 * (1 + 0.11 * (w.lvl - 1))) / 5,
      ) * 5,
    w0 = P.w[P.cur],
    arm = (w) => ({
      i: "w_" + w.b,
      ic: RAR[w.r].c,
      n: wName(w),
      g: "Arma " + RAR[w.r].n,
      d: wShort(w),
      c: pr(w),
      wpn: w,
    });
  const free = Object.keys(AFX).filter((k) => !w0.a.includes(k)),
    more = [
      {
        i: "frasco",
        tc: "#ff7a8a",
        n: "Rellenar frasco",
        d: "Rellena un frasco vacío: llevas " + P.flasks + " de " + S.fl,
        no: P.flasks >= S.fl,
        c: 28 + 6 * f,
        f: () => {
          P.flasks = Math.min(S.fl, P.flasks + 1);
        },
      },
      {
        i: "cura",
        tc: "#8dffb0",
        n: "Caldo de monja",
        d: "Te cura del todo",
        c: 18 + 4 * f,
        no: P.hp >= S.hp,
        f: () => {
          P.hp = S.hp;
          healFx(P.x, P.y, P.z);
        },
      },
      {
        i: "t_filo",
        n: "Piedra de temple",
        d:
          wName(w0) +
          (WP[w0.b].heal
            ? ": curación " +
              Math.round(healFr(w0) * 100) +
              " % → " +
              Math.round(healFr({ ...w0, lvl: w0.lvl + 2 }) * 100) +
              " %"
            : ": daño " +
              Math.round(wDmg(w0)) +
              " → " +
              Math.round(wDmg({ ...w0, lvl: w0.lvl + 2 }))),
        c: 55 + 30 * w0.lvl,
        f: () => {
          w0.lvl += 2;
        },
      },
      {
        i: "encantar",
        n: "Encantar el arma",
        d: "Añade una propiedad al azar a " + wName(w0),
        c: 85 + 20 * f,
        no: w0.a.length > 1 || !free.length || !!WP[w0.b].heal,
        f: () => {
          const k = free[(Math.random() * free.length) | 0];
          w0.a.push(k);
          w0.r = Math.max(w0.r, 1);
          msg(wName(w0) + ": " + AFX[k].d, "#f0b04a");
        },
      },
      {
        i: "alma",
        n: "Un don",
        d: "Eliges una mejora entre tres",
        c: 125 + 28 * f,
        f: () => {
          P.lvQ++;
        },
      },
      {
        i: "hueso",
        n: "Hueso de santo",
        d: "+" + Math.round(xpNeed(P.lv) * 0.4) + " de experiencia",
        c: 45 + 9 * f,
        f: () => gainXp(Math.round(xpNeed(P.lv) * 0.4)),
      },
    ]
      .map((o, i) => ({ o, i, r: R() }))
      .sort((a, b) => a.r - b.r)
      .slice(0, 4);
  // el huesero cobra vida máxima: un porcentaje que depende solo del producto, así escala con quien lo paga
  const HPC = { 0: 5, 1: 8, 2: 4, 3: 6, 4: 7, 5: 10, 6: 12, 7: 5, 9: 9 },
    HPW = [5, 8, 12, 17],
    hpOf = (o) => (o.wpn ? HPW[o.wpn.r] || 8 : HPC[o.id] || 8);
  const l = [
    { id: 0, ...arm(a) },
    { id: 1, ...arm(b) },
    ...more.map((q) => ({ id: 2 + q.i, ...q.o })),
  ];
  l.forEach((o) => (o.hp = hpOf(o)));
  if (P.curse)
    l[5] = {
      id: 9,
      i: "romper",
      n: "Romper la maldición",
      d: "Quita un grado de la maldición de la tumba",
      c: 70 + 15 * f,
      f: () => {
        P.curse--;
        recalc();
      },
    };
  return l;
}
function shopCards() {
  if (P.shF !== G.floor) {
    P.shF = G.floor;
    P.shB = 0;
  }
  if (!G.cards || !G.cards.shop) {
    sfx("shop");
    G.npcW = 1.6;
  }
  const H = !!(G.F.rooms[roomOf(P.x, P.z)] || {}).vend, // el huesero cobra vida máxima, no ceniza
    can = (o) => (H ? (P.hpCut || 0) + o.hp <= HPCUT_MAX : P.ash >= o.c),
    pay = (o) => {
      if (H) {
        P.hpCut = (P.hpCut || 0) + o.hp;
        recalc();
        msg("Entregas el " + o.hp + " % de tu vida máxima", "#ff8a7a");
        GFX.flash = 0.2;
      } else P.ash -= o.c;
    };
  showCards({
    shop: true,
    title: H ? "El huesero" : "El mercader",
    sub: H ? "Aquí se paga con vida máxima: tienes " + S.hp + (P.hpCut ? " (−" + P.hpCut + " % ya entregado)" : "") : "Tienes " + P.ash + " de ceniza",
    o: shopStock().map((o) => {
      const sold = bit(P.shB, o.id),
        x = sold || o.no || !can(o);
      return {
        i: o.i,
        ic: o.ic,
        n: o.n,
        d: o.d,
        v: sold ? "Vendido" : H ? "−" + o.hp + " % de vida máx." : o.c + " de ceniza",
        x,
        f: () => {
          if (x) {
            sfx("no");
            return;
          }
          if (o.wpn) {
            swapPick(o.wpn, {
              shop: true,
              cost: H ? 0 : o.c,
              note: H ? "Del huesero, a cambio de " + o.hp + " % de tu vida máxima. " : "Del mercader, " + o.c + " de ceniza. ",
              pay: () => {
                if (!can(o) || bit(P.shB, o.id)) return false;
                logSum("compras");
                pay(o);
                P.shB += 2 ** o.id;
                sfx("coins");
                G.npcW = 1.6;
                return true;
              },
              done: () => shopCards(),
              back: {
                i: "tienda",
                n: "No comprarla",
                d: "Volver a la tienda",
                f: () => shopCards(),
              },
            });
            return;
          }
          logSum("compras");
          pay(o);
          P.shB += 2 ** o.id;
          o.f();
          sfx("coins");
          G.npcW = 1.6;
          save();
          shopCards();
        },
      };
    }),
  });
}
// ---------- cambiar las cartas de dones: tres veces por planta
const RR_MAX = 3,
  rrLeft = () => (P.rrF === G.floor ? RR_MAX - P.rrN : RR_MAX);
function reroll() {
  if (!G.cards || !G.cards.boon) return;
  if (rrLeft() < 1) {
    sfx("no");
    return;
  }
  if (P.rrF !== G.floor) {
    P.rrF = G.floor;
    P.rrN = 0;
  }
  P.rrN++;
  const old = G.offer ? G.offer.R : [];
  G.offer = null;
  sfx("flip");
  boonCards(old);
  save();
}
// sonidos nuevos: [muestras, volumen, tono, ¿sonar también la síntesis?]
Object.assign(SMAP, {
  swing: [["x_sw1", "x_sw2", "x_sw3", "x_sw4"], 0.55, 1.05],
  knife: [["x_dg1", "x_dg2", "x_dr1"], 0.5, 1.25],
  throw: [["x_bl1", "x_bl2", "x_bl3"], 0.7, 0.95],
  block: [["x_cl1", "x_cl2"], 0.6, 0.95],
  fire: [["x_fi1", "x_fi2", "x_fi3"], 0.6, 1],
  ice: [["x_ic1", "x_ic2"], 0.6, 1.1],
  zap: [["x_sp1", "x_sp2"], 0.6, 0.9],
  heal: [["x_he1", "x_he2"], 0.6, 1],
  arcane: [["x_dk1"], 0.6, 1.15],
  dark: [["x_dk1", "x_dk2"], 0.6, 0.8],
  drain: [["x_dk2"], 0.28, 0.55],
  bone: [["x_bo1"], 0.7, 1.05],
  rage: [["x_rage"], 0.95, 0.85],
  holy: [["x_holy"], 0.8, 0.9],
  slam: [["x_st1"], 0.9, 0.8],
  meteor: [["x_met"], 0.9, 0.8],
  coins: [["x_co1", "x_co2"], 0.8, 1],
  shop: [["x_shop"], 0.8, 1],
  flip: [["x_flip"], 0.9, 1],
  portal: [["x_port"], 0.9, 0.8, 1],
  gem: [["x_gem"], 0.7, 1],
  frz: [["x_ic0"], 0.7, 1],
});
Object.assign(SFX, {
  knife: SFX.swing,
  throw: SFX.swing,
  zap: () => {
    for (let i = 0; i < 5; i++)
      nz(AU.t + i * 0.025, 0.03, 0.25, "highpass", 2500 + Math.random() * 3000);
    tone(AU.t, 90, 0.16, "sawtooth", 0.16, {
      f2: 50,
      lp: 1800,
      out: AU.fx,
      rev: AU.fr,
    });
  },
  heal: () =>
    [0, 4, 7, 12].forEach((n, i) =>
      tone(AU.t + i * 0.06, mtof(72 + n), 0.7, "sine", 0.07, {
        out: AU.fx,
        rev: AU.fr,
      }),
    ),
  arcane: SFX.fire,
  dark: SFX.fire,
  drain: () => {},
  bone: SFX.die,
  rage: SFX.roar,
  holy: SFX.altar,
  slam: SFX.boom,
  meteor: SFX.fire,
  coins: SFX.pick,
  shop: SFX.pick,
  flip: SFX.pick,
  gem: SFX.pick,
  frz: SFX.ice,
});
// ---------- clic derecho propio de las armas a distancia de Cazador y Bárbaro
// ballestas: disparo cargado (mantener y soltar). Cuchillos y hachas arrojadizas: abanico.
const AIM_ST = 18;
function tickAim(dt, W, wd) {
  const held = !!(keys[B.alt] || inp.alt);
  inp.alt = false;
  if (!P.aimC) {
    if (held && !P.aimH && P.altCd <= 0 && P.cd <= 0 && P.swap <= 0) {
      if (P.st < stC(AIM_ST)) {
        sfx("no");
        P.tired = G.time;
        P.altCd = 0.4;
      } else {
        P.aimC = { t: 0 };
        sfx("flip");
      }
    }
    P.aimH = held;
    return;
  }
  P.aimH = held;
  const c = P.aimC,
    T = wd.chgT || 1;
  if (held && !P.down) {
    const was = c.t < T;
    c.t = Math.min(T, c.t + dt);
    if (was && c.t >= T) {
      sfx("pick");
      fxCharge(P.x, P.z, 1, wd.col || 0xffd27a);
    }
    if (Math.random() < dt * 14) {
      const f = fwd();
      fx("spark_05", P.x + f[0] * 0.8, PW() + 1.4, P.z + f[2] * 0.8, {
        s: 0.25 + (c.t / T) * 0.3,
        s1: 0.05,
        life: 0.25,
        c: 0xffd27a,
        a: 0.8,
      });
    }
    return;
  }
  const k = c.t / T;
  P.aimC = null;
  if (P.down) return;
  P.st -= stC(AIM_ST);
  P.stDelay = 0.6;
  P.altCd = (0.9 * (S.cdr || 1)) / (S.fast || 1);
  P.cd = P.cdMax = 0.45;
  P.an++;
  const full = k >= 0.99,
    m = (wd.chgM || 2.4) * (0.35 + 0.65 * k);
  const nb =
    1 +
    (S.salva ||
      0); /* un virote más por cada nivel de la mejora de proyectiles */
  for (let i = 0; i < nb; i++)
    shoot({
      k: W.b,
      dmg: wDmg(W) * m * (full ? 1.15 : 1),
      sp: wd.sp * 1.45,
      pr: wd.pr * 1.3,
      pierce: 2 + Math.round(k * 4) + S.pierce,
      kn: (wd.kn || 3) * (1 + k),
      W,
      life: 2.4,
      big: 1 + k * 0.8,
      yw: (i - (nb - 1) / 2) * 0.07,
    });
  sfx(wd.snd);
  sfx("heavy");
  G.shake = Math.max(G.shake, 0.15 + k * 0.25);
  if (full) {
    const f = fwd();
    fx("flare_01", P.x + f[0], PW() + 1.45, P.z + f[2], {
      s: 0.6,
      s1: 1.4,
      life: 0.15,
      c: 0xffe3a8,
    });
  }
}
function fanAtk(W, wd) {
  if (P.altCd > 0 || P.cd > 0 || P.swap > 0) return;
  if (P.st < stC(ALT_ST) * 0.8) {
    sfx("no");
    P.tired = G.time;
    P.altCd = 0.3;
    return;
  }
  P.st -= stC(ALT_ST * 0.8);
  P.stDelay = 0.6;
  P.altCd = ((wd.fanCd || 2.6) * (S.cdr || 1)) / (S.fast || 1);
  P.cd = P.cdMax = 0.5;
  P.an++;
  P.atk = { t: 0, dur: 0.5, hd: 9, done: true, alt: 0 };
  const n = (wd.fanN || 5) + (S.salva || 0),
    spr = wd.fanS || 0.11;
  /* la mejora de proyectiles también suma aquí */ sfx(wd.snd);
  setTimeout(() => sfx(wd.snd), 70);
  for (let i = 0; i < n; i++)
    shoot({
      k: W.b,
      dmg: wDmg(W) * (wd.fanD || 0.9),
      sp: wd.sp,
      pr: wd.pr,
      pierce: (wd.pierce || 0) + S.pierce,
      kn: wd.kn,
      yw: (i - (n - 1) / 2) * spr,
      W,
      life: 2,
    });
}
// HUD: anillo de carga junto a la mira
function drawAim(w, h) {
  if (!P.aimC) return;
  const W = P.w[P.cur],
    T = WP[W.b].chgT || 1,
    k = P.aimC.t / T;
  hx.lineWidth = 3;
  hx.strokeStyle = "rgba(20,14,10,.7)";
  hx.beginPath();
  hx.arc(w / 2, h / 2, 20, 0, TAU);
  hx.stroke();
  hx.strokeStyle = k >= 0.99 ? "#ffe3a8" : "#c9a458";
  hx.beginPath();
  hx.arc(w / 2, h / 2, 20, -Math.PI / 2, -Math.PI / 2 + TAU * k);
  hx.stroke();
}
// ---------- clic derecho mágico propio de cada arma (sustituye a la onda repetida)
const SALT = {
  fuego: {
    n: "Llamarada",
    i: "h_ascua",
    c: "#ff9a50",
    mp: 26,
    cd: 3,
    f: (pw) => {
      const f = fwd();
      let n = 0;
      for (const e of [...G.en.values()]) {
        if (e.st === ST_SPAWN) continue;
        const dx = e.x - P.x,
          dz = e.z - P.z,
          d = Math.hypot(dx, dz) || 1;
        if (d < 7.5 + ET[e.t].r && (dx * f[0] + dz * f[2]) / d > 0.72) {
          strike(e, 26 * pw, { a: ["fuego"] }, 6);
          n++;
        }
      }
      for (let i = 1; i <= 7; i++)
        for (let j = 0; j < 2; j++) {
          const s = (Math.random() - 0.5) * i * 0.7;
          fx(
            j ? "flame_02" : "fire_01",
            P.x + f[0] * i - f[2] * s,
            0.6 + Math.random() * 0.6,
            P.z + f[2] * i + f[0] * s,
            { s: 0.9 + i * 0.12, s1: 0.3, life: 0.45, c: 0xff6a20, vy: 1.2 },
          );
        }
      sfx("fire");
      sfx("boom", 5);
      novaFx(P.x + f[0] * 3.5, P.z + f[2] * 3.5, 3.5, 0, 1);
      return true;
    },
  },
  hielo: {
    n: "Ventisca",
    i: "h_frio",
    c: "#bff4ff",
    mp: 28,
    cd: 5,
    f: (pw) => {
      around(6.5, (e) => strike(e, 16 * pw, { a: ["hielo"] }, 3, true));
      novaFx(P.x, P.z, 6.5, 0, 1);
      for (let i = 0; i < 14; i++) {
        const a = (i / 14) * TAU;
        fx("star_08", P.x + Math.sin(a) * 3, 1, P.z + Math.cos(a) * 3, {
          s: 0.6,
          s1: 1.4,
          life: 0.5,
          c: 0xbff4ff,
        });
      }
      sfx("frz");
      sfx("ice");
      return true;
    },
  },
  rayo: {
    n: "Tormenta",
    i: "h_cadena",
    c: "#9ec8ff",
    mp: 30,
    cd: 4,
    f: (pw) => {
      const t = rayAim(14);
      let cur = t.e;
      if (!cur) {
        let bd = 10;
        const f = fwd();
        for (const e of G.en.values()) {
          const dx = e.x - P.x,
            dz = e.z - P.z,
            d = Math.hypot(dx, dz);
          if (
            e.st !== ST_SPAWN &&
            d < bd &&
            (dx * f[0] + dz * f[2]) / (d || 1) > 0.5
          ) {
            bd = d;
            cur = e;
          }
        }
      }
      if (!cur) return false;
      const hit = new Set();
      let from = handPos(P.x, P.y, P.z, P.yaw, 0.26);
      for (let k = 0; k < 5 && cur; k++) {
        hit.add(cur);
        const to = [cur.x, T_h(cur) * 0.6, cur.z];
        sendBeam("rayo", from, to, 0.35);
        strike(cur, 26 * pw, { a: [] }, 3, true);
        from = to;
        let nx = null,
          bd = 6.5;
        for (const o of G.en.values())
          if (!hit.has(o) && o.st !== ST_SPAWN) {
            const d = dist(o, cur);
            if (d < bd) {
              bd = d;
              nx = o;
            }
          }
        cur = nx;
      }
      sfx("zap");
      G.shake = 0.25;
      return true;
    },
  },
  baculo: {
    n: "Parpadeo",
    i: "c_aire",
    c: "#e0a0ff",
    mp: 22,
    cd: 4,
    f: (pw) => {
      const f = fwd(),
        l = Math.hypot(f[0], f[2]) || 1,
        dx = f[0] / l,
        dz = f[2] / l;
      let d = 0;
      for (let s = 0.3; s <= 7; s += 0.3) {
        const c = G.F.cellAt(P.x + dx * s, P.z + dz * s);
        if (
          c === -1 ||
          (c < 1000 &&
            G.F.rooms[c].cols.some(
              (q) =>
                q.t === "col" &&
                Math.hypot(P.x + dx * s - q.x, P.z + dz * s - q.z) < q.r + 0.4,
            ))
        )
          break;
        d = s;
      }
      fx("magic_03", P.x, 1.2, P.z, {
        s: 1.4,
        s1: 0.2,
        life: 0.35,
        c: 0xd040ff,
      });
      slide(P, dx * d, dz * d, 0.42, lockedRoom());
      /* con la misma colisión que al andar: nunca te deja dentro de una pared o columna */ P.inv =
        Math.max(P.inv, 0.35);
      novaFx(P.x, P.z, 4.5, 2, 1);
      around(4.5, (e) => strike(e, 20 * pw, { a: [] }, 9, true));
      fx("magic_03", P.x, 1.2, P.z, {
        s: 0.4,
        s1: 2.6,
        life: 0.4,
        c: 0xd040ff,
      });
      sfx("portal");
      return true;
    },
  },
  grimorio: {
    n: "Égida de huesos",
    i: "egida",
    c: "#e8dcc0",
    mp: 30,
    cd: 8,
    f: () => {
      P.guard = Math.max(P.guard, 4);
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * TAU;
        fx(
          "spark_01",
          P.x + Math.sin(a) * 1.2,
          1 + Math.random(),
          P.z + Math.cos(a) * 1.2,
          { s: 0.5, s1: 0.1, life: 0.8, c: 0xe8dcc0, vy: 0.6 },
        );
      }
      msg("Égida de huesos: recibes menos daño", "#e8dcc0");
      sfx("bone");
      sfx("block");
      return true;
    },
  },
  calaveras: {
    n: "Enjambre",
    i: "n_plaga",
    c: "#b8ff90",
    mp: 30,
    cd: 4,
    f: (pw, W, wd) => {
      for (let i = 0; i < 8; i++)
        shoot({
          k: W.b,
          dmg: wDmg(W) * 0.8,
          sp: wd.sp,
          pr: wd.pr,
          pierce: S.pierce,
          hom: 1,
          yw: (i / 8) * TAU,
          W,
          life: 2.6,
        });
      sfx("dark");
      return true;
    },
  },
  drenar: {
    n: "Sifón",
    i: "n_drena",
    c: "#ff6a8a",
    mp: 24,
    cd: 4,
    f: (pw) => {
      const t = rayAim(12);
      if (!t.e) return false;
      const d = 48 * pw;
      strike(t.e, d, { a: [] }, 2, true);
      const h = Math.min(S.hp * 0.25, d * 0.5);
      P.hp = Math.min(S.hp, P.hp + h);
      sendBeam(
        "drenar",
        handPos(P.x, P.y, P.z, P.yaw, 0.26),
        [t.x, t.y, t.z],
        0.6,
      );
      healFx(P.x, P.y, P.z);
      G.floats.push({
        x: P.x,
        y: PW() + 2,
        z: P.z,
        t: 0,
        s: "+" + Math.round(h),
        c: "#ff6a8a",
        b: 0,
      });
      sfx("drain");
      sfx("dark");
      return true;
    },
  },
  hueso: {
    n: "Espinas de tumba",
    i: "t_puas",
    c: "#e8dcc0",
    mp: 28,
    cd: 4,
    f: (pw) => {
      const f = fwd(),
        l = Math.hypot(f[0], f[2]) || 1,
        dx = f[0] / l,
        dz = f[2] / l;
      for (const e of [...G.en.values()]) {
        if (e.st === ST_SPAWN) continue;
        const ex = e.x - P.x,
          ez = e.z - P.z,
          t = ex * dx + ez * dz,
          p = Math.abs(ex * dz - ez * dx);
        if (t > 0 && t < 10.5 && p < 1.3 + ET[e.t].r)
          strike(e, 30 * pw, { a: [] }, 9, true);
      }
      for (let s = 1; s <= 10; s += 0.8) {
        fx("spark_01", P.x + dx * s, 0.3, P.z + dz * s, {
          s: 0.7,
          s1: 0.1,
          life: 0.5,
          c: 0xe8dcc0,
          vy: 2.5,
        });
        burst(P.x + dx * s, 0.15, P.z + dz * s, 3, 0xd8ccb0, 3, 0.1, 0.45);
      }
      sfx("bone");
      sfx("slam");
      G.shake = 0.3;
      return true;
    },
  },
};
function spellAlt(W, wd) {
  const q = SALT[W.b];
  if (!q || P.altCd > 0 || P.swap > 0) return;
  if (P.mp < q.mp) {
    sfx("no");
    P.tired = G.time;
    P.altCd = 0.3;
    return;
  }
  const pw = (1 + 0.11 * (W.lvl - 1)) * S.nova * RAR[W.r].m ** 0.5;
  if (!q.f(pw, W, wd)) {
    sfx("no");
    P.altCd = 0.3;
    return;
  }
  P.mp -= q.mp;
  P.altCd = q.cd * (S.cdr || 1);
  P.altFl = G.time + 0.25;
  P.an++;
}

// orbes de la Luz sanadora: persiguen al compañero que tengan delante, girando despacio (se pueden fallar), y le curan al tocarlo
function healSeek(p, dt) {
  const v = Math.hypot(p.vx, p.vy, p.vz) || 1;
  let t = null,
    bd = 22;
  for (const a of healTargets(p)) {
    const dx = a.x - p.x,
      dz = a.z - p.z,
      d = Math.hypot(dx, dz) || 1,
      k = (a.id || "yo") === p.lock ? 0.05 : 0.6;
    if (d < bd && (dx * p.vx + dz * p.vz) / (d * v) > k) {
      bd = d;
      t = a;
    }
  } /* al principio busca solo delante; una vez fijado, lo sigue */
  if (!t) {
    p.lock = null;
    return;
  }
  p.lock = t.id || "yo";
  const dx = t.x - p.x,
    dy = t.y + 1.1 - p.y,
    dz = t.z - p.z,
    d = Math.hypot(dx, dy, dz) || 1,
    q =
      1 - Math.exp(-dt * 7.5 * (p.tr || (p.tr = 0.45 + Math.random() * 0.65)));
  p.vx = lerp(p.vx, (dx / d) * v, q);
  p.vy = lerp(p.vy, (dy / d) * v, q);
  p.vz = lerp(p.vz, (dz / d) * v, q);
  const n = v / (Math.hypot(p.vx, p.vy, p.vz) || 1);
  p.vx *= n;
  p.vy *= n;
  p.vz *= n;
}
// a quién puede buscar: los compañeros (y, para los orbes de otros, también a ti)
function healTargets(p) {
  const l = [];
  for (const [id, a] of G.allies)
    if (!a.down && id !== p.from)
      l.push({ x: a.x, y: a.y || 0, z: a.z, id, a });
  if (p.own !== "me" && P && !P.down) l.push({ x: P.x, y: P.y, z: P.z, me: 1 });
  return l;
}
// cuánto cura cada orbe: 6 % de la vida, +10 % por cada temple, más con rareza y con Manos sanadoras (máximo 25 %)
const healFr = (W) =>
  Math.min(
    0.25,
    0.06 *
      (S.heal || 1) *
      (1 + 0.1 * ((W.lvl || 1) - 1)) *
      RAR[W.r || 0].m ** 0.5,
  );
function healTouch(p) {
  for (const t of healTargets(p)) {
    if (Math.hypot(p.x - t.x, p.z - t.z) > 0.75 || p.y < t.y || p.y > t.y + 2)
      continue;
    healFx(t.x, t.y, t.z);
    if (p.own === "me" && t.a) {
      const W = p.W || P.w[P.cur],
        fr = healFr(W);
      Net.emit("hl", t.id, Math.round(fr * 1000));
      logSum("cura", fr);
      G.floats.push({
        x: t.x,
        y: t.y + 2,
        z: t.z,
        t: 0,
        s: "+" + Math.round(fr * 100) + " %",
        c: "#6dff8a",
        b: 0,
      });
    }
    return true;
  }
  return false;
}
