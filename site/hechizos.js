// Aspecto de los hechizos con el atlas de partículas de Kenney (CC0): estela y halo de cada proyectil,
// destello en la mano al lanzar, impacto propio de cada escuela y chispas a lo largo de los haces.
const SPF = {
  fuego: {
    c: 0xff5a14,
    c2: 0xffc060,
    tr: ["flame_02", "fire_01"],
    sm: 0x3a2418,
    halo: 1.1,
  },
  hielo: { c: 0x9fe8ff, c2: 0xe8fbff, tr: ["spark_05", "star_04"], halo: 0.9 },
  baculo: {
    c: 0xd040ff,
    c2: 0xffb0ff,
    tr: ["magic_02", "star_06"],
    sm: 0x2a1238,
    halo: 1.6,
  },
  calaveras: {
    c: 0x7dff5a,
    c2: 0xd8ffc0,
    tr: ["smoke_08", "light_02"],
    sm: 0x16301a,
    halo: 1.1,
  },
  hueso: { c: 0xd8c0ff, c2: 0xffffff, tr: ["trace_03"], halo: 0.6 },
  grimorio: { c: 0xe8dcb0, c2: 0xffffff, tr: ["spark_01"], halo: 0.35 },
  luz: { c: 0x6dff8a, c2: 0xe8ffe0, tr: ["light_02", "star_06"], halo: 0.9 },
  orbe: { c: 0xff2248, c2: 0xffa0b0, tr: ["light_02"], halo: 0.8 },
  alma: { c: 0xa050ff, c2: 0xe0c0ff, tr: ["smoke_08"], halo: 0.8 },
};
// cada fotograma de vida del proyectil
function spellTrail(p, dt) {
  const f = SPF[p.k];
  if (!f) return;
  p.age = (p.age || 0) + dt;
  p.fxT = (p.fxT || 0) - dt;
  if (p.fxT > 0 || p.age < 0.07) return;
  p.fxT = 0.035; /* no tapar la vista justo al salir de la mano */
  const v = Math.hypot(p.vx, p.vy, p.vz) || 1,
    bx = p.x - (p.vx / v) * 0.25,
    by = p.y - (p.vy / v) * 0.25,
    bz = p.z - (p.vz / v) * 0.25;
  fx("light_02", p.x, p.y, p.z, {
    s: f.halo,
    s1: f.halo * 0.7,
    life: 0.09,
    c: f.c2,
    a: 0.8,
  }); // halo brillante en la cabeza
  fx(f.tr[(Math.random() * f.tr.length) | 0], bx, by, bz, {
    s: f.halo * 0.7,
    s1: f.halo * 0.15,
    life: 0.32,
    c: f.c,
    a: 0.85,
    vr: rnd(-4, 4),
    vy: p.k === "fuego" ? 0.8 : 0,
  });
  if (f.sm && Math.random() < 0.5)
    fx("smoke_07", bx, by, bz, {
      s: f.halo * 0.4,
      s1: f.halo * 1.1,
      life: 0.6,
      c: f.sm,
      add: false,
      a: 0.4,
      vy: 0.4,
    });
}
// al lanzar: destello en la mano
function spellCast(p) {
  const f = SPF[p.k];
  if (!f || p.own === "foe") return;
  fx("flare_01", p.x, p.y, p.z, {
    s: f.halo * 0.3,
    s1: f.halo * 0.55,
    life: 0.1,
    c: f.c2,
    a: 0.6,
  });
}
// al chocar: cada escuela su golpe
function spellHit(p) {
  const f = SPF[p.k];
  if (!f) return;
  const { x, y, z } = p;
  if (p.k === "fuego") {
    fx("fire_01", x, y, z, { s: 1.4, s1: 2.6, life: 0.35, c: 0xff7a20 });
    for (let i = 0; i < 4; i++)
      fx(
        "flame_02",
        x + rnd(-0.6, 0.6),
        y + rnd(-0.2, 0.3),
        z + rnd(-0.6, 0.6),
        { s: 0.8, s1: 0.2, life: 0.5, c: 0xff5a14, vy: rnd(1, 2) },
      );
    fx("scorch_02", x, 0.06, z, {
      flat: true,
      s: 1.6,
      s1: 2.2,
      life: 1.6,
      c: 0x1a0c06,
      add: false,
      a: 0.6,
      fin: 0.2,
    });
    fx("smoke_10", x, y + 0.3, z, {
      s: 1,
      s1: 2.6,
      life: 1,
      c: 0x2a2018,
      add: false,
      a: 0.5,
      vy: 0.8,
    });
  } else if (p.k === "hielo") {
    fx("star_08", x, y, z, { s: 0.8, s1: 1.8, life: 0.22, c: 0xbff4ff });
    for (let i = 0; i < 6; i++)
      fx("spark_05", x, y, z, {
        s: 0.35,
        s1: 0.1,
        life: 0.45,
        c: 0xe8fbff,
        vx: rnd(-3, 3),
        vy: rnd(0, 3),
        vz: rnd(-3, 3),
        g: 9,
      });
    fx("circle_05", x, 0.08, z, {
      flat: true,
      s: 0.4,
      s1: 1.4,
      life: 0.5,
      c: 0x9fe8ff,
      fin: 0.3,
      a: 0.7,
    });
  } else if (p.k === "baculo") {
    fx("magic_03", x, y, z, { s: 1.8, s1: 4.2, life: 0.45, c: 0xd040ff });
    fx("circle_03", x, 0.1, z, {
      flat: true,
      s: 0.8,
      s1: 6,
      life: 0.5,
      c: 0xff90ff,
      fin: 0.3,
    });
    for (let i = 0; i < 5; i++)
      fx("star_06", x + rnd(-1, 1), y + rnd(0, 1), z + rnd(-1, 1), {
        s: 0.6,
        s1: 0.1,
        life: 0.6,
        c: 0xffb0ff,
        vy: rnd(0.5, 1.5),
      });
  } else if (p.k === "calaveras") {
    fx("smoke_10", x, y, z, { s: 1, s1: 2.2, life: 0.55, c: 0x7dff5a, a: 0.7 });
    fx("magic_02", x, y, z, { s: 0.8, s1: 1.8, life: 0.3, c: 0xb8ff90 });
  } else fx("star_04", x, y, z, { s: 0.6, s1: 1.2, life: 0.15, c: f.c2 });
}
// haces: chispas que recorren el rayo y un brillo donde toca
function beamFx(k, a, b) {
  const c =
      k === "luz"
        ? 0x7dff9a
        : k === "drenar"
          ? 0xc070ff
          : k === "rayo"
            ? 0x9ec8ff
            : 0xc070ff,
    n = k === "rayo" ? 2 : 3;
  for (let i = 0; i < n; i++) {
    const t = Math.random();
    fx(
      k === "rayo" ? "spark_05" : k === "drenar" ? "smoke_08" : "light_02",
      a[0] + (b[0] - a[0]) * t,
      a[1] + (b[1] - a[1]) * t,
      a[2] + (b[2] - a[2]) * t,
      {
        s: k === "rayo" ? 0.5 : 0.45,
        s1: 0.1,
        life: 0.3,
        c,
        vy: k === "luz" ? rnd(0.4, 1) : 0,
        a: 0.85,
      },
    );
  }
  fx(k === "rayo" ? "flare_01" : "light_02", b[0], b[1], b[2], {
    s: k === "rayo" ? 1.2 : 0.9,
    s1: 0.5,
    life: k === "rayo" ? 0.12 : 0.18,
    c,
    a: 0.9,
  });
  if (k === "drenar" && Math.random() < 0.5) {
    const t = rnd(0.2, 0.8);
    fx(
      "light_02",
      a[0] + (b[0] - a[0]) * t,
      a[1] + (b[1] - a[1]) * t,
      a[2] + (b[2] - a[2]) * t,
      {
        s: 0.35,
        s1: 0.1,
        life: 0.4,
        c: 0xff5070,
        vx: (a[0] - b[0]) * 1.6,
        vy: (a[1] - b[1]) * 1.6,
        vz: (a[2] - b[2]) * 1.6,
      },
    );
  }
}
