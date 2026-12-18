// Trampas. Dónde van lo decide gen.js; aquí se construyen, se mueven y hacen daño.
// Cada jugador comprueba el daño que recibe él; el anfitrión, el de los enemigos.
const PIT_H = 3.6,
  trapDmg = (k) => k * dmMul(threat());
function buildTraps(L, F, G, group, quad, Q, S1, S2, fl) {
  L.tr = [];
  const at = (x, z) => F.pits.has(Math.floor(z / T) * F.W + Math.floor(x / T));
  for (const key of F.pits) {
    const i = key % F.W,
      j = Math.floor(key / F.W),
      x = i * T,
      z = j * T,
      cx = x + T / 2,
      cz = z + T / 2,
      R = rng(key * 7 + 1); // pozo: cuatro paredes que se pierden en la oscuridad y estacas al fondo
    quad(
      Q.floor,
      [x, -PIT_H, z],
      [0, 0, T],
      [T, 0, 0],
      [0, 1, 0],
      [
        [0, 0],
        [0, 1],
        [1, 1],
        [1, 0],
      ],
      [0.16, 0.16, 0.16, 0.16],
    );
    for (const [dx, dy] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ]) {
      if (at(cx + dx * T, cz + dy * T)) continue;
      const o =
          dx < 0
            ? [x, 0, z + T]
            : dx > 0
              ? [x + T, 0, z]
              : dy < 0
                ? [x, 0, z]
                : [x + T, 0, z + T],
        u =
          dx < 0
            ? [0, 0, -T]
            : dx > 0
              ? [0, 0, T]
              : dy < 0
                ? [T, 0, 0]
                : [-T, 0, 0];
      quad(
        Q.wall,
        [o[0], -PIT_H, o[2]],
        u,
        [0, PIT_H, 0],
        [-dx, 0, -dy],
        [
          [0, 0],
          [1, 0],
          [1, 1.2],
          [0, 1.2],
        ],
        [0.06, 0.06, 0.55, 0.55],
      );
      for (let k = 0; k < 4; k++) {
        const a = ((k + 0.5) / 4) * T - T / 2;
        G.box(
          dx ? 0.34 : 0.68,
          0.13,
          dx ? 0.68 : 0.34,
          k % 2 ? S1 : S2,
          cx + (dx * T) / 2 + (dx ? 0 : a),
          0.035,
          cz + (dy * T) / 2 + (dx ? a : 0),
          0,
          R.r(-0.08, 0.08),
          0,
          1,
          1,
          1,
          0.05,
        );
      }
    }
    G.mx("x_pinchos", cx, -PIT_H, cz, (R.i(0, 3) * Math.PI) / 2, 1.05);
    if (R() < 0.7)
      G.mx(
        "costillas",
        cx + R.r(-0.5, 0.5),
        -PIT_H + 0.5,
        cz + R.r(-0.5, 0.5),
        R() * 6,
        0.8,
      );
  }
  for (const t of F.traps) {
    const o = { t, g: null };
    L.tr.push(o);
    if (t.k === "foso") continue;
    const mesh = (g, m = propMat) => {
      const q = new THREE.Mesh(g.build ? g.build() : g, m);
      q.castShadow = true;
      group.add(q);
      return q;
    };
    if (t.k === "losa") {
      o.m = mesh(new Geo().mx("x_losa", 0, 0, 0, 0, 1));
      o.m.scale.y = 0.2;
      o.m.position.set(t.x, -0.01, t.z);
      const wx = t.x + t.a * t.d,
        wz = t.z + t.b * t.d,
        ry = Math.atan2(-t.a, -t.b); // boca de piedra que escupe los dardos
      G.box(1.05, 1.15, 0.22, S2, wx, 1.15, wz, 0, ry, 0, 1, 1, 1, 0.03);
      G.mx("calavera", wx - t.a * 0.1, 0.82, wz - t.b * 0.1, ry, 1.05);
      if (F.out) {
        G.box(
          0.3,
          1.2,
          0.3,
          S1,
          wx + t.a * 0.12,
          0.5,
          wz + t.b * 0.12,
          0,
          ry,
          0,
        );
      }
      for (const s of [-1, 1])
        fl(
          wx - t.a * 0.36 - t.b * s * 0.14,
          1.2,
          wz - t.b * 0.36 + t.a * s * 0.14,
          0.06,
          0xff3010,
        );
    }
    if (t.k === "pendulo") {
      const LN = t.top - 0.55,
        p = (o.m = new THREE.Group()),
        g = new Geo(),
        s = 1.75;
      g.mx("w_hachon", 0, -LN + 0.95 * s, 0, 0, s, null, Math.PI);
      const y0 = -LN + (0.95 + 0.55) * s;
      for (let y = y0; y < -0.05; y += 0.17)
        g.tor(
          0.06,
          0.018,
          TAU,
          IRON,
          0,
          y,
          0,
          0,
          Math.round(y * 6) % 2 ? Math.PI / 2 : 0,
          0,
        );
      g.cyl(0.07, 0.07, 0.5, 8, IRON, 0, 0, 0, Math.PI / 2);
      const q = new THREE.Mesh(g.build(), propMat);
      q.castShadow = true;
      p.add(q);
      p.position.set(t.x, t.top, t.z);
      p.rotation.order = "YXZ";
      p.rotation.y = t.h ? 0 : Math.PI / 2;
      group.add(p);
      o.ln = LN;
      const ax = t.h ? 0 : 1,
        az = t.h ? 1 : 0;
      if (F.out) {
        for (const e of [-1, 1]) {
          G.cyl(
            0.09,
            0.13,
            t.top + 0.3,
            7,
            0x3a2616,
            t.x + ax * e * 1.35,
            t.top / 2,
            t.z + az * e * 1.35,
            0,
            0,
            0,
            1,
            1,
            1,
            0.03,
          );
          for (const b of [-1, 1])
            G.cyl(
              0.05,
              0.06,
              1.7,
              5,
              0x33210f,
              t.x + ax * e * 1.35 + az * b * 0.5,
              0.7,
              t.z + az * e * 1.35 + ax * b * 0.5,
              -ax * b * 0.62,
              0,
              az * b * 0.62,
            );
        }
        G.box(
          t.h ? 0.2 : 3.1,
          0.2,
          t.h ? 3.1 : 0.2,
          0x3a2616,
          t.x,
          t.top + 0.12,
          t.z,
        );
      } else
        G.box(
          t.h ? 0.3 : 0.9,
          0.25,
          t.h ? 0.9 : 0.3,
          IRON,
          t.x,
          t.top + 0.12,
          t.z,
        );
      G.box(
        t.h ? 3.4 : 0.12,
        0.012,
        t.h ? 0.12 : 3.4,
        0x2a0606,
        t.x,
        0.012,
        t.z,
      );
    }
    if (t.k === "fuego") {
      // el fuego puede salir del suelo, del techo o de una pared; la marca quemada del suelo avisa de dónde pega
      const ci = Math.floor(t.x / T),
        cj = Math.floor(t.z / T),
        hc = F.hgt ? F.hgt[cj * F.W + ci] || 0 : 0,
        R2 = rng(hash2(ci * 31 + 7, cj * 17 + (F.f || 1))),
        r = R2();
      t.fv = 0;
      if (!F.out && hc > 2.4 && r < 0.34) {
        t.fv = 1;
        t.ch = hc;
      } else if (r < 0.72) {
        let best = null;
        for (const [dx, dz] of [
          [1, 0],
          [-1, 0],
          [0, 1],
          [0, -1],
        ])
          for (let s = 1; s <= 6; s += 0.5) {
            if (F.cellAt(t.x + dx * s, t.z + dz * s) === -1) {
              if (!best || s < best.s) best = { dx, dz, s };
              break;
            }
          }
        if (best && best.s >= 1.5) {
          t.fv = 2;
          t.wx = t.x + best.dx * (best.s - 0.12);
          t.wz = t.z + best.dz * (best.s - 0.12);
          t.wdx = -best.dx;
          t.wdz = -best.dz;
          t.L = best.s + 2.6;
        }
      }
      if (t.fv === 0) {
        G.mx("x_rejilla", t.x, -0.1, t.z, 0, 0.78);
        G.cyl(0.75, 0.75, 0.03, 12, 0x140606, t.x, 0.0, t.z);
      } else if (t.fv === 1) {
        G.cyl(0.8, 0.8, 0.06, 12, 0x2a2a2e, t.x, t.ch - 0.03, t.z);
        G.cyl(0.55, 0.55, 0.08, 12, 0x140606, t.x, t.ch - 0.06, t.z);
        G.cyl(1.55, 1.55, 0.012, 16, 0x0e0505, t.x, 0.006, t.z);
      } else {
        const ry = Math.atan2(t.wdx, t.wdz),
          mx = t.wx + (t.wdx * t.L) / 2,
          mz = t.wz + (t.wdz * t.L) / 2;
        G.box(
          0.62,
          0.62,
          0.34,
          0x2a2a2e,
          t.wx,
          1.05,
          t.wz,
          0,
          ry,
          0,
          1,
          1,
          1,
          0.03,
        );
        G.cyl(
          0.17,
          0.2,
          0.3,
          8,
          0x140606,
          t.wx + t.wdx * 0.2,
          1.05,
          t.wz + t.wdz * 0.2,
          Math.PI / 2,
          ry,
          0,
        );
        G.box(
          t.wdx ? t.L : 0.9,
          0.012,
          t.wdx ? 0.9 : t.L,
          0x0e0505,
          mx,
          0.006,
          mz,
        );
      }
    }
    if (t.k === "guillotina") {
      const ry = t.dx ? Math.PI / 2 : 0;
      o.ry = ry;
      const g = new Geo().mx("x_marco");
      const b = new Geo().mx("x_hoja", 0, 0, 0, 0, 1, 0xb4c0cc);
      for (const e of [-1, 1]) {
        const X = t.x + (t.dx ? 0 : e * 1.18),
          Z = t.z + (t.dx ? e * 1.18 : 0);
        G.box(0.2, 3.5, 0.2, 0x4a2c16, X, 1.75, Z, 0, 0, 0, 1, 1, 1, 0.03);
        for (const y of [0.3, 1.7, 2.9])
          G.box(0.24, 0.09, 0.24, 0x5c626c, X, y, Z);
        G.box(0.36, 0.22, 0.36, S2, X, 0.08, Z, 0, 0, 0, 1, 1, 1, 0.04);
      }
      const f = mesh(g);
      f.position.set(t.x, 0, t.z);
      f.rotation.y = ry;
      f.scale.set(2.35, 0.95, 1);
      {
        const ng = f.geometry.index ? f.geometry.toNonIndexed() : f.geometry,
          p = ng.attributes.position;
        f.geometry = ng;
        for (let i = 0; i < p.count; i += 3) {
          const c = (k) =>
            (k.call(p, i) + k.call(p, i + 1) + k.call(p, i + 2)) / 3;
          if (Math.abs(c(p.getZ)) > 0.42 || c(p.getY) < 3.3)
            for (let k = 0; k < 3; k++) p.setXYZ(i + k, 0, -9, 0);
        }
      }
      /* fuera la base y el cepo: por aquí se pasa andando */ o.m = mesh(b);
      o.m.rotation.y = ry;
      o.m.scale.set(2.55, 1.7, 3);
      o.m.position.set(t.x, 2.6, t.z);
      G.box(
        t.dx ? 0.16 : 2.4,
        0.012,
        t.dx ? 2.4 : 0.16,
        0x2a0606,
        t.x,
        0.012,
        t.z,
      );
    }
  }
}
function fireTrap(n, net) {
  const o = level.tr[n],
    t = o && o.t;
  if (!t || t.k !== "losa" || G.time < (o.next || 0)) return;
  o.next = G.time + 2.8;
  o.press = G.time;
  o.shots = 10;
  o.sT = 0.22;
  const d = Math.hypot(t.x - P.x, t.z - P.z);
  sfx("clic", d);
  setTimeout(() => sfx("piedra", d + 3), 60);
  if (net) Net.emit("tr", n);
}
const guiK = (t) => {
  const c = (G.time * 1.25 + t.ph) % 3.9;
  return c < 2.1
    ? 0
    : c < 2.4
      ? -0.02 * Math.sin(c * 90)
      : c < 2.52
        ? (c - 2.4) / 0.12
        : c < 3.1
          ? 1
          : 1 - (c - 3.1) / 0.8;
};
function tickTraps(dt) {
  const L = level;
  if (!L || !L.tr) return;
  const host = isHost();
  G.trH = (G.trH || 0) - dt;
  const en = host && G.trH <= 0;
  if (en) G.trH = 0.3;
  P.trCd = Math.max(0, (P.trCd || 0) - dt);
  const foe = (x, z, r, dmg, kx = 0, kz = 0) => {
      if (en)
        for (const e of [...G.en.values()])
          if (
            e.st !== ST_SPAWN &&
            !ET[e.t].boss &&
            Math.hypot(e.x - x, e.z - z) < r + ET[e.t].r * 0.6
          ) {
            hitFx(e, 0, 1);
            hostHit(e.id, dmg, kx, kz, 4);
          }
    },
    me = (dmg, src) => {
      if (P.trCd > 0) return;
      P.trCd = 0.75;
      hurt(dmg, src, true);
    };
  for (const o of L.tr) {
    const t = o.t,
      d = Math.hypot(t.x - P.x, t.z - P.z);
    if (d > 34) continue;
    if (t.k === "losa") {
      const on = d < 0.85 && P.y < 0.12 && P.y > -0.2 && !P.down;
      o.m.position.y = lerp(
        o.m.position.y,
        on || G.time - (o.press || -9) < 0.8 ? -0.1 : -0.01,
        1 - Math.exp(-dt * 18),
      );
      if (on) fireTrap(t.n, true);
      else if (en)
        for (const e of G.en.values())
          if (e.st !== ST_SPAWN && Math.hypot(e.x - t.x, e.z - t.z) < 0.7) {
            fireTrap(t.n, true);
            break;
          }
      if (o.shots) {
        o.sT -= dt;
        if (o.sT <= 0) {
          o.sT = 0.085;
          o.shots--;
          const s = (Math.random() - 0.5) * 1.3,
            wx = t.x + t.a * (t.d - 0.5) - t.b * s,
            wz = t.z + t.b * (t.d - 0.5) + t.a * s;
          addProj({
            own: "foe",
            trap: 1,
            k: "dardo",
            x: wx,
            y: 1.02 + (Math.random() - 0.5) * 0.35,
            z: wz,
            vx: -t.a * 26,
            vy: 0,
            vz: -t.b * 26,
            dmg: trapDmg(9),
            pr: 0.16,
            life: 1.4,
            hit: new Set(),
          });
          sfx("throw", d);
          part(wx, 1.05, wz, -t.a * 3, 0.3, -t.b * 3, 0x8a7a60, 0.14, 0.4);
        }
      }
    } else if (t.k === "pendulo") {
      const w = G.time * t.v * 1.25 + t.ph,
        /* un 25 % más rápido */ a = Math.sin(w) * 1.02;
      o.m.rotation.z = t.h ? a : a;
      const s = Math.sin(a) * o.ln,
        y = t.top - Math.cos(a) * o.ln,
        x = t.x + (t.h ? s : 0),
        z = t.z - (t.h ? 0 : s),
        v = Math.cos(w) * t.v;
      if (Math.abs(a) < 0.12 && !o.wh) {
        o.wh = 1;
        sfx("heavy", d + 2);
      }
      if (Math.abs(a) > 0.5) o.wh = 0;
      if (
        Math.hypot(x - P.x, z - P.z) < 0.95 &&
        y < P.y + 1.75 &&
        y + 0.6 > P.y
      )
        me(trapDmg(21), {
          x: P.x - (t.h ? Math.sign(v) : 0),
          z: P.z + (t.h ? 0 : Math.sign(v)),
        });
      foe(
        x,
        z,
        1,
        trapDmg(20),
        t.h ? Math.sign(v) * 12 : 0,
        t.h ? 0 : -Math.sign(v) * 12,
      );
    } else if (t.k === "fuego") {
      const c = (G.time + t.ph) % 4.2,
        fv = t.fv || 0; // aviso más corto y llamas más largas que antes
      if (c < 0.7) {
        if (Math.random() < dt * 30) {
          if (fv === 1)
            part(
              t.x + (Math.random() - 0.5) * 1.3,
              t.ch - 0.2,
              t.z + (Math.random() - 0.5) * 1.3,
              0,
              -1.2,
              0,
              0xff7a30,
              0.09,
              0.5,
            );
          else if (fv === 2)
            part(
              t.wx + t.wdx * 0.4,
              1.05,
              t.wz + t.wdz * 0.4,
              t.wdx * 1.5,
              0.3,
              t.wdz * 1.5,
              0x8a7a60,
              0.14,
              0.5,
            );
          else
            part(
              t.x + (Math.random() - 0.5) * 1.3,
              0.1,
              t.z + (Math.random() - 0.5) * 1.3,
              0,
              1.4,
              0,
              0xff7a30,
              0.09,
              0.5,
            );
        }
        if (c > 0.1 && c < 0.1 + dt * 1.5) sfx("clic", d);
      } else if (c < 2.75) {
        if (!o.on) {
          o.on = 1;
          sfx("fire", d);
        }
        if (fv === 0) {
          for (let k = 0; k < 8; k++)
            part(
              t.x + (Math.random() - 0.5) * 2,
              0.1 + Math.random() * 0.4,
              t.z + (Math.random() - 0.5) * 2,
              (Math.random() - 0.5) * 0.9,
              4.2 + Math.random() * 2.6,
              (Math.random() - 0.5) * 0.9,
              k % 3 ? 0xff5a18 : 0xffc050,
              0.5 + Math.random() * 0.3,
              0.6,
            );
          if (Math.random() < dt * 9) flashL(t.x, 1.1, t.z, 0xff6a20, 22);
          if (d < 1.85 && P.y < 2.4 && P.y > -0.5)
            me(trapDmg(13), { x: t.x, z: t.z });
          foe(t.x, t.z, 1.8, trapDmg(9));
        } else if (fv === 1) {
          for (let k = 0; k < 8; k++) {
            const vy = 6 + Math.random() * 3;
            part(
              t.x + (Math.random() - 0.5) * 1.6,
              t.ch - 0.15 - Math.random() * 0.3,
              t.z + (Math.random() - 0.5) * 1.6,
              (Math.random() - 0.5) * 0.8,
              -vy,
              (Math.random() - 0.5) * 0.8,
              k % 3 ? 0xff5a18 : 0xffc050,
              0.5 + Math.random() * 0.3,
              (t.ch - 0.1) / vy,
            );
          } /* el chorro siempre llega al suelo, sea cual sea la altura */
          for (let k = 0; k < 3; k++) {
            const a = Math.random() * 6.283,
              s = 1.6 + Math.random() * 1.6;
            part(
              t.x + Math.cos(a) * 0.4,
              0.12,
              t.z + Math.sin(a) * 0.4,
              Math.cos(a) * s,
              0.5 + Math.random() * 0.6,
              Math.sin(a) * s,
              k % 2 ? 0xff5a18 : 0xffc050,
              0.45 + Math.random() * 0.2,
              0.45,
            );
          } /* salpica al tocar el suelo */
          if (Math.random() < dt * 9) {
            flashL(t.x, t.ch * 0.5, t.z, 0xff6a20, 20);
            flashL(t.x, 0.4, t.z, 0xff5a18, 14);
          }
          if (d < 1.75 && P.y < t.ch && P.y > -0.5)
            me(trapDmg(13), { x: t.x, z: t.z });
          foe(t.x, t.z, 1.7, trapDmg(9));
        } else {
          for (let k = 0; k < 8; k++) {
            const sp = 8 + Math.random() * 4,
              j = (Math.random() - 0.5) * 1.9;
            part(
              t.wx + t.wdx * 0.35,
              1.05 + (Math.random() - 0.5) * 0.3,
              t.wz + t.wdz * 0.35,
              t.wdx * sp - t.wdz * j,
              (Math.random() - 0.3) * 1.2,
              t.wdz * sp + t.wdx * j,
              k % 3 ? 0xff5a18 : 0xffc050,
              0.4 + Math.random() * 0.25,
              (t.L / sp) * 1.1,
            );
          }
          if (Math.random() < dt * 9)
            flashL(
              t.wx + (t.wdx * t.L) / 2,
              1.1,
              t.wz + (t.wdz * t.L) / 2,
              0xff6a20,
              18,
            );
          const ax = P.x - t.wx,
            az = P.z - t.wz,
            al = ax * t.wdx + az * t.wdz,
            pp = Math.abs(ax * t.wdz - az * t.wdx);
          if (al > 0 && al < t.L && pp < 1.1 && P.y < 2.4 && P.y > -0.5)
            me(trapDmg(13), { x: P.x - t.wdx, z: P.z - t.wdz });
          for (let s = 0.8; s < t.L; s += 1.2)
            foe(t.wx + t.wdx * s, t.wz + t.wdz * s, 1.05, trapDmg(9));
        }
      } else o.on = 0;
    } else if (t.k === "guillotina") {
      const k = guiK(t),
        f = clamp(k, 0, 1);
      o.m.position.y =
        lerp(2.35, 0.02, f * f * (f === 1 ? 1 : 1)) + (k < 0 ? k : 0);
      const c = (G.time * 1.25 + t.ph) % 3.9;
      if (c > 2.4 && c < 2.62) {
        if (!o.on) {
          o.on = 1;
          sfx("sierra", d);
          setTimeout(() => sfx("hierro", d), 110);
          if (d < 8) G.shake = Math.max(G.shake, 0.25);
          burst(t.x, 0.1, t.z, 10, 0x8a7a60, 3, 0.09, 0.5, 8, 1);
        }
        const al = t.dx ? P.x - t.x : P.z - t.z,
          sd = t.dx ? P.z - t.z : P.x - t.x;
        if (Math.abs(al) < 0.62 && Math.abs(sd) < 1.5 && P.y < 2)
          me(trapDmg(30), { x: t.x, z: t.z });
      } else o.on = 0;
    }
  }
  if (en)
    for (const r of G.F.rooms)
      if (bit(G.active, r.id))
        for (const q of r.spikes)
          if (spikeK(q) > 0.7) foe(q.x, q.z, 1.1, trapDmg(9));
}
// ---- caer en un foso: duele y vuelves al último sitio firme
function overPit() {
  return (
    G.F.pits.size > 0 &&
    P.dash <= 0 &&
    !P.leap &&
    G.F.pitAt(P.x, P.z) &&
    [
      [0.3, 0],
      [-0.3, 0],
      [0, 0.3],
      [0, -0.3],
    ].every(([a, b]) => G.F.pitAt(P.x + a, P.z + b))
  );
}
function pitFall() {
  const F = G.F,
    id = F.cellAt(P.x, P.z);
  let s = P.safe;
  if (!s || F.cellAt(s.x, s.z) !== id) {
    let bd = 1e9;
    s = F.start;
    for (let j = 0; j < F.H; j++)
      for (let i = 0; i < F.W; i++) {
        const x = (i + 0.5) * T,
          z = (j + 0.5) * T,
          d = Math.hypot(x - P.x, z - P.z);
        if (
          F.at(i, j) === id &&
          !F.pits.has(j * F.W + i) &&
          d < bd &&
          !(
            id >= 0 &&
            F.rooms[id] &&
            F.rooms[id].cols.some(
              (c) => Math.hypot(c.x - x, c.z - z) < c.r + 0.5,
            )
          )
        ) {
          bd = d;
          s = { x, z };
        }
      }
  }
  P.x = s.x;
  P.z = s.z;
  P.y = 0;
  P.vy = P.vx = P.vz = 0;
  P.inv = 0;
  GFX.fade = 0;
  sfx("land");
  sfx("gib");
  G.shake = 0.7;
  hurt((S.hp * 0.2) / Math.max(0.3, S.red), null, true);
  P.inv = Math.max(P.inv, 1);
  msg("Has caído a un foso", "#ff8a6a");
}
Object.assign(SMAP, {
  clic: [["x_clic"], 0.9, 0.8],
  piedra: [["x_piedra"], 0.8, 1],
  sierra: [["x_sierra"], 0.8, 0.8],
  hierro: [["x_hierro"], 0.9, 0.75],
  cuervo: [["x_cuervo", "x_cuervos"], 0.5, 0.9],
  lobo: [["x_lobo"], 0.5, 0.7],
});
Object.assign(SFX, {
  clic: SFX.pick,
  piedra: SFX.gate,
  sierra: SFX.heavy,
  hierro: SFX.block,
  cuervo: () => {},
  lobo: () => {},
});
PK.dardo = { c: 0xff9a50, g: 0.16 };
