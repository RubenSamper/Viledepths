// ---- Tanda C: clics derechos nuevos (inspirados en campeones de League of Legends), furia del bárbaro,
// cayado de tumba rehecho y las jabalinas del cazador.
// Modelos, empuñadura e icono del arma nueva: las jabalinas usan la lanza, más pequeña.
HOLD.jabalinas = {
  r: ST.lanza,
  s: 0.66,
  h: 0.05,
  gy: 0,
  k: 0.75,
  y: 1.1,
  thr: 1,
  thrw: 1,
};
/* lanzamiento: echa el brazo atrás y arriba, lanza hacia delante y coge otra */
{
  const iv0 = initVM;
  initVM = function () {
    const v = iv0.apply(this, arguments),
      r = HOLD.jabalinas.r,
      bk = { ...r, p: [r.p[0] + 0.1, r.p[1] + 0.2, r.p[2] + 0.34] },
      f = { ...r, p: [r.p[0] - 0.06, r.p[1] + 0.04, r.p[2] - 0.7] };
    HOLD.jabalinas.atk = [
      [
        [0, r],
        [0.32, bk, "out"],
        [0.48, f, "in"],
        [0.6, f],
        [1, r],
      ],
    ];
    HOLD.hachas.dbl = chop(HOLD.hachas.r);
    return v;
  };
}
WMODEL.jabalinas = (g) => g.mx("w_lanza", 0, 0, 0, 0, 0.78);
RAWM.jabalinas = "w_lanza";
ATKC.jabalinas = "throw";
PK.jabalinas = { c: 0xe8d8a0, g: 0.15, m: "w_lanza", s: 0.62, rx: Math.PI / 2 };
PK.egida = {
  c: 0xffe08a,
  g: 0.9,
  m: "w_lanza",
  s: 0.9,
  rx: Math.PI / 2,
  gl: 1,
};
PK.hacha_v = { c: 0xffa060, g: 0.2, m: "w_hachaA", sp: 1, s: 1.15 };
if (ICONS.w_lanza) ICONS.w_jabalinas = ICONS.w_lanza;

const fwdXZ = () => {
  const f = fwd(),
    l = Math.hypot(f[0], f[2]) || 1;
  return [f[0] / l, f[2] / l];
};
const alive = () =>
  [...G.en.values()].filter((e) => e.st !== ST_SPAWN && !e.gone);
const withA = (W, a) => ({
  ...W,
  a: [...(W.a || []), a],
}); /* el mismo arma con un estado más (hielo = frena) */
const starsOn = (e) => {
  fx("star_06", e.x, T_h(e) + 0.35, e.z, {
    s: 0.45,
    s1: 0.8,
    life: 0.5,
    c: 0xffe070,
  });
  burst(e.x, T_h(e) + 0.3, e.z, 6, 0xffe070, 2, 0.06, 0.5);
};

// ---------- TEMPLARIA
// Embestida heroica (Poppy): carga con el escudo; aturde y empuja a lo que arrolla; 3 s de protección
function embAlt(W, wd) {
  if (!altPay(W, wd, 24)) return;
  const [dx, dz] = fwdXZ();
  P.dx = dx;
  P.dz = dz;
  P.dash = 0.32;
  P.inv = Math.max(P.inv, 0.4);
  P.cd = P.cdMax = 0.45;
  P.prot = G.time + 3;
  P.protK = 0.55;
  P.emb2 = { hit: new Set(), t: 0.34 };
  sfx("dash");
  sfx("heavy");
  fx("trace_03", P.x, 1, P.z, { s: 1.4, s1: 2.2, life: 0.3, c: 0xffe2a0 });
}
function tickEmb(dt) {
  const s = P.emb2;
  if (!s) return;
  s.t -= dt;
  if (s.t <= 0) {
    P.emb2 = null;
    return;
  }
  const W = P.w[P.cur];
  for (const e of alive()) {
    if (s.hit.has(e.id) || dist(e, P) > 1.6 + ET[e.t].r * e.sc) continue;
    s.hit.add(e.id);
    strike(e, wDmg(W) * 1.3, W, 18, true);
    starsOn(e);
    G.shake = Math.max(G.shake, 0.45);
    sfx("block");
  }
}
// Carga con escudo (maza): embiste cubierta, sin recibir daño, y remata con un mazazo
function cargaAlt(W, wd) {
  if (!altPay(W, wd, 24)) return;
  const [dx, dz] = fwdXZ();
  P.dx = dx;
  P.dz = dz;
  P.dash = 0.38;
  P.cd = P.cdMax = 0.7;
  P.inv = Math.max(P.inv, 0.6);
  P.mcar = { t: 0.38, hit: new Set() };
  sfx("dash");
  sfx("block");
  fx("trace_03", P.x, 1, P.z, { s: 1.4, s1: 2.2, life: 0.3, c: 0xffd070 });
}
function tickCarga(dt) {
  const s = P.mcar;
  if (!s) return;
  s.t -= dt;
  P.inv = Math.max(P.inv, 0.15);
  P.block = 0.5;
  const W = P.w[P.cur];
  for (const e of alive()) {
    if (s.hit.has(e.id) || dist(e, P) > 1.5 + ET[e.t].r * e.sc) continue;
    s.hit.add(e.id);
    strike(e, wDmg(W) * 0.4, W, 10);
    sfx("block");
  }
  if (s.t > 0 && !P.down) return;
  P.mcar = null;
  P.block = 0;
  P.dash = 0;
  if (P.down) return;
  const [fx0, fz0] = fwdXZ(),
    cx = P.x + fx0 * 1.6,
    cz = P.z + fz0 * 1.6;
  P.inv = Math.max(P.inv, 0.25);
  P.atk = { t: 0, dur: 0.45, hd: 9, done: true, alt: 0 };
  for (const e of alive())
    if (Math.hypot(e.x - cx, e.z - cz) < 2.4 + ET[e.t].r * e.sc) {
      strike(e, wDmg(W) * 2, W, 16, true);
      starsOn(e);
    }
  sfx("heavy");
  sfx("hit");
  G.shake = Math.max(G.shake, 0.6);
  burst(cx, 0.3, cz, 26, 0xffd070, 5, 0.09, 0.5, 6);
  fx("circle_05", cx, 0.15, cz, { s: 0.8, s1: 3.2, life: 0.4, c: 0xffe08a });
}
// Lanza de Égida (Pantheon): lanza de luz que atraviesa y aturde
function egidaAlt(W, wd) {
  if (!altPay(W, wd, 22)) return;
  sfx("throw");
  sfx("holy");
  shoot({
    k: "egida",
    dmg: wDmg(W) * 1.9,
    sp: 34,
    pr: 0.25,
    pierce: 3,
    kn: 8,
    W,
    life: 1.2,
    stun: 1,
  });
}
// Eclipse (Leona): 3 s con la mitad de daño y luego estalla en luz y aturde alrededor
function eclAlt(W, wd) {
  if (!altPay(W, wd, 22)) return;
  P.prot = G.time + 3;
  P.protK = 0.5;
  P.ecl = G.time + 3;
  sfx("holy");
  fx("circle_05", P.x, 1.1, P.z, { s: 1.2, s1: 2.6, life: 0.5, c: 0xffe08a });
}
function tickEcl() {
  if (!P.ecl || G.time < P.ecl) {
    if (P.ecl && Math.random() < 0.5)
      part(
        P.x + (Math.random() - 0.5) * 1.6,
        0.3 + Math.random() * 1.6,
        P.z + (Math.random() - 0.5) * 1.6,
        0,
        1,
        0,
        0xffe08a,
        0.18,
        0.5,
      );
    return;
  }
  P.ecl = 0;
  const W = P.w[P.cur],
    R = 4.6;
  sfx("boom");
  sfx("holy");
  G.shake = Math.max(G.shake, 0.6);
  fxSlam(P.x, P.z, R, 0xffe08a);
  ringFx(P.x, P.z, R, 0xffe08a);
  flashL(P.x, 1.5, P.z, 0xffe08a, 30);
  for (const e of alive())
    if (dist(e, P) < R + ET[e.t].r * e.sc) {
      strike(e, wDmg(W) * 1.6, W, 10, true);
      starsOn(e);
    }
}
// Juicio (Garen): una espada de luz cae delante; remata a los que tienen poca vida
function justAlt(W, wd) {
  if (!altPay(W, wd, 30)) return;
  const [dx, dz] = fwdXZ(),
    x = P.x + dx * 4.2,
    z = P.z + dz * 4.2,
    R = 2.6;
  fx("circle_02", x, 0.08, z, {
    flat: true,
    s: R * 2,
    s1: R * 2.2,
    life: 0.5,
    c: 0x9cc0ff,
  });
  sfx("holy");
  setTimeout(() => {
    if (!P || G.mode !== "play") return;
    fx("light_02", x, 3, z, { s: 2.2, s1: 4.2, life: 0.35, c: 0xcfe0ff });
    fxSlam(x, z, R, 0x9cc0ff);
    sfx("slam");
    sfx("boom");
    G.shake = Math.max(G.shake, 0.7);
    flashL(x, 2, z, 0xbcd4ff, 36);
    for (const e of alive())
      if (Math.hypot(e.x - x, e.z - z) < R + ET[e.t].r * e.sc)
        strike(
          e,
          wDmg(P.w[P.cur]) * (e.f < 0.35 ? 4.2 : 2.2),
          P.w[P.cur],
          9,
          true,
        );
  }, 420);
}
// Cataclismo: tres ondas sísmicas que se van abriendo
function cataAlt(W, wd) {
  if (!altPay(W, wd, 32)) return;
  const x = P.x,
    z = P.z;
  sfx("slam");
  [2.6, 4.4, 6.2].forEach((R, i) =>
    setTimeout(() => {
      if (!P || G.mode !== "play") return;
      fxSlam(x, z, R, 0xffd860);
      ringFx(x, z, R, 0xffd860);
      burst(x, 0.1, z, 24, 0x8a7a60, 5 + i * 2, 0.14, 0.8, 9, 1);
      sfx("boom", 4);
      G.shake = Math.max(G.shake, 0.55 + i * 0.15);
      for (const e of alive()) {
        const d = Math.hypot(e.x - x, e.z - z);
        if (d < R + ET[e.t].r * e.sc && d > R - 2.2)
          strike(e, wDmg(P.w[P.cur]) * 0.85, P.w[P.cur], 8, true);
      }
    }, i * 260),
  );
}

// ---------- BÁRBARO
Object.assign(ALTD, {
  egida: "Aegis spear: you throw a spear of light that pierces and stuns",
  escudazo:
    "Shield charge: you rush behind your shield, taking no damage, and finish with a mace blow",
  cataclismo:
    "Cataclysm: three seismic waves that knock down everything in their path",
  desgarrar: "Tear: rip out all the stuck javelins at once",
  doble: "Double strike: both axes at once, heavy damage and a stun",
  diezmar:
    "Decimate: wide spin; the outer edge deals more damage, bleeds and heals you",
  torbellino: "Spinning slash: you spin through enemies and make them bleed",
  muro: "Bone wall: slows and exposes those who cross it",
});
// Golpe doble (hachas gemelas): las dos hachas caen a la vez sobre lo que tienes delante
function dobleAlt(W, wd) {
  if (!altPay(W, wd, 20)) return;
  P.atk = { t: 0, dur: 0.55, hd: 0.22, done: true, alt: 0, both: 1 };
  P.cd = P.cdMax = 0.55;
  P.dbl = { t: 0.2 };
  sfx("swing");
}
function tickDoble(dt) {
  const s = P.dbl;
  if (!s) return;
  s.t -= dt;
  if (s.t > 0) return;
  P.dbl = null;
  if (P.down) return;
  const W = P.w[P.cur],
    [fx0, fz0] = fwdXZ();
  let n = 0;
  for (const e of alive()) {
    const dx = e.x - P.x,
      dz = e.z - P.z,
      d = Math.hypot(dx, dz),
      r = ET[e.t].r * e.sc;
    if (d > 3 + r || (dx * fx0 + dz * fz0) / (d || 1) < 0.35) continue;
    strike(e, wDmg(W) * 2.6, W, 13, true);
    starsOn(e);
    n++;
  }
  const cx = P.x + fx0 * 1.8,
    cz = P.z + fz0 * 1.8;
  sfx(n ? "heavy" : "swing");
  if (n) sfx("hit");
  G.shake = Math.max(G.shake, n ? 0.55 : 0.25);
  burst(cx, 0.4, cz, 22, 0xffc080, 4.5, 0.08, 0.45, 6);
  fx("circle_05", cx, 0.15, cz, { s: 0.6, s1: 2.4, life: 0.32, c: 0xffb070 });
}
// Hacha voladora (Olaf): frena a quien toca; si la recoges, se recarga
function volAlt(W, wd) {
  if (!altPay(W, wd, 18)) return;
  sfx("throw");
  shoot({
    k: "hacha_v",
    dmg: wDmg(W) * 2.2,
    sp: 24,
    pr: 0.2,
    pierce: 4,
    kn: 3,
    W: withA(W, "hielo"),
    life: 0.55,
    axe: 1,
  });
}
function tickAxes(dt) {
  for (const a of G.axes) {
    a.t += dt;
    if (a.m) {
      a.m.rotation.y += dt * 2;
    }
    if (Math.hypot(P.x - a.x, P.z - a.z) < 1.4) {
      a.done = 1;
      P.altCd = 0;
      sfx("chest");
      msg("Axe picked up: ready again", "#ffc080");
    }
    if (a.t > 8) a.done = 1;
    if (a.done && a.m) {
      scene.remove(a.m);
      a.m = null;
    }
  }
  G.axes = G.axes.filter((a) => !a.done);
}
// Diezmar (Darius): giro amplio; el filo exterior hace mucho más daño, sangra y cura
function dieAlt(W, wd) {
  if (!altPay(W, wd, 30)) return;
  const R = 4.4;
  let n = 0;
  sfx("heavy");
  fxSpin(P.x, PW() + 1.05, P.z, R, 0xff7040, 0.35, P);
  swoosh(P.x, PW() + 1.12, P.z, P.yaw, R, 0xff7040, 0.35, true, 0);
  G.shake = Math.max(G.shake, 0.45);
  for (const e of alive()) {
    const d = dist(e, P);
    if (d > R + ET[e.t].r * e.sc) continue;
    const out = d > 2.1;
    strike(e, wDmg(W) * (out ? 1.9 : 0.6), out ? withA(W, "fuego") : W, 6, out);
    if (out) {
      n++;
      burst(e.x, T_h(e) * 0.6, e.z, 10, 0xa01010, 3, 0.08, 0.5, 6);
    }
  }
  if (n) {
    P.hp = Math.min(S.hp, P.hp + S.hp * 0.045 * Math.min(n, 3));
    healFx(P.x, P.y, P.z);
  }
}
// Tajo giratorio (Tryndamere): atraviesa girando y hace sangrar
function torAlt(W, wd) {
  if (!altPay(W, wd, 22)) return;
  const [dx, dz] = fwdXZ();
  P.dx = dx;
  P.dz = dz;
  P.dash = 0.3;
  P.inv = Math.max(P.inv, 0.35);
  P.cd = P.cdMax = 0.4;
  P.tor = { hit: new Set(), t: 0.34 };
  sfx("dash");
  sfx("swing");
  fxSpin(P.x, PW() + 1.05, P.z, 2.2, 0xffd0a0, 0.34, P);
}
function tickTor(dt) {
  const s = P.tor;
  if (!s) return;
  s.t -= dt;
  if (s.t <= 0) {
    P.tor = null;
    return;
  }
  const W = P.w[P.cur];
  for (const e of alive()) {
    if (s.hit.has(e.id) || dist(e, P) > 2.2 + ET[e.t].r * e.sc) continue;
    s.hit.add(e.id);
    strike(e, wDmg(W) * 1.5, withA(W, "fuego"), 4, false);
    burst(e.x, T_h(e) * 0.6, e.z, 8, 0xa01010, 3, 0.08, 0.5, 6);
  }
}
// Furia (pasiva): cada golpe da furia; con furia, más velocidad de ataque y robo de vida
function rageGain() {
  if (!P || P.cls !== 3) return;
  P.rage = Math.min(10, (P.rage || 0) + 1);
  P.rageT = G.time + 3.5;
}

// ---------- NIGROMANTE: cayado de tumba
// Tierra baldía (Karthus): estalla el suelo donde apuntas; si solo pilla a uno, casi el doble
function aimGround(max) {
  const f = fwd(),
    y0 = PW() + 1.5;
  let t = f[1] < -0.02 ? y0 / -f[1] : max;
  t = Math.min(t, max);
  let x = P.x + f[0] * t,
    z = P.z + f[2] * t;
  for (let k = 0; k < 20 && G.F.cellAt(x, z) === -1; k++) {
    t *= 0.9;
    x = P.x + f[0] * t;
    z = P.z + f[2] * t;
  }
  return [x, z];
}
function tumbaAtk(W, wd, pw) {
  const [x, z] = aimGround(wd.rng || 16),
    R = 1.7 * (S.radio || 1);
  sfx("bone");
  P.atk = { t: 0, dur: 0.35, hd: 9, done: true, alt: 0 };
  fx("circle_03", x, 0.07, z, {
    flat: true,
    s: R * 2,
    s1: R * 1.9,
    life: 0.45,
    c: 0x7dff5a,
  });
  setTimeout(() => {
    if (!P || G.mode !== "play") return;
    const hit = alive().filter(
      (e) => Math.hypot(e.x - x, e.z - z) < R + ET[e.t].r * e.sc,
    );
    fx("smoke_07", x, 0.6, z, { s: 1.6, s1: 3, life: 0.6, c: 0x5aff6a });
    burst(x, 0.1, z, 22, 0xd8c0ff, 4, 0.12, 0.7, 8, 1);
    burst(x, 0.3, z, 16, 0x7dff5a, 3, 0.14, 0.6);
    sfx("dark");
    flashL(x, 1, z, 0x7dff5a, 20);
    for (const e of hit)
      strike(
        e,
        wDmg(P.w[P.cur]) * pw * (hit.length === 1 ? 1.85 : 1),
        P.w[P.cur],
        3,
        false,
      );
  }, 450);
}
// Muro de huesos (Karthus): frena a quien lo cruza y lo deja expuesto (recibe un 25 % más de daño)
function muroAlt(W, wd) {
  if (P.mp < 26) {
    sfx("no");
    P.tired = G.time;
    P.altCd = 0.3;
    return;
  }
  P.mp -= 26;
  P.altCd = (wd.altCd || 8) * (S.cdr || 1);
  P.an++;
  const [dx, dz] = fwdXZ(),
    cx = P.x + dx * 5,
    cz = P.z + dz * 5,
    px = -dz,
    pz = dx,
    m = new THREE.Group();
  sfx("bone");
  sfx("slam");
  for (let i = -4; i <= 4; i++) {
    const b = new THREE.Mesh(
      new THREE.ConeGeometry(
        0.16 + Math.random() * 0.08,
        1.2 + Math.random() * 0.7,
        5,
      ),
      propMat,
    );
    b.position.set(cx + px * i * 0.62 - cx, 0.5, cz + pz * i * 0.62 - cz);
    b.rotation.set((Math.random() - 0.5) * 0.4, 0, (Math.random() - 0.5) * 0.4);
    m.add(b);
  }
  m.position.set(cx, -1.4, cz);
  scene.add(m);
  G.walls.push({ x: cx, z: cz, px, pz, t: 0, m });
  burst(cx, 0.1, cz, 30, 0xd8c0ff, 4, 0.12, 0.7, 8, 1);
}
function tickWalls(dt) {
  for (const w of G.walls) {
    w.t += dt;
    if (w.m)
      w.m.position.y = Math.min(0, -1.4 + w.t * 7) - Math.max(0, w.t - 4.6) * 4;
    for (const e of alive()) {
      const ex = e.x - w.x,
        ez = e.z - w.z,
        along = Math.abs(ex * w.px + ez * w.pz),
        across = Math.abs(ex * w.pz - ez * w.px);
      if (along < 3 && across < 1.2) {
        e.slow = Math.max(e.slow || 0, 0.6);
        e.vuln = G.time + 3;
      }
    }
    if (w.t > 5) {
      w.done = 1;
      if (w.m) {
        scene.remove(w.m);
        w.m = null;
      }
    }
  }
  G.walls = G.walls.filter((w) => !w.done);
}

// ---------- CAZADOR: jabalinas que se clavan y se arrancan
function desgAlt(W, wd) {
  const L = alive().filter((e) => e.jav > 0 && dist(e, P) < 24);
  if (!L.length) {
    sfx("no");
    P.altCd = 0.3;
    return;
  }
  P.altCd = (wd.altCd || 4) * (S.cdr || 1);
  P.an++;
  sfx("hit");
  sfx("heavy");
  let kill = false;
  for (const e of L) {
    const n = e.jav;
    e.jav = 0;
    const dmg = wDmg(W) * 0.9 * (1 + (n - 1) * 0.75);
    if (e.hp - dmg * S.dmg <= 0) kill = true;
    strike(e, dmg, W, 2, n >= 4);
    burst(e.x, T_h(e) * 0.7, e.z, 6 + n * 2, 0xa01010, 3, 0.08, 0.5, 6);
    fx("slash_02", e.x, T_h(e) * 0.6, e.z, {
      s: 0.8,
      s1: 1.4,
      life: 0.2,
      c: 0xffd0a0,
    });
  }
}

// ---------- enganches
G.axes = [];
G.walls = [];
TATK.tumba = tumbaAtk;
{
  const ALTS = {
    doble: dobleAlt,
    escudazo: cargaAlt,
    embestida: embAlt,
    egida: egidaAlt,
    eclipse: eclAlt,
    justicia: justAlt,
    cataclismo: cataAlt,
    voladora: volAlt,
    diezmar: dieAlt,
    torbellino: torAlt,
    muro: muroAlt,
    desgarrar: desgAlt,
  };
  const aa0 = altAtk;
  altAtk = function (W, wd) {
    if (P.altCd > 0 || P.swap > 0 || P.down) return;
    const f = ALTS[wd.alt];
    if (f) return f(W, wd);
    return aa0(W, wd);
  };
  const tp0 = tickPlayer;
  tickPlayer = function (dt) {
    tp0(dt);
    if (!P) return;
    tickEmb(dt);
    tickCarga(dt);
    tickDoble(dt);
    tickEcl();
    tickTor(dt);
    tickAxes(dt);
    tickWalls(dt);
    if (P.rage && G.time > P.rageT) {
      P.rage = Math.max(0, P.rage - 1);
      P.rageT = G.time + 0.6;
    }
  };
  // daño recibido: protección de la templaria
  const h0 = hurt;
  hurt = function (d, src, pure) {
    if (P && P.prot > G.time && typeof d === "number") d *= P.protK || 0.5;
    return h0.call(this, d, src, pure);
  };
  // golpes: expuestos por el muro, jabalinas clavadas, aturdimiento de la lanza de luz, furia del bárbaro
  const s0 = strike;
  strike = function (e, dmg, W, kn, heavy, noproc) {
    if (e && e.vuln > G.time) dmg *= 1.25;
    if (P && P.cls === 3 && P.rage) {
      const k = P.rage;
      P.hp = Math.min(S.hp, P.hp + dmg * 0.004 * k);
    }
    const r = s0.call(this, e, dmg, W, kn, heavy, noproc);
    if (e && W && W.b === "maza" && heavy) starsOn(e);
    if (W && P && P.cls === 3 && WP[W.b] && WP[W.b].c === 3) rageGain();
    return r;
  };
  // la furia también da velocidad de ataque
  const at0 = attack;
  attack = function (W, wd) {
    const k = P && P.cls === 3 && P.rage ? 1 + 0.035 * P.rage : 1;
    if (k > 1) S.fast *= k;
    try {
      return at0.call(this, W, wd);
    } finally {
      if (k > 1) S.fast /= k;
    }
  };
  // proyectiles: la jabalina se queda clavada, la lanza de luz aturde, el hacha voladora cae al suelo
  const ap0 = addProj;
  addProj = function (p) {
    if (
      p.own === "me" &&
      (p.k === "jabalinas" || p.k === "egida" || p.k === "hacha_v")
    ) {
      const hs = p.hit;
      p.hit = new Proxy(hs, {
        get(t, k) {
          const v = t[k];
          if (k === "add")
            return (id) => {
              const e = G.en.get(id);
              if (e) {
                if (p.k === "jabalinas") {
                  e.jav = Math.min(12, (e.jav || 0) + 1);
                }
                if (p.k === "egida") starsOn(e);
              }
              return t.add(id);
            };
          return typeof v === "function" ? v.bind(t) : v;
        },
      });
    }
    const r = ap0.call(this, p);
    if (p.own === "me" && p.k === "hacha_v")
      p.onEnd = () => {
        const m = new THREE.Mesh(projGeo.hacha_v, propMat);
        m.position.set(p.x, 0.25, p.z);
        m.rotation.z = 1.2;
        scene.add(m);
        G.axes.push({ x: p.x, z: p.z, t: 0, m });
      };
    return r;
  };
  const lf0 = loadFloor;
  loadFloor = function () {
    for (const a of G.axes) if (a.m) scene.remove(a.m);
    for (const w of G.walls) if (w.m) scene.remove(w.m);
    G.axes = [];
    G.walls = [];
    return lf0.apply(this, arguments);
  };
}
// número de jabalinas clavadas encima de cada enemigo, y la furia del bárbaro junto a la vida
{
  const hud0 = hud;
  hud = function (dt, time) {
    const r = hud0.call(this, dt, time);
    if (!P) return r;
    for (const e of G.en.values())
      if (e.jav > 0 && !e.gone) {
        const q = proj(e.x, T_h(e) + 0.55, e.z);
        if (q)
          txt(
            "✦" + e.jav,
            q[0],
            q[1],
            e.jav >= 4 ? "#ff7a50" : "#ffd0a0",
            FNT(16, 600),
            "center",
          );
      }
    if (P.cls === 3 && P.rage) {
      const w = innerWidth,
        h = innerHeight;
      txt("Fury " + P.rage, 30, h - 16, "#ff9a50", FNT(16, 600));
    }
    return r;
  };
}
// ---------- efectos de impacto por tipo de arma (texturas del Particle Pack de Kenney, CC0)
// corte visible en los filos, golpe sordo con polvo en las armas pesadas, chispa en virotes y cuchillos, astillas en las de hueso
const SLASH = ["slash_01", "slash_02", "slash_03", "slash_04"];
function weaponHitFx(e, W) {
  const wd = WP[W.b];
  if (!wd || !e) return;
  const y = T_h(e) * 0.6,
    c = wd.col || 0xfff0d0,
    yaw = Math.atan2(e.x - P.x, e.z - P.z);
  if (wd.t === "melee") {
    fx(SLASH[(Math.random() * 4) | 0], e.x, y, e.z, {
      s: wd.heavy ? 1.1 : 0.75,
      s1: wd.heavy ? 1.9 : 1.4,
      life: 0.16,
      c,
      yaw: yaw + Math.PI / 2,
      rot: (Math.random() - 0.5) * 1.6,
      glow: 2,
    });
    if (wd.heavy) {
      burst(e.x, 0.2, e.z, 10, 0x8a7a60, 3, 0.1, 0.5, 9, 1);
      fx("star_08", e.x, y, e.z, { s: 0.6, s1: 1.3, life: 0.14, c });
    } else
      fx("spark_05", e.x, y, e.z, {
        s: 0.35,
        s1: 0.7,
        life: 0.12,
        c: 0xffffff,
      });
  } else if (wd.t === "shot" && !wd.hand) {
    fx("spark_01", e.x, y, e.z, { s: 0.3, s1: 0.75, life: 0.12, c: 0xffe0a0 });
    fx("scratch_01", e.x, y, e.z, {
      s: 0.4,
      s1: 0.6,
      life: 0.18,
      c: 0xffd0a0,
      yaw,
    });
  } else if (wd.t === "tumba")
    fx("magic_02", e.x, y, e.z, { s: 0.5, s1: 1, life: 0.25, c: 0x7dff5a });
}
{
  const s1 = strike;
  strike = function (e, dmg, W, kn, heavy, noproc) {
    const r = s1.call(this, e, dmg, W, kn, heavy, noproc);
    try {
      if (W && W.b && e && !e.gone) weaponHitFx(e, W);
    } catch (x) {}
    return r;
  };
}
// rastro de luz en virotes y jabalinas mientras vuelan
{
  const tp1 = tickProjs;
  tickProjs = function (dt) {
    for (const p of G.projs)
      if (
        (p.k === "ballesta" || p.k === "jabalinas" || p.k === "egida") &&
        Math.random() < dt * 45
      )
        fx("trace_03", p.x, p.y, p.z, {
          s: 0.25,
          s1: 0.05,
          life: 0.18,
          c: p.k === "egida" ? 0xffe08a : 0xffe0b0,
          a: 0.6,
        });
    return tp1.apply(this, arguments);
  };
}
