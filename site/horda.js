// Modo Horda: un mapa grande al aire libre (ríos, puentes, montañas, ruinas y trampas), oleadas que llegan
// de todas partes, almas que se recogen al acabar cada oleada y un jefe cada cinco oleadas.
const HZ_N = 20,
  HZ_BIO = [3, 4, 5],
  HZ_JEFE = { 5: "sepulturero", 10: "novia", 15: "arbol", 20: "rey" };
const MODOS = [
  { n: "Vigilia", d: "Bajas planta a planta, sala a sala." },
  {
    n: "Horda",
    d: "Versión alpha: un mapa abierto, veinte oleadas y cuatro jefes. Aún está en pruebas y no es la prioridad del juego ahora mismo.",
  },
];
const hzFloor = (w) => Math.min(12, 1 + Math.floor((w - 1) / 2)),
  hzNew = (w) => ({ w: w || 1, s: 0, t: 14, left: 0, sp: 0, boss: false });
const HZ_NAMES = [
  "Llanura de las Ánimas en Pena",
  "Vega del Río de Sangre",
  "Campo de los Mil Cirios Apagados",
  "Valle de la Guardia Muerta",
  "Páramo de los Ahorcados",
  "Llano de las Fosas Abiertas",
  "Ribera de los Ahogados",
  "Tierra que Grita",
];

function genHorde(seed, f) {
  const R = rng(hash2(seed ^ 0x6a09e, 77)),
    W = 52,
    H = 52,
    bio = HZ_BIO[seed % 3],
    BM = BIOMES[bio],
    D = [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ];
  const grid = new Int16Array(W * H),
    hgt = new Float32Array(W * H).fill(9),
    wet = new Set(),
    ruin = new Set(),
    brK = new Set();
  const at = (i, j) =>
      i < 0 || j < 0 || i >= W || j >= H ? -1 : grid[j * W + i],
    K = (i, j) => j * W + i,
    inMap = (i, j) => i >= 0 && j >= 0 && i < W && j < H;
  // borde irregular: lo cierra el bosque
  const n1 = R() * 9,
    n2 = R() * 9;
  for (let j = 0; j < H; j++)
    for (let i = 0; i < W; i++) {
      const e =
        Math.min(i, j, W - 1 - i, H - 1 - j) +
        Math.sin(i * 0.31 + n1) * 1.3 +
        Math.cos(j * 0.27 + n2) * 1.3;
      if (e < 3.4) grid[K(i, j)] = -1;
    }
  // el río cruza el mapa de punta a punta, serpenteando
  const vert = R() < 0.5,
    cell = (a, b) => (vert ? [a, b] : [b, a]),
    L = vert ? H : W,
    A = vert ? W : H,
    mid = A * (R() < 0.5 ? R.r(0.27, 0.36) : R.r(0.64, 0.73)),
    ph = R() * 6,
    fr = R.r(0.1, 0.15),
    amp = R.r(2.5, 4.5);
  const rv = (b) =>
    mid + Math.sin(b * fr + ph) * amp + Math.sin(b * 0.05 + ph * 2) * 2;
  for (let b = 0; b < L; b++) {
    const lo = Math.floor(Math.min(rv(b), rv(b - 1)) - 1),
      hi = Math.floor(Math.max(rv(b), rv(b - 1)));
    for (let a = lo; a <= hi; a++) {
      const [i, j] = cell(a, b);
      if (inMap(i, j)) {
        grid[K(i, j)] = -1;
        wet.add(K(i, j));
      }
    }
  }
  // puentes de madera: tres pasos sobre el río
  const bridges = [];
  for (const q of [0.24, 0.5, 0.76]) {
    const b = Math.round(L * q + R.r(-3, 3)),
      cs = [];
    for (let a = 0; a < A; a++) {
      const [i, j] = cell(a, b);
      if (wet.has(K(i, j))) cs.push(a);
    }
    if (!cs.length) continue;
    const a0 = Math.min(...cs),
      a1 = Math.max(...cs),
      [i0, j0] = cell(a0 - 1, b),
      [i1, j1] = cell(a1 + 1, b),
      [i2, j2] = cell(a0 - 2, b),
      [i3, j3] = cell(a1 + 2, b);
    if (
      at(i0, j0) === -1 ||
      at(i1, j1) === -1 ||
      at(i2, j2) === -1 ||
      at(i3, j3) === -1
    )
      continue;
    const cells = [];
    for (let a = a0; a <= a1; a++) {
      const [i, j] = cell(a, b);
      grid[K(i, j)] = 0;
      brK.add(K(i, j));
      cells.push([i, j]);
    }
    bridges.push({ cells, dx: vert ? 1 : 0, dy: vert ? 0 : 1 });
  }
  // montañas: macizos de roca que no se pueden cruzar
  const montes = [],
    far = (i, j, d) => {
      for (const k of wet) {
        const x = k % W,
          y = (k / W) | 0;
        if (Math.abs(x - i) < d && Math.abs(y - j) < d) return false;
      }
      return true;
    };
  const cx0 = W / 2,
    cy0 = H / 2;
  for (let t = 0; t < 400 && montes.length < 4; t++) {
    const r = R.r(2.3, 3.8),
      i = R.r(6, W - 7),
      j = R.r(6, H - 7);
    if (
      Math.hypot(i - cx0, j - cy0) < r + 6 ||
      !far(Math.round(i), Math.round(j), r + 3) ||
      montes.some((m) => Math.hypot(m.i - i, m.j - j) < m.r + r + 4)
    )
      continue;
    const s = R() * 9;
    montes.push({ i, j, r, x: i * T, z: j * T });
    for (let y = Math.floor(j - r - 2); y <= j + r + 2; y++)
      for (let x = Math.floor(i - r - 2); x <= i + r + 2; x++) {
        const a = Math.atan2(y - j, x - i),
          rr = r * (1 + 0.22 * Math.sin(a * 3 + s));
        if (
          Math.hypot(x + 0.5 - i, y + 0.5 - j) < rr &&
          inMap(x, y) &&
          !wet.has(K(x, y)) &&
          !brK.has(K(x, y))
        )
          grid[K(x, y)] = -1;
      }
  }
  // ruinas: muros caídos con huecos para entrar
  const ruinas = [],
    clearBox = (x0, y0, w, h, m) => {
      for (let y = y0 - m; y < y0 + h + m; y++)
        for (let x = x0 - m; x < x0 + w + m; x++)
          if (at(x, y) !== 0 || wet.has(K(x, y)) || brK.has(K(x, y)))
            return false;
      return true;
    };
  for (let t = 0; t < 500 && ruinas.length < 5; t++) {
    const w = R.i(4, 6),
      h = R.i(4, 6),
      x0 = R.i(4, W - w - 5),
      y0 = R.i(4, H - h - 5);
    if (
      !clearBox(x0, y0, w, h, 2) ||
      Math.hypot(x0 + w / 2 - cx0, y0 + h / 2 - cy0) < 7 ||
      ruinas.some(
        (q) =>
          Math.abs(q.x0 + q.w / 2 - x0 - w / 2) < (q.w + w) / 2 + 4 &&
          Math.abs(q.y0 + q.h / 2 - y0 - h / 2) < (q.h + h) / 2 + 4,
      )
    )
      continue;
    const edge = [];
    for (let y = y0; y < y0 + h; y++)
      for (let x = x0; x < x0 + w; x++)
        if (x === x0 || y === y0 || x === x0 + w - 1 || y === y0 + h - 1)
          edge.push([x, y]);
    const corner = ([x, y]) =>
      (x === x0 || x === x0 + w - 1) && (y === y0 || y === y0 + h - 1);
    for (const c of edge)
      if (corner(c) || R() > 0.3) {
        grid[K(...c)] = -1;
        ruin.add(K(...c));
      }
    let g = 0;
    for (const c of edge.filter((c) => !corner(c)).sort(() => R() - 0.5)) {
      if (g >= 2) break;
      grid[K(...c)] = 0;
      ruin.delete(K(...c));
      g++;
    }
    ruinas.push({ x0, y0, w, h, x: (x0 + w / 2) * T, z: (y0 + h / 2) * T });
  }
  // salida: cerca del centro, en un claro
  let si = cx0 | 0,
    sj = cy0 | 0;
  for (let d = 0, ok = false; d < 20 && !ok; d++)
    for (let y = (cy0 | 0) - d; y <= (cy0 | 0) + d && !ok; y++)
      for (let x = (cx0 | 0) - d; x <= (cx0 | 0) + d && !ok; x++) {
        let c = true;
        for (let b = -2; b <= 2; b++)
          for (let a = -2; a <= 2; a++) if (at(x + a, y + b) !== 0) c = false;
        if (c) {
          si = x;
          sj = y;
          ok = true;
        }
      }
  // todo lo que no se alcanza desde la salida pasa a ser bosque
  const reach = () => {
    const s = new Set([K(si, sj)]),
      q = [[si, sj]];
    while (q.length) {
      const [i, j] = q.pop();
      for (const [a, b] of D) {
        const k = K(i + a, j + b);
        if (at(i + a, j + b) === 0 && !s.has(k) && !pits.has(k)) {
          s.add(k);
          q.push([i + a, j + b]);
        }
      }
    }
    return s;
  };
  const pits = new Set();
  {
    const s = reach();
    for (let k = 0; k < W * H; k++)
      if (grid[k] === 0 && !s.has(k)) grid[k] = -1;
  }
  const r = {
    id: 0,
    kind: "horda",
    shape: "horda",
    mx: 0,
    my: 0,
    links: [],
    dist: 0,
    x0: 0,
    y0: 0,
    x1: W - 1,
    y1: H - 1,
    ci: si,
    cj: sj,
    x: (si + 0.5) * T,
    z: (sj + 0.5) * T,
    h: 9,
    doors: [],
    cols: [],
    spikes: [],
    traps: [],
    bones: false,
  };
  r.cols.push({
    x: r.x,
    z: r.z,
    r: 1.6,
    t: "altar",
  }); /* el altar de siempre: se usa entre oleadas */
  const nearWet = (i, j, d) => {
    for (let b = -d; b <= d; b++)
      for (let a = -d; a <= d; a++) if (wet.has(K(i + a, j + b))) return true;
    return false;
  };
  // muebles y estatuas con colisión
  for (let t = 0; t < 900 && r.cols.length < 60; t++) {
    const i = R.i(1, W - 2),
      j = R.i(1, H - 2);
    if (
      at(i, j) !== 0 ||
      brK.has(K(i, j)) ||
      nearWet(i, j, 1) ||
      Math.hypot(i - si, j - sj) < 4
    )
      continue;
    const own = R() < 0.85,
      q = own ? R.pick(BM.furn) : null,
      rad = q ? q[1] : 1,
      x = (i + R.r(0.3, 0.7)) * T,
      z = (j + R.r(0.3, 0.7)) * T;
    if (
      ![
        [rad, rad],
        [-rad, rad],
        [rad, -rad],
        [-rad, -rad],
      ].every(
        ([a, b]) => at(Math.floor((x + a) / T), Math.floor((z + b) / T)) === 0,
      ) ||
      r.cols.some((c) => Math.hypot(c.x - x, c.z - z) < c.r + rad + 2.2)
    )
      continue;
    r.cols.push(
      q
        ? { x, z, r: rad, t: "mx", m: q[0], a: R() * TAU }
        : {
            x,
            z,
            r: 1,
            t: R.pick(["statue", "bones", "stakes"]),
            a: (R.i(0, 3) * Math.PI) / 2,
          },
    );
  }
  // antorchas en los extremos de cada puente y a la entrada de las ruinas
  const torches = [];
  for (const b of bridges)
    for (const e of [b.cells[0], b.cells[b.cells.length - 1]]) {
      const s = e === b.cells[0] ? -1 : 1;
      for (const o of [-1, 1])
        torches.push({
          x: (e[0] + 0.5 + b.dx * s * 0.62 + b.dy * o * 0.42) * T,
          y: 2.2,
          z: (e[1] + 0.5 + b.dy * s * 0.62 + b.dx * o * 0.42) * T,
          dx: 0,
          dy: 0,
          room: 0,
        });
    }
  // trampas por el campo: azar aparte, como en las plantas
  const RT = rng(hash2(seed ^ 0x2b9d1, 991)),
    traps = [],
    kinds = [
      "foso",
      "foso",
      "losa",
      "losa",
      "losa",
      "pendulo",
      "fuego",
      "fuego",
    ];
  const free = (i, j, x, z) =>
    at(i, j) === 0 &&
    !brK.has(K(i, j)) &&
    !nearWet(i, j, 1) &&
    Math.hypot(i - si, j - sj) > 6 &&
    !r.cols.some((c) => Math.hypot(c.x - x, c.z - z) < c.r + 1.6) &&
    !traps.some((t) => Math.hypot(t.x - x, t.z - z) < 7);
  for (let g = 0; g < 900 && traps.length < 30; g++) {
    const k = RT.pick(kinds),
      i = RT.i(2, W - 3),
      j = RT.i(2, H - 3),
      x = (i + 0.5) * T,
      z = (j + 0.5) * T;
    if (!free(i, j, x, z)) continue;
    if (k === "foso") {
      if (D.some(([a, b]) => at(i + a, j + b) !== 0)) continue;
      pits.add(K(i, j));
      let n = 0;
      for (let q = 0; q < W * H; q++) if (grid[q] === 0 && !pits.has(q)) n++;
      if (reach().size !== n) {
        pits.delete(K(i, j));
        continue;
      }
      traps.push({ k, x, z, i, j });
      continue;
    }
    if (k === "losa") {
      const s = D.map(([a, b]) => {
        let q = 1;
        while (at(i + a * q, j + b * q) === 0 && q < 9) q++;
        return [a, b, q];
      }).filter(
        (q) =>
          q[2] >= 2 &&
          q[2] < 9 &&
          at(i + q[0] * q[2], j + q[1] * q[2]) === -1 &&
          !wet.has(K(i + q[0] * q[2], j + q[1] * q[2])),
      );
      if (!s.length) continue;
      const [a, b, q] = RT.pick(s);
      traps.push({ k, x, z, a, b, d: q * T - T / 2 - 0.1, cd: 0 });
      continue;
    }
    if (k === "pendulo") {
      const h = RT() < 0.5;
      if (![-1, 1].every((s) => at(i + (h ? s : 0), j + (h ? 0 : s)) === 0))
        continue;
      traps.push({ k, x, z, h, ph: RT.r(0, 6), v: RT.r(1.5, 2.1), top: 4.6 });
      continue;
    }
    traps.push({ k, x, z, ph: RT.r(0, 5) });
  }
  for (const b of bridges)
    if (b.cells.length >= 2 && RT() < 0.75) {
      const [i, j] = b.cells[b.cells.length >> 1];
      traps.push({
        k: "guillotina",
        x: (i + 0.5) * T,
        z: (j + 0.5) * T,
        dx: b.dx,
        dy: b.dy,
        ph: RT.r(0, 4),
      });
    }
  traps.forEach((t, n) => {
    t.n = n;
    t.room = 0;
    r.traps.push(t);
  });
  return {
    f,
    seed,
    W,
    H,
    grid,
    hgt,
    at,
    rooms: [r],
    doors: [],
    corr: [],
    props: [],
    torches,
    boss: false,
    biome: bio,
    exit: 0,
    hz: 1,
    wet,
    ruin,
    brK,
    bridges,
    montes,
    ruinas,
    start: { x: (si + 0.5) * T, z: (sj + 0.5) * T + 4.6, yaw: 0 },
    name: HZ_NAMES[seed % HZ_NAMES.length],
    out: true,
    mut: null,
    traps,
    pits,
    pitAt: (x, z) => pits.has(Math.floor(z / T) * W + Math.floor(x / T)),
    cellAt: (x, z) => at(Math.floor(x / T), Math.floor(z / T)),
  };
}

// ---- dibujo: lecho y agua del río, puentes, muros de las ruinas y montañas
function buildHorde(L, F, G, group, quad, Q, S1, S2, fl, put) {
  if (!F.hz) return;
  const W = F.W,
    B = BIOMES[F.biome],
    WD = 1.25,
    has = (i, j) =>
      i >= 0 && j >= 0 && i < W && j < F.H && F.wet.has(j * W + i),
    wp = [],
    D4 = [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ];
  for (const k of F.wet) {
    const i = k % W,
      j = (k / W) | 0,
      x = i * T,
      z = j * T;
    quad(
      Q.floor,
      [x, -WD, z],
      [0, 0, T],
      [T, 0, 0],
      [0, 1, 0],
      [
        [i, j],
        [i, j + 1],
        [i + 1, j + 1],
        [i + 1, j],
      ].map((q) => [q[0] * 0.5, q[1] * 0.5]),
      [0.22, 0.22, 0.22, 0.22],
    );
    wp.push(x, z);
    for (const [dx, dy] of D4) {
      if (has(i + dx, j + dy)) continue;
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
        Q.floor,
        [o[0], -WD, o[2]],
        u,
        [0, WD, 0],
        [-dx, 0, -dy],
        [
          [0, 0],
          [1, 0],
          [1, 0.5],
          [0, 0.5],
        ],
        [0.18, 0.18, 0.45, 0.45],
      );
    }
  }
  // agua: una sola malla con el mismo material que las cisternas
  const pos = [],
    uv = [];
  for (let n = 0; n < wp.length; n += 2) {
    const x = wp[n],
      z = wp[n + 1];
    pos.push(
      x,
      0,
      z,
      x,
      0,
      z + T,
      x + T,
      0,
      z + T,
      x,
      0,
      z,
      x + T,
      0,
      z + T,
      x + T,
      0,
      z,
    );
    for (const [a, b] of [
      [0, 0],
      [0, 1],
      [1, 1],
      [0, 0],
      [1, 1],
      [1, 0],
    ])
      uv.push((x / T + a) * 0.5, (z / T + b) * 0.5);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.computeVertexNormals();
  const nm = makeTex(
    128,
    (u, v) => [fbm(u, v, 6, 88, 3), 0, 0, 0],
    1.4,
  ).normalMap;
  nm.repeat.set(1, 1);
  L.water = new THREE.Mesh(
    g,
    new THREE.MeshPhongMaterial({
      color: B.snow ? 0x2a4a5c : 0x10302c,
      transparent: true,
      opacity: 0.72,
      shininess: 140,
      specular: 0xcfeee0,
      normalMap: nm,
    }),
  );
  L.water.position.y = -0.42;
  group.add(L.water);
  // puentes: tablones, vigas, postes y barandilla
  const WOOD = 0x5a3a20,
    WOOD2 = 0x46301a;
  for (const b of F.bridges) {
    const n = b.cells.length,
      [i0, j0] = b.cells[0],
      len = (n + 0.5) * T,
      cx = (i0 + 0.5 + (b.dx * (n - 1)) / 2) * T,
      cz = (j0 + 0.5 + (b.dy * (n - 1)) / 2) * T,
      ax = b.dx,
      az = b.dy;
    for (let s = -len / 2 + 0.2; s < len / 2 - 0.1; s += 0.46)
      G.box(
        ax ? 0.42 : 2.9,
        0.12,
        ax ? 2.9 : 0.42,
        ((s * 7) | 0) % 2 ? WOOD : WOOD2,
        cx + ax * s,
        -0.05,
        cz + az * s,
        0,
        0,
        0,
        1,
        1,
        1,
        0.04,
      );
    for (const o of [-1.2, 1.2]) {
      G.box(
        ax ? len : 0.22,
        0.26,
        ax ? 0.22 : len,
        WOOD2,
        cx + az * o,
        -0.28,
        cz + ax * o,
      );
      G.box(
        ax ? len : 0.1,
        0.1,
        ax ? 0.1 : len,
        WOOD,
        cx + az * (o * 1.14),
        1,
        cz + ax * (o * 1.14),
      );
      for (let s = -len / 2; s <= len / 2 + 0.01; s += len / Math.max(2, n * 2))
        G.box(
          0.13,
          1.15,
          0.13,
          WOOD2,
          cx + ax * s + az * o * 1.14,
          0.45,
          cz + az * s + ax * o * 1.14,
        );
    }
    for (let s = -len / 2 + T * 0.6; s < len / 2; s += T)
      G.cyl(0.16, 0.2, 1.6, 7, WOOD2, cx + ax * s, -0.9, cz + az * s);
  }
  // ruinas: bloques de piedra de altura desigual, cascotes y algún brasero
  for (const k of F.ruin) {
    const i = k % W,
      j = (k / W) | 0,
      R = rng(k * 31 + 7),
      cx = (i + 0.5) * T,
      cz = (j + 0.5) * T,
      h = R.r(1.3, 3.8);
    G.box(
      T * 0.96,
      h,
      T * 0.96,
      R() < 0.5 ? S1 : S2,
      cx,
      h / 2,
      cz,
      0,
      R.r(-0.03, 0.03),
      0,
      1,
      1,
      1,
      0.06,
    );
    for (let q = 0; q < 2; q++)
      if (R() < 0.6)
        G.box(
          R.r(0.6, 1.2),
          R.r(0.3, 0.7),
          R.r(0.6, 1.2),
          S2,
          cx + R.r(-0.9, 0.9),
          h + 0.2,
          cz + R.r(-0.9, 0.9),
          R.r(-0.2, 0.2),
          R() * 3,
          R.r(-0.2, 0.2),
          1,
          1,
          1,
          0.05,
        );
    if (R() < 0.35)
      put(
        "escombro",
        cx + R.r(-1.8, 1.8),
        cz + R.r(-1.8, 1.8),
        R() * 6,
        R.r(0.8, 1.1),
      );
  }
  for (const q of F.ruinas) {
    const R = rng(q.x0 * 97 + q.y0);
    for (const [a, b] of [
      [-1, -1],
      [1, 1],
    ]) {
      const x = q.x + a * (q.w / 2 - 1.1) * T * 0.55,
        z = q.z + b * (q.h / 2 - 1.1) * T * 0.55;
      G.cyl(0.32, 0.4, 0.9, 8, IRON, x, 0.45, z);
      fl(x, 1.05, z, 0.9);
      L.torches.push({ x, y: 1.4, z, room: 0, pw: 1.2 });
    }
    if (R() < 0.7) G.mx("cripta", q.x, 0, q.z, (R.i(0, 3) * Math.PI) / 2, 0.9);
  }
  // montañas: picos del pack ocupando cada macizo, con rocas al pie
  for (const m of F.montes) {
    const R = rng(Math.round(m.i * 131 + m.j)),
      hgt = m.r * T * 1.55,
      tint = B.snowm ? 0xc8d4e0 : 0x9a9282;
    G.mx(
      B.snowm ? "m_nieve" : "m_pico" + R.i(1, 3),
      m.x,
      -0.6,
      m.z,
      R() * TAU,
      hgt,
      tint,
    );
    for (let q = 0; q < 2; q++) {
      const a = R() * TAU,
        d = m.r * T * 0.45;
      G.mx(
        "m_pico" + R.i(0, 2),
        m.x + Math.cos(a) * d,
        -0.4,
        m.z + Math.sin(a) * d,
        R() * TAU,
        hgt * R.r(0.45, 0.65),
        tint,
      );
    }
    for (let q = 0; q < 9; q++) {
      const a = (q / 9) * TAU + R() * 0.5,
        d = m.r * T * R.r(0.8, 0.95);
      put(
        R() < 0.5 ? "n_rocaM" : "n_rocaN",
        m.x + Math.cos(a) * d,
        m.z + Math.sin(a) * d,
        R() * 6,
        R.r(0.9, 1.6),
      );
    }
  }
}

// ---- oleadas (las lleva quien abre la sala; los demás las siguen por la red)
function hzSpot(pl, lo, hi) {
  const F = G.F;
  for (let t = 0; t < 40; t++) {
    const p = pl[(Math.random() * pl.length) | 0],
      a = Math.random() * TAU,
      d = lo + Math.random() * (hi - lo),
      x = p.x + Math.sin(a) * d,
      z = p.z + Math.cos(a) * d;
    if (
      [
        [0, 0],
        [0.9, 0.9],
        [-0.9, 0.9],
        [0.9, -0.9],
        [-0.9, -0.9],
      ].every(
        ([u, v]) => F.cellAt(x + u, z + v) === 0 && !F.pitAt(x + u, z + v),
      ) &&
      !F.rooms[0].cols.some((c) => Math.hypot(c.x - x, c.z - z) < c.r + 1) &&
      pl.every((q) => Math.hypot(q.x - x, q.z - z) > lo * 0.8)
    )
      return [x, z];
  }
  return null;
}
function hzSpawn(pl, t, el) {
  const s = hzSpot(pl, ET[t].boss ? 16 : 15, ET[t].boss ? 22 : 26);
  if (!s) return false;
  const e = mkEnemy(
    G.nid++,
    t,
    s[0],
    s[1],
    el || 0,
    ET[t].boss && G.hz.w < 10 ? Math.max(1, threat()) : 0,
  );
  e.room = 0;
  const p = pl[0];
  e.yaw = Math.atan2(p.x - s[0], p.z - s[1]);
  onSt(e);
  return true;
}
function hzStart() {
  const H = G.hz,
    np = nPlayers();
  G.floor = hzFloor(H.w);
  H.s = 1;
  H.boss = !!HZ_JEFE[H.w];
  H.left = Math.round(
    (6 + H.w * 3.3) * grpK().cnt * DIFS[G.dif].b * (H.boss ? 0.3 : 1),
  );
  H.sp = 1;
  if (H.boss) {
    const t = ET.findIndex((q) => q.k === HZ_JEFE[H.w]);
    hzSpawn(
      players().filter((p) => !p.down),
      t,
    );
  }
  hzShow(0);
}
function hzHost(dt) {
  const H = G.hz,
    pl = players().filter((p) => !p.down);
  if (!pl.length || H.s === 3) return;
  if (H.s === 0) {
    H.t -= dt;
    if (H.t <= 0) hzStart();
  } else if (H.s === 1) {
    let n = 0;
    for (const e of G.en.values()) n++;
    H.sp -= dt;
    const cap = Math.min(
      48,
      Math.round(Math.min(30, 7 + H.w * 1.3) * grpK().cap),
    ); // tope para que 4 jugadores no ahoguen el navegador
    if (H.left > 0 && H.sp <= 0 && n < cap) {
      H.sp = Math.max(0.3, 1 - H.w * 0.035);
      const av = ET.map((t, i) => [t, i]).filter(
        ([t]) => !t.boss && t.min <= G.floor,
      );
      for (let k = 1 + ((Math.random() * 3) | 0); k > 0 && H.left > 0; k--) {
        const cheap = av.filter(([t]) => t.cost <= 1.2),
          q =
            Math.random() < 0.6 && cheap.length
              ? cheap[(Math.random() * cheap.length) | 0]
              : av[(Math.random() * av.length) | 0],
          el =
            H.w >= 3 && Math.random() < 0.03 + H.w * 0.006
              ? 1 + ((Math.random() * 4) | 0)
              : 0;
        if (hzSpawn(pl, q[1], el)) H.left--;
      }
    }
    if (H.left <= 0 && n && n <= 4) {
      H.lag = (H.lag || 0) + dt;
      if (H.lag > 18) {
        H.lag = 0;
        for (const e of G.en.values())
          if (pl.every((p) => dist(e, p) > 26)) {
            const s = hzSpot(pl, 12, 18);
            if (s) {
              e.x = e.tx = s[0];
              e.z = e.tz = s[1];
            }
          }
      }
    } else H.lag = 0; /* rezagados: si se quedan lejos, se acercan */
    if (H.left <= 0 && !n) {
      H.q = (H.q || 0) + dt;
      if (H.q > 1.2) {
        H.q = 0;
        H.s = 2;
        H.t = 3.4;
        hzShow(1);
      }
    } else H.q = 0;
  } else if (H.s === 2) {
    H.t -= dt;
    if (H.t <= 0) {
      if (H.w >= HZ_N) {
        H.s = 3;
        hzShow(1);
      } else {
        H.w++;
        H.s = 0;
        H.t = 16;
      }
    }
  }
}
// cambios de estado: los ve igual quien abre la sala y quien se une
function hzShow(old) {
  const H = G.hz;
  if (H.s === 1 && old !== 1) {
    if (H.boss) {
      const t = ET.find((q) => q.k === HZ_JEFE[H.w]);
      banner(
        H.w >= HZ_N ? "Oleada final" : "Oleada " + H.w,
        t.n + ". " + t.lore,
      );
      sfx("roar");
    } else {
      banner(
        "Oleada " + H.w,
        H.w === 1
          ? "Aguanta. Las almas se recogen al final"
          : "Vienen de todas partes",
      );
      sfx("gate");
    }
  }
  if (H.s >= 2 && old === 1) {
    G.gemFly = true;
    P.hp = Math.min(S.hp, P.hp + S.hp * 0.4);
    if (H.boss || H.w % 3 === 0) P.flasks++;
    if (H.boss) G.hzLoot = true;
    msg("Oleada " + H.w + " superada. Las almas vuelven a ti", "#9fe0ff");
    sfx("portal");
  }
  if (H.s === 3 && old !== 3) {
    G.hzWon = G.time + 3.5;
    logEv("horda");
  }
}
function hzSync(a) {
  if (!G.hz || !Array.isArray(a)) return;
  const H = G.hz,
    old = H.s,
    ow = H.w;
  H.w = num(a[0], 1, HZ_N, 1) | 0;
  H.s = num(a[1], 0, 3) | 0;
  H.t = num(a[2], 0, 99);
  H.left = num(a[3], 0, 999) | 0;
  H.boss = !!HZ_JEFE[H.w];
  if (old !== H.s || ow !== H.w) hzShow(ow !== H.w && H.s === 1 ? 0 : old);
}

// ---- almas: caen al morir cada enemigo y vuelan hacia ti al terminar la oleada
const GEMC = [0x4ac8ff, 0x6aff6a, 0xffcc3a, 0xff4ad0],
  gemM = [];
let gemG = null;
function hzGem(v, x, z) {
  if (!gemG) {
    gemG = new THREE.OctahedronGeometry(0.21, 0);
    for (const c of GEMC)
      gemM.push(
        new THREE.MeshBasicMaterial({
          color: new THREE.Color(c).multiplyScalar(2.2),
        }),
      );
  }
  if (G.gems.length > 320) {
    const o = G.gems[(Math.random() * G.gems.length) | 0];
    o.v += v;
    return;
  }
  const k = v > 60 ? 3 : v > 22 ? 2 : v > 8 ? 1 : 0,
    m = new THREE.Mesh(gemG, gemM[k]);
  m.scale.setScalar([1, 1.25, 1.5, 1.9][k]);
  const a = Math.random() * TAU;
  G.gems.push({
    m,
    v,
    x,
    z,
    y: 0.6,
    vx: Math.sin(a) * 1.6,
    vz: Math.cos(a) * 1.6,
    vy: 3,
    sp: 0,
    k,
  });
  m.position.set(x, 0.6, z);
  scene.add(m);
}
function tickGems(dt, time) {
  if (!G.gems.length) {
    if (G.gemFly) G.gemFly = false;
    return;
  }
  const tx = P.x,
    ty = P.y + 1.1,
    tz = P.z;
  let snd = 0;
  for (let i = G.gems.length - 1; i >= 0; i--) {
    const g = G.gems[i];
    if (G.gemFly && !P.down) {
      g.sp = Math.min(34, g.sp + dt * (16 + (i % 7) * 3));
      const dx = tx - g.x,
        dy = ty - g.y,
        dz = tz - g.z,
        d = Math.hypot(dx, dy, dz) || 1,
        m = Math.min(d, g.sp * dt);
      g.x += (dx / d) * m;
      g.y += (dy / d) * m;
      g.z += (dz / d) * m;
      if (d < 0.5 + g.sp * dt) {
        gainXp(g.v);
        snd++;
        part(g.x, g.y, g.z, 0, 1, 0, GEMC[g.k], 0.14, 0.35);
        scene.remove(g.m);
        G.gems.splice(i, 1);
        continue;
      }
    } else {
      g.vy -= 14 * dt;
      g.x += g.vx * dt;
      g.z += g.vz * dt;
      g.y += g.vy * dt;
      g.vx *= Math.exp(-dt * 3);
      g.vz *= Math.exp(-dt * 3);
      if (g.y < 0.35) {
        g.y = 0.35;
        g.vy = 0;
      }
    }
    g.m.position.set(
      g.x,
      g.y + (G.gemFly ? 0 : Math.sin(time * 3 + i) * 0.08),
      g.z,
    );
    g.m.rotation.y += dt * 3;
  }
  if (snd && (G.gemS || 0) < time) {
    G.gemS = time + 0.07;
    sfx("pick");
  }
}
function clearGems() {
  for (const g of G.gems) scene.remove(g.m);
  G.gems = [];
  G.gemFly = false;
}
// cartas al acabar: primero los dones de cada nivel, después el arma del jefe
function hzTick(dt, time) {
  if (!G.hz) return;
  tickGems(dt, time);
  const H = G.hz;
  if (H.s !== 1 && !G.gemFly && !G.cards && !P.down && P.lvQ <= 0 && G.hzLoot) {
    G.hzLoot = false;
    weaponCard(true);
  }
  if (G.hzWon && G.time > G.hzWon) {
    G.hzWon = 0;
    endRun(true);
  }
}
function hzLine() {
  const H = G.hz;
  if (H.s === 0)
    return (
      "Prepárate: " +
      Math.ceil(H.t) +
      " s" +
      (P.lvQ > 0 ? " · elige tus dones" : "")
    );
  if (H.s === 1) {
    let n = 0;
    for (const e of G.en.values()) if (!ET[e.t].boss) n++;
    return (H.boss ? "Jefe en el campo · " : "") + "Quedan " + (H.left + n);
  }
  return H.s === 2 ? "Recogiendo almas" : "Has resistido";
}
