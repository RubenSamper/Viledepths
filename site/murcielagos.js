// ---- Bastón de murciélagos (Nigromante): nubes de murciélagos aliados.
// Cada jugador simula sus propias nubes; su posición viaja en la presencia (bt) para que los demás las vean.
// Verde = aliado: los murciélagos tienen ojos y estela verdes y el nombre del dueño encima.
ICONS.w_colonia =
  '<path fill="currentColor" d="M362.005 149.115s-7 55.77-79 83.36v-24.69c-2.76-1-4.63 7.88-7.26 9.15h-39.49c-2.63-1.27-4.5-10.11-7.26-9.15v24.69c-72-27.59-79-83.36-79-83.36-60.71 67.68-121.41 80-121.41 80 102.53-16.11 101.36 44.89 101.36 44.89 69.71-11.91 65.64 36.31 65.64 36.31 60.63-6.9 60.41 52.57 60.41 52.57s-.22-59.47 60.41-52.57c0 0-4.07-48.22 65.64-36.31 0 0-1.16-61 101.37-44.88.02.01-60.69-12.33-121.41-80.01z"/>';
ICONS.frenesi =
  '<path fill="currentColor" d="M23.25 19.875c38.22 44.005 38.98 90.112 16 132.344 75.61-33.06 158.24-45.382 238.844-45.407 2.933 0 5.854 0 8.78.03 45.98.49 91.18 4.898 133.938 11.626C295.842 26.31 154.954 21.397 23.25 19.874zm251.5 105.75c-75.736.388-152.785 11.91-223.03 41.563 39.527 25.086 44.946 85.016 30.78 130.156 81.86-82.396 213.783-137.65 326.688-161.72-43.14-6.38-88.547-10.234-134.438-10zm139.28 28.094C303.25 177.412 172.427 233.127 94.44 312c59.466-5.64 111.354 40.075 96.25 97.844C256.44 302.84 326.538 224.834 414.03 153.72zm11.126 15.06c-84.76 68.95-152.326 143.842-216.187 247 86.224-47.916 190.35-14.365 189.405 76.126h89.53L362.096 328.78l-3.345-4.31 2.156-5.064 64.25-150.625zm10.313 23.407L380.25 321.72l113.875 147.655V435.03c-59.59-92.815-68.082-170.762-58.656-242.842z"/>';
const BAT_N = 12,
  BAT_T = 12,
  BAT_R = 10,
  BAT_BITE = 0.6,
  BAT_COL = 0x7fffa8;
G.bats = [];
const RB = new Map(); /* nubes de los demás: id → { list, name } */
let batGeo = null,
  batMat = null,
  eyeMat = null;
function batMesh() {
  if (!batGeo) {
    // un murciélago: cuerpo y dos alas en V, todo en un triángulo plano por pieza
    const v = [
      0, 0, 0.09, -0.03, 0, -0.07, 0.03, 0, -0.07, 0, 0.01, 0.05, -0.26, 0.05,
      -0.03, -0.09, 0, -0.06, 0, 0.01, 0.05, 0.09, 0, -0.06, 0.26, 0.05, -0.03,
      -0.12, 0.03, 0.02, -0.26, 0.05, -0.03, -0.09, 0, -0.06, 0.12, 0.03, 0.02,
      0.09, 0, -0.06, 0.26, 0.05, -0.03,
    ];
    batGeo = new THREE.BufferGeometry();
    batGeo.setAttribute("position", new THREE.Float32BufferAttribute(v, 3));
    batGeo.computeVertexNormals();
    batMat = new THREE.MeshBasicMaterial({
      color: 0x355c44,
      side: THREE.DoubleSide,
    });
    eyeMat = new THREE.MeshBasicMaterial({ color: BAT_COL });
  }
  const g = new THREE.Group(),
    m = new THREE.Mesh(batGeo, batMat),
    e = new THREE.Mesh(new THREE.SphereGeometry(0.03, 5, 4), eyeMat);
  e.position.set(0, 0.02, 0.07);
  g.add(m, e);
  g.scale.setScalar(1.5);
  g.userData.w = m;
  return g;
}
function newCloud(x, y, z) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  scene.add(g);
  const b = [];
  for (let i = 0; i < BAT_N; i++) {
    const m = batMesh();
    g.add(m);
    b.push({
      m,
      a: Math.random() * TAU,
      r: 0.35 + Math.random() * 0.75,
      h: (Math.random() - 0.5) * 0.7,
      s: (2.2 + Math.random() * 2.2) * (Math.random() < 0.5 ? -1 : 1),
      f: Math.random() * 9,
    });
  }
  return { g, b, x, y, z, tx: x, ty: y, tz: z };
}
function freeCloud(c) {
  scene.remove(c.g);
  for (const o of c.b) o.m.children[1].geometry.dispose();
}
function clearBats() {
  for (const c of G.bats) freeCloud(c);
  G.bats = [];
  for (const r of RB.values()) for (const c of r.list) freeCloud(c);
  RB.clear();
}
const batMax = () => 2 + ((P && P.boons.n_alma) | 0);
const batLeft = () =>
  G.bats.length
    ? Math.min(...G.bats.map((c) => c.t)) - G.time
    : 0; /* segundos hasta que se acaba la primera nube */
// clic izquierdo: invocar una nube delante de ti
function batCast(W, wd, pw) {
  const f = fwd(),
    c = newCloud(P.x + f[0] * 1.6, P.y + 1.7, P.z + f[2] * 1.6);
  c.t = G.time + BAT_T;
  c.dmg = wDmg(W) * pw;
  c.bite = 0.3;
  c.i = G.batI = ((G.batI | 0) + 1) % 99;
  G.bats.push(c);
  sfx("summon");
  flashL(P.x + f[0], P.y + 1.5, P.z + f[2], BAT_COL, 16);
  burst(c.x, c.y, c.z, 22, BAT_COL, 2.4, 0.08, 0.5);
  P.atk = { t: 0, dur: 0.4, hd: 9, done: true, alt: P.an % 2 };
}
// mordisco: daño directo al enemigo, sin críticos ni efectos de arma
function batBite(c, e) {
  const dmg =
    c.dmg * S.dmg * (0.9 + Math.random() * 0.2) * (G.batFr > G.time ? 1.25 : 1);
  e.flash = 1;
  G.floats.push({
    x: e.x + (Math.random() - 0.5) * 0.5,
    y: T_h(e) * 0.85,
    z: e.z,
    t: 0,
    s: Math.round(dmg),
    c: "#9fffc0",
  });
  if (G.floats.length > 40) G.floats.shift();
  burst(e.x, T_h(e) * 0.7, e.z, 5, 0xb02020, 1.6, 0.07, 0.4, 4);
  const a = [e.id, +dmg.toFixed(1), 0, 0, 0];
  if (isHost()) hostHit(...a);
  else Net.emit("h", ...a);
}
// aleteo y vuelo de cada murciélago alrededor del centro de su nube
function flap(c, dt, time) {
  c.g.position.set(c.x, c.y, c.z);
  for (const o of c.b) {
    o.a += o.s * dt;
    o.f += dt * 26;
    const r = o.r * (1 + 0.15 * Math.sin(time * 2 + o.f * 0.1));
    o.m.position.set(
      Math.cos(o.a) * r,
      o.h + Math.sin(o.f * 0.23) * 0.12,
      Math.sin(o.a) * r,
    );
    o.m.rotation.y = -o.a + (o.s > 0 ? 0 : Math.PI);
    o.m.userData.w.scale.set(0.35 + 0.65 * Math.abs(Math.sin(o.f)), 1, 1);
  }
  if (Math.random() < dt * 14)
    part(
      c.x + (Math.random() - 0.5) * 1.2,
      c.y + (Math.random() - 0.5) * 0.6,
      c.z + (Math.random() - 0.5) * 1.2,
      0,
      0.2,
      0,
      BAT_COL,
      0.07,
      0.45,
    );
}
function tickBats(dt) {
  const time = G.time,
    fr = G.batFr > time ? 2 : 1;
  for (let i = G.bats.length - 1; i >= 0; i--) {
    const c = G.bats[i];
    if (time > c.t || G.mode !== "play") {
      burst(c.x, c.y, c.z, 16, BAT_COL, 2, 0.06, 0.4);
      freeCloud(c);
      G.bats.splice(i, 1);
      continue;
    }
    // busca al enemigo más cercano a ti (no se alejan más de 10 m); si no hay, vuela a tu lado
    let tg = null,
      bd = BAT_R;
    if (!P.down)
      for (const e of G.en.values()) {
        if (e.st === ST_SPAWN || e.gone || e.hp <= 0) continue;
        const d = Math.hypot(e.x - P.x, e.z - P.z);
        if (d < bd) {
          bd = d;
          tg = e;
        }
      }
    if (tg && G.bats.length > 1) {
      /* reparte: cada nube prefiere un enemigo distinto si hay varios cerca */ const near =
        [...G.en.values()]
          .filter(
            (e) =>
              e.st !== ST_SPAWN &&
              !e.gone &&
              Math.hypot(e.x - P.x, e.z - P.z) < BAT_R,
          )
          .sort(
            (a, b) =>
              Math.hypot(a.x - P.x, a.z - P.z) -
              Math.hypot(b.x - P.x, b.z - P.z),
          );
      if (near.length) tg = near[i % near.length];
    }
    let tx, ty, tz;
    if (tg) {
      tx = tg.x;
      tz = tg.z;
      ty = T_h(tg) * 0.7;
    } else {
      const a = P.yaw + (i - (G.bats.length - 1) / 2) * 0.8;
      /* detrás de ti y por encima, para no tapar la vista */ tx =
        P.x + Math.sin(a) * 2.2;
      tz = P.z + Math.cos(a) * 2.2;
      ty = P.y + 2.8 + Math.sin(time * 1.3 + i) * 0.2;
    }
    const k = 1 - Math.exp(-dt * (tg ? 3.2 : 2.2) * fr);
    c.x += (tx - c.x) * k;
    c.y += (ty - c.y) * k;
    c.z += (tz - c.z) * k;
    c.bite -= dt * fr;
    if (
      tg &&
      c.bite <= 0 &&
      Math.hypot(tg.x - c.x, tg.z - c.z) < ET[tg.t].r * tg.sc + 1.1
    ) {
      c.bite = BAT_BITE;
      batBite(c, tg);
    }
    flap(c, dt, time);
  }
  // nubes de los compañeros: solo se dibujan, siguiendo lo que llega por la red
  const s = 1 - Math.exp(-dt * 10);
  for (const [id, a] of G.allies) {
    const q = Net.peers.get(id),
      bt = q && q.p && Array.isArray(q.p.bt) ? q.p.bt.slice(0, 6) : [];
    let r = RB.get(id);
    if (!r) {
      r = { list: [] };
      RB.set(id, r);
    }
    r.name = a.name;
    while (r.list.length > bt.length) freeCloud(r.list.pop());
    while (r.list.length < bt.length) {
      const p = bt[r.list.length];
      r.list.push(
        newCloud(num(p[0], 0, 9999), num(p[1], -4, 20), num(p[2], 0, 9999)),
      );
    }
    r.list.forEach((c, j) => {
      const p = bt[j];
      c.x = lerp(c.x, num(p[0], 0, 9999), s);
      c.y = lerp(c.y, num(p[1], -4, 20), s);
      c.z = lerp(c.z, num(p[2], 0, 9999), s);
      flap(c, dt, time);
    });
  }
  for (const [id, r] of RB)
    if (!G.allies.has(id)) {
      for (const c of r.list) freeCloud(c);
      RB.delete(id);
    }
}
// nombre encima de las nubes de los demás, en verde
function drawBats() {
  for (const c of G.bats) {
    const p = proj(c.x, c.y + 0.8, c.z);
    if (p)
      txt(
        Math.ceil(c.t - G.time) + " s",
        p[0],
        p[1],
        "#8dffb0",
        FNT(15, 600),
        "center",
      );
  }
  for (const r of RB.values())
    for (const c of r.list) {
      if (Math.hypot(c.x - P.x, c.z - P.z) > 18) continue;
      const p = proj(c.x, c.y + 0.9, c.z);
      if (p)
        txt(
          "Murciélagos de " + r.name,
          p[0],
          p[1],
          "#8dffb0",
          FNT(14, 600),
          "center",
        );
    }
}
// clic derecho: Frenesí
SALT.colonia = {
  n: "Frenesí",
  i: "frenesi",
  c: "#8dffb0",
  mp: 25,
  cd: 9,
  f: () => {
    if (!G.bats.length) return false;
    G.batFr = G.time + 5;
    sfx("summon");
    for (const c of G.bats) burst(c.x, c.y, c.z, 18, BAT_COL, 3, 0.08, 0.5);
    return true;
  },
};
// enganches: la simulación, la presencia en red y la limpieza al cambiar de planta o salir
{
  const tp0 = tickPlayer;
  tickPlayer = function (dt) {
    tp0(dt);
    tickBats(dt);
  };
  const cs0 = charState;
  charState = function () {
    const o = cs0();
    if (G.bats.length)
      o.bt = G.bats.map((c) => [
        Math.round(c.x * 10) / 10,
        Math.round(c.y * 10) / 10,
        Math.round(c.z * 10) / 10,
      ]);
    return o;
  };
  const lf0 = loadFloor;
  loadFloor = function () {
    clearBats();
    return lf0.apply(this, arguments);
  };
  const tt0 = toTitle;
  toTitle = function () {
    clearBats();
    return tt0.apply(this, arguments);
  };
}
