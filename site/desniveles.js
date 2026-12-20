// ---- Segunda planta: en algunas salas de combate hay una galería pegada a una pared, a 2,7 m, con una escalera al lado.
// La sala guarda r.up = { h, n, len, p: galería [x0,z0,x1,z1], s: escalera [x0,z0,x1,z1], k: dirección en la que sube, lo: punto bajo }.
// El jugador sube y baja solo; P.y sigue siendo la altura sobre el suelo en el que pisa, así que saltos, trampas y daño
// funcionan igual. P.gy es la altura de ese suelo y P.sv suaviza cada escalón. Debajo de la galería se puede pasar.
// Los enemigos se quedan en el suelo de abajo (solo cambia a qué altura se dibujan).
const inRect = (b, x, z) => x >= b[0] && x <= b[2] && z >= b[1] && z <= b[3];
function stairH(U, x, z) {
  const t = (x - U.lo[0]) * U.k[0] + (z - U.lo[1]) * U.k[1],
    k = Math.min(U.n, Math.max(1, Math.floor(t / (U.len / U.n)) + 1));
  return (U.h * k) / U.n;
}
// altura del suelo en (x,z) para quien está a la altura «from»: sube hasta medio metro, no más
function groundAt(x, z, from = 0) {
  if (!G.F) return 0;
  const id = roomOf(x, z),
    U = id >= 0 ? G.F.rooms[id].up : null;
  if (!U) return 0;
  let h = 0;
  if (inRect(U.p, x, z) && U.h <= from + 0.55) h = U.h;
  if (inRect(U.s, x, z)) {
    const s = stairH(U, x, z);
    if (s <= from + 0.55 && s > h) h = s;
  }
  return h;
}
// ¿está (x,z) sobre la zona de la galería o la escalera? (los enemigos no aparecen ahí)
function onUpper(r, x, z) {
  return !!(r && r.up && (inRect(r.up.p, x, z) || inRect(r.up.s, x, z)));
}
// se llama justo antes de aplicar la gravedad
function groundStep(dt) {
  const g0 = P.gy || 0,
    g2 = groundAt(P.x, P.z, g0);
  P.sv = (P.sv || 0) * Math.exp(-dt * 12);
  if (g2 === g0) return;
  const d = g2 - g0;
  P.gy = g2;
  if (d > 0) {
    // escalón hacia arriba: la cámara sube suave
    P.sv -= d;
    P.y = Math.max(0, P.y - d);
  } else P.y -= d; // sales del borde o bajas un escalón: caes hasta el suelo de abajo
}
// la galería y la escalera se dibujan al construir la planta
{
  const b0 = buildLevel;
  buildLevel = function (F) {
    const L = b0.apply(this, arguments);
    if (F && F.rooms) {
      const st = new THREE.Color(...BIOMES[F.biome].stone.map((v) => v / 255)).convertSRGBToLinear(),
        top = new THREE.MeshLambertMaterial({ color: st.clone().multiplyScalar(0.8), flatShading: true }),
        side = new THREE.MeshLambertMaterial({ color: st.clone().multiplyScalar(0.62), flatShading: true }),
        wood = new THREE.MeshLambertMaterial({ color: 0x4a3322, flatShading: true }),
        box = (b, y0, y1, mat) => {
          const m = new THREE.Mesh(new THREE.BoxGeometry(b[2] - b[0], y1 - y0, b[3] - b[1]), mat);
          m.position.set((b[0] + b[2]) / 2, (y0 + y1) / 2, (b[1] + b[3]) / 2);
          L.group.add(m);
          return m;
        };
      for (const r of F.rooms) {
        const U = r.up;
        if (!U) continue;
        // losa de la galería, con grosor, y pilares por el lado abierto
        box(U.p, U.h - 0.4, U.h, [side, side, top, side, side, side]);
        const open = U.side < 2 ? "z" : "x",
          inner = U.side === 0 ? U.p[3] : U.side === 1 ? U.p[1] : U.side === 2 ? U.p[0] : U.p[2],
          a0 = open === "z" ? U.p[0] : U.p[1],
          a1 = open === "z" ? U.p[2] : U.p[3],
          n = Math.max(2, Math.round((a1 - a0) / 2.6));
        for (let i = 0; i <= n; i++) {
          const a = a0 + 0.35 + ((a1 - a0 - 0.7) * i) / n,
            pb = open === "z" ? [a - 0.25, inner - 0.5, a + 0.25, inner - 0.0] : [inner - 0.5, a - 0.25, inner, a + 0.25];
          box(pb, 0, U.h - 0.4, side);
          // barandilla: poste y travesaño sobre el borde abierto
          const rb = open === "z" ? [a - 0.06, inner - 0.15, a + 0.06, inner - 0.03] : [inner - 0.15, a - 0.06, inner - 0.03, a + 0.06];
          box(rb, U.h, U.h + 1.0, wood);
        }
        const rail = open === "z" ? [a0, inner - 0.15, a1, inner - 0.03] : [inner - 0.15, a0, inner - 0.03, a1];
        box(rail, U.h + 0.95, U.h + 1.05, wood);
        // los escalones: cada uno es un bloque desde el suelo
        const sl = U.len / U.n,
          ax = Math.abs(U.k[0]) > 0 ? 0 : 1; // eje en el que sube la escalera
        for (let q = 1; q <= U.n; q++) {
          const t0 = (q - 1) * sl,
            t1 = q * sl,
            c0 = U.lo[ax] + U.k[ax] * t0,
            c1 = U.lo[ax] + U.k[ax] * t1,
            b = ax === 0
              ? [Math.min(c0, c1), U.s[1], Math.max(c0, c1), U.s[3]]
              : [U.s[0], Math.min(c0, c1), U.s[2], Math.max(c0, c1)];
          box(b, 0, (U.h * q) / U.n, [side, side, top, side, side, side]);
        }
        // una antorcha sobre la galería, para que se vea desde abajo
        L.torches.push({ x: (U.p[0] + U.p[2]) / 2, y: U.h + 2.4, z: (U.p[1] + U.p[3]) / 2, room: r.id, pw: 0.8 });
      }
    }
    return L;
  };
  // al cambiar de planta empiezas en el suelo
  const l0 = loadFloor;
  loadFloor = function () {
    const r = l0.apply(this, arguments);
    if (P) P.gy = P.sv = 0;
    return r;
  };
  // los enemigos se dibujan a la altura del suelo que pisan
  const e0 = tickEnemy;
  tickEnemy = function (e) {
    const r = e0.apply(this, arguments);
    if (e.m && e.m.g && G.F) e.m.g.position.y += groundAt(e.x, e.z, 0);
    return r;
  };
  // la escalera es maciza por debajo: desde el suelo no se entra más allá del primer escalón
  const sl0 = slide;
  slide = function (o, dx, dz) {
    const x0 = o.x,
      z0 = o.z,
      hit = sl0.apply(this, arguments);
    if (G.F && arguments[5] !== true) {
      const id = roomOf(o.x, o.z),
        U = id >= 0 ? G.F.rooms[id].up : null;
      if (U) {
        const from = o === P ? P.gy || 0 : 0,
          bad = (x, z) => inRect(U.s, x, z) && stairH(U, x, z) > from + 0.55;
        if (bad(o.x, o.z)) {
          if (!bad(o.x, z0)) o.z = z0;
          else if (!bad(x0, o.z)) o.x = x0;
          else {
            o.x = x0;
            o.z = z0;
          }
          return true;
        }
      }
    }
    return hit;
  };
  // los enemigos no aparecen sobre la galería ni la escalera
  const sp0 = spawnPos;
  spawnPos = function (r, pl) {
    let p = sp0.apply(this, arguments);
    for (let i = 0; i < 40 && p && onUpper(r, p[0], p[1]); i++) p = sp0.apply(this, arguments);
    return p;
  };
}
