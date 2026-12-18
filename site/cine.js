// Cinemáticas de los jefes, hechas con el propio motor.
// Entrada: franjas de cine, la cámara se acerca y rodea al jefe, ruge y sale su nombre; luego vuelve a ti.
// Muerte: cámara lenta, la cámara gira alrededor del jefe mientras cae y sale «Vencido».
// Se saltan con cualquier tecla o clic. La entrada completa sale la primera vez que ves a cada jefe; luego, una corta.
// En multijugador la lanza el anfitrión y la ven todos a la vez. Mientras dura, nadie recibe daño y los enemigos esperan.
const CINE = { IN: 5.2, INs: 1.8, OUT: 2.4 };
const cS = (a, b, t) => {
  t = clamp((t - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};
function cineSafe(cx, cz, ang, R, h, rmin) {
  // un punto de cámara dentro de la sala, sin pilares ni paredes delante; si no cabe, prueba otros ángulos
  const id = G.F.cellAt(cx, cz),
    rm = G.F.rooms[id],
    ok = (x, z) => {
      const c = G.F.cellAt(x, z);
      if (id === -1 ? c === -1 : c !== id) return false;
      if (rm && rm.cols)
        for (const q of rm.cols)
          if (Math.hypot(q.x - x, q.z - z) < (q.r || 0.5) + 0.7) return false;
      return true;
    };
  const mn = rmin || 3.5;
  for (const da of [
    0, 0.25, -0.25, 0.5, -0.5, 0.8, -0.8, 1.2, -1.2, 1.7, -1.7, 2.4, -2.4, 3.1,
  ]) {
    const a = ang + da;
    for (let r = R; r >= mn; r -= 0.3) {
      const x = cx + Math.sin(a) * r,
        z = cz + Math.cos(a) * r;
      if (
        ok(x, z) &&
        ok(x + 1.2, z) &&
        ok(x - 1.2, z) &&
        ok(x, z + 1.2) &&
        ok(x, z - 1.2)
      )
        return [x, h, z];
    }
  }
  return [cx + Math.sin(ang) * mn, h + 1.5, cz + Math.cos(ang) * mn];
}
// ¿se ve al jefe desde ahí? (que no tape una lápida, un pilar o un árbol)
const cRay = new THREE.Raycaster();
function cineClear(p, b, br) {
  const o = new V3(p[0], p[1], p[2]),
    t = new V3(b[0], b[1], b[2]),
    d = t.clone().sub(o),
    L = d.length();
  cRay.set(o, d.normalize());
  cRay.far = L;
  for (const h of cRay.intersectObjects(scene.children, true)) {
    const m = h.object;
    if (!m.isMesh || !m.visible || (m.material && m.material.transparent))
      continue;
    if (h.distance < L - (br * 2 + 1.5)) return false;
    return true;
  }
  return true;
}
function cineShot(cx, cz, ang, R, h, rmin, look, br) {
  // como cineSafe, pero además con el jefe a la vista
  for (const da of [
    0, 0.35, -0.35, 0.7, -0.7, 1.1, -1.1, 1.6, -1.6, 2.2, -2.2, 2.9,
  ]) {
    const q = cineSafe(cx, cz, ang + da, R, h, rmin);
    if (
      Math.abs(Math.atan2(q[0] - cx, q[2] - cz) - (ang + da)) < 0.5 &&
      cineClear(q, look, br)
    )
      return q;
  }
  return cineSafe(cx, cz, ang, R, h, rmin);
}
function cineUI(on) {
  let d = document.getElementById("cine");
  if (!d) {
    d = document.createElement("div");
    d.id = "cine";
    d.innerHTML =
      '<b class="cfad"></b><i class="cbt"></i><i class="cbb"></i><div class="ctit"><b></b><span></span></div><p class="cskip"></p>';
    document.body.appendChild(d);
  }
  d.classList.toggle("on", !!on);
  document.body.classList.toggle("cineon", !!on);
  return d;
}
function cineIn(id, t, short) {
  const T = ET[t];
  if (!T || !T.boss) return;
  const e = G.en.get(id);
  const bx = e ? e.x : P.x,
    bz = e ? e.z : P.z,
    d = cineUI(true);
  d.querySelector(".ctit b").textContent = T.n;
  d.querySelector(".ctit span").textContent = T.lore || "";
  d.querySelector(".cskip").textContent = "Pulsa cualquier tecla para saltar";
  d.querySelector(".ctit").classList.remove("show");
  const dx = P.x - bx,
    dz = P.z - bz,
    a0 = Math.atan2(dx, dz),
    R = Math.max(6, (T.r || 1) * 5 + 3);
  G.cine = {
    k: "in",
    id,
    t: 0,
    dur: short ? CINE.INs : CINE.IN,
    short: !!short,
    bx,
    bz,
    a0,
    R,
    roar: false,
    card: false,
    r: T.r || 1,
    eye: [P.x, P.y + 1.65, P.z],
    yaw: P.yaw,
    pitch: P.pitch,
    h: T.h || 2.4,
  };
  for (const k in keys) keys[k] = false;
  inp.fire = inp.alt = false;
  sfx("gate");
  if (typeof AU !== "undefined" && AU.duck) AU.duck(0.35, 1);
}
function cineOut(t, x, z) {
  const T = ET[t];
  if (!T) return;
  const d = cineUI(true);
  d.querySelector(".ctit b").textContent = "Vencido";
  d.querySelector(".ctit span").textContent = T.n;
  d.querySelector(".cskip").textContent = "";
  d.querySelector(".ctit").classList.remove("show");
  G.cine = {
    k: "out",
    t: 0,
    dur: CINE.OUT,
    bx: x,
    bz: z,
    a0: Math.atan2(P.x - x, P.z - z),
    R: Math.max(7, (T.r || 1) * 5 + 4),
    r: T.r || 1,
    card: false,
  };
  G.slowT = 1.3;
  GFX.flash = Math.max(GFX.flash, 0.45);
  sfx("boom");
  G.shake = Math.max(G.shake, 0.7);
}
function cineEnd(send) {
  if (!G.cine) return;
  const wasIn = G.cine.k === "in";
  G.cine = null;
  G.slowT = 0;
  cineUI(false);
  if (send && wasIn && isHost()) Net.emit("cine", 0, 0, 0);
}
function cineTick(dt) {
  const c = G.cine;
  if (!c) return;
  c.t += dt;
  P.inv = Math.max(P.inv, 0.4);
  GFX.fade = 1;
  GFX.hurt = 0;
  GFX.flash = Math.min(GFX.flash, c.k === "out" && c.t < 0.4 ? 1 : 0.15);
  /* el fundido a negro del jefe lo sustituye la escena */ for (const k in keys)
    keys[k] = false;
  inp.fire = inp.alt = false;
  inp.mx = inp.my = 0;
  const fd = document.querySelector("#cine .cfad");
  if (fd)
    fd.style.opacity =
      c.k === "in" && !c.short
        ? Math.max(
            1 - cS(1.2, 1.8, c.t),
            c.t < 4.5 ? cS(4.2, 4.5, c.t) : 1 - cS(4.5, 4.9, c.t),
          )
        : 0; /* abre desde negro */
  const e = c.id != null ? G.en.get(c.id) : null;
  if (e) {
    c.bx = e.x;
    c.bz = e.z;
  }
  const card = c.k === "in" ? (c.short ? 0.25 : 2.4) : 0.5;
  if (!c.card && c.t > card) {
    c.card = true;
    document.querySelector("#cine .ctit").classList.add("show");
    sfx(c.k === "in" ? "roar" : "pick");
  }
  if (c.k === "in" && !c.roar && c.t > (c.short ? 0.3 : 2.1)) {
    c.roar = true;
    G.shake = Math.max(G.shake, 0.75);
    burst(c.bx, 0.2, c.bz, 40, 0x8a7a60, 6, 0.15, 1, 9, 1);
    flashL(c.bx, 2, c.bz, 0xff8040, 26);
    if (e) vox(ET[e.t].k, 1, e.x, e.z, 1);
  }
  if (c.t >= c.dur) cineEnd(true);
}
function cineCam(dt, time) {
  const c = G.cine;
  if (!c) return false;
  const t = c.t;
  let pos, look;
  if (c.k === "in") {
    const hy = (c.h || 2.4) * 0.55,
      bos = [c.bx, hy, c.bz];
    if (c.short) {
      const k = cS(0, 0.5, t) * (1 - cS(c.dur - 0.5, c.dur, t));
      const near = cineSafe(c.bx, c.bz, c.a0, c.R * 1.2, 1.9);
      pos = c.eye.map((v, i) => v + (near[i] - v) * k);
      look = bos;
    } else {
      const rmin = Math.max(3.8, (c.r || 1) * 3 + 1.5);
      c.p1 =
        c.p1 ||
        cineShot(c.bx, c.bz, c.a0 + 0.5, c.R * 1.2, 2.1, rmin, bos, c.r);
      c.p2a =
        c.p2a || cineShot(c.bx, c.bz, c.a0 - 0.35, c.R, 2.4, rmin, bos, c.r);
      const sw = cS(1.9, 4, t),
        p2 = cineSafe(
          c.bx,
          c.bz,
          Math.atan2(c.p2a[0] - c.bx, c.p2a[2] - c.bz) + sw * 0.7,
          Math.hypot(c.p2a[0] - c.bx, c.p2a[2] - c.bz),
          2.4 - sw * 0.5,
          rmin,
        );
      if (t < 1.9) pos = c.p1.slice();
      else if (t < 4) {
        const k = cS(1.9, 2.7, t);
        pos = c.p1.map((v, i) => v + (p2[i] - v) * k);
      } else
        pos =
          t < 4.5
            ? p2
            : c.eye.slice(); /* vuelta a tu vista con un corte a negro, sin atravesar al jefe */
      look =
        t < 4.5
          ? bos
          : [
              c.eye[0] - Math.sin(c.yaw) * 5,
              c.eye[1] + Math.sin(c.pitch) * 5,
              c.eye[2] - Math.cos(c.yaw) * 5,
            ];
    }
  } else {
    if (c.a1 == null) {
      const q = cineShot(
        c.bx,
        c.bz,
        c.a0,
        c.R,
        2.4,
        4.5,
        [c.bx, 1.1, c.bz],
        c.r || 1,
      );
      c.a1 = Math.atan2(q[0] - c.bx, q[2] - c.bz);
    }
    const a = c.a1 + t * 0.45;
    pos = cineSafe(c.bx, c.bz, a, c.R, 2.2 + t * 0.5, 4.5);
    look = [c.bx, 1.1, c.bz];
  }
  const k = G.shake * G.shake * 0.25;
  camera.position.set(
    pos[0] + (Math.random() - 0.5) * k,
    pos[1] + (Math.random() - 0.5) * k,
    pos[2] + (Math.random() - 0.5) * k,
  );
  camera.lookAt(look[0], look[1], look[2]);
  pLight.position.set(pos[0], pos[1] + 0.4, pos[2]);
  if (VM && VM.g) VM.g.visible = false;
  return true;
}
// ---- enganches
{
  const cp0 = camPlay;
  camPlay = function (dt, time) {
    cp0(dt, time);
    if (cineCam(dt, time)) return;
    if (VM && VM.g) VM.g.visible = true;
  };
}
{
  const st0 = step;
  step = function (dt, time) {
    cineTick(dt);
    if (G.slowT > 0) {
      G.slowT -= dt;
      dt *= 0.3;
    }
    return st0(dt, time);
  };
}
{
  const ai0 = ai;
  ai = function (e, dt, pl) {
    if (G.cine && G.cine.k === "in") return;
    return ai0(e, dt, pl);
  };
}
{
  const mk0 = mkEnemy;
  mkEnemy = function (id, t, x, z, el, lv) {
    const e = mk0.apply(this, arguments);
    if (ET[t] && ET[t].boss && isHost() && G.mode === "play") {
      opt.cine = opt.cine || {};
      const short = !!opt.cine[ET[t].k];
      opt.cine[ET[t].k] = 1;
      store.set("opt", opt);
      setTimeout(() => {
        if (!G.en.has(id)) return;
        Net.emit("cine", 1, id, t, short ? 1 : 0);
        cineIn(id, t, short);
      }, 350);
    }
    return e;
  };
}
{
  const od0 = onDead;
  onDead = function (id, t, x, z, el) {
    const r = od0.apply(this, arguments);
    if (ET[t] && ET[t].boss && G.mode === "play") cineOut(t, x, z);
    return r;
  };
}
{
  const ne0 = Net.onEv;
  Net.onEv = (from, t, a) => {
    if (t === "cine" && from === Net.hostId()) {
      if (+a[0] === 1) cineIn(+a[1], +a[2], !!+a[3]);
      else if (G.cine && G.cine.k === "in") cineEnd(false);
      return;
    }
    return ne0(from, t, a);
  };
}
{
  const lf2 = loadFloor;
  loadFloor = function () {
    cineEnd(false);
    return lf2.apply(this, arguments);
  };
}
// saltar: cualquier tecla o clic
addEventListener(
  "keydown",
  (ev) => {
    if (!G.cine || ev.repeat || G.cine.t < 0.4) return;
    ev.preventDefault();
    ev.stopPropagation();
    cineEnd(true);
  },
  true,
);
addEventListener(
  "mousedown",
  (ev) => {
    if (!G.cine || G.cine.t < 0.4) return;
    ev.preventDefault();
    ev.stopPropagation();
    cineEnd(true);
  },
  true,
);
