// ---- Segunda planta: en algunas salas de combate hay una galería pegada a una pared, a 2,7 m, con una escalera al lado.
// La sala guarda r.up = { h, n, len, p: galería [x0,z0,x1,z1], s: escalera [x0,z0,x1,z1], k: dirección en la que sube, lo: punto bajo }.
// El jugador sube y baja solo; P.y sigue siendo la altura sobre el suelo en el que pisa, así que saltos, trampas y daño
// funcionan igual. P.gy es la altura de ese suelo y P.sv suaviza cada escalón. Debajo de la galería se puede pasar.
// Los enemigos se quedan en el suelo de abajo (solo cambia a qué altura se dibujan).
// altura del jugador en el mundo (P.y es la altura sobre el suelo que pisa): de aquí salen disparos, rayos y efectos
function PW() {
  return P.y + (P.gy || 0);
}
const inRect = (b, x, z) => x >= b[0] && x <= b[2] && z >= b[1] && z <= b[3];
function stairH(U, x, z) {
  const t = (x - U.lo[0]) * U.k[0] + (z - U.lo[1]) * U.k[1],
    k = Math.min(U.n, Math.max(1, Math.floor(t / (U.len / U.n)) + 1));
  return (U.h * k) / U.n;
}
// altura del suelo en (x,z) para quien está a la altura «from»: sube hasta medio metro, no más
function groundAt(x, z, from = 0, feet = null) {
  if (!G.F) return 0;
  const id = roomOf(x, z),
    U = id >= 0 ? G.F.rooms[id].up : null;
  let h = 0;
  // lo bajo (barriles, cajas, mesas...) se puede pisar: si llegas con los pies por encima, te quedas encima
  if (feet !== null && id >= 0)
    for (const c of G.F.rooms[id].cols)
      if (c.h && c.h < 1.2 && c.h > h && c.h <= feet + 0.3 && Math.hypot(x - c.x, z - c.z) < c.r + 0.15) h = c.h;
  if (!U) return h;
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
    airUp = P.y > 0.05 && P.vy > 0.5; // subiendo en un salto: aún no se aterriza encima de nada
  let g2 = groundAt(P.x, P.z, g0, P.y + g0);
  if (airUp && g2 > g0) g2 = g0;
  P.sv = (P.sv || 0) * Math.exp(-dt * 12);
  if (g2 === g0) return;
  const d = g2 - g0;
  P.gy = g2;
  if (d > 0) {
    // sube a un escalón o aterriza sobre un objeto: la cámara sigue el cambio real de altura de los pies, sin rebote
    const y1 = Math.max(0, P.y - d);
    P.sv -= d + y1 - P.y;
    if (y1 === 0 && P.vy < 0) P.vy = 0;
    P.y = y1;
  } else P.y -= d; // sales del borde o bajas un escalón: caes hasta el suelo de abajo
}
// la galería y la escalera se dibujan al construir la planta, con piezas del paquete KayKit (galeria.js)
const ROCK = 0x7a736a, // tintes para que las piezas claras del paquete casen con la penumbra de las mazmorras
  WOOD = 0x857968;
{
  const b0 = buildLevel;
  buildLevel = function (F) {
    const L = b0.apply(this, arguments);
    if (F && F.rooms)
      for (const r of F.rooms) {
        const U = r.up;
        if (!U) continue;
        const g = new Geo(),
          wa = U.side < 2 ? 0 : 1, // eje de la pared: 0 = x, 1 = z
          cr = 1 - wa,
          cc = (U.p[cr] + U.p[cr + 2]) / 2, // centro de la galería a lo ancho
          at = (a, c) => (wa === 0 ? [a, c] : [c, a]), // (a lo largo de la pared, a lo ancho) → (x, z)
          LP = U.p[wa + 2] - U.p[wa],
          ts = 4.5 / 4, // las losas del paquete miden 4 m
          inner = U.side === 0 ? U.p[3] : U.side === 1 ? U.p[1] : U.side === 2 ? U.p[0] : U.p[2],
          sg = U.side === 0 || U.side === 3 ? -1 : 1, // hacia dentro de la galería desde el borde abierto
          kw = U.k[wa], // la escalera sube hacia +eje (1) o hacia -eje (-1)
          far = kw > 0 ? U.p[wa + 2] : U.p[wa]; // extremo de la galería opuesto a la escalera
        // suelo de madera
        for (let a = U.p[wa] + 2.25; a < U.p[wa + 2]; a += 4.5) {
          const q = at(a, cc);
          g.mx("g_suelo", q[0], U.h - 0.05 * ts, q[1], 0, ts, WOOD);
        }
        // barandilla de piedra en el borde abierto, en el extremo lejano y en el trozo de borde junto a la escalera
        const rot = wa === 0 ? 0 : Math.PI / 2;
        for (let a = U.p[wa] + 2.25; a < U.p[wa + 2]; a += 4.5) {
          const q = at(a, inner + sg * 0.3);
          g.mx("g_valla", q[0], U.h, q[1], rot, ts, ROCK);
        }
        const fe = at(far + (kw > 0 ? -0.3 : 0.3), cc);
        g.mx("g_valla", fe[0], U.h, fe[1], wa === 0 ? Math.PI / 2 : 0, ts, ROCK);
        // junto a la escalera: el trozo de ese borde que no es la boca de la escalera (4,5 − 2,2 = 2,3 m) lleva media barandilla
        {
          const wallC = [U.p[1], U.p[3], U.p[2], U.p[0]][U.side],
            dv = U.side === 0 || U.side === 3 ? 1 : -1,
            ne = kw > 0 ? U.p[wa] + 0.3 : U.p[wa + 2] - 0.3,
            th = wa === 0 ? Math.PI / 2 : 0,
            d = [Math.cos(th), -Math.sin(th)],
            c = at(ne, wallC + dv * (2.2 + 1.15)),
            o = [c[0] - d[0] * 1.15, c[1] - d[1] * 1.15];
          g.mx("g_vallah", o[0], U.h, o[1], th, 1.15, ROCK);
        }
        // pilares de piedra bajo la losa
        for (const a of LP > 6 ? [U.p[wa] + 0.7, (U.p[wa] + U.p[wa + 2]) / 2, U.p[wa + 2] - 0.7] : [U.p[wa] + 0.7, U.p[wa + 2] - 0.7]) {
          const q = at(a, inner + sg * 0.75);
          g.mx("g_pilar", q[0], 0, q[1], 0, (U.h - 0.17) / 4, ROCK);
        }
        // la escalera de madera: sube en la dirección k desde el punto bajo
        const sc = (U.s[cr] + U.s[cr + 2]) / 2,
          sp = wa === 0 ? [U.lo[0], sc] : [sc, U.lo[1]];
        g.mx("g_esc", sp[0] + U.k[0] * U.len, 0, sp[1] + U.k[1] * U.len, Math.atan2(U.k[0], U.k[1]) + Math.PI, 2 / 3, WOOD); // el modelo sube hacia -z: su extremo alto es el origen
        // una antorcha en la pared, sobre la galería, para que se vea desde abajo
        {
          const wallC = [U.p[1], U.p[3], U.p[2], U.p[0]][U.side],
            inw = [[0, 1], [0, -1], [-1, 0], [1, 0]][U.side], // hacia dentro de la sala desde esa pared
            tx = wa === 0 ? (U.p[0] + U.p[2]) / 2 : wallC,
            tz = wa === 0 ? wallC : (U.p[1] + U.p[3]) / 2,
            ty = U.h + 1.75;
          g.mx("v_apared", tx + inw[0] * 0.02, ty, tz + inw[1] * 0.02, Math.atan2(inw[0], inw[1]), 1);
          L.flames.push({ x: tx + inw[0] * 0.15, y: ty + 0.36, z: tz + inw[1] * 0.15, s: 0.4, c: 0xff9a40 });
          L.torches.push({ x: tx + inw[0] * 0.45, y: ty + 0.5, z: tz + inw[1] * 0.45, room: r.id, pw: 0.9 });
        }
        L.group.add(new THREE.Mesh(g.build(), propMat));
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
        // en lo alto de la galería, la barandilla impide salirse por el borde: solo se baja por la escalera
        if ((o === P ? P.gy || 0 : o.gy || 0) >= U.h - 0.1 && !inRect(U.p, o.x, o.z) && !inRect(U.s, o.x, o.z)) {
          const ok = (x, z) => inRect(U.p, x, z) || inRect(U.s, x, z);
          if (ok(o.x, z0)) o.z = z0;
          else if (ok(x0, o.z)) o.x = x0;
          else {
            o.x = x0;
            o.z = z0;
          }
          return true;
        }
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
