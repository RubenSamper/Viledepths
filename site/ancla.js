// Ancla con cadena: el clic derecho se carga. Mantenlo pulsado y el brazo echa el ancla hacia atrás;
// al soltar, la lanzas: cuanto más cargada, más lejos llega (de 6 a 20 m). Si da a un enemigo, la cadena
// te arrastra hasta él y caes con un golpe que aturde (lo de siempre); si no da a nadie, se clava y vuelve.
const ANC = { T: 1.1, min: 6, max: 20, sp: 36, st: 28 };
function tickAncla(dt, W, wd) {
  const held = !!(keys[B.alt] || inp.alt);
  inp.alt = false;
  if (!P.ancC) {
    if (
      held &&
      !P.ancH &&
      P.altCd <= 0 &&
      P.cd <= 0 &&
      P.swap <= 0 &&
      !P.hook &&
      !G.anc
    ) {
      if (P.st < stC(ANC.st)) {
        sfx("no");
        P.tired = G.time;
        P.altCd = 0.4;
      } else {
        P.ancC = { t: 0 };
        sfx("flip");
      }
    }
    P.ancH = held;
    return;
  }
  P.ancH = held;
  const c = P.ancC,
    k = Math.min(1, c.t / ANC.T);
  // mientras se carga: el brazo se queda atrás (la animación avanza con la carga) y marca hasta dónde llegará
  P.atk = { t: k * 0.42 * 0.9, dur: 0.9, hd: 9, done: true, alt: 0, anc: 1 };
  if (held && !P.down) {
    const was = c.t < ANC.T;
    c.t = Math.min(ANC.T, c.t + dt);
    if (was && c.t >= ANC.T) {
      sfx("pick");
      fxCharge(P.x, P.z, 1, 0x9fb8d8);
    }
    if (Math.random() < dt * 10) {
      const f = fwd();
      part(
        P.x - f[0] * 0.3,
        PW() + 1.7,
        P.z - f[2] * 0.3,
        0,
        0.6,
        0,
        0x9aa0a8,
        0.05,
        0.3,
      );
    }
    ancMark(true, k);
    return;
  }
  ancMark(false);
  P.ancC = null;
  if (P.down) {
    P.atk = null;
    return;
  }
  // soltar: lanzar
  P.st -= stC(ANC.st);
  P.stDelay = 0.6;
  P.altCd = (wd.altCd || 5) * (S.cdr || 1);
  P.cd = P.cdMax = 0.5;
  P.an++;
  P.atk = { t: 0.42 * 0.9, dur: 0.9, hd: 9, done: true, alt: 0, anc: 1 };
  const f = fwd(),
    rng = ANC.min + (ANC.max - ANC.min) * k,
    c0 = Math.cos(P.yaw),
    s0 = Math.sin(P.yaw);
  G.anc = {
    x: P.x + f[0] * 0.7 + c0 * 0.25,
    y: PW() + 1.45 + f[1] * 0.7,
    z: P.z + f[2] * 0.7 - s0 * 0.25,
    f,
    d: 0,
    rng,
    W,
    back: false,
    m: ancMesh(),
    spin: 0,
  };
  sfx("throw");
  sfx("swing");
  G.shake = Math.max(G.shake, 0.12 + 0.2 * k);
}
// dónde caerá: un aro en el suelo al final del alcance
function ancMark(on, k) {
  let m = ANC.mark;
  if (!m) {
    m = ANC.mark = new THREE.Mesh(
      ringGeo,
      new THREE.MeshBasicMaterial({
        color: 0x9fd0ff,
        transparent: true,
        opacity: 0.55,
        depthWrite: false,
      }),
    );
    scene.add(m);
  }
  m.visible = !!on;
  if (!on) return;
  const f = fwd(),
    r = ANC.min + (ANC.max - ANC.min) * k;
  let x = P.x,
    z = P.z;
  for (let d = 0.5; d <= r; d += 0.5) {
    const nx = P.x + (f[0] / Math.hypot(f[0], f[2])) * d,
      nz = P.z + (f[2] / Math.hypot(f[0], f[2])) * d;
    if (roomOf(nx, nz) < 0) break;
    x = nx;
    z = nz;
  }
  m.position.set(x, 0.08, z);
  m.scale.setScalar(0.6 + 0.25 * Math.sin(G.time * 10) * (k >= 1 ? 1 : 0.3));
  m.material.color.set(k >= 1 ? 0xffd27a : 0x9fd0ff);
}
function ancMesh() {
  const src = VM.w.ancla,
    m = new THREE.Mesh(src.geometry, worldMat());
  m.scale.setScalar(2.4);
  scene.add(m);
  return m;
}
function ancDrop() {
  const a = G.anc;
  if (!a) return;
  scene.remove(a.m);
  G.anc = null;
}
function tickAnc(dt) {
  if (P.ancC && (!P.w[P.cur] || P.w[P.cur].b !== "ancla" || P.swap > 0)) {
    P.ancC = null;
    P.atk = null;
    ancMark(false);
  }
  const a = G.anc;
  if (!a) return;
  if (P.down || G.mode !== "play") return ancDrop();
  const hx = P.x,
    hy = PW() + 1.4,
    hz = P.z;
  if (!a.back) {
    const st = Math.min(ANC.sp * dt, a.rng - a.d);
    a.x += a.f[0] * st;
    a.y += a.f[1] * st;
    a.z += a.f[2] * st;
    a.d += st;
    a.y = Math.max(0.15, a.y);
    // ¿da a alguien?
    for (const e of alive()) {
      const r = ET[e.t].r * e.sc + 0.8;
      if (Math.hypot(e.x - a.x, e.z - a.z) < r && a.y < T_h(e) + 0.4) {
        ancDrop();
        sfx("gate");
        sfx("hit");
        burst(e.x, T_h(e) * 0.6, e.z, 14, 0xc8d0d8, 3, 0.08, 0.4, 5);
        P.inv = Math.max(P.inv, 0.6);
        P.hook = { e, t: 0, W: a.W };
        P.atk = null;
        return;
      }
    }
    const wall = roomOf(a.x, a.z) < 0;
    if (wall || a.d >= a.rng - 0.01 || a.y <= 0.16) {
      a.back = true;
      sfx("slam", dist(a, P));
      burst(a.x, 0.2, a.z, 18, 0x8a7a60, 3.5, 0.1, 0.6, 7, 1);
      fx("circle_05", a.x, 0.12, a.z, {
        s: 0.4,
        s1: 1.6,
        life: 0.3,
        c: 0xc8d0d8,
      });
      a.wait = 0.25;
    }
  } else {
    if (a.wait > 0) a.wait -= dt;
    else {
      const dx = hx - a.x,
        dy = hy - a.y,
        dz = hz - a.z,
        l = Math.hypot(dx, dy, dz),
        v = 30 * dt;
      if (l < 0.8) {
        ancDrop();
        sfx("pick");
        return;
      }
      a.x += (dx / l) * Math.min(l, v);
      a.y += (dy / l) * Math.min(l, v);
      a.z += (dz / l) * Math.min(l, v);
    }
  }
  // ancla girando y la cadena hasta tu mano
  a.spin += dt * (a.back ? 9 : 16);
  a.m.position.set(a.x, a.y, a.z);
  a.m.rotation.set(a.spin, Math.atan2(a.f[0], a.f[2]), 0.4);
  const dx = a.x - hx,
    dy = a.y - hy,
    dz = a.z - hz;
  for (let t = 0; t < 1; t += 0.07)
    part(hx + dx * t, hy + dy * t, hz + dz * t, 0, 0, 0, 0x9aa0a8, 0.045, 0.05);
}
// animación: echa el ancla atrás y por encima del hombro, la lanza hacia delante y la mano se queda vacía mientras vuela
{
  const iv0 = initVM;
  initVM = function () {
    const v = iv0.apply(this, arguments),
      H = HOLD.ancla,
      r = H.r;
    const bk = { ...r, p: [r.p[0] + 0.16, r.p[1] + 0.34, r.p[2] + 0.42] },
      f = { ...r, p: [r.p[0] - 0.1, r.p[1] + 0.06, r.p[2] - 0.85] };
    H.anc = [
      [0, r],
      [0.42, bk, "out"],
      [0.52, f, "in"],
      [0.62, f],
      [1, r],
    ];
    return v;
  };
}
{
  const pv0 = poseVM;
  poseVM = function (dt, time, mv) {
    pv0(dt, time, mv);
    if (!VM || !VM.w || !VM.w.ancla) return;
    const W = P.w[P.cur];
    if (!W || W.b !== "ancla") return;
    const A = P.atk,
      at = A && A.anc ? A.t / A.dur : 0;
    if (A && A.anc) VM.sl.visible = false;
    if (G.anc || P.hook || (A && A.anc && at > 0.5 && at < 0.62))
      VM.w.ancla.visible = false;
  };
}
{
  const tp1 = tickPlayer;
  tickPlayer = function (dt) {
    tp1(dt);
    tickAnc(dt);
  };
}
{
  const lf1 = loadFloor;
  loadFloor = function () {
    ancDrop();
    if (ANC.mark) ANC.mark.visible = false;
    if (typeof P === "object" && P) P.ancC = null;
    return lf1.apply(this, arguments);
  };
}
