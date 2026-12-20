// Primera persona: brazos articulados, cómo se sujeta cada arma y cómo se mueve al atacar.
// Todo en metros y en el espacio de la cámara: x derecha, y arriba, -z delante.
// Una postura es {p, u, e, el}: dónde está la mano, hacia dónde apunta el arma, hacia dónde miran los nudillos (y el filo) y dónde queda el codo.
const _ma = new THREE.Matrix4(),
  _mb = new THREE.Matrix4(),
  _va = new V3(),
  _vb = new V3(),
  _vc = new V3(),
  _q1 = new THREE.Quaternion(),
  _q2 = new THREE.Quaternion(),
  _one = new V3(1, 1, 1);
// orientación a partir de dos direcciones: u = eje del mango, e = nudillos
function qOf(u, e) {
  _va.set(...u).normalize();
  _vb.set(-e[0], -e[1], -e[2]);
  _vb.addScaledVector(_va, -_vb.dot(_va)).normalize();
  _vc.crossVectors(_va, _vb);
  return new THREE.Quaternion().setFromRotationMatrix(
    _ma.makeBasis(_vc, _va, _vb),
  );
}
const K = (p, u, e, el = [0.46, -0.78, -0.22]) => ({ p, q: qOf(u, e), el }),
  mir = (k) => ({
    p: [-k.p[0], k.p[1], k.p[2]],
    q: new THREE.Quaternion(k.q.x, -k.q.y, -k.q.z, k.q.w),
    el: [-k.el[0], k.el[1], k.el[2]],
  });
const mixK = (a, b, t) => ({
  p: a.p.map((v, i) => lerp(v, b.p[i], t)),
  q: a.q.clone().slerp(b.q, t),
  el: a.el.map((v, i) => lerp(v, b.el[i], t)),
});
// recorre una lista [instante, postura] con entradas suaves
function run(tr, t) {
  if (t <= tr[0][0]) return tr[0][1];
  for (let i = 1; i < tr.length; i++)
    if (t < tr[i][0]) {
      let k = (t - tr[i - 1][0]) / (tr[i][0] - tr[i - 1][0]);
      k =
        tr[i][2] === "lin"
          ? k
          : tr[i][2] === "in"
            ? k * k
            : tr[i][2] === "out"
              ? 1 - (1 - k) * (1 - k)
              : k * k * (3 - 2 * k);
      return mixK(tr[i - 1][1], tr[i][1], k);
    }
  return tr[tr.length - 1][1];
}
// ---- reposo
const ST = {
  uno: K(
    [0.29, -0.3, -0.56],
    [-0.2, 0.82, -0.54],
    [-0.5, -0.45, -0.74],
    [0.55, -0.62, 0.02],
  ), // una mano
  hacha: K(
    [0.29, -0.3, -0.56],
    [-0.14, 0.86, -0.5],
    [-0.62, -0.45, -0.64],
    [0.55, -0.62, 0.02],
  ),
  daga: K(
    [0.25, -0.27, -0.54],
    [-0.24, 0.84, -0.48],
    [-0.16, 0.1, -0.98],
    [0.36, -0.38, -0.06],
  ),
  lanza: K(
    [0.27, -0.2, -0.46],
    [-0.13, 0.2, -0.97],
    [-0.95, 0.15, 0],
    [0.54, -0.5, 0],
  ),
  dos: K([0.13, -0.13, -0.6], [-0.26, 0.78, -0.57], [-0.45, -0.45, -0.77]), // dos manos, la derecha arriba
  largo: K([0.3, -0.28, -0.6], [-0.78, 0.42, -0.46], [-0.35, 0.1, -0.93]), // mangos largos, la izquierda arriba
  guadana: K([0.32, -0.27, -0.6], [-0.76, 0.5, -0.42], [-0.2, 0.25, -0.95]),
  vara: K([0.3, -0.2, -0.62], [-0.06, 0.97, -0.2], [-0.3, -0.2, -0.93]),
  mano: K([0.25, -0.23, -0.56], [0.26, 0.5, 0.4], [-0.1, 0.65, -0.75]),
  empuja: K([0.15, -0.11, -0.66], [-0.97, 0.12, 0], [0.05, 0.95, -0.28]),
  libro: K(
    [-0.16, -0.27, -0.5],
    [-0.85, 0.1, -0.5],
    [0.35, 0.35, -0.85],
    [-0.42, -0.56, -0.1],
  ),
  tiro: K(
    [0.29, -0.28, -0.56],
    [-0.1, 0.84, -0.52],
    [-0.5, -0.5, -0.7],
    [0.55, -0.62, 0.02],
  ),
};
// ---- ataques. Los instantes van de 0 a 1; el impacto cae en torno a .4
const cutTo = (r, w, m, f) => [
  [0, r],
  [0.24, w, "out"],
  [0.42, m, "in"],
  [0.6, f, "out"],
  [0.72, f],
  [1, r],
];
function cuts(r, two, long) {
  if (long)
    return [
      cutTo(
        r,
        K([0.42, -0.2, -0.56], [-0.35, 0.88, -0.2], [-0.4, 0.1, -0.9]),
        K([0.2, -0.25, -0.64], [-0.6, 0.5, -0.62], [-0.35, -0.4, -0.85]),
        K(
          [0.02, -0.33, -0.62],
          [-0.95, 0.05, -0.3],
          [-0.1, -0.3, -0.95],
          [0.34, -0.56, -0.06],
        ),
      ),
      cutTo(
        r,
        K([0.12, -0.3, -0.6], [-0.95, 0.28, 0.02], [0.1, 0.2, -0.97]),
        K([0.26, -0.24, -0.66], [-0.3, 0.62, -0.72], [0.2, -0.55, -0.8]),
        K([0.4, -0.26, -0.58], [0.22, 0.8, -0.55], [0.25, -0.4, -0.88]),
      ),
    ];
  const d = two ? [-0.05, 0.03, 0] : [0, 0, 0],
    k = (p, u, e, el) =>
      K(
        p.map((v, i) => v + d[i]),
        u,
        e,
        el,
      );
  return [
    cutTo(
      r,
      k([0.38, 0.04, -0.52], [0.6, 0.78, 0.1], [-0.35, 0.15, -0.92]),
      k([0.12, -0.1, -0.68], [-0.3, 0.72, -0.62], [-0.6, -0.45, -0.66]),
      k(
        [-0.16, -0.25, -0.58],
        [-0.9, 0.12, -0.42],
        [-0.3, -0.4, -0.86],
        [0.3, -0.56, -0.08],
      ),
    ),
    cutTo(
      r,
      k(
        [-0.12, 0.0, -0.52],
        [-0.7, 0.7, 0.1],
        [0.25, 0.1, -0.96],
        [0.25, -0.55, -0.1],
      ),
      k([0.14, -0.1, -0.68], [0.15, 0.74, -0.65], [0.3, -0.6, -0.74]),
      k([0.4, -0.25, -0.57], [0.85, 0.2, -0.48], [0.2, -0.5, -0.84]),
    ),
  ];
}
const chop = (r, two, long) => {
  if (long)
    return cutTo(
      r,
      K([0.36, -0.19, -0.56], [-0.3, 0.92, -0.2], [-0.1, 0.3, -0.95]),
      K([0.24, -0.25, -0.64], [-0.3, 0.6, -0.74], [0, -0.7, -0.7]),
      K([0.22, -0.33, -0.62], [-0.32, 0.14, -0.94], [0, -0.6, -0.8]),
    );
  const x = two ? 0.07 : 0.2;
  return cutTo(
    r,
    K([x + 0.05, 0.14, -0.48], [0.08, 0.8, 0.6], [0, 0.5, -0.85]),
    K([x, -0.02, -0.68], [-0.02, 0.6, -0.8], [0, -0.8, -0.6]),
    K([x, -0.24, -0.64], [-0.05, 0.2, -0.97], [0, -0.75, -0.65]),
  );
};
const thrust = (r, z = 0.34) => {
  const b = { ...r, p: [r.p[0] + 0.05, r.p[1] - 0.01, r.p[2] + 0.12] },
    f = K(
      [0.1, -0.13, r.p[2] - z],
      [-0.03, 0.08, -1],
      [-0.95, 0.3, 0],
      [0.5, -0.5, -0.06],
    );
  return [
    [0, r],
    [0.22, b, "out"],
    [0.4, f, "in"],
    [0.56, f],
    [1, r],
  ];
};
const reap = (r) => {
  const n = (v) => {
      const l = Math.hypot(...v);
      return v.map((x) => x / l);
    },
    k = (p, u, el) => K(p, n(u), [0, -0.86, 0.5], el),
    w = k([0.34, -0.24, -0.36], [0.86, 0.32, -0.3], [0.52, -0.55, 0.02]),
    a = k([0.26, -0.32, -0.48], [0.58, 0.28, -0.76], [0.5, -0.6, -0.06]),
    m = k([0.1, -0.36, -0.52], [0, 0.26, -0.97], [0.42, -0.66, -0.12]),
    b = k([-0.08, -0.35, -0.46], [-0.6, 0.26, -0.75], [0.3, -0.7, -0.14]),
    e = k([-0.06, -0.3, -0.44], [-0.8, 0.28, -0.52], [0.24, -0.72, -0.12]);
  return [
    [0, r],
    [0.3, w, "out"],
    [0.4, a, "in"],
    [0.48, m, "lin"],
    [0.56, b, "lin"],
    [0.66, e, "out"],
    [0.78, e],
    [1, r],
  ];
}; /* siega: se carga a la derecha y barre a ras de cintura con la hoja por delante */
const toss2 = (r) => {
  const w = K(
      [0.42, 0.12, -0.32],
      [0.12, 0.62, 0.78],
      [-0.18, 0.9, -0.36],
      [0.44, -0.42, -0.08],
    ),
    f = K(
      [0.16, -0.14, -0.68],
      [-0.1, 0.6, -0.8],
      [-0.3, 0.5, -0.82],
      [0.42, -0.5, -0.36],
    ),
    d = K(
      [0.12, -0.42, -0.56],
      [-0.2, 0.2, -0.96],
      [-0.3, 0.3, -0.9],
      [0.36, -0.72, -0.22],
    );
  return [
    [0, r],
    [0.3, w, "out"],
    [0.44, f, "in"],
    [0.58, d],
    [0.8, d],
    [1, r],
  ];
}; /* hacha por encima del hombro, sale al frente y el brazo acompaña */
const toss = (r) => {
  const w = K([0.33, 0.06, -0.3], [0.1, 0.7, 0.7], [0, 0.6, -0.8]),
    f = K([0.1, -0.12, -0.72], [0, -0.15, -0.98], [0, -0.98, 0.2]),
    d = K([0.3, -0.62, -0.4], [0, 0.6, -0.8], [0, -0.8, -0.6]);
  return [
    [0, r],
    [0.26, w, "out"],
    [0.42, f, "in"],
    [0.55, f],
    [0.74, d],
    [1, r],
  ];
};
const push = (r, f) => [
  [0, r],
  [0.32, f, "out"],
  [0.55, f],
  [1, r],
];
// ---- ficha de cada arma. s: escala. h: altura del agarre. h2: la otra mano. gy: giro del modelo en la mano. k: afina el mango por debajo de y
const R90 = Math.PI / 2,
  HOLD = {
    espada: { r: ST.uno, s: 0.74, h: 0.13, gy: R90 },
    lanza: { r: ST.lanza, s: 0.8, h: 0.05, gy: 0, k: 0.75, y: 1.1, thr: 1 },
    estandarte: {
      r: ST.lanza,
      s: 0.8,
      h: 0.05,
      gy: 0,
      k: 0.75,
      y: 1.1,
      thr: 1,
    },
    maza: { r: ST.hacha, s: 0.74, h: 0.03, gy: R90, k: 0.56, y: 0.2 },
    mandoble: {
      r: ST.dos,
      s: 0.8,
      h: 0.31,
      h2: 0.08,
      gy: R90,
      k: 0.78,
      y: 0.36,
    },
    martillo: {
      r: ST.largo,
      s: 0.72,
      h: -0.36,
      h2: 0.1,
      gy: R90,
      k: 0.56,
      y: 0.5,
      chop: 1,
    },
    dagas: { r: ST.daga, s: 0.66, h: 0.03, gy: R90, stab: 1 },
    hoz: { r: ST.hacha, s: 0.66, h: -0.02, gy: R90, k: 0.5, rod: 0.075 },
    cuchillos: { r: ST.daga, s: 0.76, h: 0, gy: R90, toss: 1, flip: 0.41 },
    disco: { r: ST.daga, s: 0.6, h: 0, gy: R90, toss: 1 },
    hachas: { r: ST.hacha, s: 0.86, h: -0.1, gy: 0.9, gyL: 2.3, tiltL: 0.25 },
    hachon: {
      r: ST.largo,
      s: 0.8,
      h: -0.36,
      h2: 0.08,
      gy: R90 + 1.1,
      k: 0.72,
      y: 0.42,
    },
    ancla: {
      r: ST.largo,
      s: 0.8,
      h: -0.36,
      h2: 0.08,
      gy: R90 + 1.1,
      k: 0.72,
      y: 0.42,
    },
    alfanje: {
      r: ST.dos,
      s: 0.8,
      h: 0.22,
      h2: 0.02,
      gy: R90,
      k: 0.66,
      y: 0.28,
    },
    garrote: {
      r: ST.dos,
      s: 0.66,
      h: 0.3,
      h2: 0.06,
      gy: R90,
      k: 0.36,
      y: 0.5,
      chop: 1,
    },
    arrojadiza: { r: ST.tiro, s: 0.92, h: -0.12, gy: 0.9, toss: 1, solo: 1 },
    guadana: {
      r: ST.guadana,
      s: 0.86,
      h: -0.3,
      h2: 0.14,
      gy: R90 + 1.1,
      k: 0.42,
      rod: 0.08,
    },
    baculo: { r: ST.vara, s: 0.8, h: 0.12, gy: 0.6, k: 0.5, y: 0.42, staff: 1 },
    hueso: { r: ST.vara, s: 0.86, h: 0.1, gy: -0.6, k: 0.5, y: 0.3, staff: 1 },
    colonia: {
      r: ST.vara,
      s: 0.86,
      h: 0.1,
      gy: -0.6,
      k: 0.5,
      y: 0.3,
      staff: 1,
    },
    arco: { s: 0.6, bal: 1 },
    ballesta: { s: 0.66, bal: 1 },
    grimorio: { r: ST.mano, book: 1, s: 0.62 },
  };
// ---- aspecto de los brazos por clase: piel, guante y manga
const LOOKS = [
  { hand: 0x8e98a6, fin: 0xb8c2ce, sleeve: 0x6f7a88, metal: 1 },
  { hand: 0x5a3820, fin: 0xc08a66, sleeve: 0x2c5436 },
  { hand: 0xc8926e, fin: 0xc8926e, sleeve: 0x8e1c1c },
  { hand: 0xb87a54, fin: 0xb87a54, sleeve: 0x7a4a2a, bare: 1 },
  { hand: 0xa8a092, fin: 0xb8b0a0, sleeve: 0x3a2258 },
];
function handGeoFor(pose, left, look) {
  const H = HANDS,
    P = H.poses[pose],
    q = new Int16Array(b64(P.p).buffer),
    f = b64(H.f),
    l = b64(H.l),
    fg = b64(H.fg),
    n = H.n,
    sx = left ? -1 : 1,
    pos = new Float32Array(n * 3),
    col = new Float32Array(n * 3),
    uv = new Float32Array(n * 2),
    si = new Uint16Array(n * 4),
    sw = new Float32Array(n * 4),
    L = LOOKS[look],
    a = new THREE.Color(L.hand),
    b = new THREE.Color(L.fin),
    c = new THREE.Color(L.bare ? L.hand : L.sleeve),
    o = new THREE.Color();
  for (let i = 0; i < n; i++) {
    let x = (q[i * 3] / 32767) * P.s * sx,
      y = (q[i * 3 + 1] / 32767) * P.s,
      z = (q[i * 3 + 2] / 32767) * P.s;
    {
      const t = (z - P.w[2]) / (P.e[2] - P.w[2]);
      if (t > 0) {
        const k = lerp(1, 0.74, clamp(t * 2.5, 0, 1)),
          cx = (P.w[0] + (P.e[0] - P.w[0]) * t) * sx,
          cy = P.w[1] + (P.e[1] - P.w[1]) * t;
        x = cx + (x - cx) * k;
        y = cy + (y - cy) * k;
      }
    }
    pos.set([x, y, z], i * 3);
    uv[i * 2] = (x + z) * 4;
    uv[i * 2 + 1] = y * 4;
    const w = f[i] / 255;
    si[i * 4] = 0;
    si[i * 4 + 1] = 1;
    sw[i * 4] = 1 - w;
    sw[i * 4 + 1] = w;
    o.copy(a).lerp(b, clamp((fg[i] / 255) * 1.2, 0, 1));
    if (w > 0.55) o.lerp(c, clamp((w - 0.8) * 6, 0, 1));
    const v = (l[i] / 255 - 0.82) * 1.6 + 1;
    col.set([o.r * v, o.g * v, o.b * v], i * 3);
  }
  const ix = new Uint16Array(b64(H.i).buffer).slice();
  if (left)
    for (let i = 0; i < ix.length; i += 3) {
      const t = ix[i];
      ix[i] = ix[i + 1];
      ix[i + 1] = t;
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  g.setAttribute("color", new THREE.BufferAttribute(col, 3));
  g.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  g.setAttribute("skinIndex", new THREE.BufferAttribute(si, 4));
  g.setAttribute("skinWeight", new THREE.BufferAttribute(sw, 4));
  g.setIndex(new THREE.BufferAttribute(ix, 1));
  g.computeVertexNormals();
  return g;
}
// manga, guantelete o brazalete: se construye a lo largo del antebrazo (+y hacia el codo)
function sleeveGeo(c) {
  const g = new Geo(),
    lt = (pts, n, col) => g.lathe(pts, n, col),
    ring = (r, y, t, col) => g.tor(r, t, TAU, col, 0, y, 0, R90);
  if (c === 0) {
    lt(
      [
        [0.042, 0.0],
        [0.041, 0.05],
        [0.043, 0.12],
        [0.05, 0.2],
        [0.056, 0.3],
        [0.058, 0.5],
        [0.073, 1.1],
      ],
      14,
      0x9aa6b4,
    );
    lt(
      [
        [0.046, -0.004],
        [0.0455, 0.03],
        [0.042, 0.05],
      ],
      14,
      0xc2ccd8,
    );
    g.tor(0.0465, 0.0045, TAU, 0xd9a33a, 0, -0.002, 0, R90);
    for (const y of [0.1, 0.19])
      g.tor(0.048 + y * 0.03, 0.005, TAU, 0xd9a33a, 0, y, 0, R90);
    for (let k = 0; k < 4; k++)
      g.sph(
        0.005,
        0xe8c060,
        Math.cos(k * 1.57) * 0.044,
        0.07,
        Math.sin(k * 1.57) * 0.044,
      );
    lt(
      [
        [0.06, 0.22],
        [0.07, 0.26],
        [0.075, 0.5],
        [0.094, 1.1],
      ],
      10,
      0x5c1418,
    );
  } else if (c === 1) {
    lt(
      [
        [0.039, -0.004],
        [0.039, 0.03],
        [0.041, 0.1],
        [0.046, 0.17],
      ],
      12,
      0x6a4022,
    );
    for (let k = 0; k < 5; k++) {
      g.tor(
        0.0395 + k * 0.0016,
        0.0035,
        TAU,
        0x3a2212,
        0,
        0.004 + k * 0.035,
        0,
        R90,
      );
    }
    lt(
      [
        [0.05, 0.15],
        [0.056, 0.17],
        [0.06, 0.26],
        [0.072, 0.5],
        [0.09, 1.1],
      ],
      12,
      0x24482e,
    );
    g.tor(0.053, 0.005, TAU, 0xc08a34, 0, 0.155, 0, R90);
  } else if (c === 2) {
    lt(
      [
        [0.049, 0.02],
        [0.047, 0.06],
        [0.052, 0.16],
        [0.06, 0.28],
        [0.064, 0.5],
        [0.106, 1.1],
      ],
      14,
      0x7a1616,
    );
    g.tor(0.049, 0.005, TAU, 0xe0ac3a, 0, 0.022, 0, R90);
    g.tor(0.0485, 0.003, TAU, 0xe0ac3a, 0, 0.055, 0, R90);
    lt(
      [
        [0.039, 0.0],
        [0.041, 0.05],
        [0.046, 0.07],
      ],
      10,
      0x2a1010,
    );
    g.tor(0.039, 0.004, TAU, 0xe8b840, 0, 0.0, 0, R90);
  } else if (c === 3) {
    lt(
      [
        [0.041, 0.03],
        [0.04, 0.06],
        [0.046, 0.15],
        [0.049, 0.17],
      ],
      12,
      0x7a4522,
    );
    for (const y of [0.035, 0.165]) {
      g.tor(0.044 + y * 0.03, 0.007, TAU, 0xc8923a, 0, y, 0, R90);
    }
    const R = rng(7);
    for (let k = 0; k < 46; k++) {
      const a = R() * TAU,
        y = 0.185 + R() * 0.045,
        r = 0.046;
      g.cone(
        0.014,
        0.05,
        4,
        k % 3 ? 0x6a5038 : 0x8a6c4c,
        Math.cos(a) * r,
        y,
        Math.sin(a) * r,
        -Math.sin(a) * 1.9,
        0,
        Math.cos(a) * 1.9,
      );
    }
    for (let k = 0; k < 3; k++)
      g.cone(
        0.008,
        0.035,
        5,
        0xe8dcb8,
        Math.cos(k * 1 + 1) * 0.05,
        0.1,
        Math.sin(k * 1 + 1) * 0.05,
        Math.sin(k + 1) * 1.57,
        0,
        -Math.cos(k + 1) * 1.57,
      );
    lt(
      [
        [0.046, 0.2],
        [0.054, 0.3],
        [0.058, 0.5],
        [0.073, 1.1],
      ],
      12,
      0xb87a54,
    );
  } else {
    lt(
      [
        [0.049, 0.03],
        [0.046, 0.07],
        [0.05, 0.16],
        [0.058, 0.28],
        [0.062, 0.5],
        [0.11, 1.1],
      ],
      12,
      0x35204e,
    );
    g.tor(0.049, 0.0045, TAU, 0x8a5ad0, 0, 0.032, 0, R90);
    lt(
      [
        [0.038, 0.0],
        [0.041, 0.05],
        [0.045, 0.08],
      ],
      10,
      0x160c20,
    );
    for (let k = 0; k < 9; k++) {
      const a = (k / 9) * TAU;
      g.sph(
        0.0075,
        k % 3 ? 0xe4d8b4 : 0x7dff5a,
        Math.cos(a) * 0.04,
        0.004,
        Math.sin(a) * 0.04,
      );
    }
  }
  return g.build();
}
const HS = 1.24,
  _hs = new V3(HS, HS, HS),
  _hi = new V3(1 / HS, 1 / HS, 1 / HS); // manos algo más grandes que las reales: en pantalla se leen mejor
// ---- un brazo: mano + antebrazo que siempre va hacia el codo
class FArm {
  constructor(left) {
    this.left = left;
    this.g = {};
    this.hb = new THREE.Bone();
    this.fb = new THREE.Bone();
    this.mesh = new THREE.SkinnedMesh(new THREE.BufferGeometry(), VM.skin);
    this.mesh.frustumCulled = false;
    this.sl = new THREE.Mesh(new THREE.BufferGeometry(), propMat);
    this.sl.matrixAutoUpdate = false;
    this.sl.frustumCulled = false;
    this.hb.matrixAutoUpdate = this.fb.matrixAutoUpdate = false;
    VM.g.add(this.hb, this.fb, this.mesh, this.sl);
    this.mesh.bind(
      new THREE.Skeleton(
        [this.hb, this.fb],
        [new THREE.Matrix4(), new THREE.Matrix4()],
      ),
      new THREE.Matrix4(),
    );
  }
  look(c, pose) {
    const k = c + pose;
    if (this.k === k) return;
    this.k = k;
    this.pose = pose;
    this.mesh.geometry =
      this.g[k] || (this.g[k] = handGeoFor(pose, this.left, c));
    if (this.c !== c) {
      this.c = c;
      this.sl.material = c ? propMat : VM.steel;
      this.mesh.material = c ? VM.skin : VM.steel;
      this.sl.geometry = VM.sleeves[c] || (VM.sleeves[c] = sleeveGeo(c));
    }
  }
  show(v) {
    this.mesh.visible = this.sl.visible = v;
  }
  // M: matriz de la mano dentro de VM.g
  set(M0, el, fix, tilt) {
    let M = new THREE.Matrix4().copy(M0).scale(_hs);
    if ((this.pose === "grip" || this.pose === "wide") && !fix) {
      const P = HANDS.poses[this.pose],
        s = this.left ? -1 : 1,
        a0 = Math.atan2((P.e[0] - P.w[0]) * s, P.e[2] - P.w[2]),
        E = new V3(...el),
        w = new V3();
      for (let i = 0; i < 2; i++) {
        w.copy(E).applyMatrix4(_mb.copy(M).invert());
        w.x -= P.w[0] * s;
        w.z -= P.w[2];
        let d = Math.atan2(w.x, w.z) - a0;
        d =
          Math.atan2(Math.sin(d), Math.cos(d)) *
          clamp(Math.hypot(w.x, w.z) * 5, 0, 1);
        M.multiply(_mb.makeRotationY(d));
      }
    } // el puño gira sobre el mango hasta que el antebrazo sale del cuerpo
    if (false && tilt && (this.pose === "grip" || this.pose === "wide")) {
      /* muñeca recta: si el codo pide doblarla mucho, se inclina el arma entera con la mano */ const P =
          HANDS.poses[this.pose],
        s = this.left ? -1 : 1,
        w = new V3(P.w[0] * s, P.w[1], P.w[2]),
        d0 = new V3(
          (P.e[0] - P.w[0]) * s,
          P.e[1] - P.w[1],
          P.e[2] - P.w[2],
        ).normalize(),
        D = new V3(...el).applyMatrix4(_mb.copy(M).invert()).sub(w).normalize(),
        a = d0.angleTo(D),
        mxB = 0.22;
      if (a > mxB) {
        const ax = new V3().crossVectors(d0, D).normalize(),
          R = new THREE.Matrix4()
            .makeTranslation(w.x, w.y, w.z)
            .multiply(_mb.makeRotationAxis(ax, a - mxB))
            .multiply(new THREE.Matrix4().makeTranslation(-w.x, -w.y, -w.z)),
          Mn = M.clone().multiply(R),
          W = Mn.clone().multiply(_mb.copy(M).invert());
        M0.premultiply(W);
        M = Mn;
      }
    }
    const P = HANDS.poses[this.pose],
      s = this.left ? -1 : 1,
      w = _va.set(P.w[0] * s, P.w[1], P.w[2]),
      d0 = _vb
        .set((P.e[0] - P.w[0]) * s, P.e[1] - P.w[1], P.e[2] - P.w[2])
        .normalize();
    this.hb.matrix.copy(M);
    _q1.setFromRotationMatrix(_mb.extractRotation(M));
    const wp = _vc.copy(w).applyMatrix4(M),
      dir = new V3(...el)
        .sub(wp)
        .normalize()
        .applyQuaternion(_q2.copy(_q1).invert());
    if (this.pose === "grip" || this.pose === "wide") {
      const lim = 0.72,
        h = Math.hypot(dir.x, dir.z) || 1e-4;
      if (Math.abs(dir.y) > lim) {
        const k = Math.sqrt(1 - lim * lim) / h;
        dir.set(dir.x * k, Math.sign(dir.y) * lim, dir.z * k);
      }
    }
    /* en un puño el mango cruza la mano: el antebrazo nunca sigue la línea del mango */ const ang =
        d0.angleTo(dir),
      mx = this.pose === "grip" || this.pose === "wide" ? 0.32 : 1.2;
    /* muñeca casi recta */ if (ang > mx) {
      const ax = new V3().crossVectors(d0, dir).normalize();
      dir.copy(d0).applyAxisAngle(ax, mx);
    }
    const r = new THREE.Quaternion().setFromUnitVectors(d0, dir);
    _ma.compose(w, r, _one).multiply(_mb.makeTranslation(-w.x, -w.y, -w.z));
    this.fb.matrix.multiplyMatrices(M, _ma);
    // la manga nace en la muñeca y sigue el eje del antebrazo
    const yq = new THREE.Quaternion().setFromUnitVectors(new V3(0, 1, 0), d0);
    this.sl.matrix
      .copy(this.fb.matrix)
      .multiply(_ma.compose(w.clone().addScaledVector(d0, 0.03), yq, _hi));
  }
}
// geometría de un arma para la mano: afina el mango y lo coloca en el agarre
function holdGeo(b, gyo) {
  const H = HOLD[b],
    g = wGeo0(b).clone(),
    p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i),
      y = p.getY(i),
      z = p.getZ(i);
    if (H.k && (H.rod ? Math.hypot(x, z) < H.rod : y < H.y + 0.12)) {
      const k0 = Math.min(1, H.k * 1.14),
        k = H.rod ? k0 : lerp(k0, 1, clamp((y - H.y) / 0.12, 0, 1));
      x *= k;
      z *= k;
    }
    if (H.flip) {
      x = -x;
      y = H.flip - y;
    }
    p.setXYZ(i, x, y - (H.h || 0), z);
  }
  /* flip: se coge por la punta de la hoja, con el mango hacia fuera */ g.rotateY(
    gyo ?? H.gy ?? 0,
  );
  g.scale(H.s, H.s, H.s);
  g.computeVertexNormals();
  return g;
}
const RAWM = {
    espada: "w_espada",
    lanza: "w_lanza",
    mandoble: "w_mandoble",
    maza: "w_maza",
    martillo: "w_martillo",
    dagas: "w_dagas",
    hoz: "w_hoz",
    cuchillos: "w_cuchillo",
    hachas: "w_hachaA",
    hachon: "w_hachon",
    alfanje: "w_alfanje",
    garrote: "w_garrote",
    arrojadiza: "w_hachaA",
    guadana: "w_guadana",
    baculo: "w_baculo",
    hueso: "w_hueso",
    colonia: "w_hueso",
  },
  wGeo0 = (b) =>
    CGEO[b] ? CGEO[b](new Geo()).build() : new Geo().mx(RAWM[b]).build();
function shieldGeo() {
  const g = new Geo().mx("w_escudo", -0.12, 0, -0.04, Math.PI, 0.58),
    L1 = 0x3a2012,
    L2 = 0x5a3418; // reverso con dos correas para el antebrazo y un asa para el puño
  for (let k = 0; k < 7; k++) {
    const x = -0.305 + k * 0.062,
      d = Math.abs(x + 0.12),
      t = 0.245 - d * 0.12,
      b = -0.1 - Math.sqrt(Math.max(0, 1 - (d / 0.235) ** 2)) * 0.165;
    g.box(
      0.058,
      t - b,
      0.012,
      [0x6a4426, 0x583618, 0x7a5230, 0x61401f][(k * 3) % 4],
      x,
      (t + b) / 2,
      -0.03,
      0,
      0,
      0,
      1,
      1,
      1,
      0.03,
    );
  }
  for (const y of [0.14, -0.1]) {
    g.box(0.41, 0.026, 0.012, 0x5c626c, -0.12, y, -0.02);
    for (let k = 0; k < 5; k++)
      g.sph(0.007, 0xe0b040, -0.29 + k * 0.085, y, -0.012);
  }
  const loop = (x, r) => {
    for (let k = 0; k <= 8; k++) {
      const a = -0.35 + (k / 8) * (Math.PI + 0.7);
      g.box(
        0.045,
        0.03,
        0.009,
        k % 2 ? L1 : L2,
        x,
        -0.02 + Math.cos(a) * r,
        0.045 + Math.sin(a) * r * 0.95,
        R90 - a + 0,
        0,
        0,
      );
    }
    for (const s of [-1, 1])
      g.sph(0.008, 0xe0b040, x, -0.02 + s * (r + 0.012), 0.02);
  };
  loop(-0.15, 0.052);
  loop(-0.26, 0.056);
  g.cyl(0.021, 0.021, 0.17, 10, 0x7a4a24, 0.0, 0, 0.075);
  for (const s of [-1, 1]) {
    g.box(0.026, 0.02, 0.07, 0xc8923a, 0, s * 0.085, 0.045);
    g.box(0.06, 0.05, 0.01, 0xc8923a, 0, s * 0.085, 0.012);
  }
  return g.build();
}
function initVM() {
  wpM = propMat.clone();
  wpM.shininess = 46;
  wpM.specular = new THREE.Color(0x6a6e78);
  gearM = gearM || gearMats([0x000000, 0x3a7ac0, 0xa040d0, 0xe08a20]);
  const dl = new THREE.DirectionalLight(0xffe8cc, 1.5);
  dl.position.set(-0.7, 1, 0.8);
  vmScene.add(dl, VM.g);
  VM.skin = propMat.clone();
  VM.skin.shininess = 16;
  VM.skin.specular = new THREE.Color(0x241c18);
  VM.steel = propMat.clone();
  VM.steel.shininess = 34;
  VM.steel.specular = new THREE.Color(0x3c4048);
  VM.sleeves = [];
  VM.R = new FArm(false);
  VM.Lf = new FArm(true);
  VM.sg = new Geo().mx("w_escudo").build();
  VM.sh = new THREE.Mesh(shieldGeo(), wpM);
  VM.sh.matrixAutoUpdate = false;
  VM.g.add(VM.sh);
  VM.w = {};
  VM.off = {};
  const add = (m, o) => {
    m.matrixAutoUpdate = false;
    m.visible = false;
    m.frustumCulled = false;
    VM.g.add(m);
    return m;
  };
  const rockGeo = ROCK_MODEL_GEO || new THREE.DodecahedronGeometry(1, 0),
    rockMat = ROCK_MODEL_GEO
      ? ROCK_MAT
      : new THREE.MeshStandardMaterial({
          color: 0x81745f,
          roughness: 0.96,
          flatShading: true,
        });
  rockGeo.computeBoundingSphere();
  VM.rocks = Array.from({ length: 8 }, (_, i) => {
    const m = new THREE.Mesh(rockGeo, rockMat);
    m.userData.i = i;
    m.visible = false;
    m.frustumCulled = false;
    VM.g.add(m);
    return m;
  });
  VM.armorLayout = [
    [-0.86, 0.78],
    [0.86, 0.78],
    [-0.69, -0.72],
    [0.69, -0.72],
    [-0.92, 0.37],
    [0.92, 0.37],
    [-0.84, -0.12],
    [0.84, -0.12],
    [-0.48, 0.52],
    [0.48, 0.52],
    [-0.53, -0.42],
    [0.53, -0.42],
    [-0.13, 0.32],
    [0.16, -0.3],
    [-0.16, -0.05],
    [0.2, 0.1],
  ];
  VM.armorRocks = VM.armorLayout.map(() => {
    const m = new THREE.Mesh(rockGeo, rockMat);
    m.visible = false;
    m.frustumCulled = false;
    VM.g.add(m);
    return m;
  });
  VM.core = new THREE.Mesh(rockGeo, rockMat);
  VM.core.visible = false;
  VM.core.frustumCulled = false;
  VM.coreReturnT = null;
  VM.coreWasThrow = false;
  VM.g.add(VM.core);
  for (const b in WP) {
    const H = HOLD[b];
    if (isHand(b)) {
      const o = add(new THREE.Group());
      o.orb = spellOrb(b);
      o.add(o.orb);
      VM.w[b] = o;
      const q = add(new THREE.Group());
      q.orb = spellOrb(b);
      q.add(q.orb);
      VM.off[b] = q;
      continue;
    }
    if (H.bal) {
      const g = new Geo().mx(
        b === "arco" ? "w_ballestaL" : "w_ballesta",
        0,
        0,
        0,
        Math.PI,
      );
      const bg = g;
      bg.cyl(0.011, 0.011, 0.62, 6, 0xd8b070, 0, 0.085, -0.46, R90);
      bg.cone(0.026, 0.09, 4, 0xeaf4fa, 0, 0.085, -0.81, -R90);
      for (const s of [-1, 1])
        bg.box(0.004, 0.05, 0.1, 0x4fd070, s * 0.02, 0.1, -0.2, 0, 0, s * 0.8);
      const q = g.build(),
        bk = b === "ballesta" ? 1.22 : 1;
      if (b === "ballesta") {
        const ca = q.getAttribute("color");
        for (let i = 0; i < ca.count; i++) {
          const l = ca.getX(i) * 0.3 + ca.getY(i) * 0.59 + ca.getZ(i) * 0.11;
          ca.setXYZ(i, l * 0.62 + 0.03, l * 0.3 + 0.01, l * 0.3 + 0.015);
        }
      }
      /* la pesada: más grande, madera ennegrecida y hierro rojizo */ q.scale(
        H.s * 0.9 * bk,
        H.s * bk,
        H.s * bk,
      );
      VM.w[b] = add(new THREE.Mesh(q, wpM));
      if (bg !== g) {
        const bq = bg.build();
        bq.scale(H.s * 0.9, H.s, H.s);
        const bm = new THREE.Mesh(bq, wpM);
        VM.w[b].add(bm);
        VM.w[b].userData.bolt = bm;
      }
      continue;
    }
    if (H.book) {
      const g = new Geo().mx("w_libro").build();
      g.rotateX(-R90);
      g.scale(H.s, H.s, H.s);
      VM.w[b] = add(new THREE.Mesh(g, wpM));
      VM.w[b].pg = bookPages(g);
      VM.w[b].add(VM.w[b].pg);
      VM.off[b] = add(new THREE.Group());
      continue;
    } /* grimorio: sin calavera; las páginas pasan solas con un aura */
    const g = holdGeo(b);
    VM.w[b] = add(new THREE.Mesh(g, wpM));
    if (WP[b].dual || H.toss)
      VM.off[b] = add(
        new THREE.Mesh(H.gyL !== undefined ? holdGeo(b, H.gyL) : g, wpM),
      );
    /* la mano izquierda es un reflejo: su hoja necesita su propio giro */ if (
      H.staff
    ) {
      const q = add(new THREE.Group());
      if (b === "baculo") {
        q.orb = spellOrb("drenar");
        q.add(q.orb);
      }
      VM.off[b] = q;
    }
  } /* el cayado de tumba ya lleva su calavera: la mano izquierda va libre */
  for (const b in HOLD) {
    const H = HOLD[b],
      r = H.r;
    H.atk =
      b === "guadana"
        ? [reap(r)]
        : H.solo
          ? [toss2(r)]
          : H.thr
            ? [thrust(r, 0.4)]
            : H.stab
              ? [thrust(r, 0.3), ...cuts(r).slice(0, 1)]
              : H.toss
                ? [toss(r)]
                : H.chop
                  ? [chop(r, 1, H.h2 > H.h), cuts(r, 1, H.h2 > H.h)[0]]
                  : b === "maza"
                    ? [chop(r), cuts(r)[0]]
                    : cuts(r, H.h2 !== undefined, H.h2 > H.h);
  }
  // estela del tajo
  const P = [],
    U = [],
    N = 24;
  for (let i = 0; i < N; i++)
    for (const [a, b] of [
      [0, 0],
      [1, 0],
      [1, 1],
      [0, 0],
      [1, 1],
      [0, 1],
    ]) {
      const t = (i + a) / N,
        w = -1.25 + t * 2.5,
        r = b ? 1.02 : 0.5;
      P.push(Math.sin(w) * r, 0, -Math.cos(w) * r);
      U.push(t, b);
    }
  const sg = new THREE.BufferGeometry();
  sg.setAttribute("position", new THREE.Float32BufferAttribute(P, 3));
  sg.setAttribute("uv", new THREE.Float32BufferAttribute(U, 2));
  VM.sl = new THREE.Mesh(
    sg,
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      depthTest: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      uniforms: {
        p: { value: 2 },
        d: { value: 1 },
        c: { value: new THREE.Color() },
      },
      vertexShader:
        "varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
      fragmentShader:
        "varying vec2 u;uniform float p,d;uniform vec3 c;void main(){float x=d>0.?u.x:1.-u.x;float k=p*1.5-x;float a=smoothstep(0.,.04,k)*smoothstep(.62,0.,k)*pow(u.y,2.2)*smoothstep(1.,.93,u.y);gl_FragColor=vec4(c*a*1.05,1.);}",
    }),
  );
  VM.sl.frustumCulled = false;
  VM.sl.visible = false;
  VM.g.add(VM.sl);
  // círculo completo del giro, en el mundo
  const C = [],
    V = [],
    M = 72;
  for (let i = 0; i < M; i++)
    for (const [a, b] of [
      [0, 0],
      [1, 0],
      [1, 1],
      [0, 0],
      [1, 1],
      [0, 1],
    ]) {
      const t = (i + a) / M,
        w = t * TAU,
        r = b ? 1 : 0.36;
      C.push(-Math.sin(w) * r, 0, -Math.cos(w) * r);
      V.push(t, b);
    }
  const cg = new THREE.BufferGeometry();
  cg.setAttribute("position", new THREE.Float32BufferAttribute(C, 3));
  cg.setAttribute("uv", new THREE.Float32BufferAttribute(V, 2));
  VM.ringGeo = cg;
  VM.ringMat = () =>
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      uniforms: {
        p: { value: 0 },
        f: { value: 1 },
        c: { value: new THREE.Color() },
      },
      vertexShader:
        "varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
      fragmentShader:
        "varying vec2 u;uniform float p,f;uniform vec3 c;void main(){float k=p-u.x;float a=step(0.,k)*(smoothstep(1.05,0.,k)*.75+smoothstep(.06,0.,k)*1.6)*(pow(u.y,3.)+.14*u.y)*smoothstep(1.,.965,u.y);gl_FragColor=vec4(c*a*f*1.5,1.);}",
    });
}
// ---- postura de cada fotograma
const handM = (k, b = [0, 0, 0]) =>
  new THREE.Matrix4().compose(
    new V3(k.p[0] + b[0], k.p[1] + b[1], k.p[2] + b[2]),
    k.q,
    _one,
  );
const GIROL = K([0.2, -0.3, -0.56], [-0.45, 0.12, -0.88], [-0.85, -0.1, 0.45]),
  GIRO2 = K([0.06, -0.2, -0.56], [-0.3, 0.03, -0.95], [-0.95, -0.1, 0.3]),
  GIRO1 = K([0.1, -0.18, -0.62], [-0.25, 0.02, -0.96], [-0.95, -0.15, 0.25]),
  ALTOL = K([0.34, -0.2, -0.58], [-0.3, 0.93, -0.2], [-0.1, 0.3, -0.95]),
  SUELOL = K([0.2, -0.3, -0.58], [-0.2, -0.12, -0.97], [0, -0.85, -0.5]),
  EMB = {
    lar: K([0.3, -0.28, -0.6], [-0.66, 0.3, -0.69], [-0.4, -0.1, -0.9]),
    two: K([0.1, -0.2, -0.52], [-0.1, 0.25, -0.96], [-0.75, -0.62, -0.1]),
    uno: K(
      [0.2, -0.22, -0.56],
      [-0.12, 0.2, -0.97],
      [-0.8, -0.6, 0],
      [0.5, -0.46, -0.06],
    ),
  },
  ALTO = K([0.08, 0.1, -0.42], [0.05, 0.7, 0.7], [0, 0.6, -0.8]),
  SUELO = K([0.06, -0.38, -0.6], [0, -0.5, -0.86], [0, -0.84, 0.5]);
const SHR = {
  rest: { p: [-0.27, -0.37, -0.7], r: [-0.08, 0.5, 0.16] },
  block: { p: [0.07, -0.14, -0.6], r: [0, 0.05, 0] },
};
function poseVM(dt, time, mv) {
  const W = P.w[P.cur],
    b = W.b,
    wd = WP[b],
    H = HOLD[b] || null,
    A = P.atk,
    at = A ? clamp(A.t / A.dur, 0, 1) : 1,
    sw = P.swap > 0 ? Math.sin(Math.min(1, P.swap / 0.28) * R90) : 0,
    c = P.cls,
    bo = [
      Math.sin(P.bob) * 0.012 * mv,
      -Math.abs(Math.cos(P.bob)) * 0.013 * mv -
        sw * 0.5 +
        Math.sin(time * 1.7) * 0.0025,
      0,
    ],
    up = A ? Math.sin(at * Math.PI) : 0,
    rgt = VM.R,
    lft = VM.Lf,
    E7 = (VM.ease = VM.ease || {});
  for (const k in VM.w) {
    VM.w[k].visible = k === b;
    if (VM.off[k]) VM.off[k].visible = false;
  }
  VM.sh.visible = false;
  rgt.show(true);
  lft.show(false);
  const obj = VM.w[b],
    off = VM.off[b],
    mat = gearM[W.r];
  if (obj.isMesh) obj.material = mat;
  if (off && off.isMesh) off.material = mat;
  const rockCharge = b === "geoda" && P.rockCharge,
    rockPower = rockCharge ? clamp(rockCharge.t / rockCharge.dur, 0, 1) : 0,
    rockArmor = P.rockArmor,
    rockArmorPower = rockArmor ? clamp(rockArmor.t / rockArmor.dur, 0, 1) : 0,
    rockThrow = b === "geoda" && A && !rockCharge,
    rockRelease =
      rockThrow && A.done
        ? clamp((A.t - A.hd) / Math.max(0.001, A.dur - A.hd), 0, 1)
        : 0,
    rockEase = (v) => v * v * (3 - 2 * v);
  if (rockCharge) {
    VM.coreReturnT = null;
    VM.coreWasThrow = false;
  } else if (rockThrow && rockRelease < 0.78) {
    VM.coreReturnT = null;
    VM.coreWasThrow = true;
  } else if (VM.coreWasThrow) {
    VM.coreReturnT = 0;
    VM.coreReturnDur = clamp(P.cd * 0.9, 0.22, 0.5);
    VM.coreWasThrow = false;
  } else if (VM.coreReturnT !== null)
    VM.coreReturnT = clamp(VM.coreReturnT + dt / VM.coreReturnDur, 0, 1);
  const rockReturning = VM.coreReturnT !== null,
    rockReturnK = rockReturning ? rockEase(VM.coreReturnT) : 0;
  if (VM.rocks) {
    const depth = 1.12,
      halfH = Math.tan((vmCam.fov * Math.PI) / 360) * depth,
      halfW = halfH * vmCam.aspect,
      edge = [
        [-halfW * 0.84, halfH * 0.43],
        [-halfW * 0.84, -halfH * 0.43],
        [halfW * 0.84, halfH * 0.43],
        [halfW * 0.84, -halfH * 0.43],
        [-halfW * 0.56, halfH * 0.82],
        [halfW * 0.56, halfH * 0.82],
        [-halfW * 0.7, -halfH * 0.5],
        [halfW * 0.7, -halfH * 0.5],
      ];
    VM.rocks.forEach((m, i) => {
      m.visible = b === "geoda";
      if (!m.visible) return;
      const [x, y] = edge[i],
        s = (0.042 + (i % 3) * 0.01) * (1 + rockPower * 0.35),
        float = Math.sin(time * 1.25 + i * 1.6) * 0.03;
      m.position.set(x, y + float, -depth + Math.sin(time * 0.8 + i) * 0.012);
      m.rotation.set(
        time * 0.14 + i * 0.7,
        time * 0.11 + i,
        time * 0.09 - i * 0.5,
      );
      m.scale.set(s * (1.1 + (i % 2) * 0.35), s, s * (1.2 + (i % 3) * 0.2));
    });
  }
  if (VM.armorRocks)
    VM.armorRocks.forEach((m, i) => {
      const n = VM.armorRocks.length,
        fadeAt = (i / (n - 1)) * 0.62,
        strength = rockCharge
          ? clamp(rockPower * n - i, 0, 1)
          : rockArmor
            ? clamp((rockArmorPower - fadeAt) / (1 - fadeAt), 0, 1)
            : 0;
      m.visible = strength > 0.005;
      if (!m.visible) return;
      const [nx, ny] = VM.armorLayout[i],
        depth = 0.92 + (i % 3) * 0.07,
        halfH = Math.tan((vmCam.fov * Math.PI) / 360) * depth,
        halfW = halfH * vmCam.aspect,
        baseSize = 0.17 + (i % 3) * 0.025 + (i >= 12 ? 0.06 : 0),
        size = baseSize * strength,
        float = Math.sin(time * 1.3 + i * 1.7) * 0.018,
        maxScale =
          baseSize * Math.max(1.05 + (i % 2) * 0.2, 1, 1.1 + (i % 3) * 0.12),
        keepOut = 0.24 + (m.geometry.boundingSphere?.radius || 1) * maxScale;
      let x = nx * halfW,
        y = ny * halfH;
      const r = Math.hypot(x, y);
      if (r < keepOut) {
        x *= keepOut / (r || 1);
        y *= keepOut / (r || 1);
      }
      m.position.set(x, y + float, -depth);
      m.rotation.set(
        time * 0.12 + i,
        time * 0.1 - i * 0.6,
        time * 0.08 + i * 0.4,
      );
      m.scale.set(
        size * (1.05 + (i % 2) * 0.2),
        size,
        size * (1.1 + (i % 3) * 0.12),
      );
    });
  if (VM.core) {
    const fly = rockEase(clamp(rockRelease / 0.78, 0, 1)),
      flight = rockThrow && !rockReturning ? fly : 0,
      float = Math.sin(time * 1.25 + 2.4) * 0.04,
      depth = 1.02,
      side =
        Math.tan((vmCam.fov * Math.PI) / 360) * depth * vmCam.aspect * 1.04;
    VM.core.visible =
      b === "geoda" && (!rockThrow || rockRelease < 0.78 || rockReturning);
    VM.core.position.set(
      rockReturning ? side * (1 - rockReturnK) : 0,
      -0.26 + float + Math.sin(rockReturnK * Math.PI) * 0.1,
      -depth - 2.5 * flight,
    );
    VM.core.rotation.set(
      time * 0.14 + rockRelease * 7 + rockReturnK * 1.8,
      time * 0.11 + 1.2 + rockRelease * 8 + rockReturnK * 2.2,
      time * 0.09 + rockRelease * 5 + rockReturnK,
    );
    VM.core.scale.setScalar(0.2 * (1 - flight * 0.12));
  }
  // un poco de inercia para que nada cambie de golpe
  const soft = (key, k, v = 20) => {
    const o = E7[key];
    if (!o || VM.lastB !== b) return (E7[key] = k);
    return (E7[key] = mixK(o, k, 1 - Math.exp(-dt * v)));
  };
  const put = (m, M) => {
    m.matrix.copy(M);
    m.visible = true;
  };
  if (b === "geoda") {
    if (obj) obj.visible = false;
    const rest = K(
        [0.35, -0.22, -0.68],
        [0.26, 0.5, 0.4],
        [-0.1, 0.65, -0.75],
        [0.55, -0.62, 0.02],
      ),
      preload = K(
        [0.4, -0.27, -0.61],
        [0.26, 0.5, 0.4],
        [-0.1, 0.65, -0.75],
        [0.55, -0.62, 0.02],
      ),
      pushPose = K(
        [0.18, -0.12, -0.98],
        [-0.97, 0.12, 0],
        [0.05, 0.95, -0.28],
        [0.55, -0.62, 0.02],
      ),
      catchPose = K(
        [0.48, -0.16, -0.72],
        [0.26, 0.5, 0.4],
        [-0.1, 0.65, -0.75],
        [0.55, -0.62, 0.02],
      ),
      wind =
        rockThrow && !A.done
          ? rockEase(clamp(A.t / Math.max(0.001, A.hd), 0, 1))
          : 0,
      thrust =
        rockThrow && A.done
          ? rockRelease < 0.4
            ? rockEase(rockRelease / 0.4)
            : 1 - rockEase(clamp((rockRelease - 0.4) / 0.6, 0, 1))
          : 0,
      pose0 = mixK(mixK(rest, preload, wind), pushPose, thrust),
      pose = mixK(pose0, catchPose, Math.sin(Math.PI * rockReturnK) * 0.45),
      leftPose = mir(pose0),
      MR = handM(pose, bo),
      ML = handM(leftPose, bo);
    rgt.look(c, "cast");
    rgt.set(MR, pose.el);
    lft.look(c, "cast");
    lft.show(true);
    lft.set(ML, leftPose.el);
  } else if (wd.hand || b === "grimorio") {
    // hechizos
    const two = !H,
      R = A && (A.alt || !two || b === "drenar" || b === "luz"),
      l = A && two && (!A.alt || b === "drenar" || b === "luz"),
      kr = run(
        push(ST.mano, ST.empuja),
        b === "drenar" && A ? 0.4 : R ? at : 0,
      ),
      kl = mir(
        run(push(ST.mano, ST.empuja), b === "drenar" && A ? 0.4 : l ? at : 0),
      ),
      a = soft("r", kr, 26),
      MR = handM(a, bo);
    rgt.look(c, "cast");
    rgt.set(MR, a.el);
    const orb = (o, M, s, u) => {
      put(
        o,
        new THREE.Matrix4().multiplyMatrices(
          M,
          _ma.makeTranslation(-0.085 * s, 0.0, -0.02),
        ),
      );
      _q1.setFromRotationMatrix(_mb.extractRotation(M)).invert();
      if (o.orb) {
        o.orb.quaternion.copy(_q1);
        tickOrb(o.orb, time + s, u);
        o.orb.scale.multiplyScalar(0.62);
      }
    };
    orb(two ? obj : off, MR, 1, R ? up : 0);
    if (obj && obj.pg) tickPages(obj.pg, time, dt, A ? 1 : 0);
    if (two) {
      const d = soft("l", kl, 26),
        ML = handM(d, bo);
      lft.look(c, "cast");
      lft.show(true);
      lft.set(ML, d.el);
      orb(off, ML, -1, l ? up : 0);
    } else {
      const d = ST.libro,
        ML = handM(d, bo);
      lft.look(c, "palm");
      lft.show(true);
      lft.set(ML, d.el);
      _ma.compose(
        _va.set(
          d.p[0] + bo[0] + 0.0,
          d.p[1] + bo[1] + 0.07 + up * 0.012,
          d.p[2] - 0.06,
        ),
        _q1.setFromEuler(_e.set(0.72, 0.28, 0.02)),
        _one,
      );
      put(obj, _ma);
    }
  } else if (H.bal) {
    // ballesta: puño en la culata y la otra mano bajo la caja
    const hv = false,
      rc = A ? (1 - at) ** 2 : 0,
      kk = hv ? 2.6 : 1,
      rl =
        hv && !A && P.cdMax > 0.5 && P.cd > 0
          ? clamp(1 - P.cd / Math.max(0.2, P.cdMax - 0.35), 0, 1)
          : 1,
      rk = hv
        ? Math.sin(rl * Math.PI)
        : 0; /* pesada: culatazo fuerte y luego se baja, se ladea y se tensa la cuerda */
    const p = [
        0.17 + bo[0] - rk * 0.1,
        -0.21 + bo[1] + rc * 0.012 * kk + rk * 0.015,
        -0.44 + rc * 0.07 * kk - rk * 0.02,
      ],
      s = H.s,
      M = new THREE.Matrix4().compose(
        new V3(...p),
        _q1.setFromEuler(
          _e.set(
            0.07 + rc * 0.12 * kk - rk * 0.3,
            0.1 + rk * 0.3,
            -0.1 + rk * 0.45 + (hv ? rc * 0.1 : 0),
          ),
        ),
        _one,
      );
    if (obj.userData.bolt) {
      const v = !A && (P.cd <= 0 || rl > 0.55);
      if (v && !obj.userData.bolt.visible && P.cd > 0) sfx("chest", 3);
      obj.userData.bolt.visible = v;
    }
    /* más baja, a la derecha y algo ladeada: se ve la caja, no solo la culata */ put(
      obj,
      M,
    );
    const g = (x, y, z, u, e) =>
      new THREE.Matrix4().multiplyMatrices(
        M,
        _mb.compose(new V3(x * s, y * s, z * s), qOf(u, e), _one),
      );
    rgt.look(c, "wide");
    rgt.set(
      g(0, -0.06, 0.09, [0, 0.5, -0.86], [-0.3, -0.8, -0.5]),
      [0.34, -0.8, -0.02],
    );
    const re =
      !hv && b !== "ballesta" && wd.slow && A === null && P.cd > 0.25
        ? Math.sin(clamp(P.cd / P.cdMax, 0, 1) * Math.PI)
        : 0;
    lft.look(c, "wide");
    lft.show(true);
    const L0 = [-0.0, -0.075 + re * 0.1, -0.3 + re * 0.26],
      L1 = [-0.015, 0.07, -0.3 + 0.26 * clamp(rl * 1.7, 0, 1)],
      lp = hv ? L0.map((v, i) => lerp(v, L1[i], rk)) : L0;
    lft.set(
      g(lp[0], lp[1], lp[2], [0.3, 0.06, -0.95], [0.8, 0.6, 0.1]),
      [-0.42, -0.8, -0.3],
    );
  } else {
    const two = H.h2 !== undefined;
    let k = H.r;
    const trk =
        A && (wd.t === "melee" || H.toss || H.thrw)
          ? A.anc && H.anc
            ? H.anc
            : A.both && H.dbl
              ? H.dbl
              : H.atk[(wd.dual ? Math.floor(P.an / 2) : P.an) % H.atk.length]
          : null,
      mine = trk && (!wd.dual || A.alt || A.both);
    // el impacto real manda: se ajusta el reloj para que coincida con el golpe
    const hd = A && A.hd < A.dur ? A.hd / A.dur : 0.4,
      tt = at < hd ? (at / hd) * 0.42 : 0.42 + ((at - hd) / (1 - hd)) * 0.58;
    if (mine) k = run(trk, H.toss ? at : tt);
    else if (A && H.staff)
      k = run(
        push(
          ST.vara,
          K([0.2, -0.18, -0.7], [-0.02, 0.72, -0.69], [-0.2, -0.7, -0.7]),
        ),
        at,
      );
    if (P.block && wd.sh)
      k = wd.thr
        ? mixK(
            k,
            K(
              [0.3, -0.24, -0.4],
              [-0.16, 0.16, -0.97],
              [-0.9, -0.4, 0],
              [0.56, -0.46, 0],
            ),
            1,
          )
        : K([0.34, -0.22, -0.5], [-0.1, 0.9, -0.4], [-0.25, -0.35, -0.9]);
    if (P.chg) k = two ? (H.h2 > H.h ? EMB.lar : EMB.two) : EMB.uno;
    const G2 = H.h2 > H.h ? GIROL : GIRO2,
      ALTL = H.h2 > H.h ? ALTOL : ALTO,
      SUELL = H.h2 > H.h ? SUELOL : SUELO;
    if (P.spin > 0 || P.leapT > 0) {
      const q = P.leapT > 0 ? 1 - P.leapT / LEAP_T : 0;
      k =
        P.leapT > 0
          ? q < 0.55
            ? two
              ? G2
              : GIRO1
            : mixK(two ? G2 : GIRO1, ALTL, clamp((q - 0.55) / 0.25, 0, 1))
          : two
            ? G2
            : GIRO1;
    }
    if (P.slamT > 0) k = SUELL;
    k =
      mine && !P.chg && !(P.spin > 0)
        ? (E7.r = k)
        : soft("r", k, P.slamT > 0 ? 60 : 24);
    const M = handM(k, bo);
    rgt.look(c, "grip");
    rgt.set(M, k.el, 0, 1);
    put(obj, M);
    const gone =
      (H.toss || H.thrw) &&
      A &&
      at > (H.thrw ? 0.5 : 0.44) &&
      at < (H.solo || H.thrw ? 0.9 : 0.74);
    if (gone) obj.visible = false;
    if (two) {
      const d = (H.h2 - H.h) * H.s,
        ML = new THREE.Matrix4().multiplyMatrices(
          M,
          _mb.makeTranslation(0, d, 0),
        );
      lft.look(c, "grip");
      lft.show(true);
      lft.set(ML, H.h2 > H.h ? [-0.5, -0.82, -0.22] : [-0.4, -0.8, -0.16]);
    } else if (wd.dual) {
      let l = mir(H.r);
      if (b === "dagas")
        l = K(
          [-0.25, -0.24, -0.58],
          [0.06, 0.86, -0.5],
          [0.16, 0.1, -0.98],
          [-0.3, -0.62, -0.12],
        );
      else if (b === "hachas") {
        const t = HOLD.hachas.tiltL || 0;
        l = {
          ...l,
          p: [l.p[0] - t * 0.12, l.p[1], l.p[2]],
          q: new THREE.Quaternion()
            .setFromAxisAngle(new V3(0, 0, 1), t)
            .multiply(l.q),
        };
      }
      /* hacha izquierda algo abierta hacia fuera */ /* la izquierda más alta y adelantada: guardia de cuchillero */ if (
        trk &&
        (!A.alt || A.both)
      )
        l = mir(run(trk, tt));
      if (P.chg) l = mir(EMB.uno);
      if (P.spin > 0)
        l = mir(
          K([0.12, -0.24, -0.6], [0.35, 0.02, -0.93], [-0.9, -0.15, -0.3]),
        );
      l = trk && (!A.alt || A.both) ? (E7.l = l) : soft("l", l, 24);
      const ML = handM(l, bo);
      lft.look(c, "grip");
      lft.show(true);
      lft.set(ML, l.el, 0, 1);
      put(off, ML.clone());
      if (b === "hachas") off.matrix.multiply(_mb.makeRotationY(0));
    } else if (H.solo) {
      lft.show(false);
    } /* una sola hacha: la mano libre queda fuera de la vista */
    else if (H.toss) {
      const l = mir(
          b === "cuchillos"
            ? K([0.26, -0.26, -0.54], [-0.45, 0.5, -0.72], [-0.4, -0.4, -0.8])
            : K([0.3, -0.28, -0.56], [-0.1, 0.86, -0.5], [-0.2, -0.5, -0.84]),
        ),
        ML = handM(l, bo);
      lft.look(c, "grip");
      lft.show(true);
      lft.set(ML, l.el, 0, 1);
      put(off, ML);
    } else if (H.staff) {
      const l = mir(mixK(ST.mano, ST.empuja, up * 0.6)),
        ML = handM(l, bo);
      lft.look(c, "cast");
      lft.show(true);
      lft.set(ML, l.el);
      put(
        off,
        new THREE.Matrix4().multiplyMatrices(
          ML,
          _ma.makeTranslation(0.085, 0, -0.02),
        ),
      );
      if (off.orb) {
        _q1.setFromRotationMatrix(_mb.extractRotation(ML)).invert();
        off.orb.quaternion.copy(_q1);
        tickOrb(off.orb, time, up);
        off.orb.scale.multiplyScalar(0.5);
      }
    } else if (wd.sh) {
      // el antebrazo cruza el reverso del escudo por dentro de las correas
      const s = P.block ? SHR.block : SHR.rest,
        o = (VM.shS = VM.shS || { p: s.p.slice(), r: s.r.slice() }),
        kk = 1 - Math.exp(-dt * 17);
      for (let i = 0; i < 3; i++) {
        o.p[i] = lerp(o.p[i], s.p[i], kk);
        o.r[i] = lerp(o.r[i], s.r[i], kk);
      }
      const hit = P.shHit > 0 ? P.shHit * 0.25 : 0,
        S = new THREE.Matrix4().compose(
          new V3(
            o.p[0] + bo[0] - up * 0.03,
            o.p[1] + bo[1],
            o.p[2] + bo[2] + hit,
          ),
          _q1.setFromEuler(_e.set(...o.r)),
          _one,
        );
      put(VM.sh, S);
      lft.look(c, "grip");
      lft.show(true);
      const ML = new THREE.Matrix4().multiplyMatrices(
          S,
          _mb.compose(new V3(0, 0, 0.075), qOf([0, 1, 0], [1, 0, -0.05]), _one),
        ),
        el = new V3(-0.34, -0.03, 0.1).applyMatrix4(S).toArray();
      lft.set(ML, el, 1);
    } else if (b === "hoz") {
      const l = mir(
          K([0.26, -0.4, -0.52], [0.2, 0.5, -0.3], [-0.3, 0.5, -0.8]),
        ),
        ML = handM(l, bo);
      lft.look(c, "cast");
      lft.show(true);
      lft.set(ML, l.el);
    }
  }
  VM.lastB = b;
  P.shHit = Math.max(0, (P.shHit || 0) - dt);
  // estela
  const sl = VM.sl,
    u = sl.material.uniforms,
    hd2 = A && A.hd < A.dur ? A.hd / A.dur : 0.4;
  sl.visible = false;
  if (
    wd.t === "melee" &&
    !wd.thr &&
    A &&
    H &&
    !(P.spin > 0) &&
    at > hd2 * 0.72
  ) {
    const q = clamp((at - hd2 * 0.72) / (0.5 * (1 - hd2 * 0.5)), 0, 1),
      i = (wd.dual ? Math.floor(P.an / 2) : P.an) % H.atk.length,
      ch = (H.chop && i === 0) || (b === "maza" && i === 0),
      st = H.stab && i === 0;
    if (q < 1 && !st) {
      const s = wd.dual ? (A.alt ? 1 : -1) : b === "maza" ? 1 : i ? -1 : 1;
      /* la maza: su segundo golpe es el primer corte de la espada */ sl.visible = true;
      u.p.value = q * 1.1;
      u.d.value = ch ? 1 : -s;
      u.c.value.set(
        W.a.includes("fuego")
          ? 0xff5a20
          : W.a.includes("hielo")
            ? 0x8fe0ff
            : W.r > 1
              ? RAR[W.r].c
              : wd.col,
      );
      sl.scale.setScalar((wd.heavy ? 1.2 : 0.98) * (H.s > 0.7 ? 1 : 0.8));
      sl.position.set(0, ch ? -0.1 : -0.28, -0.2);
      if (ch) sl.rotation.set(0, -0.55, R90);
      else sl.rotation.set(0.62, 0, s * 0.55);
      if (b === "guadana") {
        u.d.value = -1;
        sl.scale.setScalar(1.3);
        sl.position.set(0, -0.36, -0.1);
        sl.rotation.set(0.08, 0, 0);
      } /* la siega deja una estela plana a la altura de la hoja */
    }
  }
  vmHemi.intensity = 3;
  vmLight.intensity = 1.2 + 0.1 * Math.sin(time * 9) + (A && wd.mana ? 1.6 : 0);
}
// ---- giro de cuerpo entero y salto con golpe en el suelo
const SPIN_T = 0.58,
  LEAP_T = 0.78,
  swooshes = [];
const turnK = (q) => {
  q = clamp(q, 0, 1);
  return q * q * (3 - 2 * q);
};
function bodyTurn() {
  if (P.leapT > 0) return TAU * turnK((1 - P.leapT / LEAP_T) / 0.72);
  if (P.spin > 0) return TAU * turnK(1 - P.spin / SPIN_T);
  return 0;
}
// círculo de luz que sigue al filo. own: de mi personaje; si no, de un compañero
function swoosh(x, y, z, yaw, r, c, T, own, tilt = 0) {
  const m = new THREE.Mesh(VM.ringGeo, VM.ringMat());
  m.material.uniforms.c.value.set(c);
  m.scale.setScalar(r);
  m.position.set(x, y, z);
  m.rotation.set(tilt, yaw, 0, "YXZ");
  m.frustumCulled = false;
  scene.add(m);
  swooshes.push({ m, t: 0, T, own });
}
function tickSwoosh(dt) {
  for (let i = swooshes.length - 1; i >= 0; i--) {
    const s = swooshes[i],
      u = s.m.material.uniforms;
    s.t += dt;
    u.p.value = turnK(s.t / s.T) * 1.04;
    u.f.value = clamp(1 - (s.t - s.T * 0.8) / 0.35, 0, 1);
    if (s.own) {
      s.m.position.x = P.x;
      s.m.position.z = P.z;
      s.m.position.y = PW() + 1.12;
    }
    if (s.t > s.T + 0.3) {
      scene.remove(s.m);
      s.m.material.dispose();
      swooshes.splice(i, 1);
    }
  }
}

// páginas del grimorio: tres hojas que pasan solas sobre el lomo, con un aura que late; al lanzar, pasan deprisa
function bookPages(g) {
  g.computeBoundingBox();
  const bb = g.boundingBox,
    sx = bb.max.x - bb.min.x,
    sz = bb.max.z - bb.min.z,
    wide = sx >= sz,
    half = (wide ? sx : sz) * 0.46,
    len = (wide ? sz : sx) * 0.86;
  const root = new THREE.Group();
  root.position.set(
    (bb.min.x + bb.max.x) / 2,
    bb.max.y + 0.002,
    (bb.min.z + bb.max.z) / 2,
  );
  if (!wide) root.rotation.y = Math.PI / 2;
  const pgeo = new THREE.PlaneGeometry(half, len);
  pgeo.rotateX(-Math.PI / 2);
  pgeo.translate(half / 2, 0, 0);
  const pm = new THREE.MeshBasicMaterial({
    color: 0xcfbf98,
    side: THREE.DoubleSide,
  });
  root.pages = [];
  for (let i = 0; i < 3; i++) {
    const p = new THREE.Mesh(pgeo, pm);
    p.frustumCulled = false;
    p.ph = i / 3;
    root.add(p);
    root.pages.push(p);
  }
  const am = new THREE.MeshBasicMaterial({
    color: 0xa860ff,
    transparent: true,
    opacity: 0.35,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const aura = new THREE.Mesh(
    new THREE.PlaneGeometry(half * 2.6, len * 1.5),
    am,
  );
  aura.rotation.x = -Math.PI / 2;
  aura.position.y = 0.01;
  aura.frustumCulled = false;
  root.add(aura);
  root.aura = aura;
  root.sp = 0;
  return root;
}
function tickPages(r, time, dt, cast) {
  r.sp += ((cast ? 2.4 : 0.35) - r.sp) * Math.min(1, dt * 6);
  r.t = (r.t || 0) + dt * r.sp;
  for (const p of r.pages) {
    const k = (r.t + p.ph) % 1,
      e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
    p.rotation.z = e * Math.PI * 0.98;
    p.position.y = Math.sin(e * Math.PI) * 0.004;
  }
  r.aura.material.opacity =
    0.12 + 0.08 * Math.sin(time * 3) + 0.2 * Math.min(1, r.sp / 2.4);
  r.aura.scale.setScalar(1 + 0.06 * Math.sin(time * 2.2));
}
