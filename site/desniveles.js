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
  // cada enemigo lleva su nivel (e.gy): sube y baja por la escalera y se dibuja a esa altura
  // los voladores (murciélagos, espectros) no necesitan escalera: vuelan al nivel de quien persiguen
  const fly = (e) => !!(e && e.t !== undefined && ET[e.t] && (ET[e.t].ai === "pounce" || ET[e.t].ether));
  const e0 = tickEnemy;
  tickEnemy = function (e) {
    const r = e0.apply(this, arguments);
    if (G.F) {
      if (fly(e)) {
        const r = G.F.rooms[e.room];
        e.gy = r && r.up && roomOf(P.x, P.z) === e.room ? P.gy || 0 : 0;
      } else e.gy = groundAt(e.x, e.z, e.gy || 0);
      e.gyv = (e.gyv || 0) + (e.gy - (e.gyv || 0)) * 0.3;
      if (e.m && e.m.g) e.m.g.position.y += e.gyv;
    }
    return r;
  };
  // para la IA: cada jugador lleva su nivel (el del suelo que pisa)
  const pl0 = players;
  players = function () {
    const l = pl0.apply(this, arguments);
    for (const p of l) {
      const q = p.id === Net.me ? null : Net.peers.get(p.id);
      p.gy = p.id === Net.me ? P.gy || 0 : q && q.p && Array.isArray(q.p.p) ? groundAt(p.x, p.z, +q.p.p[1] || 0) : 0;
    }
    return l;
  };
  // si el jugador está en otro nivel de la misma sala, el enemigo va a la escalera en lugar de ir a por él
  const stairWp = (U, e, up) => {
    const ax = Math.abs(U.k[0]) > 0 ? 0 : 1,
      cr = 1 - ax,
      c = (U.s[cr] + U.s[cr + 2]) / 2,
      at = (t) => (ax === 0 ? [U.lo[0] + U.k[0] * t, c] : [c, U.lo[1] + U.k[1] * t]);
    if (inRect(U.s, e.x, e.z)) return up ? at(U.len + 1.2) : at(-1.2);
    return up ? at(U.len * 0.55) : at(U.len * 0.45);
  };
  const ai0 = ai;
  ai = function (e, dt, pl) {
    const r = G.F && G.F.rooms[e.room],
      U = r && r.up;
    if (!U || !pl.length || fly(e)) return ai0.apply(this, arguments);
    const el = e.gy || 0,
      pl2 = pl.map((p) => {
        if (roomOf(p.x, p.z) !== e.room || Math.abs((p.gy || 0) - el) < 1.2) return p;
        const w = stairWp(U, e, (p.gy || 0) > el);
        return { ...p, x: w[0], z: w[1], wp: true };
      });
    return ai0.call(this, e, dt, pl2);
  };
  // lo que viene de otro nivel no te alcanza: ni golpes cuerpo a cuerpo ni disparos
  const h0 = hurt;
  hurt = function (d, src) {
    if (src && src.m && src.t !== undefined && !fly(src) && Math.abs((src.gy || 0) - (P.gy || 0)) > 1.2) return false;
    return h0.apply(this, arguments);
  };
  // los disparos sí cruzan niveles: salen a la altura de quien dispara y apuntan a la altura del jugador más cercano
  const fs0 = foeShot;
  foeShot = function (k, x, y, z, vx, vy, vz, dmg) {
    if (G.F) {
      let b = null,
        bd = 9;
      for (const e of G.en.values()) {
        const d = Math.hypot(e.x - x, e.z - z);
        if (d < bd) {
          bd = d;
          b = e;
        }
      }
      const lv = b ? b.gy || 0 : 0;
      y += lv;
      let tp = null,
        td = 1e9;
      for (const p of players()) {
        if (p.down) continue;
        const d = Math.hypot(p.x - x, p.z - z);
        if (d < td) {
          td = d;
          tp = p;
        }
      }
      if (tp && td > 0.5 && Math.abs((tp.gy || 0) - lv) >= 1.2) {
        const hs = Math.hypot(vx, vz) || 1;
        vy = clamp(((tp.gy || 0) + 1 - y) / (td / hs), -hs * 1.5, hs * 1.5);
      }
    }
    return fs0.call(this, k, x, y, z, vx, vy, vz, dmg);
  };
  // la losa de la galería y la escalera paran los proyectiles: no se dispara a través del suelo
  const tp0 = tickProjs;
  tickProjs = function (dt) {
    if (G.F)
      for (const p of G.projs) {
        const id = roomOf(p.x, p.z),
          U = id >= 0 ? G.F.rooms[id].up : null;
        if (!U || p.life <= 0) continue;
        const nx = p.x + p.vx * dt,
          nz = p.z + p.vz * dt,
          y0 = p.y,
          y1 = p.y + (p.vy || 0) * dt,
          lo = U.h - 0.4;
        if (
          inRect(U.p, nx, nz) &&
          ((y0 < lo && y1 >= lo) || (y0 > U.h && y1 <= U.h) || (y0 >= lo && y0 <= U.h))
        )
          p.life = 0;
        else if (inRect(U.s, nx, nz) && y1 < stairH(U, nx, nz)) p.life = 0;
      }
    return tp0.apply(this, arguments);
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
        if (fly(o)) return hit;
        const from = o === P ? P.gy || 0 : o.gy || 0,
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
