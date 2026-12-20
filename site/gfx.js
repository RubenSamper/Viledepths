// Render: texturas procedurales, geometría, modelos, luces, partículas
const V3 = THREE.Vector3;
function tnoise(x, y, per, s) {
  const xi = Math.floor(x),
    yi = Math.floor(y),
    fx = x - xi,
    fy = y - yi,
    w = (v) => ((v % per) + per) % per;
  const h = (a, b) => hash2(w(a) * 131 + s, w(b)) / 4294967296,
    u = fx * fx * (3 - 2 * fx),
    v = fy * fy * (3 - 2 * fy);
  return lerp(
    lerp(h(xi, yi), h(xi + 1, yi), u),
    lerp(h(xi, yi + 1), h(xi + 1, yi + 1), u),
    v,
  );
}
const fbm = (u, v, p, s, o = 4) => {
  let a = 0.5,
    r = 0,
    n = 0;
  for (let i = 0; i < o; i++) {
    r += a * tnoise(u * p, v * p, p, s + i * 17);
    n += a;
    a *= 0.5;
    p *= 2;
  }
  return r / n;
};
const sstep = (a, b, x) => {
  x = clamp((x - a) / (b - a), 0, 1);
  return x * x * (3 - 2 * x);
};
function makeTex(S, fn, nk = 2.2) {
  const H = new Float32Array(S * S),
    c = document.createElement("canvas"),
    n = document.createElement("canvas"),
    e = document.createElement("canvas");
  c.width = c.height = n.width = n.height = e.width = e.height = S;
  const cx = c.getContext("2d"),
    nx = n.getContext("2d"),
    ex = e.getContext("2d"),
    cd = cx.createImageData(S, S),
    nd = nx.createImageData(S, S),
    ed = ex.createImageData(S, S);
  let em = false;
  for (let y = 0; y < S; y++)
    for (let x = 0; x < S; x++) {
      const o = fn(x / S, y / S),
        i = (y * S + x) * 4;
      H[y * S + x] = o[0];
      cd.data[i] = o[1];
      cd.data[i + 1] = o[2];
      cd.data[i + 2] = o[3];
      cd.data[i + 3] = 255;
      const g = o[4] || 0;
      if (g) em = true;
      ed.data[i] = 255 * g;
      ed.data[i + 1] = 80 * g * g;
      ed.data[i + 2] = 14 * g * g;
      ed.data[i + 3] = 255;
    }
  for (let y = 0; y < S; y++)
    for (let x = 0; x < S; x++) {
      const h = (a, b) => H[((b + S) % S) * S + ((a + S) % S)],
        i = (y * S + x) * 4;
      const dx = (((h(x - 1, y) - h(x + 1, y)) * nk * S) / 128) * 1.6,
        dy = (((h(x, y + 1) - h(x, y - 1)) * nk * S) / 128) * 1.6,
        l = Math.hypot(dx, dy, 1);
      nd.data[i] = ((dx / l) * 0.5 + 0.5) * 255;
      nd.data[i + 1] = ((dy / l) * 0.5 + 0.5) * 255;
      nd.data[i + 2] = ((1 / l) * 0.5 + 0.5) * 255;
      nd.data[i + 3] = 255;
    }
  cx.putImageData(cd, 0, 0);
  nx.putImageData(nd, 0, 0);
  ex.putImageData(ed, 0, 0);
  const mk = (cv, srgb) => {
    const t = new THREE.CanvasTexture(cv);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    if (srgb) t.colorSpace = THREE.SRGBColorSpace;
    t.magFilter = THREE.NearestFilter;
    t.minFilter = THREE.LinearMipmapLinearFilter;
    t.anisotropy = 4;
    return t;
  };
  return {
    map: mk(c, true),
    normalMap: mk(n, false),
    emissiveMap: em ? mk(e, true) : null,
  };
}
const texCache = {};
function biomeMats(b) {
  if (texCache[b]) return texCache[b];
  const B = BIOMES[b],
    S = 192,
    st = B.stone,
    mo = B.moss;
  const brick = (R, C, s, fl) => (u, v) => {
    const wob = (fbm(u, v, 8, s + 5, 2) - 0.5) * 0.05,
      vv = v + wob,
      uu = u + wob,
      row = Math.floor(vv * R),
      off = fl ? (row & 1) * 0.5 : (row & 1) * 0.5;
    const bx = uu * C + off,
      col = ((Math.floor(bx) % C) + C) % C,
      rr = ((row % R) + R) % R,
      id = hash2(col * 7 + s, rr) / 4294967296;
    const fx = bx - Math.floor(bx),
      fy = vv * R - Math.floor(vv * R),
      d = Math.min(Math.min(fx, 1 - fx) / C, Math.min(fy, 1 - fy) / R);
    const m = sstep(0.002, 0.022, d),
      g = fbm(u, v, 12, s, 4),
      big = fbm(u, v, 3, s + 9, 3),
      crack =
        sstep(0.03, 0, Math.abs(fbm(u, v, 5, s + 33, 3) - 0.5)) *
        (id > 0.45 ? 1 : 0);
    const ms = sstep(0.52, 0.7, big) * (0.4 + g * 0.9),
      k =
        (0.45 + 0.75 * g) *
        (0.35 + 0.65 * m) *
        (0.72 + 0.5 * id) *
        (1 - crack * 0.6);
    const em = b === 2 && fl ? crack * sstep(0.45, 0.6, big) : 0;
    return [
      m * (0.55 + 0.35 * id) + g * 0.4 - crack * 0.3,
      lerp(st[0] * k, mo[0] * (0.4 + g), ms * 0.6),
      lerp(st[1] * k, mo[1] * (0.4 + g), ms * 0.6),
      lerp(st[2] * k, mo[2] * (0.4 + g), ms * 0.6),
      em,
    ];
  };
  const soil = (u, v) => {
    const S0 = B.soil,
      g = fbm(u, v, 14, 60 + b, 4),
      big = fbm(u, v, 3, 80 + b, 3),
      st2 = sstep(0.62, 0.7, fbm(u, v, 9, 91 + b, 2)),
      gr = sstep(0.5, 0.62, big) * (B.snow ? 0.25 : 0.8),
      bl =
        tnoise(u * 64, v * 32, 64, 7) *
        tnoise(u * 24, v * 24, 24, 17) *
        1.6 *
        gr;
    const k = 0.45 + 0.8 * g;
    const c = (i) =>
      lerp(
        lerp(S0[i] * k, mo[i] * (0.6 + bl * 1.4), gr),
        st[i] * (0.5 + g * 0.6),
        st2,
      );
    return [g * 0.5 + st2 * 0.5 + bl * 0.5 + big * 0.4, c(0), c(1), c(2)];
  };
  const skulls = (u, v) => {
    const N = 6,
      row = Math.floor(v * N),
      uu = u * N + (row & 1) * 0.5,
      cx = ((Math.floor(uu) % N) + N) % N,
      id = hash2(cx + 71, row) / 4294967296;
    const px = (uu - Math.floor(uu) - 0.5) * 2.1 + (id - 0.5) * 0.2,
      py = (v * N - row - 0.5) * 2.1,
      g = fbm(u, v, 24, 3, 3);
    const d = Math.hypot(px, (py + 0.2) * 1.05),
      jaw =
        Math.abs(px) < 0.48 - Math.max(0, py - 0.4) * 0.3 &&
        py > 0.2 &&
        py < 0.88;
    let h = d < 0.8 ? Math.sqrt(0.64 - d * d) * 1.2 : jaw ? 0.5 : 0,
      dk = 1;
    const eye = Math.min(
      Math.hypot(px - 0.3, py - 0.02),
      Math.hypot(px + 0.3, py - 0.02),
    );
    if (eye < 0.23) {
      h -= 0.55;
      dk = 0.13;
    }
    if (Math.abs(px) < 0.11 && py > 0.22 && py < 0.42) {
      h -= 0.4;
      dk = 0.2;
    }
    if (
      jaw &&
      py > 0.5 &&
      (Math.abs(((((px * 6) % 1) + 1) % 1) - 0.5) > 0.36 ||
        Math.abs(py - 0.68) < 0.04)
    )
      dk = 0.35;
    const k =
      h <= 0 && dk === 1
        ? 0.12
        : dk * (0.5 + 0.55 * g) * (0.45 + h * 0.65) * (0.75 + id * 0.35);
    return [h * 1.2 + g * 0.12, 176 * k, 160 * k, 126 * k];
  };
  const P = (t, o) => {
    const m = new THREE.MeshPhongMaterial({
      map: t.map,
      normalMap: t.normalMap,
      vertexColors: true,
      shininess: 18,
      specular: 0x1c1c1c,
      ...o,
    });
    if (t.emissiveMap) {
      m.emissiveMap = t.emissiveMap;
      m.emissive.set(0xffffff);
      m.emissiveIntensity = 2.2;
    }
    return m;
  };
  const pit = () => P(makeTex(128, brick(4, 3, 11 + b * 50, false)), {});
  if (B.kit) {
    const c = P(makeTex(128, brick(4, 2, 47 + b * 50, false)), {});
    return (texCache[b] = { ceil: c, wall: pit(), floor: c });
  }
  if (B.out)
    return (texCache[b] = {
      wall: pit(),
      floor: P(makeTex(S, soil, 1.5), {
        shininess: B.snow ? 40 : 10,
        specular: B.snow ? 0x506070 : 0x141414,
      }),
    });
  return (texCache[b] = {
    wall: P(makeTex(S, brick(6, 3, 11 + b * 50, false)), {}),
    floor: P(makeTex(S, brick(3, 3, 29 + b * 50, true)), {
      shininess: b === 1 ? 70 : 34,
      specular: b === 1 ? 0x8aa8a0 : 0x3a3630,
    }),
    ceil: P(makeTex(128, brick(4, 2, 47 + b * 50, false)), {}),
    bone: P(makeTex(S, skulls, 1.6), {}),
  });
}
const grunge = makeTex(
  128,
  (u, v) => {
    const g = 110 + 145 * fbm(u, v, 10, 5, 4);
    return [fbm(u, v, 16, 8, 3), g, g, g];
  },
  1,
);
const propMat = new THREE.MeshPhongMaterial({
  map: grunge.map,
  vertexColors: true,
  shininess: 14,
  specular: 0x202020,
});

// ---- acumulador de primitivas: todo modelo se funde en una sola malla con color por vértice
const _m = new THREE.Matrix4(),
  _q = new THREE.Quaternion(),
  _e = new THREE.Euler(),
  _p = new V3(),
  _s = new V3(),
  _c = new THREE.Color(),
  _v = new V3();
const b64 = (t) => Uint8Array.from(atob(t), (c) => c.charCodeAt(0));
function mxData(m) {
  if (!m.d) {
    const q = new Int16Array(b64(m.p).buffer),
      k = b64(m.c),
      p = new Float32Array(q.length),
      c = new Float32Array(k.length);
    for (let i = 0; i < q.length; i++) p[i] = (q[i] / 32767) * m.s;
    for (let i = 0; i < k.length; i++) {
      const v = k[i] / 255;
      c[i] = v < 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
    }
    m.d = { p, c };
    m.p = m.c = null;
  }
  return m.d;
}
class Geo {
  constructor() {
    this.p = [];
    this.u = [];
    this.c = [];
  }
  add(
    g,
    col,
    x = 0,
    y = 0,
    z = 0,
    rx = 0,
    ry = 0,
    rz = 0,
    sx = 1,
    sy = sx,
    sz = sx,
    jit = 0,
  ) {
    const n = g.index ? g.toNonIndexed() : g,
      P = n.attributes.position,
      U = n.attributes.uv;
    _m.compose(
      _p.set(x, y, z),
      _q.setFromEuler(_e.set(rx, ry, rz)),
      _s.set(sx, sy, sz),
    );
    _c.set(col);
    for (let i = 0; i < P.count; i++) {
      _v.fromBufferAttribute(P, i);
      if (jit) {
        const a = hash2(
          Math.round(_v.x * 500) + 9000,
          Math.round(_v.y * 500) * 7 + Math.round(_v.z * 500) * 31 + 90000,
        );
        _v.x += ((a & 255) / 255 - 0.5) * jit;
        _v.y += (((a >> 8) & 255) / 255 - 0.5) * jit;
        _v.z += (((a >> 16) & 255) / 255 - 0.5) * jit;
      }
      _v.applyMatrix4(_m);
      this.p.push(_v.x, _v.y, _v.z);
      this.u.push(U.getX(i), U.getY(i));
      this.c.push(_c.r, _c.g, _c.b);
    }
    return this;
  }
  box(w, h, d, col, ...a) {
    return this.add(new THREE.BoxGeometry(w, h, d), col, ...a);
  }
  cyl(r1, r2, h, n, col, ...a) {
    return this.add(new THREE.CylinderGeometry(r1, r2, h, n), col, ...a);
  }
  sph(r, col, ...a) {
    return this.add(new THREE.IcosahedronGeometry(r, 1), col, ...a);
  }
  cone(r, h, n, col, ...a) {
    return this.add(new THREE.ConeGeometry(r, h, n), col, ...a);
  }
  tor(r, t, arc, col, ...a) {
    return this.add(new THREE.TorusGeometry(r, t, 4, 10, arc), col, ...a);
  }
  lathe(pts, n, col, ...a) {
    return this.add(
      new THREE.LatheGeometry(
        pts.map((p) => new THREE.Vector2(p[0], p[1])),
        n,
      ),
      col,
      ...a,
    );
  }
  // modelo importado (models.js): posiciones y colores ya horneados
  mx(m, x = 0, y = 0, z = 0, ry = 0, sc = 1, tint = null, rx = 0, rz = 0) {
    const d = typeof m === "string" ? mxData(MX[m]) : mxData(m);
    _m.compose(
      _p.set(x, y, z),
      _q.setFromEuler(_e.set(rx, ry, rz)),
      _s.setScalar(sc),
    );
    if (tint) _c.set(tint);
    const r = tint ? _c.r : 1,
      g = tint ? _c.g : 1,
      b = tint ? _c.b : 1;
    const P = d.p;
    let ax = 0;
    for (let i = 0; i < P.length; i += 3) {
      if (i % 9 === 0) {
        const a = P[i + 3] - P[i],
          b = P[i + 4] - P[i + 1],
          c = P[i + 5] - P[i + 2],
          e = P[i + 6] - P[i],
          f = P[i + 7] - P[i + 1],
          h = P[i + 8] - P[i + 2],
          nx = Math.abs(b * h - c * f),
          ny = Math.abs(c * e - a * h),
          nz = Math.abs(a * f - b * e);
        ax = ny >= nx && ny >= nz ? 1 : nx >= nz ? 0 : 2;
      }
      _v.set(P[i], P[i + 1], P[i + 2]);
      this.u.push(
        (ax === 0 ? _v.z : _v.x) * 0.5,
        (ax === 1 ? _v.z : _v.y) * 0.5,
      );
      _v.applyMatrix4(_m);
      this.p.push(_v.x, _v.y, _v.z);
      this.c.push(d.c[i] * r, d.c[i + 1] * g, d.c[i + 2] * b);
    }
    return this;
  }
  build() {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(this.p, 3));
    g.setAttribute("uv", new THREE.Float32BufferAttribute(this.u, 2));
    g.setAttribute("color", new THREE.Float32BufferAttribute(this.c, 3));
    g.computeVertexNormals();
    return g;
  }
}
// bastón de murciélagos: vara retorcida, horquilla con farol verde y dos alas abiertas en lo alto
function batStaff(g, oy = 0) {
  const W1 = 0x2a1c15,
    W2 = 0x3a281c,
    LEA = 0x2e5a3c,
    IR = 0x3a3d42,
    WG = 0x1c1418,
    GL = 0xd8ffe4;
  [
    [-0.68, -0.36, 0.05],
    [-0.38, -0.02, -0.06],
    [-0.04, 0.3, 0.07],
    [0.28, 0.56, -0.05],
  ].forEach(([a, b, t], i) =>
    g.cyl(
      0.024 + i * 0.002,
      0.03 - i * 0.001,
      b - a + 0.04,
      6,
      i % 2 ? W1 : W2,
      0,
      (a + b) / 2 + oy,
      0,
      0,
      0,
      t,
    ),
  );
  for (const y of [0.08, 0.2, 0.42])
    g.tor(0.034, 0.012, TAU, LEA, 0, y + oy, 0, Math.PI / 2);
  for (const s of [-1, 1]) {
    g.cyl(0.016, 0.022, 0.3, 5, W2, s * 0.055, 0.68 + oy, 0, 0, 0, -s * 0.38);
    g.cone(0.016, 0.08, 5, W1, s * 0.11, 0.86 + oy, 0, 0, 0, -s * 0.2);
  }
  g.sph(0.064, GL, 0, 0.76 + oy, 0);
  for (let k = 0; k < 4; k++) {
    const a = (k / 4) * TAU + 0.4;
    g.cyl(
      0.006,
      0.006,
      0.15,
      3,
      IR,
      Math.cos(a) * 0.064,
      0.76 + oy,
      Math.sin(a) * 0.064,
    );
  }
  g.cyl(0.07, 0.05, 0.02, 6, IR, 0, 0.84 + oy, 0);
  g.cyl(0.05, 0.07, 0.02, 6, IR, 0, 0.68 + oy, 0);
  g.sph(0.03, WG, 0, 0.9 + oy, 0);
  g.cone(0.018, 0.04, 4, WG, -0.02, 0.94 + oy, 0, 0, 0, 0.3);
  g.cone(0.018, 0.04, 4, WG, 0.02, 0.94 + oy, 0, 0, 0, -0.3);
  for (const s of [-1, 1]) {
    g.cone(
      0.075,
      0.3,
      3,
      WG,
      s * 0.16,
      0.92 + oy,
      0,
      0,
      0,
      s * (Math.PI / 2 + 0.25),
      1,
      1,
      0.22,
    );
    g.cone(
      0.04,
      0.18,
      3,
      WG,
      s * 0.13,
      0.86 + oy,
      0,
      0,
      0,
      s * (Math.PI / 2 - 0.35),
      1,
      1,
      0.22,
    );
  }
  g.sph(0.009, GL, -0.012, 0.905 + oy, 0.026);
  g.sph(0.009, GL, 0.012, 0.905 + oy, 0.026);
  return g;
}
// estandarte: asta larga con punta, travesaño dorado y paño rojo con un sol
function bannerGeo(g) {
  g.cyl(0.022, 0.026, 2.45, 6, 0x3a281c, 0, 0.52, 0);
  g.cone(0.04, 0.22, 4, 0xc8ccd2, 0, 1.85, 0);
  g.cyl(0.034, 0.034, 0.06, 6, GOLD, 0, 1.72, 0);
  g.box(0.52, 0.03, 0.03, GOLD, 0, 1.46, 0);
  for (const s of [-1, 1]) g.sph(0.025, GOLD, s * 0.27, 1.46, 0);
  g.box(0.46, 0.62, 0.012, 0x7a1414, 0, 1.13, 0);
  g.box(0.46, 0.03, 0.016, GOLD, 0, 0.83, 0);
  for (let i = 0; i < 4; i++)
    g.cone(0.03, 0.09, 4, 0x7a1414, -0.17 + i * 0.113, 0.77, 0, Math.PI);
  g.sph(0.075, 0xffd27a, 0, 1.17, 0.012, 0, 0, 0, 1, 1, 0.3);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU;
    g.box(
      0.016,
      0.07,
      0.01,
      0xffd27a,
      Math.sin(a) * 0.12,
      1.17 + Math.cos(a) * 0.12,
      0.012,
      0,
      0,
      -a,
    );
  }
  return g;
}
// ancla: caña de hierro con mango de cuero, brazos curvos arriba con uñas y una argolla con cadena abajo
function anchorGeo(g) {
  g.cyl(0.032, 0.036, 0.9, 6, 0x3a2a1e, 0, -0.18, 0);
  for (let i = 0; i < 5; i++)
    g.tor(0.04, 0.01, TAU, 0x5a3a24, 0, -0.5 + i * 0.14, 0, Math.PI / 2);
  g.cyl(0.04, 0.04, 1.0, 6, IRON, 0, 0.78, 0);
  g.box(0.42, 0.05, 0.05, IRON, 0, 0.62, 0);
  for (const s of [-1, 1]) g.sph(0.035, IRON, s * 0.21, 0.62, 0);
  g.tor(0.32, 0.05, Math.PI, 0x5c6168, 0, 1.28, 0, 0, 0, Math.PI);
  for (const s of [-1, 1]) {
    g.cone(
      0.09,
      0.2,
      4,
      0x6c7178,
      s * 0.33,
      1.32,
      0,
      0,
      0,
      -s * 0.5,
      1,
      1,
      0.45,
    );
  }
  g.tor(0.07, 0.018, TAU, IRON, 0, -0.68, 0);
  for (let i = 0; i < 3; i++)
    g.tor(0.04, 0.012, TAU, IRON, 0, -0.79 - i * 0.07, 0, 0, i % 2 ? R90 : 0);
  return g;
}
// disco segador: aro de acero con seis cuchillas y centro de bronce
function chakramGeo(g) {
  g.tor(0.15, 0.025, TAU, STEEL, 0, 0.16, 0);
  g.cyl(0.05, 0.05, 0.03, 8, GOLD, 0, 0.16, 0, R90);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * TAU;
    g.cone(
      0.045,
      0.12,
      3,
      0xd8dde4,
      Math.cos(a) * 0.2,
      0.16 + Math.sin(a) * 0.2,
      0,
      0,
      0,
      a - R90,
      1,
      1,
      0.25,
    );
  }
  return g;
}
const CGEO = {
  colonia: (g) => batStaff(g),
  estandarte: bannerGeo,
  ancla: anchorGeo,
  disco: chakramGeo,
};
const BONE = 0xc9b88e,
  BONE2 = 0x9a8760,
  IRON = 0x4a4d52,
  STEEL = 0x8d939a,
  RUST = 0x5b3a26,
  BLK = 0x0b0909,
  GOLD = 0xa77a2c,
  FLESH = 0x8a6a5c,
  WAX = 0xd8c9a0;
function skullTo(g, x, y, z, s, c = BONE, ry = 0) {
  g.sph(0.15, c, x, y + 0.05 * s, z, 0, ry, 0, s * 0.95, s * 1.02, s * 1.12);
  const cs = Math.cos(ry),
    sn = Math.sin(ry),
    o = (a, b) => [x + (a * cs + b * sn) * s, z + (-a * sn + b * cs) * s];
  let q = o(0, 0.09);
  g.box(0.17, 0.11, 0.12, c, q[0], y - 0.08 * s, q[1], 0, ry, 0, s);
  q = o(0, 0.07);
  g.box(0.14, 0.05, 0.13, BONE2, q[0], y - 0.165 * s, q[1], 0.15, ry, 0, s);
  for (const k of [-1, 1]) {
    q = o(k * 0.062, 0.135);
    g.sph(0.043, BLK, q[0], y + 0.02 * s, q[1], 0, 0, 0, s);
  }
  q = o(0, 0.152);
  g.box(0.03, 0.045, 0.02, BLK, q[0], y - 0.045 * s, q[1], 0, ry, 0, s);
  for (let i = -2; i <= 2; i++) {
    q = o(i * 0.028, 0.152);
    g.box(0.008, 0.05, 0.006, BLK, q[0], y - 0.118 * s, q[1], 0, ry, 0, s);
  }
}
const bone = (g, x, y, z, len, r, c, rx = 0, rz = 0) => {
  g.cyl(r, r, len, 5, c, x, y, z, rx, 0, rz);
};
const ROBE = (h, r, top = 0.16) => [
  [r * 1.05, 0],
  [r * 0.9, h * 0.2],
  [r * 0.72, h * 0.5],
  [r * 0.6, h * 0.72],
  [top * 1.3, h * 0.92],
  [top * 0.6, h],
];

// ---- modelos articulados. Cada pieza: {g, at:[x,y,z], par}
const MODELS = {
  esqueleto() {
    const b = new Geo(),
      hd = new Geo(),
      aL = new Geo(),
      aR = new Geo(),
      lL = new Geo(),
      lR = new Geo();
    for (let i = 0; i < 7; i++)
      b.box(0.07, 0.06, 0.07, BONE2, 0, 0.05 + i * 0.085, 0);
    for (let i = 0; i < 4; i++)
      b.tor(
        0.17 - i * 0.012,
        0.018,
        Math.PI * 1.7,
        BONE,
        0,
        0.55 - i * 0.085,
        0.02,
        Math.PI / 2,
        0,
        Math.PI * 0.65,
        1,
        0.8,
        1,
      );
    b.box(0.3, 0.1, 0.16, BONE2, 0, 0, 0);
    b.box(0.44, 0.05, 0.06, BONE, 0, 0.6, 0);
    b.cone(0.2, 0.3, 7, 0x3a2a20, 0, -0.12, 0, Math.PI, 0, 0, 1, 1, 0.8, 0.06);
    b.box(0.2, 0.16, 0.17, RUST, 0.22, 0.62, 0, 0, 0, -0.3);
    skullTo(hd, 0, 0.12, 0.02, 1.12);
    for (const a of [aL, aR]) {
      bone(a, 0, -0.16, 0, 0.32, 0.026, BONE);
      a.sph(0.04, BONE2, 0, -0.33, 0);
      bone(a, 0, -0.46, 0.06, 0.28, 0.022, BONE, -0.4);
      a.box(0.07, 0.08, 0.05, BONE2, 0, -0.62, 0.13);
    }
    aR.box(
      0.045,
      0.75,
      0.015,
      0x6f6a62,
      0,
      -0.6,
      0.52,
      Math.PI / 2 - 0.05,
      0,
      0,
    );
    aR.box(0.2, 0.03, 0.04, RUST, 0, -0.62, 0.17, 0, 0, 0);
    aL.cyl(0.24, 0.24, 0.04, 9, 0x4a3522, 0, -0.5, 0.18, Math.PI / 2, 0, 0);
    aL.sph(0.06, IRON, 0, -0.5, 0.21);
    for (const l of [lL, lR]) {
      bone(l, 0, -0.2, 0, 0.42, 0.032, BONE);
      l.sph(0.05, BONE2, 0, -0.42, 0.01);
      bone(l, 0, -0.63, 0, 0.4, 0.025, BONE);
      l.box(0.07, 0.05, 0.2, BONE2, 0, -0.85, 0.05);
    }
    return {
      h: 1.85,
      parts: {
        body: { g: b, at: [0, 0.9, 0] },
        head: { g: hd, at: [0, 0.62, 0], par: "body" },
        armL: { g: aL, at: [-0.25, 0.58, 0], par: "body" },
        armR: { g: aR, at: [0.25, 0.58, 0], par: "body" },
        legL: { g: lL, at: [-0.1, 0.88, 0] },
        legR: { g: lR, at: [0.1, 0.88, 0] },
      },
      eyes: {
        par: "head",
        c: 0xff5a1e,
        p: [
          [-0.07, 0.145, 0.165, 0.024],
          [0.07, 0.145, 0.165, 0.024],
        ],
      },
    };
  },
  reptante() {
    const b = new Geo(),
      hd = new Geo(),
      aL = new Geo(),
      aR = new Geo();
    b.add(
      new THREE.IcosahedronGeometry(0.3, 1),
      0x7a5a50,
      0,
      0,
      0,
      0,
      0,
      0,
      0.85,
      0.62,
      1.35,
      0.08,
    );
    for (let i = 0; i < 6; i++) {
      b.box(0.07, 0.13, 0.05, BONE, 0, 0.18 - i * 0.006, 0.28 - i * 0.12, -0.5);
      b.tor(0.21, 0.016, Math.PI, 0x9a7a66, 0, 0, 0.25 - i * 0.1, 0, 0, 0);
    }
    for (let i = 0; i < 5; i++)
      b.cyl(
        0.035,
        0.012,
        0.55,
        4,
        0x5e2620,
        (i - 2) * 0.07,
        -0.1,
        -0.6 - (i % 2) * 0.1,
        Math.PI / 2 - 0.12,
        0,
        (i - 2) * 0.12,
      );
    hd.add(
      new THREE.IcosahedronGeometry(0.17, 1),
      0x8d6f62,
      0,
      0.03,
      0.08,
      0,
      0,
      0,
      0.9,
      0.9,
      1.2,
      0.04,
    );
    hd.box(0.2, 0.05, 0.2, 0x3a1512, 0, -0.06, 0.18, 0.5);
    for (let i = 0; i < 7; i++) {
      hd.cone(
        0.016,
        0.08,
        4,
        BONE,
        (i - 3) * 0.028,
        -0.03,
        0.27,
        Math.PI,
        0,
        0,
      );
      hd.cone(0.016, 0.07, 4, BONE, (i - 3) * 0.028, -0.12, 0.24);
    }
    for (const a of [aL, aR]) {
      a.cyl(0.06, 0.05, 0.46, 5, 0x7a5a50, 0, 0.02, 0.16, 0.9, 0, 0);
      a.cyl(
        0.045,
        0.035,
        0.5,
        5,
        0x8d6f62,
        0,
        -0.02,
        0.5,
        -0.75 + Math.PI,
        0,
        0,
      );
      for (let i = 0; i < 4; i++)
        a.cone(
          0.018,
          0.2,
          4,
          0x2a2018,
          (i - 1.5) * 0.035,
          -0.21,
          0.74,
          1.9,
          0,
          0,
        );
    }
    return {
      h: 0.9,
      parts: {
        body: { g: b, at: [0, 0.38, 0] },
        head: { g: hd, at: [0, 0.12, 0.42], par: "body" },
        armL: { g: aL, at: [-0.27, 0.05, 0.2], par: "body" },
        armR: { g: aR, at: [0.27, 0.05, 0.2], par: "body" },
      },
      eyes: {
        par: "head",
        c: 0xffe27a,
        p: [
          [-0.07, 0.08, 0.25, 0.02],
          [0.07, 0.08, 0.25, 0.02],
          [0, 0.13, 0.23, 0.014],
        ],
      },
    };
  },
  penitente() {
    const b = new Geo(),
      hd = new Geo(),
      aL = new Geo(),
      aR = new Geo(),
      C = 0x2c1a1e;
    b.lathe(ROBE(1.45, 0.46, 0.2), 11, C, 0, 0, 0, 0, 0, 0, 1, 1, 1, 0.07);
    b.tor(0.27, 0.025, TAU, 0x8c7a4a, 0, 0.82, 0, Math.PI / 2, 0, 0);
    b.cyl(0.015, 0.015, 0.5, 4, 0x8c7a4a, 0.14, 0.58, 0.28);
    for (let i = 0; i < 5; i++)
      b.sph(
        0.05,
        BONE,
        Math.cos(i * 1.25) * 0.3,
        0.86,
        Math.sin(i * 1.25) * 0.3,
      );
    b.box(0.17, 0.95, 0.02, 0x5f1620, 0, 0.75, 0.34, 0.2, 0, 0);
    hd.cone(0.27, 0.95, 9, C, 0, 0.42, -0.03, -0.1, 0, 0, 1, 1, 1, 0.03);
    hd.add(
      new THREE.SphereGeometry(0.17, 7, 5),
      BLK,
      0,
      0.1,
      0.09,
      0,
      0,
      0,
      0.85,
      1.1,
      0.85,
    );
    for (const a of [aL, aR]) {
      a.cyl(0.07, 0.15, 0.5, 7, C, 0, -0.2, 0.1, -0.6, 0, 0, 1, 1, 1, 0.02);
      a.box(0.06, 0.14, 0.04, 0x9a8878, 0, -0.42, 0.27, -0.5);
    }
    aL.sph(0.09, 0x3b0d16, 0, -0.4, 0.4);
    return {
      h: 2.1,
      float: 1,
      parts: {
        body: { g: b, at: [0, 0.12, 0] },
        head: { g: hd, at: [0, 1.42, 0.03], par: "body" },
        armL: { g: aL, at: [-0.26, 1.22, 0], par: "body" },
        armR: { g: aR, at: [0.26, 1.22, 0], par: "body" },
      },
      eyes: {
        par: "head",
        c: 0xff2248,
        p: [
          [-0.06, 0.13, 0.23, 0.022],
          [0.06, 0.13, 0.23, 0.022],
        ],
      },
    };
  },
  ahorcada() {
    const b = new Geo(),
      hd = new Geo(),
      aL = new Geo(),
      aR = new Geo(),
      C = 0x9fb0aa;
    b.lathe(
      [
        [0.5, 0],
        [0.36, 0.18],
        [0.4, 0.4],
        [0.27, 0.8],
        [0.2, 1.1],
        [0.22, 1.3],
        [0.08, 1.45],
      ],
      10,
      C,
      0,
      0,
      0,
      0,
      0,
      0,
      1,
      1,
      0.8,
      0.16,
    );
    for (let i = 0; i < 6; i++)
      b.cone(
        0.07,
        0.6,
        4,
        0x7d8e89,
        Math.cos(i) * 0.3,
        -0.1,
        Math.sin(i) * 0.25,
        Math.PI,
        0,
        0,
        1,
        1,
        0.4,
      );
    hd.add(
      new THREE.IcosahedronGeometry(0.16, 1),
      0xb5beb2,
      0,
      0.1,
      0.03,
      0,
      0,
      0.45,
      0.85,
      1.15,
      0.95,
    );
    hd.box(0.07, 0.13, 0.05, BLK, 0.03, 0, 0.15, 0, 0, 0.45);
    for (let i = 0; i < 9; i++)
      hd.cyl(
        0.028,
        0.008,
        0.75,
        4,
        0x14100f,
        Math.cos(i * 0.4 + 2.9) * 0.14,
        -0.16,
        -Math.abs(Math.sin(i * 0.4)) * 0.1 - 0.02,
        0.05,
        0,
        (i - 4) * 0.03,
      );
    hd.tor(0.12, 0.035, TAU, 0x8a6c3f, 0, -0.07, 0, Math.PI / 2 + 0.2, 0, 0);
    hd.cyl(0.03, 0.03, 1.2, 5, 0x8a6c3f, -0.1, 0.5, -0.14, 0.1, 0, 0.1);
    for (const a of [aL, aR]) {
      a.cyl(0.035, 0.03, 0.75, 5, 0xaab5aa, 0, -0.34, 0.06, -0.15);
      for (let i = 0; i < 4; i++)
        a.cone(
          0.013,
          0.26,
          4,
          0x1c1a18,
          (i - 1.5) * 0.028,
          -0.84,
          0.13,
          Math.PI - 0.2,
          0,
          (i - 1.5) * 0.1,
        );
    }
    return {
      h: 2.1,
      float: 1,
      ghost: 1,
      parts: {
        body: { g: b, at: [0, 0.35, 0] },
        head: { g: hd, at: [0, 1.48, 0.02], par: "body" },
        armL: { g: aL, at: [-0.24, 1.28, 0], par: "body" },
        armR: { g: aR, at: [0.24, 1.28, 0], par: "body" },
      },
      eyes: {
        par: "head",
        c: 0x9ffff0,
        p: [
          [-0.05, 0.13, 0.17, 0.022],
          [0.07, 0.17, 0.16, 0.022],
        ],
      },
    };
  },
  verdugo() {
    const b = new Geo(),
      hd = new Geo(),
      aL = new Geo(),
      aR = new Geo(),
      lL = new Geo(),
      lR = new Geo(),
      F = 0x7d6a58;
    b.add(
      new THREE.IcosahedronGeometry(0.55, 2),
      F,
      0,
      0.35,
      0.06,
      0,
      0,
      0,
      1,
      1.05,
      0.9,
      0.07,
    );
    b.sph(0.3, F, -0.42, 0.78, 0, 0, 0, 0, 1.1);
    b.sph(0.3, F, 0.42, 0.78, 0, 0, 0, 0, 1.1);
    b.box(0.72, 0.95, 0.05, 0x4a2118, 0, 0.05, 0.5, -0.12, 0, 0, 1, 1, 1, 0.03);
    b.tor(0.5, 0.045, TAU, 0x2a1b12, 0, 0.05, 0.04, Math.PI / 2, 0, 0);
    for (let i = 0; i < 5; i++)
      b.box(
        0.16,
        0.015,
        0.03,
        0x2a0c0a,
        -0.1 + (i % 2) * 0.05,
        0.4 + i * 0.08,
        0.56,
        0,
        0,
        0.6,
      );
    for (let i = 0; i < 3; i++) skullTo(b, -0.3 + i * 0.3, -0.1, 0.55, 0.7);
    hd.add(
      new THREE.CylinderGeometry(0.19, 0.24, 0.36, 7),
      0x2a2320,
      0,
      0.08,
      0.05,
      0,
      0,
      0,
      1,
      1,
      1,
      0.02,
    );
    hd.box(0.27, 0.03, 0.02, BLK, 0, 0.12, 0.255);
    hd.cone(0.19, 0.14, 7, 0x2a2320, 0, 0.32, 0.05);
    for (const k of [-1, 1])
      hd.cone(0.04, 0.3, 5, BONE2, k * 0.2, 0.28, 0.05, 0, 0, -k * 0.5);
    for (const a of [aL, aR]) {
      a.cyl(0.15, 0.12, 0.55, 7, F, 0, -0.25, 0, 0, 0, 0, 1, 1, 1, 0.03);
      a.cyl(0.13, 0.1, 0.5, 7, F, 0, -0.66, 0.1, -0.4, 0, 0, 1, 1, 1, 0.03);
      a.cyl(0.135, 0.12, 0.22, 7, IRON, 0, -0.7, 0.12, -0.4);
      a.sph(0.12, F, 0, -0.92, 0.22);
    }
    aR.cyl(0.035, 0.035, 1.5, 5, 0x3b2818, 0, -0.92, 0.6, Math.PI / 2, 0, 0);
    aR.box(0.05, 0.55, 0.5, 0x6b6c6e, 0, -0.98, 1.2, 0, 0, 0, 1, 1, 1, 0.04);
    aR.box(0.02, 0.6, 0.06, STEEL, 0, -0.98, 1.47);
    for (const l of [lL, lR]) {
      l.cyl(0.19, 0.14, 0.5, 7, 0x3a2b22, 0, -0.2, 0);
      l.cyl(0.14, 0.11, 0.4, 7, 0x2a2320, 0, -0.58, 0);
      l.box(0.2, 0.12, 0.34, 0x1d1815, 0, -0.78, 0.07);
    }
    return {
      h: 2.5,
      parts: {
        body: { g: b, at: [0, 0.95, 0] },
        head: { g: hd, at: [0, 0.92, 0.1], par: "body" },
        armL: { g: aL, at: [-0.6, 0.78, 0], par: "body" },
        armR: { g: aR, at: [0.6, 0.78, 0], par: "body" },
        legL: { g: lL, at: [-0.25, 0.84, 0] },
        legR: { g: lR, at: [0.25, 0.84, 0] },
      },
      eyes: {
        par: "head",
        c: 0xffa020,
        p: [
          [-0.07, 0.12, 0.262, 0.018],
          [0.07, 0.12, 0.262, 0.018],
        ],
      },
    };
  },
  hueco(C = 0x3d434a, cape = 0x3a1418, helm = 0, armed = 1) {
    const b = new Geo(),
      hd = new Geo(),
      aL = new Geo(),
      aR = new Geo(),
      lL = new Geo(),
      lR = new Geo();
    b.add(
      new THREE.CylinderGeometry(0.31, 0.22, 0.55, 8),
      C,
      0,
      0.36,
      0,
      0,
      0,
      0,
      1,
      1,
      0.72,
      0.02,
    );
    b.cyl(0.23, 0.3, 0.2, 8, C, 0, 0.02, 0, 0, 0, 0, 1, 1, 0.75);
    b.tor(0.235, 0.03, TAU, GOLD, 0, 0.12, 0, Math.PI / 2, 0, 0, 1, 0.75, 1);
    b.box(0.04, 0.5, 0.03, STEEL, 0, 0.38, 0.22, -0.1);
    b.box(0.56, 1.25, 0.03, cape, 0, 0.05, -0.26, 0.1, 0, 0, 1, 1, 1, 0.06);
    b.sph(0.18, C, -0.36, 0.6, 0, 0, 0, 0, 1.1, 0.85, 1);
    b.sph(0.18, C, 0.36, 0.6, 0, 0, 0, 0, 1.1, 0.85, 1);
    for (const k of [-1, 1])
      b.cone(0.035, 0.2, 5, STEEL, k * 0.42, 0.8, 0, 0, 0, -k * 0.4);
    hd.cyl(0.14, 0.17, 0.3, 8, C, 0, 0.13, 0.02);
    hd.add(
      new THREE.SphereGeometry(0.145, 8, 4, 0, TAU, 0, Math.PI / 2),
      C,
      0,
      0.27,
      0.02,
    );
    hd.box(0.2, 0.028, 0.03, BLK, 0, 0.17, 0.165);
    hd.box(0.02, 0.2, 0.03, STEEL, 0, 0.1, 0.175);
    for (let i = 0; i < 3; i++)
      for (const k of [-1, 1])
        hd.box(
          0.012,
          0.05,
          0.02,
          BLK,
          k * (0.035 + i * 0.022),
          0.06,
          0.175 - i * 0.008,
        );
    if (helm)
      for (let i = 0; i < 9; i++)
        hd.cone(
          0.028,
          0.22 + (i % 2) * 0.14,
          4,
          GOLD,
          Math.cos((i / 9) * TAU) * 0.16,
          0.38,
          Math.sin((i / 9) * TAU) * 0.16 + 0.02,
        );
    else
      for (const k of [-1, 1])
        hd.cone(0.035, 0.26, 5, BONE2, k * 0.15, 0.34, 0, 0, 0, -k * 0.7);
    for (const a of [aL, aR]) {
      a.cyl(0.085, 0.07, 0.32, 6, 0x24262a, 0, -0.15, 0);
      a.cyl(0.08, 0.06, 0.34, 6, C, 0, -0.44, 0.06, -0.35);
      a.box(0.1, 0.12, 0.1, IRON, 0, -0.63, 0.14);
    }
    if (armed) {
      aR.box(0.075, 1.15, 0.02, STEEL, 0, -0.6, 0.75, Math.PI / 2, 0, 0);
      aR.box(0.3, 0.05, 0.05, GOLD, 0, -0.62, 0.2);
    }
    if (armed)
      aL.add(
        new THREE.CylinderGeometry(0.34, 0.14, 0.85, 5, 1),
        0x2c2f35,
        0,
        -0.42,
        0.24,
        0,
        0.63,
        0,
        1,
        1,
        1,
      );
    if (armed) {
      aL.box(0.06, 0.6, 0.04, GOLD, 0, -0.4, 0.5);
      aL.box(0.34, 0.06, 0.04, GOLD, 0, -0.28, 0.5);
    }
    for (const l of [lL, lR]) {
      l.cyl(0.11, 0.085, 0.42, 6, C, 0, -0.2, 0);
      l.sph(0.085, STEEL, 0, -0.42, 0.03);
      l.cyl(0.085, 0.07, 0.4, 6, C, 0, -0.62, 0);
      l.box(0.13, 0.09, 0.28, IRON, 0, -0.84, 0.05);
    }
    return {
      h: 2.05,
      parts: {
        body: { g: b, at: [0, 0.94, 0] },
        head: { g: hd, at: [0, 0.68, 0], par: "body" },
        armL: { g: aL, at: [-0.38, 0.56, 0], par: "body" },
        armR: { g: aR, at: [0.38, 0.56, 0], par: "body" },
        legL: { g: lL, at: [-0.14, 0.9, 0] },
        legR: { g: lR, at: [0.14, 0.9, 0] },
      },
      eyes: {
        par: "head",
        c: 0x6ab8ff,
        p: [
          [-0.055, 0.17, 0.185, 0.018],
          [0.055, 0.17, 0.185, 0.018],
        ],
      },
    };
  },
  sepulturero() {
    const m = MODELS.esqueleto(),
      b = m.parts.body.g,
      a = (m.parts.armR.g = new Geo()),
      hd = m.parts.head.g;
    b.lathe(
      ROBE(1.5, 0.5, 0.24),
      10,
      0x23241f,
      0,
      -0.82,
      -0.1,
      0,
      0,
      0,
      1,
      1,
      0.7,
      0.12,
    );
    for (let i = 0; i < 7; i++)
      skullTo(b, -0.33 + i * 0.11, 0.62 + (i % 2) * 0.05, -0.2, 0.6);
    hd.cyl(0.42, 0.44, 0.03, 10, 0x15120f, 0, 0.3, 0);
    hd.cyl(0.19, 0.22, 0.3, 9, 0x15120f, 0, 0.44, 0, 0.08);
    bone(a, 0, -0.16, 0, 0.32, 0.035, BONE);
    bone(a, 0, -0.46, 0.06, 0.28, 0.03, BONE, -0.4);
    a.cyl(
      0.022,
      0.022,
      1.9,
      5,
      0x3b2818,
      0,
      -0.6,
      0.35,
      Math.PI / 2 - 0.1,
      0,
      0,
    );
    a.box(
      0.32,
      0.03,
      0.42,
      0x62605c,
      0,
      -0.69,
      1.42,
      -0.1,
      0,
      0,
      1,
      1,
      1,
      0.03,
    );
    a.box(0.34, 0.035, 0.04, STEEL, 0, -0.67, 1.63);
    m.parts.armL.g = new Geo();
    const l = m.parts.armL.g;
    bone(l, 0, -0.16, 0, 0.32, 0.035, BONE);
    bone(l, 0, -0.46, 0.06, 0.28, 0.03, BONE, -0.4);
    l.box(0.16, 0.2, 0.16, 0x2d2a22, 0, -0.8, 0.16);
    l.sph(0.06, 0xb8ff6a, 0, -0.8, 0.16);
    m.eyes.c = 0xb8ff6a;
    return m;
  },
  novia() {
    const m = MODELS.ahorcada(),
      b = m.parts.body.g,
      h = (m.parts.head.g = new Geo());
    b.lathe(
      [
        [0.95, -0.35],
        [0.7, 0],
        [0.5, 0.35],
        [0.3, 0.8],
      ],
      14,
      WAX,
      0,
      0,
      0,
      0,
      0,
      0,
      1,
      1,
      1,
      0.12,
    );
    for (let i = 0; i < 12; i++)
      b.cyl(
        0.03,
        0.04,
        0.2 + (i % 3) * 0.12,
        5,
        WAX,
        Math.cos(i * 0.52) * 0.72,
        0.1,
        Math.sin(i * 0.52) * 0.72,
      );
    h.add(
      new THREE.IcosahedronGeometry(0.17, 2),
      0xe0d3b0,
      0,
      0.1,
      0.03,
      0,
      0,
      0,
      0.85,
      1.2,
      0.95,
      0.02,
    );
    for (const k of [-1, 1]) {
      h.sph(0.04, BLK, k * 0.06, 0.13, 0.16);
      h.box(0.018, 0.16, 0.012, 0x2a0a0c, k * 0.06, 0.03, 0.175);
    }
    h.box(0.06, 0.015, 0.02, 0x4a1016, 0, -0.02, 0.165);
    for (let i = 0; i < 8; i++) {
      h.cyl(
        0.022,
        0.026,
        0.26 + (i % 2) * 0.1,
        5,
        WAX,
        Math.cos((i / 8) * TAU) * 0.17,
        0.33,
        Math.sin((i / 8) * TAU) * 0.17,
      );
    }
    h.add(
      new THREE.ConeGeometry(0.34, 1.3, 9, 1, true),
      0xb3a990,
      0,
      -0.25,
      -0.12,
      0.12,
      0,
      0,
      1,
      1,
      0.7,
      0.06,
    );
    m.ghost = 0;
    m.eyes = {
      par: "head",
      c: 0xffc860,
      p: [
        [-0.06, 0.13, 0.2, 0.02],
        [0.06, 0.13, 0.2, 0.02],
        ...Array.from({ length: 8 }, (_, i) => [
          Math.cos((i / 8) * TAU) * 0.17,
          0.5 + (i % 2) * 0.05,
          Math.sin((i / 8) * TAU) * 0.17,
          0.035,
        ]),
      ],
    };
    return m;
  },
  rey() {
    const m = MODELS.hueco(0x1d1a1e, 0x5a0f14, 1);
    m.eyes.c = 0xff2a10;
    const a = m.parts.armR.g;
    a.box(
      0.16,
      1.7,
      0.03,
      0x2a2226,
      0,
      -0.6,
      1.05,
      Math.PI / 2,
      0,
      0,
      1,
      1,
      1,
      0.03,
    );
    a.box(0.05, 1.6, 0.05, 0xc23018, 0, -0.6, 1.05, Math.PI / 2, 0, 0);
    const b = m.parts.body.g;
    skullTo(b, 0, 0.42, 0.24, 1);
    for (let i = 0; i < 6; i++)
      b.cone(
        0.03,
        0.5,
        4,
        BONE2,
        (i - 2.5) * 0.11,
        0.75,
        -0.22,
        -0.4,
        0,
        -(i - 2.5) * 0.18,
      );
    return m;
  },
  aliado0() {
    const m = MODELS.hueco(0x8c8a80, 0x7a1f22, 0, 0);
    m.parts.armL.g.mx("w_escudo", -0.02, -0.5, 0.22, 0, 0.85);
    return m;
  },
  aliado1() {
    const m = MODELS.hueco(0x4a3b28, 0x2c4030, 0, 0),
      h = (m.parts.head.g = new Geo());
    h.cone(0.24, 0.5, 8, 0x2c4030, 0, 0.22, -0.03, -0.25, 0, 0, 1, 1, 1, 0.02);
    h.add(new THREE.SphereGeometry(0.14, 7, 5), FLESH, 0, 0.1, 0.04);
    h.box(0.2, 0.09, 0.1, 0x1d2a20, 0, 0.03, 0.12);
    m.parts.body.g.cyl(
      0.08,
      0.07,
      0.6,
      6,
      0x3a2416,
      0.18,
      0.45,
      -0.3,
      0,
      0,
      0.35,
    );
    return m;
  },
  aliado2() {
    const m = MODELS.penitente();
    m.float = 0;
    m.parts.head.g = new Geo();
    m.parts.head.g.cone(
      0.26,
      0.45,
      9,
      0x2c1a1e,
      0,
      0.2,
      -0.03,
      -0.3,
      0,
      0,
      1,
      1,
      1,
      0.03,
    );
    m.parts.head.g.add(new THREE.SphereGeometry(0.17, 7, 5), BLK, 0, 0.1, 0.07);
    return m;
  },
  arquero() {
    const m = MODELS.esqueleto(),
      a = (m.parts.armL.g = new Geo()),
      r = (m.parts.armR.g = new Geo()),
      b = m.parts.body.g;
    for (const g of [a, r]) {
      bone(g, 0, -0.16, 0, 0.32, 0.026, BONE);
      g.sph(0.04, BONE2, 0, -0.33, 0);
      bone(g, 0, -0.46, 0.06, 0.28, 0.022, BONE, -0.4);
      g.box(0.07, 0.08, 0.05, BONE2, 0, -0.62, 0.13);
    }
    a.tor(0.5, 0.022, Math.PI, 0x3b2818, 0, -0.62, 0.1, Math.PI / 2, 0, 0);
    a.box(1, 0.008, 0.008, 0xbba77a, 0, -0.62, 0.1);
    b.lathe(
      [
        [0.34, 0],
        [0.3, 0.3],
        [0.14, 0.62],
      ],
      9,
      0x2a3026,
      0,
      0.05,
      -0.06,
      0,
      0,
      0,
      1,
      1,
      0.7,
      0.05,
    );
    b.cyl(0.07, 0.06, 0.5, 6, 0x3a2416, 0.12, 0.45, -0.22, 0, 0, 0.4);
    for (let i = 0; i < 4; i++)
      b.cyl(
        0.008,
        0.008,
        0.3,
        3,
        BONE,
        0.02 + i * 0.025,
        0.78,
        -0.22,
        0,
        0,
        0.4,
      );
    m.parts.head.g.cone(
      0.23,
      0.34,
      8,
      0x2a3026,
      0,
      0.26,
      -0.04,
      -0.2,
      0,
      0,
      1,
      1,
      1,
      0.03,
    );
    m.eyes.c = 0x8fe04a;
    return m;
  },
  craneo() {
    const b = new Geo(),
      q = () => new Geo().box(0.001, 0.001, 0.001, BLK);
    b.mx("calavera", 0, -0.3, 0);
    return {
      h: 1.7,
      float: 1,
      parts: {
        body: { g: b, at: [0, 1.25, 0] },
        head: { g: q(), at: [0, 0, 0], par: "body" },
        armL: { g: q(), at: [0, 0, 0], par: "body" },
        armR: { g: q(), at: [0, 0, 0], par: "body" },
      },
      eyes: {
        par: "head",
        c: 0x58b8ff,
        p: [
          [-0.14, 0, 0.27, 0.07],
          [0.14, 0, 0.27, 0.07],
        ],
      },
    };
  },
  hinchado() {
    const m = MODELS.verdugo(),
      b = (m.parts.body.g = new Geo()),
      h = (m.parts.head.g = new Geo()),
      F = 0x7a7a4a;
    b.add(
      new THREE.IcosahedronGeometry(0.62, 2),
      F,
      0,
      0.4,
      0.08,
      0,
      0,
      0,
      1,
      1.1,
      1,
      0.12,
    );
    const R = rng(9);
    for (let i = 0; i < 16; i++) {
      const a = R() * TAU,
        y = R.r(-0.3, 0.9);
      b.sph(
        R.r(0.06, 0.15),
        i % 3 ? 0xa8a83a : 0x6a2018,
        Math.cos(a) * 0.58 * Math.cos(y - 0.3),
        0.4 + y * 0.55,
        0.08 + Math.sin(a) * 0.58 * Math.cos(y - 0.3),
      );
    }
    h.sph(0.17, F, 0, 0.05, 0.05, 0, 0, 0, 1, 1.1, 1);
    h.box(0.15, 0.1, 0.08, 0x2a0c0a, 0, -0.04, 0.17);
    for (const g of ["armL", "armR"]) {
      const a = (m.parts[g].g = new Geo());
      a.cyl(0.1, 0.07, 0.5, 6, F, 0, -0.22, 0, 0, 0, 0, 1, 1, 1, 0.03);
      a.cyl(0.07, 0.05, 0.4, 6, F, 0, -0.58, 0.08, -0.4);
      a.box(0.1, 0.12, 0.06, F, 0, -0.8, 0.18);
    }
    m.h = 2.1;
    m.eyes = {
      par: "head",
      c: 0xd8ff3a,
      p: [
        [-0.06, 0.09, 0.2, 0.025],
        [0.06, 0.09, 0.2, 0.025],
      ],
    };
    return m;
  },
  campanera() {
    const m = MODELS.penitente(),
      b = (m.parts.body.g = new Geo()),
      h = (m.parts.head.g = new Geo()),
      C = 0x3a3424;
    b.lathe(ROBE(1.45, 0.5, 0.2), 11, C, 0, 0, 0, 0, 0, 0, 1, 1, 1, 0.07);
    b.box(0.5, 0.05, 0.4, GOLD, 0, 1.2, 0);
    for (const k of [-1, 1])
      b.cyl(0.025, 0.025, 1.1, 5, 0x3b2818, k * 0.4, 1.75, -0.12);
    b.cyl(0.03, 0.03, 0.95, 5, 0x3b2818, 0, 2.28, -0.12, 0, 0, Math.PI / 2);
    for (const [x, s] of [
      [0, 1],
      [-0.3, 0.6],
      [0.3, 0.6],
    ]) {
      b.lathe(
        [
          [0.17, 0],
          [0.13, 0.06],
          [0.1, 0.18],
          [0.04, 0.24],
          [0, 0.25],
        ],
        9,
        GOLD,
        x,
        2.24 - 0.27 * s,
        -0.12,
        0,
        0,
        0,
        s,
      );
      b.sph(0.035 * s, IRON, x, 2.23 - 0.27 * s, -0.12);
    }
    h.add(
      new THREE.IcosahedronGeometry(0.15, 1),
      0xb5a58a,
      0,
      0.1,
      0.04,
      0,
      0,
      0,
      0.85,
      1.15,
      0.95,
    );
    h.box(0.26, 0.07, 0.2, 0x5f1620, 0, 0.13, 0.09);
    h.cone(0.2, 0.3, 8, C, 0, 0.26, -0.03);
    m.h = 2.5;
    m.eyes = {
      par: "head",
      c: 0x7aff9a,
      p: [
        [-0.05, 0.13, 0.2, 0.018],
        [0.05, 0.13, 0.2, 0.018],
      ],
    };
    return m;
  },
  sombra() {
    const b = new Geo(),
      hd = new Geo(),
      aL = new Geo(),
      aR = new Geo(),
      C = 0x15131c;
    b.lathe(
      [
        [0.4, 0],
        [0.2, 0.3],
        [0.16, 0.8],
        [0.24, 1.15],
        [0.1, 1.4],
      ],
      9,
      C,
      0,
      0,
      0,
      0,
      0,
      0,
      1,
      1,
      0.7,
      0.12,
    );
    for (let i = 0; i < 7; i++)
      b.cone(
        0.06,
        0.5,
        4,
        C,
        Math.cos(i * 0.9) * 0.28,
        -0.06,
        Math.sin(i * 0.9) * 0.2,
        Math.PI,
      );
    hd.add(
      new THREE.IcosahedronGeometry(0.17, 1),
      0xcfc8c0,
      0,
      0.1,
      0.02,
      0,
      0,
      0,
      0.8,
      1.25,
      0.6,
    );
    hd.cone(0.25, 0.5, 8, C, 0, 0.24, -0.1, -0.35, 0, 0, 1, 1, 1, 0.03);
    for (const a of [aL, aR]) {
      a.cyl(0.04, 0.035, 0.5, 5, C, 0, -0.23, 0);
      a.cyl(0.035, 0.03, 0.5, 5, C, 0, -0.66, 0.1, -0.4);
      a.add(
        new THREE.ConeGeometry(0.05, 0.75, 4),
        STEEL,
        0,
        -0.88,
        0.55,
        Math.PI / 2,
        0,
        0,
        1,
        1,
        0.3,
      );
    }
    return {
      h: 2,
      float: 1,
      parts: {
        body: { g: b, at: [0, 0.25, 0] },
        head: { g: hd, at: [0, 1.4, 0.05], par: "body" },
        armL: { g: aL, at: [-0.24, 1.15, 0], par: "body" },
        armR: { g: aR, at: [0.24, 1.15, 0], par: "body" },
      },
      eyes: { par: "head", c: 0xb060ff, p: [[0, 0.13, 0.115, 0.03]] },
    };
  },
  gargola() {
    const m = MODELS.verdugo(),
      b = (m.parts.body.g = new Geo()),
      h = (m.parts.head.g = new Geo()),
      F = 0x5c6064,
      D = 0x3c4044;
    b.add(
      new THREE.IcosahedronGeometry(0.48, 1),
      F,
      0,
      0.4,
      0,
      0,
      0,
      0,
      1.1,
      1.05,
      0.8,
      0.09,
    );
    b.sph(0.26, D, -0.42, 0.75, 0);
    b.sph(0.26, D, 0.42, 0.75, 0);
    for (let i = 0; i < 5; i++)
      b.cone(0.05, 0.24, 4, D, 0, 0.85 - i * 0.2, -0.38, -1.1);
    for (const k of [-1, 1]) {
      b.cyl(0.05, 0.04, 1.1, 5, D, k * 0.62, 1.15, -0.35, 0, 0, -k * 0.85);
      for (let i = 0; i < 4; i++)
        b.box(
          0.26,
          1.05 - i * 0.16,
          0.025,
          0x484c50,
          k * (0.45 + i * 0.22),
          0.95 - i * 0.02 - (i % 2) * 0.08,
          -0.38 - i * 0.02,
          0,
          0,
          k * (0.1 + i * 0.06),
        );
    }
    h.add(
      new THREE.IcosahedronGeometry(0.23, 1),
      F,
      0,
      0.08,
      0.06,
      0,
      0,
      0,
      0.95,
      0.95,
      1.15,
      0.04,
    );
    h.box(0.2, 0.09, 0.18, D, 0, -0.06, 0.24);
    for (const k of [-1, 1]) {
      h.cone(0.06, 0.42, 5, D, k * 0.17, 0.3, -0.02, -0.5, 0, -k * 0.5);
      h.cone(0.02, 0.1, 4, BONE, k * 0.07, 0.02, 0.32);
    }
    for (const g of ["armL", "armR"]) {
      const a = (m.parts[g].g = new Geo());
      a.cyl(0.13, 0.1, 0.5, 6, F, 0, -0.22, 0, 0, 0, 0, 1, 1, 1, 0.03);
      a.cyl(0.11, 0.12, 0.5, 6, D, 0, -0.62, 0.1, -0.4, 0, 0, 1, 1, 1, 0.03);
      for (let i = 0; i < 3; i++)
        a.cone(0.035, 0.24, 4, 0x1c1e20, (i - 1) * 0.08, -0.92, 0.24, 2.6);
    }
    m.h = 2.2;
    m.eyes = {
      par: "head",
      c: 0xff7a20,
      p: [
        [-0.09, 0.12, 0.29, 0.032],
        [0.09, 0.12, 0.29, 0.032],
      ],
    };
    return m;
  },
};
const modelCache = {};
const glowMats = {};
const glowMat = (c) =>
  glowMats[c] ||
  (glowMats[c] = new THREE.MeshBasicMaterial({
    color: new THREE.Color(c).multiplyScalar(3),
  }));
function spawnModel(name) {
  if (SKINS[name]) return spawnSkin(name);
  if (MONS[name]) return spawnMon(name);
  const m =
    modelCache[name] ||
    (modelCache[name] = (() => {
      const d = MODELS[name]();
      for (const k in d.parts) d.parts[k].geo = d.parts[k].g.build();
      const e = new Geo();
      for (const p of d.eyes.p) e.sph(p[3], 0xffffff, p[0], p[1], p[2]);
      d.eyes.geo = e.build();
      return d;
    })());
  const g = new THREE.Group(),
    mat = new THREE.MeshPhongMaterial({
      map: grunge.map,
      vertexColors: true,
      shininess: 22,
      specular: 0x2a2a2a,
      emissive: 0x000000,
    });
  if (m.ghost) {
    mat.transparent = true;
    mat.opacity = 0.72;
    mat.emissive.set(0x16302c);
    mat.userData.base = 0x16302c;
  }
  const j = {};
  for (const k in m.parts) {
    const p = m.parts[k],
      o = new THREE.Mesh(p.geo, mat);
    o.position.set(...p.at);
    o.castShadow = true;
    j[k] = o;
    (p.par ? j[p.par] : g).add(o);
  }
  const ey = new THREE.Mesh(m.eyes.geo, glowMat(m.eyes.c));
  j[m.eyes.par].add(ey);
  j.eyes = ey;
  return { g, j, mat, def: m, baseY: m.parts.body.at[1] };
}

// ---- personajes con huesos (rigs.js). Cada enemigo tiene su propio esqueleto; malla y animaciones se comparten
const CLIP = {},
  SKG = {},
  _qa = new THREE.Quaternion(),
  _qb = new THREE.Quaternion();
function clip(n) {
  if (!CLIP[n]) {
    const c = RIG.clips[n];
    CLIP[n] = {
      T: c.T,
      F: c.F,
      q: new Int16Array(b64(c.q).buffer),
      p: new Float32Array(b64(c.p).buffer),
    };
    c.q = c.p = null;
  }
  return CLIP[n];
}
function skinGeo(d) {
  const q = new Int16Array(b64(d.p).buffer),
    nr = new Int8Array(b64(d.m).buffer),
    k = b64(d.c),
    j = b64(d.j),
    w = b64(d.w),
    n = d.n,
    P = new Float32Array(n * 3),
    N = new Float32Array(n * 3),
    C = new Float32Array(n * 3),
    U = new Float32Array(n * 2),
    J = new Uint16Array(n * 4),
    W = new Float32Array(n * 4);
  for (let i = 0; i < n * 3; i++) {
    P[i] = (q[i] / 32767) * d.s;
    N[i] = nr[i] / 127;
    const v = k[i] / 255;
    C[i] = v < 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  }
  for (let i = 0; i < n; i++) {
    U[i * 2] = (P[i * 3] + P[i * 3 + 2] * 0.6) * 0.7;
    U[i * 2 + 1] = P[i * 3 + 1] * 0.5;
    J[i * 4] = j[i * 2];
    J[i * 4 + 1] = j[i * 2 + 1];
    W[i * 4] = w[i] / 255;
    W[i * 4 + 1] = 1 - w[i] / 255;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(P, 3));
  g.setAttribute("normal", new THREE.BufferAttribute(N, 3));
  g.setAttribute("color", new THREE.BufferAttribute(C, 3));
  g.setAttribute("uv", new THREE.BufferAttribute(U, 2));
  g.setAttribute("skinIndex", new THREE.BufferAttribute(J, 4));
  g.setAttribute("skinWeight", new THREE.BufferAttribute(W, 4));
  g.setIndex(new THREE.BufferAttribute(new Uint16Array(b64(d.i).buffer), 1));
  return g;
}
// atk: animación de ataque, hit: en qué punto de ella cae el golpe, R/L: objeto en cada mano, eye: color de ojos
const SKINS = {
  osario: {
    ch: "minion",
    atk: "chop",
    hit: 0.42,
    R: "h_filo",
    L: "h_escudo",
    eye: 0xff5a1e,
  },
  enterrado: { ch: "minion", atk: "punch", hit: 0.36, eye: 0xff2a10 },
  saqueador: {
    ch: "warrior",
    atk: "big",
    hit: 0.42,
    R: "h_hacha",
    eye: 0xffb020,
  },
  arquero: {
    ch: "rogue",
    atk: "shoot",
    hit: 0.3,
    R: "h_ballesta",
    eye: 0x8fe04a,
    aim: "aim",
  },
  nigromante: {
    ch: "mage",
    atk: "cast",
    hit: 0.5,
    R: "h_baston",
    eye: 0xb060ff,
  },
};
// personajes jugables: pack de aventureros, con la cara en sombra y los ojos encendidos
SKINS.aliado0 = { ch: "templaria", hero: 0, eye: 0xffd890 };
SKINS.aliado1 = { ch: "cazador", hero: 1, eye: 0x9fe07a };
SKINS.aliado2 = { ch: "hereje", hero: 2, eye: 0xff5060 };
SKINS.aliado3 = { ch: "barbaro", hero: 3, eye: 0xffa040 };
SKINS.aliado4 = { ch: "nigromante", hero: 4, eye: 0x7dff5a };
SKINS.mercader = { ch: "mercader", hero: 5, eye: 0xffd040 };
// el huesero: el esqueleto con sombrero, sin su bastón, tras un mostrador de huesos
SKINS.huesero = { ch: "mage", eye: 0xffb347 };
const heroEyes = {},
  HEYE = [
    [0.36, 0.46],
    [0.34, 0.42],
    [0.34, 0.46],
    [0.34, 0.46],
    [0.34, 0.42],
    [0.34, 0.46],
  ];
const handGeo = {},
  LEG = 1.6;
function spawnSkin(name) {
  const K = SKINS[name],
    D = RIG.ch[K.ch],
    G0 =
      SKG[K.ch] ||
      (SKG[K.ch] = {
        b: skinGeo(D.b),
        e: D.e ? skinGeo(D.e) : null,
        inv: RIG.inv.map((m) => new THREE.Matrix4().fromArray(m)),
      });
  const bones = RIG.bones.map((b) => {
      const o = new THREE.Bone();
      o.name = b[0];
      o.position.fromArray(b[2]);
      o.quaternion.fromArray(b[3]);
      return o;
    }),
    g = new THREE.Group(),
    r = new THREE.Group(),
    by = {};
  RIG.bones.forEach((b, i) => {
    by[b[0]] = bones[i];
    (b[1] < 0 ? r : bones[b[1]]).add(bones[i]);
  });
  const mat = new THREE.MeshPhongMaterial({
      map: grunge.map,
      vertexColors: true,
      shininess: 22,
      specular: 0x2a2a2a,
      emissive: 0,
    }),
    sk = new THREE.Skeleton(bones, G0.inv),
    I = new THREE.Matrix4();
  for (const [q, m] of [
    [G0.b, mat],
    [G0.e, glowMat(K.eye)],
  ]) {
    if (!q) continue;
    const s = new THREE.SkinnedMesh(q, m);
    s.bind(sk, I);
    s.frustumCulled = false;
    s.castShadow = m === mat;
    r.add(s);
  }
  for (const [h, b] of [
    [K.R, "handslot.r"],
    [K.L, "handslot.l"],
  ])
    if (h) {
      const m = new THREE.Mesh(
        handGeo[h] || (handGeo[h] = new Geo().mx(h).build()),
        propMat,
      );
      m.castShadow = true;
      by[b].add(m);
    }
  if (K.hero === 0 || K.hero === 5) {
    /* solo con casco o capucha: en los demás se ven los ojos pintados del modelo */ const e =
      new THREE.Mesh(
        heroEyes[K.hero] ||
          (heroEyes[K.hero] = new Geo()
            .sph(0.045, 0xffffff, -0.14, HEYE[K.hero][0], HEYE[K.hero][1])
            .sph(0.045, 0xffffff, 0.14, HEYE[K.hero][0], HEYE[K.hero][1])
            .build()),
        glowMat(K.eye),
      );
    by.head.add(e);
  }
  const s = K.hero !== undefined ? 0.74 : 1.95 / D.h;
  r.scale.setScalar(s * 0.98);
  g.add(r);
  // proporciones menos de muñeco: piernas, torso y brazos largos, cabeza pequeña
  for (const q of [".l", ".r"]) {
    const H = K.hero !== undefined,
      L = H ? 2.15 : LEG;
    by["upperleg" + q].scale.set(H ? 0.84 : 0.82, L, H ? 0.84 : 0.82);
    by["foot" + q].scale.set(1.15, 1 / L, 1.15);
    by["upperarm" + q].scale.set(
      H ? 0.82 : 0.85,
      H ? 1.5 : 1.28,
      H ? 0.82 : 0.85,
    );
    by["hand" + q].scale.set(H ? 0.95 : 1.1, H ? 0.62 : 0.85, H ? 0.95 : 1.1);
  }
  if (K.hero !== undefined) {
    by.spine.scale.set(0.84, 1.38, 0.84);
    by.head.scale.set(0.56, 0.4, 0.56);
  } else {
    by.spine.scale.set(0.92, 1.2, 0.92);
    by.head.scale.set(0.66, 0.58, 0.66);
  }
  const j = {};
  for (const k of ["body", "head", "armL", "armR", "eyes"])
    j[k] = new THREE.Object3D();
  return {
    g,
    j,
    mat,
    baseY: 0,
    def: { h: 1.85, parts: {}, skin: 1 },
    skin: {
      K,
      bones,
      by,
      hy: K.hero !== undefined ? 1.95 : 1.5,
      hips: by.hips,
      sk,
      t: Math.random() * 3,
    },
  };
}
// lleva el esqueleto a la pose del instante t, fundiendo con la anterior
function poseSkin(m, n, t, loop, mix) {
  const c = clip(n),
    f = ((loop ? ((t % c.T) + c.T) % c.T : clamp(t, 0, c.T)) / c.T) * (c.F - 1),
    a = Math.min(Math.floor(f), c.F - 1),
    b = Math.min(a + 1, c.F - 1),
    u = f - a,
    B = m.bones,
    n4 = B.length * 4;
  for (let i = 0; i < B.length; i++) {
    const x = a * n4 + i * 4,
      y = b * n4 + i * 4;
    _qa.set(
      c.q[x] / 32767,
      c.q[x + 1] / 32767,
      c.q[x + 2] / 32767,
      c.q[x + 3] / 32767,
    );
    _qb.set(
      c.q[y] / 32767,
      c.q[y + 1] / 32767,
      c.q[y + 2] / 32767,
      c.q[y + 3] / 32767,
    );
    _qa.slerp(_qb, u);
    B[i].quaternion.slerp(_qa, mix);
  }
  const p = m.hips.position,
    q = (k) => lerp(c.p[a * 3 + k], c.p[b * 3 + k], u);
  p.x = lerp(p.x, q(0), mix);
  p.y = lerp(p.y, q(1) * (m.hy || 1.5), mix);
  p.z = lerp(p.z, q(2), mix);
}
// ---- monstruos con animación por fotogramas (monsters.js)
// m: modelo, h: altura, tint, op: opacidad, atk/hit: ataque y momento del golpe, cast: gesto de los jefes, fps
const MONS = {
  sabueso: { m: "dog", h: 1.05, atk: "atk", hit: 0.5, rush: "leap" },
  penitente: { m: "wizard", h: 1.75, atk: "atk", hit: 0.6, fly: 0.35 },
  anima: {
    m: "wizard",
    h: 1.9,
    atk: "atk",
    hit: 0.6,
    fly: 0.25,
    tint: 0x9fe8e0,
    op: 0.62,
    glow: 0x1a3a38,
  },
  matarife: { m: "ogre", h: 2.35, atk: "atk", hit: 0.52 },
  caballero: { m: "hknight", h: 2.15, atk: "atk", hit: 0.5 },
  sinrostro: {
    m: "knight",
    h: 2,
    atk: "atk",
    hit: 0.5,
    tint: 0xb8a8d0,
    clear: 1,
  },
  bestia: { m: "demon", h: 1.55, atk: "atk", hit: 0.5, rush: "leap" },
  podrido: {
    m: "zombie",
    h: 2,
    atk: "atk",
    hit: 0.5,
    tint: 0xa8c060,
    wide: 1.5,
  },
  sacerdotisa: { m: "shalrath", h: 2.5, atk: "atk", hit: 0.5, tint: 0xffe0a0 },
  desollado: { m: "shambler", h: 2.35, atk: "atk", hit: 0.5, cast: "cast" },
  madre: {
    m: "shalrath",
    h: 3,
    atk: "atk",
    hit: 0.5,
    cast: "atk",
    tint: 0xffe8d0,
  },
  coloso: {
    m: "boss",
    h: 2.55,
    atk: "atk",
    hit: 0.48,
    cast: "atk",
    glow: 0x200800,
  },
  arbol: { m: "oldone", h: 2.5, atk: "idle", hit: 0.5 },
};
const MD = {};
function mdlData(n) {
  if (MD[n]) return MD[n];
  const D = MON[n],
    q = b64(D.p),
    V = D.v,
    F = D.f,
    P = new Float32Array(V * F * 3),
    N = new Float32Array(V * F * 3),
    ix = new Uint16Array(b64(D.i).buffer),
    U = new Float32Array(b64(D.u).buffer);
  for (let i = 0; i < ix.length; i += 3) {
    const t = ix[i + 1];
    ix[i + 1] = ix[i + 2];
    ix[i + 2] = t;
  }
  for (let i = 1; i < U.length; i += 2) U[i] = 1 - U[i];
  let lo = 1e9,
    hi = -1e9;
  for (let f = 0; f < F; f++)
    for (let v = 0; v < V; v++) {
      const a = (f * V + v) * 3,
        x = q[a] * D.s[0] + D.o[0],
        y = q[a + 1] * D.s[1] + D.o[1],
        z = q[a + 2] * D.s[2] + D.o[2];
      P[a] = y;
      P[a + 1] = z;
      P[a + 2] = x;
      if (f === (D.c.idle || D.c.walk)[0]) {
        lo = Math.min(lo, z);
        hi = Math.max(hi, z);
      }
    }
  // normales suaves, sumando por posición para que no se note la costura de la piel
  for (let f = 0; f < F; f++) {
    const o = f * V * 3,
      acc = new Map(),
      key = (v) =>
        q[o + v * 3] | (q[o + v * 3 + 1] << 8) | (q[o + v * 3 + 2] << 16);
    for (let i = 0; i < ix.length; i += 3) {
      const a = o + ix[i] * 3,
        b = o + ix[i + 1] * 3,
        c = o + ix[i + 2] * 3,
        ux = P[b] - P[a],
        uy = P[b + 1] - P[a + 1],
        uz = P[b + 2] - P[a + 2],
        wx = P[c] - P[a],
        wy = P[c + 1] - P[a + 1],
        wz = P[c + 2] - P[a + 2],
        nx = uy * wz - uz * wy,
        ny = uz * wx - ux * wz,
        nz = ux * wy - uy * wx;
      for (let k = 0; k < 3; k++) {
        const h = key(ix[i + k]);
        let s = acc.get(h);
        if (!s) acc.set(h, (s = [0, 0, 0]));
        s[0] += nx;
        s[1] += ny;
        s[2] += nz;
      }
    }
    for (let v = 0; v < V; v++) {
      const s = acc.get(key(v)) || [0, 1, 0],
        l = Math.hypot(...s) || 1;
      N[o + v * 3] = s[0] / l;
      N[o + v * 3 + 1] = s[1] / l;
      N[o + v * 3 + 2] = s[2] / l;
    }
  }
  const tex = (d) => {
    const im = new Image(),
      t = new THREE.Texture(im);
    t.colorSpace = THREE.SRGBColorSpace;
    t.magFilter = THREE.NearestFilter;
    t.minFilter = THREE.LinearMipmapLinearFilter;
    im.onload = () => {
      t.needsUpdate = true;
    };
    im.src = "data:image/png;base64," + d;
    return t;
  };
  MD[n] = {
    V,
    F,
    P,
    N,
    c: D.c,
    lo,
    hi,
    ix: new THREE.BufferAttribute(ix, 1),
    uv: new THREE.BufferAttribute(U, 2),
    map: tex(D.t),
    em: D.e ? tex(D.e) : null,
  };
  D.p = D.t = D.e = null;
  return MD[n];
}
function spawnMon(name) {
  const K = MONS[name],
    d = mdlData(K.m),
    g = new THREE.Group(),
    geo = new THREE.BufferGeometry(),
    pos = new THREE.BufferAttribute(new Float32Array(d.V * 3), 3),
    nor = new THREE.BufferAttribute(new Float32Array(d.V * 3), 3);
  pos.setUsage(THREE.DynamicDrawUsage);
  nor.setUsage(THREE.DynamicDrawUsage);
  geo.setAttribute("position", pos);
  geo.setAttribute("normal", nor);
  geo.setAttribute("uv", d.uv);
  geo.setIndex(d.ix);
  const mat = new THREE.MeshPhongMaterial({
    map: d.map,
    color: new THREE.Color(K.tint || 0xffffff).multiplyScalar(1.5),
    shininess: 20,
    specular: 0x2a2420,
    emissive: 0,
    side: THREE.DoubleSide,
  });
  if (K.op) {
    mat.transparent = true;
    mat.opacity = K.op;
  }
  mat.userData.base = K.glow || 0;
  const o = new THREE.Mesh(geo, mat);
  o.frustumCulled = false;
  o.castShadow = !K.op;
  const s = K.h / (d.hi - d.lo);
  o.scale.set(s * (K.wide || 1), s, s * (K.wide || 1));
  o.position.y = -d.lo * s;
  g.add(o);
  // brillo propio de la piel (ojos, brasas)
  let eye = null;
  if (d.em) {
    eye = new THREE.Mesh(
      geo,
      new THREE.MeshBasicMaterial({
        map: d.em,
        blending: THREE.AdditiveBlending,
        transparent: true,
        depthWrite: false,
        color: 0xffffff,
        side: THREE.DoubleSide,
      }),
    );
    eye.material.color.multiplyScalar(2.2);
    eye.frustumCulled = false;
    eye.scale.copy(o.scale).multiplyScalar(1.002);
    eye.position.copy(o.position);
    g.add(eye);
  }
  const j = {};
  for (const k of ["body", "head", "armL", "armR", "eyes"])
    j[k] = new THREE.Object3D();
  const R = {
    g,
    j,
    mat,
    baseY: 0,
    def: { h: K.h, parts: {}, skin: 1 },
    skin: { K, mdl: d, pos, nor, geo, eye, t: Math.random() * 3 },
  };
  poseMdl(R.skin, "idle", R.skin.t, true, 1);
  return R;
}
const mclip = (d, n) =>
  d.c[n] ||
  d.c[
    {
      idle: "walk",
      walk: d.c.run ? "run" : "idle",
      run: "walk",
      hit: "pain",
      pain: "idle",
      cast: "atk",
      rush: "run",
    }[n]
  ] ||
  d.c.idle ||
  d.c.walk;
function poseMdl(S, n, t, loop, mix) {
  const d = S.mdl,
    [a, c] = mclip(d, n),
    T = c / 10,
    f = loop ? ((((t % T) + T) % T) / T) * c : clamp(t / T, 0, 1) * (c - 1),
    i = Math.min(Math.floor(f), c - 1),
    k = loop ? (i + 1) % c : Math.min(i + 1, c - 1),
    u = f - i,
    A = (a + i) * d.V * 3,
    B = (a + k) * d.V * 3,
    n3 = d.V * 3,
    p = S.pos.array,
    q = S.nor.array;
  for (let v = 0; v < n3; v++) {
    p[v] += (d.P[A + v] + (d.P[B + v] - d.P[A + v]) * u - p[v]) * mix;
    q[v] += (d.N[A + v] + (d.N[B + v] - d.N[A + v]) * u - q[v]) * mix;
  }
  S.pos.needsUpdate = S.nor.needsUpdate = true;
}
const animLen = (S, n) => (S.mdl ? mclip(S.mdl, n)[1] / 10 : clip(n).T),
  animate = (S, ...a) => (S.mdl ? poseMdl(S, ...a) : poseSkin(S, ...a));
// ---- escena y tubería de render
const GFX = { scale: 1, shadows: true, hurt: 0, low: 0, fade: 1, flash: 0 };
let bA,
  bB,
  blurMat,
  bScene,
  renderer,
  scene,
  camera,
  vmScene,
  vmCam,
  rt,
  postScene,
  postCam,
  postMat,
  hemi,
  moon,
  pLight,
  keyLight,
  vmHemi,
  vmLight;
const pool = [],
  dyn = [];
function initGfx(cv) {
  renderer = new THREE.WebGLRenderer({
    canvas: cv,
    antialias: false,
    powerPreference: "high-performance",
  });
  renderer.autoClear = false;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  scene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(80, 1, 0.06, 90);
  camera.rotation.order = "YXZ";
  scene.fog = new THREE.FogExp2(0, 0.04);
  vmScene = new THREE.Scene();
  vmCam = new THREE.PerspectiveCamera(62, 1, 0.02, 5);
  vmHemi = new THREE.HemisphereLight(0x777788, 0x2a1c14, 0.9);
  vmLight = new THREE.PointLight(0xffa860, 2.2, 6);
  vmLight.position.set(-0.5, 0.25, -0.5);
  vmScene.add(vmHemi, vmLight);
  hemi = new THREE.HemisphereLight(0x556677, 0x221a14, 1);
  scene.add(hemi);
  moon = new THREE.DirectionalLight(0xffffff, 0);
  moon.position.set(5, 5.2, -6);
  scene.add(moon);
  pLight = new THREE.PointLight(0xffb06a, 14, 17, 1.6);
  scene.add(pLight);
  for (let i = 0; i < 6; i++) {
    const l = new THREE.PointLight(0xff8a3a, 0, 15, 1.7);
    l.userData = { t: null, k: 0 };
    pool.push(l);
    scene.add(l);
  }
  for (let i = 0; i < 2; i++) {
    const l = new THREE.PointLight(0xffffff, 0, 12, 1.6);
    dyn.push(l);
    scene.add(l);
  }
  keyLight = new THREE.SpotLight(0xffffff, 160, 40, 1.15, 0.7, 1.5);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(1024, 1024);
  keyLight.shadow.bias = -0.002;
  keyLight.shadow.normalBias = 0.03;
  keyLight.shadow.camera.near = 1;
  scene.add(keyLight, keyLight.target);
  rt = new THREE.WebGLRenderTarget(4, 4, {
    type: THREE.HalfFloatType,
    magFilter: THREE.NearestFilter,
    minFilter: THREE.LinearFilter,
  });
  postScene = new THREE.Scene();
  postCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  postMat = new THREE.ShaderMaterial({
    uniforms: {
      t: { value: rt.texture },
      bl: { value: null },
      time: { value: 0 },
      hurt: { value: 0 },
      low: { value: 0 },
      vhs: { value: 0 },
      amb: { value: 0 },
      fade: { value: 1 },
      flash: { value: 0 },
      res: { value: new THREE.Vector2() },
    },
    depthTest: false,
    depthWrite: false,
    vertexShader:
      "varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}",
    fragmentShader: `uniform sampler2D t,bl;uniform float time,hurt,low,vhs,amb,fade,flash;uniform vec2 res;varying vec2 u;
    float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
    float bay(vec2 p){p=mod(floor(p),4.);float a=mod(p.x,2.),b=mod(p.y,2.),c=floor(p.x/2.),d=floor(p.y/2.);float m=a+b-2.*a*b,n=c+d-2.*c*d;return (8.*m+4.*b+2.*n+d)/16.;}
    void main(){vec2 c=u-.5;float r=dot(c,c);vec2 px=1./res;vec2 uv=u;float roll=0.;
    if(vhs>.5){float ln=floor(u.y*res.y),fr=floor(time*24.);roll=smoothstep(.93,1.,sin(u.y*2.6-time*1.3));uv.x+=(h(vec2(ln,fr))-.5)*px.x*1.4+sin(u.y*36.+time*2.7)*px.x*.6+roll*(h(vec2(ln*.37,fr))-.4)*px.x*7.;}
    vec3 g=texture2D(bl,uv).rgb;float cb=vhs>.5?px.x*1.15:0.;
    vec3 k=vec3(texture2D(t,uv+c*r*.012+vec2(cb,0.)).r,texture2D(t,uv).g,texture2D(t,uv-c*r*.012-vec2(cb,0.)).b)+g*.55;
    k*=1.5;k=(k*(2.51*k+.03))/(k*(2.43*k+.59)+.14);k=clamp(k,0.,1.);k=mix(k*12.92,1.055*pow(max(k,vec3(.0001)),vec3(1./2.4))-.055,step(.0031308,k));
    float l=dot(k,vec3(.3,.59,.11));k=max(vec3(0.),mix(vec3(l),k,1.12));k=mix(k,vec3(l)*vec3(1.05,.9,.88),low*.6);
    k*=1.-smoothstep(.16,.7,r)*.75;k=mix(k,vec3(.42,.0,.01),clamp(hurt*smoothstep(.02,.42,r)*1.5+hurt*.12,0.,.9));k+=flash;
    k+=(h(u*res+time)-.5)*.022;vec2 q=u*res;
    if(amb>.5){float l3=dot(k,vec3(.3,.59,.11)),vg=1.-smoothstep(.1,.6,r),gr=h(u*res+time*37.)-.5;
      if(amb<1.5)k+=gr*.07;
      else if(amb<2.5){k*=mix(.12,1.,1.-smoothstep(.03,.3,r))*.92;k+=gr*.035;}
      else if(amb<3.5){k=mix(k,vec3(l3)*vec3(1.1,.94,.74),.72);k+=gr*.08;k*=(.95+.05*h(vec2(floor(time*16.),1.)))*mix(.55,1.,vg);k+=step(.997,h(vec2(floor(q.x*.5),floor(time*12.))))*.12;}
      else if(amb<4.5){k=mix(k,vec3(l3)*vec3(.82,.94,1.12),.55);k*=mix(.4,1.,vg)*(.94+.06*sin(time*1.2566));k.r+=(1.-vg)*.05;k+=gr*.03;}
      else{k=mix(k,vec3(.17,.18,.21),.16+.16*(1.-vg));k+=gr*.025;}}
    if(vhs>.5){float l2=dot(k,vec3(.3,.59,.11));k=mix(vec3(l2),k,.86)*vec3(1.04,.99,.92);k*=.92+.08*sin(u.y*res.y*3.14159);k+=(h(u*res+time*1.7)-.5)*.038+roll*h(vec2(q.x*.2,q.y+time))*.22;k=floor(k*31.+bay(q))/31.;}
    else k=floor(k*44.+bay(q))/44.;gl_FragColor=vec4(k*fade,1.);}`,
  });
  const bo = { type: THREE.HalfFloatType, depthBuffer: false };
  bA = new THREE.WebGLRenderTarget(4, 4, bo);
  bB = new THREE.WebGLRenderTarget(4, 4, bo);
  blurMat = new THREE.ShaderMaterial({
    uniforms: {
      t: { value: null },
      d: { value: new THREE.Vector2() },
      th: { value: 0 },
    },
    depthTest: false,
    depthWrite: false,
    vertexShader:
      "varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}",
    fragmentShader:
      "uniform sampler2D t;uniform vec2 d;uniform float th;varying vec2 u;void main(){vec3 s=vec3(0.);float n=0.;for(int i=-6;i<=6;i++){float w=exp(-float(i*i)*.07);s+=w*min(max(texture2D(t,u+d*float(i)).rgb-th,0.),vec3(4.));n+=w;}gl_FragColor=vec4(s/n,1.);}",
  });
  bScene = new THREE.Scene();
  bScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), blurMat));
  postMat.uniforms.bl.value = bB.texture;
  postScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), postMat));
  initParticles();
  resize();
  addEventListener("resize", resize);
}
function resize() {
  const w = innerWidth,
    h = innerHeight;
  renderer.setPixelRatio(1);
  renderer.setSize(w, h, false);
  const ih = opt.vhs ? 240 : Math.round(clamp(h * 0.72, 240, 560) * GFX.scale),
    /* modo retro: 240 líneas como la PS1 */ iw = Math.round((ih * w) / h);
  rt.setSize(iw, ih);
  bA.setSize(iw >> 2, ih >> 2);
  bB.setSize(iw >> 2, ih >> 2);
  postMat.uniforms.res.value.set(iw, ih);
  camera.aspect = vmCam.aspect = w / h;
  camera.fov = w < h ? 92 : 78;
  camera.updateProjectionMatrix();
  vmCam.updateProjectionMatrix();
}
function renderAll(time, showVm) {
  const u = postMat.uniforms;
  u.time.value = time % 10;
  u.vhs.value = opt.vhs ? 1 : 0;
  u.amb.value = opt.amb | 0;
  u.hurt.value = GFX.hurt;
  u.low.value = GFX.low;
  u.fade.value = GFX.fade;
  u.flash.value = GFX.flash;
  renderer.setRenderTarget(rt);
  renderer.setClearColor(scene.fog.color, 1);
  renderer.clear();
  renderer.render(scene, camera);
  if (showVm) {
    renderer.clearDepth();
    renderer.render(vmScene, vmCam);
  }
  const b = blurMat.uniforms;
  b.t.value = rt.texture;
  b.d.value.set(1 / bA.width, 0);
  b.th.value = 0.9;
  renderer.setRenderTarget(bA);
  renderer.render(bScene, postCam);
  b.t.value = bA.texture;
  b.d.value.set(0, 1 / bA.height);
  b.th.value = 0;
  renderer.setRenderTarget(bB);
  renderer.render(bScene, postCam);
  renderer.setRenderTarget(null);
  renderer.render(postScene, postCam);
}

// ---- partículas, llamas, salpicaduras
const PN = 1400,
  PT = {
    i: 0,
    p: new Float32Array(PN * 3),
    v: new Float32Array(PN * 3),
    c: new Float32Array(PN * 4),
    s: new Float32Array(PN),
    l: new Float32Array(PN),
    m: new Float32Array(PN),
    g: new Float32Array(PN),
    s0: new Float32Array(PN),
    a: new Float32Array(PN),
  };
let partPts,
  flamePts,
  splatMesh,
  splatI = 0;
const ptVert = `attribute float size;attribute vec4 col;varying vec4 c;varying float f;uniform float H;void main(){vec4 m=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*m;c=col;f=exp(-pow(length(m.xyz)*.04,2.));gl_PointSize=min(size*H/-m.z,H*.5);}`;
function initParticles() {
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(PT.p, 3));
  g.setAttribute("col", new THREE.BufferAttribute(PT.c, 4));
  g.setAttribute("size", new THREE.BufferAttribute(PT.s, 1));
  const bl = {
    transparent: true,
    depthWrite: false,
    blending: THREE.CustomBlending,
    blendSrc: THREE.OneFactor,
    blendDst: THREE.OneMinusSrcAlphaFactor,
  };
  partPts = new THREE.Points(
    g,
    new THREE.ShaderMaterial({
      uniforms: { H: { value: 500 } },
      vertexShader: ptVert,
      fragmentShader: `varying vec4 c;varying float f;void main(){vec2 p=gl_PointCoord-.5;float d=length(p)*2.;if(d>1.)discard;float a=c.a>.5?step(d,.85):(1.-d)*(1.-d);gl_FragColor=vec4(c.rgb*a*f,c.a>.5?a:0.);}`,
      ...bl,
    }),
  );
  partPts.frustumCulled = false;
  scene.add(partPts);
  splatMesh = new THREE.InstancedMesh(
    new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2),
    new THREE.MeshPhongMaterial({
      map: splatTex(),
      transparent: true,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      shininess: 60,
      specular: 0x552222,
    }),
    90,
  );
  splatMesh.frustumCulled = false;
  clearSplats();
  scene.add(splatMesh);
}
function clearSplats() {
  _m.makeScale(0, 0, 0);
  for (let i = 0; i < 90; i++) splatMesh.setMatrixAt(i, _m);
  splatMesh.instanceMatrix.needsUpdate = true;
}
function splatTex() {
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const x = c.getContext("2d"),
    R = rng(4);
  x.fillStyle = "#3c0606";
  for (let i = 0; i < 46; i++) {
    const a = R() * TAU,
      d = R() * R() * 27,
      r = (30 - d) * 0.28 * R() + 0.8;
    x.beginPath();
    x.arc(32 + Math.cos(a) * d, 32 + Math.sin(a) * d, r, 0, TAU);
    x.fill();
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.magFilter = THREE.NearestFilter;
  return t;
}
function splat(x, z, s) {
  _m.compose(
    _p.set(x, 0.02 + (splatI % 9) * 0.002, z),
    _q.setFromEuler(_e.set(0, Math.random() * 6, 0)),
    _s.set(s, 1, s),
  );
  splatMesh.setMatrixAt(splatI, _m);
  splatI = (splatI + 1) % 90;
  splatMesh.instanceMatrix.needsUpdate = true;
}
function part(x, y, z, vx, vy, vz, col, size, life, grav = 0, solid = 0) {
  const i = PT.i;
  PT.i = (i + 1) % PN;
  PT.p[i * 3] = x;
  PT.p[i * 3 + 1] = y;
  PT.p[i * 3 + 2] = z;
  PT.v[i * 3] = vx;
  PT.v[i * 3 + 1] = vy;
  PT.v[i * 3 + 2] = vz;
  _c.set(col);
  const k = solid ? 0.5 : 1.6;
  PT.c[i * 4] = _c.r * k;
  PT.c[i * 4 + 1] = _c.g * k;
  PT.c[i * 4 + 2] = _c.b * k;
  PT.c[i * 4 + 3] = solid;
  PT.s0[i] = size;
  PT.l[i] = PT.m[i] = life;
  PT.g[i] = grav;
}
function burst(x, y, z, n, col, sp, size, life, grav = 0, solid = 0) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * TAU,
      b = Math.random() * 2 - 1,
      s = sp * (0.3 + Math.random()),
      q = Math.sqrt(1 - b * b);
    part(
      x,
      y,
      z,
      Math.cos(a) * q * s,
      b * s + (grav ? sp * 0.35 : 0),
      Math.sin(a) * q * s,
      col,
      size * (0.5 + Math.random()),
      life * (0.5 + Math.random() * 0.7),
      grav,
      solid,
    );
  }
}
function tickParticles(dt) {
  for (let i = 0; i < PN; i++) {
    if (PT.l[i] <= 0) {
      PT.s[i] = 0;
      continue;
    }
    PT.l[i] -= dt;
    const k = i * 3;
    PT.v[k + 1] -= PT.g[i] * dt;
    PT.p[k] += PT.v[k] * dt;
    PT.p[k + 1] += PT.v[k + 1] * dt;
    PT.p[k + 2] += PT.v[k + 2] * dt;
    if (PT.p[k + 1] < 0.03 && PT.g[i] > 0) {
      PT.p[k + 1] = 0.03;
      PT.v[k] *= 0.4;
      PT.v[k + 2] *= 0.4;
      PT.v[k + 1] = 0;
    }
    PT.s[i] =
      PT.s0[i] *
      (PT.c[i * 4 + 3] ? Math.min(1, PT.l[i] * 4) : PT.l[i] / PT.m[i]);
  }
  const a = partPts.geometry.attributes;
  a.position.needsUpdate = a.col.needsUpdate = a.size.needsUpdate = true;
  partPts.material.uniforms.H.value = rt.height;
  if (flamePts) {
    flamePts.material.uniforms.H.value = rt.height;
    flamePts.material.uniforms.time.value += dt;
  }
}
function makeFlames(list, pure) {
  const g = new THREE.BufferGeometry(),
    p = [],
    c = [],
    s = [];
  list.forEach((f, i) => {
    _c.set(f.c);
    p.push(f.x, f.y + f.s * 0.18, f.z, f.x, f.y + f.s * 0.1, f.z);
    c.push(
      _c.r,
      _c.g,
      _c.b,
      ((i * 0.37) % 1) + 2,
      _c.r,
      _c.g,
      _c.b,
      (i * 0.37) % 1,
    );
    s.push(f.s, f.s * 5.5);
  });
  g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3));
  g.setAttribute("col", new THREE.Float32BufferAttribute(c, 4));
  g.setAttribute("size", new THREE.Float32BufferAttribute(s, 1));
  const m = new THREE.Points(
    g,
    new THREE.ShaderMaterial({
      uniforms: { H: { value: 500 }, time: { value: 0 } },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      vertexShader: ptVert.replace(
        "gl_Position=",
        "float L=length(m.xyz);m.xyz*=1.-min(size*.3,L*.5)/L;gl_Position=",
      ),
      fragmentShader:
        `varying vec4 c;varying float f;uniform float time;void main(){vec2 p=gl_PointCoord-.5;p.y=-p.y;float ph=fract(c.a)*40.;
    if(c.a<1.5){float d=length(p)*2.;float a=max(0.,1.-d);gl_FragColor=vec4(c.rgb*a*a*(.2+.04*sin(time*9.+ph)),1.)*f;return;}
    float y=p.y+.42;float w=sin(time*11.+ph+y*9.)*.07*y+sin(time*23.+ph*2.)*.03*y;float r=.27*sqrt(max(0.,y*2.2))*max(0.,1.-y*(1.12+.12*sin(time*13.+ph)));float d=abs(p.x+w)/max(r,.001);if(d>1.||y<0.)discard;
    vec3 k=mix(c.rgb*1.5+` +
        (pure ? "c.rgb*.35+vec3(.03)" : "vec3(.9,.7,.35)") +
        `,c.rgb*1.6,smoothstep(.1,.9,d+y*.5));gl_FragColor=vec4(k*1.7*f,1.);}`,
    }),
  );
  m.frustumCulled = false;
  return m;
}

const mxCache = {};
function mxGeo(m, B) {
  const k = m === "roca" ? "roca" + B.name : m;
  if (mxCache[k]) return mxCache[k];
  const g = new Geo();
  if (m === "roca") {
    const c = new THREE.Color(
      ...B.stone.map((v) => v / 255),
    ).convertSRGBToLinear();
    g.add(
      new THREE.IcosahedronGeometry(0.85, 1),
      c,
      0,
      0.35,
      0,
      0,
      0,
      0,
      1.1,
      1,
      0.9,
      0.28,
    );
    g.add(
      new THREE.IcosahedronGeometry(0.5, 1),
      c.clone().multiplyScalar(0.75),
      0.6,
      0.2,
      0.35,
      0,
      0,
      0,
      1,
      0.9,
      1,
      0.2,
    );
  } else g.mx(m);
  return (mxCache[k] = g.build());
}
function skyMesh(a, b, snow) {
  const m = new THREE.Mesh(
    new THREE.SphereGeometry(80, 24, 14),
    new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      fog: false,
      uniforms: { a: { value: a }, b: { value: b }, time: { value: 0 } },
      vertexShader:
        "varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
      fragmentShader: `varying vec3 d;uniform vec3 a,b;uniform float time;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+vec2(1.,1.)),f.x),f.y);}
  void main(){vec3 v=normalize(d);float y=max(v.y,0.);vec3 c=mix(b*1.35+a*.35,a,smoothstep(0.,.42,y));vec2 p=v.xz/(y+.22)*1.6+time*.012;float k=n(p)*.5+n(p*2.1)*.3+n(p*4.3)*.2;k=smoothstep(.42,.8,k);vec3 m=normalize(vec3(.5,.52,-.6));float g=dot(v,m);float disc=smoothstep(.9978,.9983,g);float cr=n(v.xy*26.)*.35;vec2 sp=v.xz/(y+.2)*62.,s=floor(sp);float st=step(.993,h(s))*smoothstep(0.,.25,y)*smoothstep(.34,.05,length(fract(sp)-.5))*(.5+.5*h(s+3.))*(.75+.25*sin(time*2.+h(s)*40.));
  c+=vec3(.9,.95,1.)*(disc*(1.5-cr)+pow(max(g,0.),90.)*.2+st*.7)*(1.-k*.8);c=mix(c,a*1.5+b*.4,k*.5*smoothstep(0.,.25,y));gl_FragColor=vec4(c*.62,1.);}`,
    }),
  );
  m.renderOrder = -1;
  m.frustumCulled = false;
  return m;
}
// círculo de runas en el suelo
const RUNE_FS = `varying vec2 u;uniform float time,on;uniform vec3 c;float L(float x,float w){return smoothstep(w,0.,abs(x));}void main(){float r=length(u),a=atan(u.y,u.x);if(r>1.)discard;float k=L(r-.96,.012)+L(r-.8,.01)+L(r-.5,.01);float b=a+time*.12,n=floor(b/6.28318*22.),f=fract(b/6.28318*22.)-.5,h=fract(sin(n*91.7)*437.5);float q=step(.83,r)*step(r,.93);float y=(r-.88)/.05;k+=q*(L(f-(h-.5)*.3,.05)+L(y-(h*2.-1.)*.6,.22)*step(abs(f),.28)+L(f+y*.22,.05)*step(.5,h))*.8;float d=a-time*.2;for(int i=0;i<2;i++){float m=mod(d+float(i)*.5236*2.,2.0944)-1.0472;k+=L(r*cos(m)-.4,.012)*step(r,.8);}gl_FragColor=vec4(c*k*(.55+.25*sin(time*1.6+r*5.))*on*smoothstep(0.,.3,r),1.);}`;
// puesto del mercader, con su género a la vista
function buildShop(G, L, c, r, fl, candle, S2, F) {
  const a = c.a,
    at = (x, z) => [
      c.x + Math.cos(a) * x + Math.sin(a) * z,
      c.z - Math.sin(a) * x + Math.cos(a) * z,
    ],
    m = (n, x, z, y = 0, ry = 0, s = 1) => {
      const p = at(x, z);
      G.mx(n, p[0], y, p[1], a + ry, s);
    },
    f = (x, z, y, s, k) => {
      const p = at(x, z);
      fl(p[0], y, p[1], s, k);
    };
  if (r.vend) {
    // el huesero: un mostrador largo con frascos y calaveras, estantes de fondo, sarcófago, costillar y lápidas
    for (const s of [-1, 1]) {
      m("a_candelabro", s * 3.3, 0.9);
      for (let k = 0; k < 6; k++)
        f(s * 3.3 + Math.cos(k * 1.05) * 0.45, 0.9 + Math.sin(k * 1.05) * 0.45, 1.88, 0.14);
    }
    const Y = 0.95;
    m("t_mesa", 0, 0.95, 0, 0, 1);
    m("k_estantes", 0, -1.6, 0, 0, 1);
    m("t_pocR", -1.35, 0.9, Y, 0, 1.15);
    m("t_pocV", -1.05, 1.05, Y, 0, 1.2);
    m("t_pocA", -0.75, 0.9, Y, 1, 1.15);
    m("t_monedas", -0.25, 0.95, Y);
    m("t_rollo", 0.4, 0.9, Y, 0.5, 1.3);
    m("a_craneos", 0.95, 0.95, Y, -0.3, 0.7);
    m("t_bolsa", 1.4, 1.05, Y, -0.4);
    candle(...((p) => [p[0], Y, p[1]])(at(-1.6, 0.8)), 0.2);
    candle(...((p) => [p[0], Y, p[1]])(at(1.65, 0.8)), 0.14);
    m("ataud", -3.9, -1, 0, -0.5, 1);
    m("costillas", -4.3, 1.4, 0, 0.6, 1.1);
    m("calavera", 4.2, 1.2, 0, -0.6, 1.15);
    m("tumbaA", 3.8, -1.2, 0, 0.2, 1);
    m("tumbaB", 3, -0.3, 0, -0.3, 1);
    m("a_atril", -3.2, 0.9, 0, 0.6, 1);
    m("t_libros", -3.2, 0.9, 1.22, 0.6, 0.8);
    m("tonel", 4.5, -2.6, 0, 0.3, 1);
    m("cajas", -3.4, -3.2, 0, 0.2);
    m("a_craneos", -3.6, -3.0, 1.8, 0.5, 0.8);
    if (!F.out) {
      const p = at(0, 1.9);
      G.mx("t_lampara", p[0], r.h - 2.1, p[1], 0, 1.4);
      for (let k = 0; k < 8; k++)
        fl(p[0] + Math.cos(k * 0.785) * 0.8, r.h - 1.35, p[1] + Math.sin(k * 0.785) * 0.8, 0.17);
    }
    const p = at(0, 1.9),
      q = at(0, -0.2);
    L.torches.push({ x: p[0], y: 2.9, z: p[1], room: r.id, pw: 0.9 });
    L.npc = { x: q[0], z: q[1], a, v: 1 };
    return;
  }
  for (const s of [-1, 1]) {
    m("t_puesto", s * 1.85, 0.1, 0, 0, 1);
    m("a_candelabro", s * 3.3, 0.9);
    for (let k = 0; k < 6; k++)
      f(
        s * 3.3 + Math.cos(k * 1.05) * 0.45,
        0.9 + Math.sin(k * 1.05) * 0.45,
        1.88,
        0.14,
      );
  }
  const Y = 1.12;
  m("t_pocR", -2.6, 0.3, Y, 0, 1.15);
  m("t_pocV", -2.3, 0.42, Y, 0, 1.2);
  m("t_pocA", -2, 0.28, Y, 1, 1.15);
  m("t_monedas", -1.5, 0.4, Y);
  m("t_rollo", -1.2, 0.2, Y, 0.5, 1.3);
  m("t_libros", 1.2, 0.3, Y, 0.3, 1.2);
  m("a_craneos", 1.65, 0.3, Y, -0.3, 0.7);
  m("t_monedas2", 2.1, 0.4, Y);
  m("t_bolsa", 2.55, 0.25, Y, -0.4);
  candle(...((p) => [p[0], Y, p[1]])(at(1.02, 0.42)), 0.22);
  candle(...((p) => [p[0], Y, p[1]])(at(-0.98, 0.4)), 0.13);
  m("t_armero", -3.9, -1.3, 0, 0.7);
  const w = (n, x, z, y, ry, s, rx, rz) => {
    const p = at(x, z);
    G.mx(n, p[0], y, p[1], a + ry, s, null, rx, rz);
  };
  w("w_mandoble", -4.1, -1.15, 0.12, 0.7, 0.95, -0.28, 0);
  w("w_hachon", -3.75, -1.2, 0.65, 0.7, 0.9, -0.28, 0.1);
  w("w_lanza", -3.45, -1.5, 0.6, 0.7, 0.85, -0.25, -0.1);
  m("t_baul", 3.8, -1, 0, -0.6, 1.1);
  m("t_estante", 3.4, -2.6, 0.55, -0.2, 1.2);
  m("barril", 4.5, 0.4);
  m("t_caldero", -4.4, 1.5);
  f(-4.4, 1.5, 0.62, 0.6, 0x50ff70);
  m("t_jaula", 4.3, -2.2, 0, 0.4);
  m("cajas", 1.4, -3.2, 0, 0.2);
  m("t_estan0", -3.1, -0.7, 1.2, 0, 1);
  m("t_estan1", 3.1, -0.7, 1.2, Math.PI, 1);
  if (!F.out) {
    const p = at(0, 1.9);
    G.mx("t_lampara", p[0], r.h - 2.1, p[1], 0, 1.4);
    for (let k = 0; k < 8; k++)
      fl(
        p[0] + Math.cos(k * 0.785) * 0.8,
        r.h - 1.35,
        p[1] + Math.sin(k * 0.785) * 0.8,
        0.17,
      );
  }
  const p = at(0, 1.9),
    q = at(0, 0.1);
  L.torches.push({ x: p[0], y: 2.9, z: p[1], room: r.id, pw: 0.9 });
  L.npc = { x: q[0], z: q[1], a, v: 0 };
}
// ---- construcción de la planta
let level = null;
// estatua de mejora: en la sala anterior a la final, junto a la puerta que da a ella (la «recepción»)
function placeStatue(F) {
  if (
    F._st !== undefined ||
    !F.corr ||
    F.exit === undefined ||
    !F.rooms[F.exit]
  )
    return;
  F._st = null;
  const sr = F.rooms.find((r) => r.kind === "estatua");
  if (sr) {
    const d = (F.doors || []).find((d) => d.room === sr.id && d.to === F.exit),
      ry = d ? Math.atan2(d.dx, d.dy) : 0;
    /* mira hacia la entrada */ F._st = { x: sr.x, z: sr.z, room: sr.id, ry };
    sr.cols.push({ x: sr.x, z: sr.z, r: 0.85, t: "estatua", ry });
    return;
  } /* sala propia */
  const prev = { 0: -1 },
    q = [0];
  while (q.length) {
    const id = q.shift();
    if (id === F.exit) break;
    for (const c of F.corr) {
      const o = c.a === id ? c.b : c.b === id ? c.a : -1;
      if (o >= 0 && prev[o] === undefined) {
        prev[o] = id;
        q.push(o);
      }
    }
  }
  const ante = prev[F.exit];
  if (ante === undefined || ante < 1) return;
  const r = F.rooms[ante],
    d = (F.doors || []).find((d) => d.room === ante && d.to === F.exit);
  if (!d) return;
  let x = d.x - d.dx * 2.4,
    z = d.z - d.dy * 2.4;
  if (F.cellAt(x, z) !== ante) {
    x = (d.x + r.x) / 2;
    z = (d.z + r.z) / 2;
  }
  F._st = { x, z, room: ante, ry: Math.atan2(d.dx, d.dy) };
  r.cols.push({ x, z, r: 0.85, t: "estatua", ry: F._st.ry });
}
function buildLevel(F) {
  placeStatue(F);
  if (level) {
    scene.remove(level.group);
    level.group.traverse((o) => {
      if (o.geometry && !o.userData.keep) o.geometry.dispose();
    });
  }
  const B = BIOMES[F.biome],
    M = biomeMats(F.biome),
    group = new THREE.Group(),
    L = { group, gates: [], chests: [], spikes: [], flames: [], torches: [] },
    twist =
      F.f > 9
        ? (((F.f * 37) % 100) / 100) * 0.25 - 0.12
        : F.f === 7
          ? 0.05
          : F.f === 8
            ? 0.1
            : 0; /* las plantas 7 y 8 repiten zona con otro tono */
  const tint = (c) => {
    const k = new THREE.Color(c);
    if (twist) k.offsetHSL(twist, 0, 0);
    return k;
  };
  const tc = tint(B.torch);
  const Q = {
    wall: [[], [], [], []],
    floor: [[], [], [], []],
    ceil: [[], [], [], []],
    bone: [[], [], [], []],
  };
  const quad = (q, o, u, v, n, uv, c) => {
    const P = [
      o,
      [o[0] + u[0], o[1] + u[1], o[2] + u[2]],
      [o[0] + u[0] + v[0], o[1] + u[1] + v[1], o[2] + u[2] + v[2]],
      [o[0] + v[0], o[1] + v[1], o[2] + v[2]],
    ];
    for (const i of [0, 1, 2, 0, 2, 3]) {
      q[0].push(...P[i]);
      q[1].push(...n);
      q[2].push(...uv[i]);
      q[3].push(c[i], c[i], c[i]);
    }
  };
  const sol = (i, j) => F.at(i, j) === -1;
  const inst = {},
    put = (m, x, z, ry, sc, y = 0, sy = 1) =>
      (inst[m] = inst[m] || []).push([x, y, z, ry, sc, sy]);
  if (F.out) {
    // zona abierta: suelo, borde y bosque alrededor
    const wk = (i, j) =>
      !F.hz || i < 0 || j < 0 || i >= F.W || j >= F.H
        ? 0
        : F.wet.has(j * F.W + i)
          ? 1
          : F.ruin.has(j * F.W + i)
            ? 2
            : 0; /* horda: río y ruinas se dibujan aparte */
    const near = (i, j, d) => {
        for (let a = -d; a <= d; a++)
          for (let b = -d; b <= d; b++) if (!sol(i + a, j + b)) return true;
        return false;
      },
      D4 = [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ];
    for (let j = -5; j < F.H + 5; j++)
      for (let i = -5; i < F.W + 5; i++) {
        const open = !sol(i, j),
          n3 = open || near(i, j, 5);
        if (!n3) continue;
        const x = i * T,
          z = j * T,
          c = open
            ? D4.some(([a, b]) => sol(i + a, j + b))
              ? 0.78
              : 1
            : near(i, j, 1)
              ? 0.55
              : 0.4;
        if (!(open && F.pits.has(j * F.W + i)) && wk(i, j) !== 1)
          quad(
            Q.floor,
            [x, 0, z],
            [0, 0, T],
            [T, 0, 0],
            [0, 1, 0],
            [
              [i, j],
              [i, j + 1],
              [i + 1, j + 1],
              [i + 1, j],
            ].map((q) => [q[0] * 0.5, q[1] * 0.5]),
            [c, c, c, c],
          );
        const R = rng(hash2(i * 977 + 5000, j * 131 + F.f)),
          cx = x + T / 2,
          cz = z + T / 2;
        if (open) {
          for (const [a, b] of D4)
            if (sol(i + a, j + b)) {
              const w2 = wk(i + a, j + b);
              if (w2 === 2) continue;
              if (w2 === 1) {
                if (R() < 0.45)
                  put(
                    "roca",
                    cx + a * (T / 2 - 0.1) + (a ? 0 : R.r(-1, 1)),
                    cz + b * (T / 2 - 0.1) + (a ? R.r(-1, 1) : 0),
                    R() * 6,
                    R.r(0.45, 0.8),
                    -0.2,
                  );
                continue;
              }
              const ex = cx + a * (T / 2 + 0.2),
                ez = cz + b * (T / 2 + 0.2);
              if (B.edge === "valla")
                put(
                  R() < 0.15 ? "vallaR" : "valla",
                  ex,
                  ez,
                  a ? Math.PI / 2 : 0,
                  0.88,
                );
              else
                for (const o of [-0.75, 0.75])
                  put(
                    "roca",
                    ex + a * 0.35 + (a ? 0 : o),
                    ez + b * 0.35 + (a ? o : 0),
                    R() * 6,
                    R.r(0.75, 1.35),
                    -0.15,
                  );
            }
          continue;
        }
        if (wk(i, j)) continue;
        if (near(i, j, 1)) {
          const m = R.pick(B.ring),
            q = /arbol|pino|nieve/.test(m);
          put(
            m,
            cx + R.r(-0.5, 0.5),
            cz + R.r(-0.5, 0.5),
            R() * 6,
            q ? R.r(0.85, 1.25) : R.r(0.9, 1.1),
          );
          if (q && B.edge === "roca")
            put(
              R.pick(B.ring),
              cx + R.r(-1.2, 1.2),
              cz + R.r(-1.2, 1.2),
              R() * 6,
              R.r(0.7, 1),
            );
        } else if (near(i, j, 3) && R() < 0.75) {
          const m = R.pick(B.far);
          if (m !== "cripta" || R() < 0.25)
            put(m, cx + R.r(-1, 1), cz + R.r(-1, 1), R() * 6, R.r(1, 1.5));
        }
      }
  } else if (B.kit) {
    // fortaleza: piezas modulares del pack
    for (let j = 0; j < F.H; j++)
      for (let i = 0; i < F.W; i++) {
        const id = F.at(i, j);
        if (id === -1) continue;
        const h = F.hgt[j * F.W + i],
          x = i * T,
          z = j * T,
          cx = x + T / 2,
          cz = z + T / 2,
          room = id < 1000,
          R = rng(hash2(i * 977 + 11, j * 131 + F.f)),
          v = R();
        if (!F.pits.has(j * F.W + i))
          put(
            v < 0.07 && room ? "k_reja" : v < 0.16 ? "k_suelo2" : "k_suelo",
            cx,
            cz,
            (R.i(0, 3) * Math.PI) / 2,
            1,
          );
        quad(
          Q.ceil,
          [x, h, z],
          [T, 0, 0],
          [0, 0, T],
          [0, -1, 0],
          [
            [i, j],
            [i + 1, j],
            [i + 1, j + 1],
            [i, j + 1],
          ],
          [0.55, 0.55, 0.55, 0.55],
        );
        for (const [dx, dy] of [
          [1, 0],
          [-1, 0],
          [0, 1],
          [0, -1],
        ]) {
          const nb = F.at(i + dx, j + dy);
          if (nb !== -1 && (!room || nb < 1000)) continue;
          const ry = Math.atan2(-dx, -dy),
            wx = cx + dx * (T / 2 + 0.375),
            wz = cz + dy * (T / 2 + 0.375),
            al = room
              ? Math.abs(dx ? j - F.rooms[id].cj : i - F.rooms[id].ci)
              : 9;
          if (!room) {
            put("k_muro", wx, wz, ry, 1, 0, 1.2);
            continue;
          }
          for (let k = 0; k * 3 < h - 0.1; k++) {
            if (nb !== -1 && k === 0) continue;
            const q = R();
            put(
              k
                ? al === 0 || al === 3
                  ? "k_ventana"
                  : "k_muro"
                : al === 2 || al === 4
                  ? "k_muro"
                  : q < 0.16
                    ? "k_arco"
                    : q < 0.28
                      ? "k_roto"
                      : q < 0.38
                        ? "k_celda"
                        : q < 0.46
                          ? "k_estantes"
                          : q < 0.6
                            ? "k_pilastra"
                            : "k_muro",
              wx,
              wz,
              ry,
              1,
              k * 3,
            );
          }
        }
      }
  } else
    for (let j = 0; j < F.H; j++)
      for (let i = 0; i < F.W; i++) {
        const id = F.at(i, j);
        if (id === -1) continue;
        const h = F.hgt[j * F.W + i],
          x = i * T,
          z = j * T,
          ao = (a, b) => {
            let n = 0;
            for (const [p, q] of [
              [a, b],
              [a - 1, b],
              [a, b - 1],
              [a - 1, b - 1],
            ])
              if (sol(p, q)) n++;
            return [1, 0.5, 0.42, 0.4][n] ?? 0.4;
          };
        const c = [ao(i, j), ao(i, j + 1), ao(i + 1, j + 1), ao(i + 1, j)];
        if (!F.pits.has(j * F.W + i))
          quad(
            Q.floor,
            [x, 0, z],
            [0, 0, T],
            [T, 0, 0],
            [0, 1, 0],
            [
              [i, j],
              [i, j + 1],
              [i + 1, j + 1],
              [i + 1, j],
            ].map((a) => [a[0], a[1]]),
            c,
          );
        quad(
          Q.ceil,
          [x, h, z],
          [T, 0, 0],
          [0, 0, T],
          [0, -1, 0],
          [
            [i, j],
            [i + 1, j],
            [i + 1, j + 1],
            [i, j + 1],
          ],
          [c[0], c[3], c[2], c[1]].map((v) => v * 0.7),
        );
        const bones =
          (id < 1000 && F.rooms[id].bones) ||
          (F.biome === 0 && hash2(i, j) % 9 === 0);
        for (const [dx, dy] of [
          [1, 0],
          [-1, 0],
          [0, 1],
          [0, -1],
        ]) {
          const nb = F.at(i + dx, j + dy),
            nh = nb === -1 ? 0 : F.hgt[(j + dy) * F.W + i + dx];
          if (nh >= h) continue;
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
                    : [-T, 0, 0],
            n = [-dx, 0, -dy];
          const cl = sol(i + Math.sign(-u[0]), j + Math.sign(-u[2])) ? 0.55 : 1,
            cr = sol(i + Math.sign(u[0]), j + Math.sign(u[2])) ? 0.55 : 1;
          const ys = [
              ...new Set([
                nh,
                ...[0.9, 2.7, h - 1.3].filter((v) => v > nh && v < h),
                h,
              ]),
            ].sort((a, b) => a - b),
            lum = (y) => (y < 0.1 ? 0.42 : y > h - 0.1 ? 0.3 : 1);
          for (let k = 0; k + 1 < ys.length; k++) {
            const a = ys[k],
              b = ys[k + 1],
              q = bones && a >= 0.9 && b <= 2.71 && !nh ? Q.bone : Q.wall;
            quad(
              q,
              [o[0], a, o[2]],
              u,
              [0, b - a, 0],
              n,
              [
                [0, a / T],
                [1, a / T],
                [1, b / T],
                [0, b / T],
              ],
              [cl * lum(a), cr * lum(a), cr * lum(b), cl * lum(b)],
            );
          }
        }
      }
  flora(F, B, put, sol);
  const G = new Geo(),
    st = new THREE.Color(...B.stone.map((v) => v / 255))
      .convertSRGBToLinear()
      .multiplyScalar(1.1),
    S1 = st.clone(),
    S2 = st.clone().multiplyScalar(0.6),
    fl = (x, y, z, s, c = tc) => L.flames.push({ x, y, z, s, c });
  buildTraps(L, F, G, group, quad, Q, S1, S2, fl);
  hangings(F, B, G);
  buildHorde(L, F, G, group, quad, Q, S1, S2, fl, put);
  for (const m in inst) {
    const g = mxGeo(m, B),
      by = {};
    for (const q of inst[m]) {
      const k = F.out ? Math.floor(q[0] / 45) + "," + Math.floor(q[2] / 45) : 0;
      (by[k] = by[k] || []).push(q);
    }
    /* por zonas: lo que queda a la espalda no se dibuja */ for (const k in by) {
      const im = new THREE.InstancedMesh(g, propMat, by[k].length);
      by[k].forEach((q, i) => {
        _m.compose(
          _p.set(q[0], q[1], q[2]),
          _q.setFromEuler(_e.set(0, q[3], 0)),
          _s.set(q[4], q[4] * q[5], q[4]),
        );
        im.setMatrixAt(i, _m);
      });
      im.receiveShadow = !!B.kit;
      im.userData.keep = true;
      im.frustumCulled = F.out;
      if (F.out) im.computeBoundingSphere();
      group.add(im);
    }
  }
  if (F.out) {
    L.sky = skyMesh(tint(B.sky), tint(B.fog), B.snow);
    group.add(L.sky);
    buildLand(L, F, B, tint(B.sky), tint(B.fog));
  }
  moon.intensity = F.out ? 1.5 : 0;
  moon.color.set(B.key);
  for (const k in Q) {
    if (!Q[k][0].length) continue;
    const g = new THREE.BufferGeometry();
    ["position", "normal", "uv", "color"].forEach((n, i) =>
      g.setAttribute(
        n,
        new THREE.Float32BufferAttribute(Q[k][i], i === 2 ? 2 : 3),
      ),
    );
    const m = new THREE.Mesh(g, M[k]);
    m.receiveShadow = true;
    group.add(m);
  }
  // decorado fundido
  const candle = (x, y, z, h, r = 0.035) => {
    G.cyl(r, r * 1.15, h, 6, WAX, x, y + h / 2, z);
    fl(x, y + h, z, 0.16);
  };
  const sh = new THREE.Shape(
    [
      [-1.5, 0],
      [-1.14, 0],
      [-1.14, 1.7],
      [-1.05, 2.15],
      [-0.82, 2.6],
      [-0.45, 3],
      [0, 3.32],
      [0.45, 3],
      [0.82, 2.6],
      [1.05, 2.15],
      [1.14, 1.7],
      [1.14, 0],
      [1.5, 0],
      [1.5, 3.75],
      [0, 4.3],
      [-1.5, 3.75],
    ].map((p) => new THREE.Vector2(...p)),
  );
  const arch = new THREE.ExtrudeGeometry(sh, {
    depth: 0.55,
    bevelEnabled: false,
  });
  const gateG = new Geo();
  for (let i = -4; i <= 4; i++) {
    gateG.cyl(0.035, 0.035, 3.5, 5, IRON, i * 0.25, 1.75, 0);
    gateG.cone(0.05, 0.16, 5, STEEL, i * 0.25, 0.02, 0, Math.PI, 0, 0);
  }
  for (let i = 0; i < 5; i++)
    gateG.box(2.2, 0.06, 0.05, RUST, 0, 0.5 + i * 0.68, 0);
  const gateGeo = gateG.build();
  const thG = new Geo();
  if (B.thorns) {
    const R = rng(31);
    for (let i = 0; i < 26; i++) {
      const x = R.r(-1.15, 1.15),
        h = R.r(0.6, 2.9);
      thG.cyl(
        0.03,
        0.055,
        R.r(1, 1.9),
        5,
        0x2a1d14,
        x,
        h,
        R.r(-0.15, 0.15),
        R.r(-0.4, 0.4),
        0,
        R.r(-1.3, 1.3),
      );
      for (let k = 0; k < 3; k++)
        thG.cone(
          0.03,
          0.24,
          4,
          0x5a3a28,
          x + R.r(-0.3, 0.3),
          h + R.r(-0.4, 0.4),
          R.r(-0.1, 0.1),
          R.r(-2, 2),
          0,
          R.r(-2, 2),
        );
    }
  }
  const thGeo = B.thorns ? thG.build() : null;
  for (const d of F.doors) {
    const ry = Math.atan2(d.dx, d.dy),
      r = F.rooms[d.room];
    G.add(arch, S1, d.x - d.dx * 0.28, 0, d.z - d.dy * 0.28, 0, ry, 0);
    G.mx(
      "calavera",
      d.x - d.dx * 0.42,
      3.45,
      d.z - d.dy * 0.42,
      ry + Math.PI,
      1.1,
    );
    if (
      r.kind !== "altar" &&
      r.kind !== "chest" &&
      r.kind !== "shop" &&
      r.kind !== "evento" &&
      r.kind !== "estatua"
    ) {
      const m = new THREE.Mesh(thGeo || gateGeo, propMat);
      m.position.set(d.x + d.dx * 0.42, F.out ? -3.7 : 3.65, d.z + d.dy * 0.42);
      m.rotation.y = ry;
      m.castShadow = true;
      group.add(m);
      L.gates.push({ m, room: d.room, d, k: 0 });
    }
  }
  const rib = (x, z, ry, span, y0, y1) => {
    const N = 8;
    for (const s of [-1, 1])
      for (let k = 0; k < N; k++) {
        const f = (t) => [
            s * span * Math.cos((t * Math.PI) / 2) ** 0.8,
            y0 + (y1 - y0) * Math.sin((t * Math.PI) / 2),
          ],
          a = f(k / N),
          b = f((k + 1) / N),
          dx = b[0] - a[0],
          dy = b[1] - a[1],
          mx = (a[0] + b[0]) / 2;
        G.box(
          Math.hypot(dx, dy) + 0.08,
          0.3,
          0.34,
          S2,
          x + mx * Math.cos(ry),
          (a[1] + b[1]) / 2,
          z - mx * Math.sin(ry),
          0,
          ry,
          Math.atan2(dy, dx),
        );
      }
  };
  for (const r of F.rooms) {
    const w = (r.x1 - r.x0 + 1) * T,
      d = (r.y1 - r.y0 + 1) * T,
      mx = ((r.x0 + r.x1 + 1) / 2) * T,
      mz = ((r.y0 + r.y1 + 1) / 2) * T;
    if (!F.out && !B.kit)
      for (const s of [-1, 1]) {
        rib(mx, r.z + s * 4.5, 0, w / 2, 3.4, r.h - 0.1);
        rib(r.x + s * 4.5, mz, Math.PI / 2, d / 2, 3.4, r.h - 0.1);
      }
    for (const c of r.cols) {
      if (c.t === "mx") {
        if (c.m === "roca") {
          G.add(
            new THREE.IcosahedronGeometry(1, 1),
            S1,
            c.x,
            0.4,
            c.z,
            0,
            c.a,
            0,
            1,
            0.9 + (c.a % 1) * 0.5,
            1,
            0.3,
          );
        } else G.mx(c.m, c.x, 0, c.z, c.a);
        if (c.m === "ermita") fl(c.x, 2.35, c.z, 0.22);
        continue;
      }
      if (c.t === "col" && F.out) {
        const q = hash2((c.x * 3) | 0, (c.z * 3) | 0);
        if (B.thorns && r.kind !== "boss")
          G.mx(
            B.snow ? "nieveG" : q % 2 ? "arbolG" : "pinoG",
            c.x,
            0,
            c.z,
            q % 6,
            1.15,
          );
        else {
          const hh = 2.6 + (q % 30) / 10;
          G.cyl(c.r * 1.4, c.r * 1.6, 0.4, 8, S2, c.x, 0.2, c.z);
          G.add(
            new THREE.CylinderGeometry(c.r * 0.85, c.r, hh, 8, 3),
            S1,
            c.x,
            hh / 2,
            c.z,
            0,
            0,
            (q % 10) / 90,
            1,
            1,
            1,
            0.12,
          );
          for (let k = 0; k < 3; k++)
            candle(
              c.x + Math.cos(k * 2.1) * c.r * 1.7,
              0,
              c.z + Math.sin(k * 2.1) * c.r * 1.7,
              0.15 + k * 0.1,
              0.05,
            );
        }
        continue;
      }
      if (c.t === "col" && B.kit) {
        for (let y = 0; y < c.h - 0.5; y += 3)
          G.mx(
            y ? "k_pilar0" : "k_pilar",
            c.x,
            y,
            c.z,
            ((hash2(c.x | 0, c.z | 0) % 4) * Math.PI) / 2,
            0.75 * (c.r / 0.65),
          );
        continue;
      }
      if (c.t === "col") {
        const R0 = c.r;
        G.cyl(R0 * 1.45, R0 * 1.6, 0.35, 8, S2, c.x, 0.17, c.z);
        G.cyl(R0 * 0.8, R0 * 0.85, c.h, 8, S1, c.x, c.h / 2, c.z);
        for (let k = 0; k < 4; k++)
          G.cyl(
            R0 * 0.28,
            R0 * 0.28,
            c.h,
            5,
            S2,
            c.x + Math.cos((k * TAU) / 4 + 0.78) * R0 * 0.85,
            c.h / 2,
            c.z + Math.sin((k * TAU) / 4 + 0.78) * R0 * 0.85,
          );
        G.cyl(R0 * 1.5, R0, 0.5, 8, S2, c.x, 3.5, c.z);
        if (r.kind === "boss" || hash2(c.x | 0, c.z | 0) % 2)
          for (let k = 0; k < 3; k++)
            candle(
              c.x + Math.cos(k * 2.1) * R0 * 1.7,
              0,
              c.z + Math.sin(k * 2.1) * R0 * 1.7,
              0.15 + k * 0.1,
              0.05,
            );
      }
      if (c.t === "altar") {
        const ya = F.start.yaw,
          bx = -Math.sin(ya),
          bz = -Math.cos(ya),
          at = (a, b) => [c.x + bz * a + bx * b, c.z - bx * a + bz * b],
          mxA = (m, a, b, y, ry = 0, sc = 1, t = null) => {
            const [x, z] = at(a, b);
            G.mx(m, x, y, z, ya + ry, sc, t);
          };
        for (const [q, h] of [
          [2.5, 0.14],
          [2.1, 0.28],
          [1.75, 0.42],
        ])
          G.cyl(
            q,
            q + 0.1,
            0.14,
            8,
            q > 2.2 ? S2 : S1,
            c.x,
            h - 0.07,
            c.z,
            0,
            ya + Math.PI / 8,
            0,
          );
        mxA("a_diosa", 0, 0.85, 0.95, 0, 1.12, 0x9a9890);
        G.cyl(
          0.62,
          0.78,
          0.6,
          8,
          S2,
          ...((p) => [p[0], 0.7, p[1]])(at(0, 0.85)),
        );
        mxA("a_mesa", 0, -0.25, 0.42, 0, 0.92);
        mxA("a_candelero", -0.72, -0.22, 1.48);
        mxA("a_candelero", 0.72, -0.22, 1.48);
        mxA("a_caliz", 0.22, -0.35, 1.47);
        mxA("a_craneos", -0.2, -0.3, 1.47, 0.3, 0.62);
        if (!c._dec) {
          c._dec = 1;
          for (const s of [-1, 1]) {
            const o = at(s * 3.3, 1.1),
              q = at(s * 1.75, 0.5);
            r.cols.push(
              { x: o[0], z: o[1], r: 0.55, t: "deco" },
              { x: q[0], z: q[1], r: 0.35, t: "deco" },
            );
          }
        } /* obeliscos y candelabros del altar con colisión */
        for (const s of [-1, 1]) {
          mxA("a_candelabro", s * 1.75, 0.5, 0.28, 0, 1.15);
          mxA("a_obelisco", s * 3.3, 1.1, 0, 0, 1.05);
          mxA("a_velas", s * 1.5, -1.1, 0.28, s);
          mxA("a_velas", s * 3.3, 0.35, 0, s, 1.2);
          const p = at(s * 1.75, 0.5);
          for (let k = 0; k < 6; k++)
            fl(
              p[0] + Math.cos(k * 1.05) * 0.52,
              2.44,
              p[1] + Math.sin(k * 1.05) * 0.52,
              0.15,
            );
          for (const [a, b, y] of [
            [s * 0.72, -0.22, 2.12],
            [s * 0.95, -0.22, 1.98],
            [s * 0.49, -0.22, 1.98],
            [s * 1.5, -1.1, 0.72],
            [s * 3.3, 0.35, 0.55],
          ]) {
            const q = at(a, b);
            fl(q[0], y, q[1], 0.17);
          }
          const o = at(s * 3.3, 1.1);
          fl(o[0], 3.25, o[1], 0.5, 0xffd890);
        }
        for (let k = 0; k < 14; k++) {
          const a = (k / 14) * TAU;
          candle(
            c.x + Math.cos(a) * 2.75,
            0,
            c.z + Math.sin(a) * 2.75,
            0.12 + (k % 4) * 0.09,
            0.05,
          );
        }
        {
          const p = at(0, -1.2);
          L.torches.push({ x: p[0], y: 2.8, z: p[1], room: r.id, pw: 0.55 });
        }
        L.altar = new THREE.Group();
        L.altar.position.set(c.x, 0, c.z);
        const hd = at(0, 0.85),
          halo = new THREE.Mesh(
            new Geo()
              .tor(0.62, 0.022, TAU, 0xffffff)
              .tor(0.72, 0.01, TAU, 0xffffff)
              .build(),
            glowMat(0xffc860),
          );
        halo.position.set(hd[0] - c.x, 4.35, hd[1] - c.z);
        halo.rotation.y = ya;
        L.halo = halo;
        L.rune = new THREE.Mesh(
          new THREE.CircleGeometry(3.6, 48).rotateX(-Math.PI / 2),
          new THREE.ShaderMaterial({
            transparent: true,
            depthWrite: false,
            blending: THREE.AdditiveBlending,
            uniforms: {
              time: { value: 0 },
              on: { value: 1 },
              c: { value: new THREE.Color(0xffb040) },
            },
            vertexShader:
              "varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
            fragmentShader: RUNE_FS,
          }),
        );
        L.rune.position.y = 0.035;
        const ray = new THREE.Mesh(
          new THREE.CylinderGeometry(0.75, 1.9, 7, 24, 1, true),
          new THREE.ShaderMaterial({
            transparent: true,
            depthWrite: false,
            side: THREE.DoubleSide,
            blending: THREE.AdditiveBlending,
            uniforms: { time: { value: 0 } },
            vertexShader:
              "varying vec2 u;varying float f;void main(){u=uv;vec3 n=normalize(normalMatrix*normal);vec4 m=modelViewMatrix*vec4(position,1.);f=abs(dot(n,normalize(m.xyz)));gl_Position=projectionMatrix*m;}",
            fragmentShader:
              "varying vec2 u;varying float f;uniform float time;void main(){float s=.6+.4*sin(u.x*44.+time*.7)*sin(u.x*17.-time*.4);gl_FragColor=vec4(vec3(1.,.8,.45)*s*f*f*.12*smoothstep(0.,.35,u.y)*smoothstep(1.,.5,u.y),1.);}",
          }),
        );
        ray.position.set(hd[0] - c.x, 3.6, hd[1] - c.z);
        L.ray = ray;
        L.altar.add(halo, L.rune, ray);
        group.add(L.altar);
      }
      if (c.t === "estatua") {
        // pedestal, estatua, dos candelabros, velas en corro y un halo: se ofrece ceniza como en el altar del principio
        const ry = c.ry || 0,
          sx = Math.cos(ry),
          sz = -Math.sin(ry);
        G.cyl(1.05, 1.15, 0.16, 8, S2, c.x, 0.08, c.z, 0, ry + Math.PI / 8, 0);
        G.cyl(0.8, 0.9, 0.22, 8, S1, c.x, 0.27, c.z, 0, ry + Math.PI / 8, 0);
        G.cyl(0.5, 0.6, 0.7, 8, S2, c.x, 0.73, c.z, 0, ry, 0);
        G.mx("a_diosa", c.x, 1.08, c.z, ry, 0.82, 0x9a9890);
        if (!c._dec) {
          c._dec = 1;
          for (const s of [-1, 1])
            r.cols.push({
              x: c.x + sx * s * 1.25,
              z: c.z + sz * s * 1.25,
              r: 0.3,
              t: "deco",
            });
        } /* los candelabros también chocan */
        for (const s of [-1, 1]) {
          G.mx(
            "a_candelabro",
            c.x + sx * s * 1.25,
            0,
            c.z + sz * s * 1.25,
            ry,
            0.85,
          );
          for (let k = 0; k < 6; k++)
            fl(
              c.x + sx * s * 1.25 + Math.cos(k * 1.05) * 0.38,
              1.8,
              c.z + sz * s * 1.25 + Math.sin(k * 1.05) * 0.38,
              0.12,
            );
        }
        for (let k = 0; k < 10; k++) {
          const a = (k / 10) * TAU;
          candle(
            c.x + Math.cos(a) * 1.7,
            0,
            c.z + Math.sin(a) * 1.7,
            0.1 + (k % 3) * 0.08,
            0.04,
          );
        }
        const halo = new THREE.Mesh(
          new Geo().tor(0.42, 0.018, TAU, 0xffffff).build(),
          glowMat(0xffc860),
        );
        halo.position.set(c.x, 3.2, c.z);
        halo.rotation.y = ry;
        group.add(halo);
        L.torches.push({ x: c.x, y: 2.6, z: c.z, room: r.id, pw: 0.4 });
      }
      if (c.t === "shop") buildShop(G, L, c, r, fl, candle, S2, F);
      if (c.t === "evento") buildEvento(G, L, c, r, S1, S2, candle);
      if (c.t === "sarc") {
        G.box(1.05, 0.75, 2.1, S1, c.x, 0.38, c.z, 0, c.a, 0);
        G.box(1.2, 0.16, 2.25, S2, c.x + 0.12, 0.83, c.z, 0, c.a + 0.12, 0.03);
        G.cyl(
          0.2,
          0.26,
          1.5,
          6,
          S1,
          c.x + 0.12,
          0.98,
          c.z,
          Math.PI / 2,
          c.a ? 0 : 0,
          c.a,
        );
      }
      if (c.t === "statue") {
        G.box(1, 0.6, 1, S2, c.x, 0.3, c.z);
        G.lathe(
          ROBE(1.9, 0.42, 0.24),
          9,
          S1,
          c.x,
          0.6,
          c.z,
          0,
          0,
          0,
          1,
          1,
          1,
          0.05,
        );
        if (hash2(c.x | 0, 5) % 2)
          G.sph(0.22, S1, c.x, 2.58, c.z, 0, 0, 0, 1, 1.2, 1);
        candle(c.x + 0.4, 0.6, c.z + 0.35, 0.2);
        candle(c.x - 0.38, 0.6, c.z + 0.4, 0.12);
      }
      if (c.t === "bones") {
        const R = rng(hash2((c.x * 9) | 0, (c.z * 9) | 0));
        for (let k = 0; k < 16; k++) {
          const a = R() * TAU,
            q = R() * 0.95;
          if (k < 6)
            G.mx(
              "calavera",
              c.x + Math.cos(a) * q,
              0.02 + (1 - q) * 0.3,
              c.z + Math.sin(a) * q,
              R() * 6,
              R.r(0.5, 0.68),
            );
          else if (k === 6)
            G.mx(
              "costillas",
              c.x + Math.cos(a) * q * 0.5,
              0,
              c.z + Math.sin(a) * q * 0.5,
              R() * 6,
              0.85,
            );
          else if (k < 9) continue;
          else
            /* calaveras y costillar del paquete, en vez de las hechas a mano */ G.cyl(
              0.035,
              0.035,
              0.6,
              5,
              BONE2,
              c.x + Math.cos(a) * q,
              0.1 + (1 - q) * 0.3,
              c.z + Math.sin(a) * q,
              R() * 3,
              0,
              1.4,
            );
        }
      }
      if (c.t === "stakes") {
        const R = rng(hash2((c.x * 9) | 0, (c.z * 7) | 0));
        for (let k = 0; k < 5; k++) {
          const x = c.x + R.r(-0.7, 0.7),
            z = c.z + R.r(-0.7, 0.7),
            h = R.r(1.3, 2.4);
          G.cyl(
            0.03,
            0.06,
            h,
            5,
            0x32231a,
            x,
            h / 2,
            z,
            R.r(-0.1, 0.1),
            0,
            R.r(-0.1, 0.1),
          );
          if (k < 4) skullTo(G, x, h + 0.05, z, 1.1, BONE, R() * 6);
        }
      }
      if (c.t === "chest") addChest(L, r.id, c.x, c.z);
    }
    for (const s of r.spikes) {
      const g = new Geo();
      for (let a = -2; a <= 2; a++)
        for (let b = -2; b <= 2; b++)
          g.cone(0.07, 0.95, 5, STEEL, a * 0.5, 0.45, b * 0.5);
      const m = new THREE.Mesh(g.build(), propMat);
      m.position.set(s.x, -1, s.z);
      group.add(m);
      L.spikes.push({ m, s });
      G.box(2.7, 0.05, 2.7, 0x2a2420, s.x, 0.005, s.z);
      for (let a = -2; a <= 2; a++)
        for (let b = -2; b <= 2; b++)
          G.cyl(0.1, 0.1, 0.02, 6, BLK, s.x + a * 0.5, 0.035, s.z + b * 0.5);
    }
  }
  if (F.out)
    for (const t of F.torches) {
      const x = t.x - t.dx * 0.25,
        z = t.z - t.dy * 0.25;
      G.cyl(0.04, 0.06, 2.1, 6, 0x2a1d14, x, 1.05, z);
      G.cyl(0.2, 0.08, 0.3, 7, RUST, x, 2.15, z);
      for (let k = 0; k < 3; k++)
        G.box(
          0.03,
          0.5,
          0.03,
          IRON,
          x + Math.cos(k * 2.1) * 0.17,
          2.3,
          z + Math.sin(k * 2.1) * 0.17,
        );
      fl(x, 2.25, z, 0.62);
      L.torches.push({ x, y: 2.6, z, room: t.room, pw: 1.1 });
    }
  else if (B.kit)
    for (const t of F.torches) {
      G.mx(
        "k_antorcha",
        t.x + t.dx * 0.26,
        t.y - 0.3,
        t.z + t.dy * 0.26,
        Math.atan2(-t.dx, -t.dy),
        1,
      );
      fl(t.x - t.dx * 0.05, t.y + 0.22, t.z - t.dy * 0.05, 0.55);
      L.torches.push({
        x: t.x - t.dx * 0.35,
        y: t.y + 0.35,
        z: t.z - t.dy * 0.35,
        room: t.room,
        pw: 1.15,
      });
    }
  else
    for (const t of F.torches) {
      G.box(
        0.16,
        0.5,
        0.08,
        IRON,
        t.x + t.dx * 0.2,
        t.y - 0.15,
        t.z + t.dy * 0.2,
        0,
        t.dx ? Math.PI / 2 : 0,
        0,
      );
      G.cyl(0.14, 0.06, 0.28, 7, RUST, t.x, t.y - 0.02, t.z);
      G.cyl(
        0.03,
        0.03,
        0.4,
        5,
        IRON,
        t.x + t.dx * 0.1,
        t.y - 0.2,
        t.z + t.dy * 0.1,
        t.dy * 0.7,
        0,
        -t.dx * 0.7,
      );
      fl(t.x, t.y + 0.06, t.z, 0.62);
      L.torches.push({
        x: t.x - t.dx * 0.35,
        y: t.y + 0.35,
        z: t.z - t.dy * 0.35,
        room: t.room,
        pw: 1,
      });
    }
  for (const p of F.props) {
    const ry = p.dx ? Math.PI / 2 : 0;
    if (p.t === "banner") {
      const a = Math.atan2(-p.dx, -p.dy),
        q = hash2((p.x * 7) | 0, (p.z * 5) | 0) % 4;
      G.mx(
        F.biome === 1
          ? "k_est2"
          : ["k_est1", "k_est4", "k_est3", B.kit ? "k_est2" : "k_est1"][q],
        p.x + p.dx * 0.3,
        1.35,
        p.z + p.dy * 0.3,
        a,
      );
      continue;
    }
    if (p.t === "banner") {
      G.box(
        1.1,
        2.6,
        0.03,
        F.biome === 1 ? 0x1c3a38 : 0x4d1216,
        p.x - p.dx * 0.05,
        3.1,
        p.z - p.dy * 0.05,
        0,
        ry,
        0,
        1,
        1,
        1,
        0.09,
      );
      G.cyl(
        0.035,
        0.035,
        1.4,
        5,
        IRON,
        p.x - p.dx * 0.08,
        4.42,
        p.z - p.dy * 0.08,
        0,
        ry,
        Math.PI / 2,
      );
      G.tor(
        0.25,
        0.03,
        TAU,
        GOLD,
        p.x - p.dx * 0.12,
        3.3,
        p.z - p.dy * 0.12,
        0,
        ry,
        0,
      );
      G.box(
        0.05,
        0.8,
        0.02,
        GOLD,
        p.x - p.dx * 0.12,
        3.1,
        p.z - p.dy * 0.12,
        0,
        ry,
        0,
      );
    } else {
      const x = p.x - p.dx * 1.1,
        z = p.z - p.dy * 1.1;
      for (let k = 0; k < 8; k++)
        G.cyl(
          0.02,
          0.02,
          1.3,
          4,
          RUST,
          x + Math.cos(k * 0.785) * 0.36,
          3.5,
          z + Math.sin(k * 0.785) * 0.36,
        );
      G.tor(0.36, 0.03, TAU, IRON, x, 2.85, z, Math.PI / 2);
      G.tor(0.36, 0.03, TAU, IRON, x, 4.15, z, Math.PI / 2);
      G.cone(0.4, 0.35, 8, IRON, x, 4.35, z);
      G.cyl(
        0.025,
        0.025,
        Math.max(0.1, p.h - 4.5),
        4,
        IRON,
        x,
        (p.h + 4.5) / 2,
        z,
      );
      skullTo(G, x, 3.02, z, 1.1, BONE, 2);
      G.cyl(0.03, 0.03, 0.6, 4, BONE2, x + 0.1, 2.95, z, 1.4, 0.5, 0);
    }
  }
  // pozo de salida
  const ex = F.rooms[F.exit],
    ed = ex.doors[0] || { dx: 0, dy: 1 },
    ea = Math.atan2(ed.dx, ed.dy);
  for (let k = 0; k < 18; k++) {
    const a = (k / 18) * TAU;
    G.box(
      0.72,
      0.12,
      0.5,
      k % 2 ? S1 : S2,
      ex.x + Math.cos(a) * 2.3,
      0.03,
      ex.z + Math.sin(a) * 2.3,
      0,
      -a + Math.PI / 2,
      0,
      1,
      1,
      1,
      0.03,
    );
  }
  const PU = { time: { value: 0 }, on: { value: 0 }, c: { value: tc } },
    pv =
      "varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}";
  L.portal = new THREE.Group();
  L.portal.position.set(ex.x, 0, ex.z);
  L.portal.material = { uniforms: PU };
  const pr = new THREE.Mesh(
    new THREE.CircleGeometry(2.5, 48).rotateX(-Math.PI / 2),
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: PU,
      vertexShader: pv,
      fragmentShader: RUNE_FS,
    }),
  );
  pr.position.y = 0.1;
  L.portal.add(pr);
  // el arco sale del suelo cuando la sala queda limpia
  const A = (L.arch = new THREE.Group()),
    ag = new Geo(),
    sc = S1.clone().multiplyScalar(1.5);
  ag.mx("p_anillo", 0, -0.25, 0, Math.PI / 2, 1.06, sc);
  for (const s of [-1, 1]) {
    ag.mx("a_obelisco", s * 2.75, 0, 0.1, 0, 1, sc);
    ag.mx("a_craneos", s * 1.7, 0, 0.75, -s * 0.4, 1.15);
    ag.mx("a_craneos", s * 1.7, 0, -0.75, Math.PI + s * 0.4, 1.15);
    ag.mx("a_velas", s * 2.2, 0, 0.8, s, 0.9);
  }
  const am = new THREE.Mesh(ag.build(), propMat);
  am.castShadow = true;
  A.add(am);
  A.rotation.y = ea;
  A.position.y = -5;
  A.visible = false;
  const sw = new THREE.Mesh(
    new THREE.CircleGeometry(1, 48),
    new THREE.ShaderMaterial({
      transparent: true,
      side: THREE.DoubleSide,
      uniforms: PU,
      vertexShader: pv,
      fragmentShader:
        "varying vec2 u;uniform float time,on;uniform vec3 c;void main(){float r=length(u),a=atan(u.y,u.x);float s=sin(a*3.+log(r+.03)*6.+time*2.4)*.5+.5;s*=sin(a*5.-log(r+.03)*4.+time*1.4)*.5+.5;float st=step(.985,fract(sin(dot(floor(vec2(a*14.,log(r+.03)*9.+time*3.)),vec2(12.9,78.2)))*43758.5));vec3 k=mix(vec3(.01,.004,.02),c,smoothstep(.05,.9,r))*(.3+s*2.8)+c*pow(r,7.)*3.2+vec3(1.)*st*smoothstep(.15,.5,r)*1.4;gl_FragColor=vec4(k*on,smoothstep(1.,.94,r));}",
    }),
  );
  sw.scale.set(1.5, 1.82, 1);
  sw.position.set(0, 1.98, 0);
  A.add(sw);
  L.gems = [];
  const gg = new Geo().mx("cristal").build();
  for (let k = 0; k < 6; k++) {
    const m = new THREE.Mesh(gg, glowMat(tc.getHex()));
    m.scale.setScalar(0.13 + (k % 3) * 0.05);
    A.add(m);
    L.gems.push(m);
  }
  L.portal.add(A);
  group.add(L.portal);
  const pm = new THREE.Mesh(G.build(), propMat);
  pm.castShadow = pm.receiveShadow = true;
  group.add(pm);
  if (F.biome === 1) {
    L.water = new THREE.Mesh(
      new THREE.PlaneGeometry(F.W * T, F.H * T).rotateX(-Math.PI / 2),
      new THREE.MeshPhongMaterial({
        color: 0x0c2a28,
        transparent: true,
        opacity: 0.6,
        shininess: 140,
        specular: 0xcfeee0,
        normalMap: (() => {
          const t = makeTex(
            128,
            (u, v) => [fbm(u, v, 6, 88, 3), 0, 0, 0],
            1.4,
          ).normalMap;
          t.repeat.set(F.W * 0.6, F.H * 0.6);
          return t;
        })(),
      }),
    );
    L.water.position.set((F.W * T) / 2, 0.16, (F.H * T) / 2);
    group.add(L.water);
  }
  if (flamePts) {
    scene.remove(flamePts);
    flamePts.geometry.dispose();
  }
  flamePts = makeFlames(L.flames);
  scene.add(flamePts);
  scene.fog.color.copy(tint(B.fog));
  scene.fog.density = B.dens * (F.mut && F.mut.id === "niebla" ? 1.9 : 1);
  hemi.color.set(B.amb);
  hemi.groundColor.set(B.ground);
  hemi.intensity = 2.6;
  keyLight.color.set(B.key);
  for (const l of pool) {
    l.userData.t = null;
    l.intensity = 0;
    l.color.copy(tc);
  }
  clearSplats();
  while (beams.length) dropBeam(0);
  PT.l.fill(0);
  scene.add(group);
  return (level = L);
}
// cofre: tablones de roble en tres tonos, flejes de hierro con remaches, esquineras doradas, patas y cerradura con ojo de llave
const CIRON = 0x2b2a2e,
  WOODS = [0x4a2c18, 0x3c2313, 0x56341c];
const chestBase = (() => {
  const g = new Geo(),
    W = 1.2,
    H = 0.52,
    D = 0.78;
  g.box(W - 0.02, H - 0.04, D - 0.02, 0x2a180c, 0, H / 2 + 0.02, 0);
  g.box(W - 0.1, 0.02, D - 0.1, 0x0d0705, 0, H + 0.005, 0); // cuerpo e interior oscuro
  for (let i = 0; i < 3; i++) {
    const y = 0.07 + i * 0.158 + 0.06;
    for (const s of [-1, 1])
      g.box(
        W,
        0.148,
        0.03,
        WOODS[(i + (s > 0 ? 0 : 1)) % 3],
        0,
        y,
        s * (D / 2),
      );
    for (const s of [-1, 1])
      g.box(0.03, 0.148, D, WOODS[(i + 2) % 3], s * (W / 2), y, 0);
  }
  for (const k of [-1, 1]) {
    g.box(0.1, H + 0.02, D + 0.05, CIRON, k * 0.38, H / 2 + 0.02, 0);
    for (const yy of [0.12, 0.3, 0.46])
      for (const s of [-1, 1])
        g.sph(0.017, 0x6a6660, k * 0.38, yy, s * (D / 2 + 0.028));
  }
  for (const x of [-1, 1])
    for (const z of [-1, 1]) {
      g.box(
        0.07,
        H + 0.03,
        0.07,
        GOLD,
        x * (W / 2 - 0.01),
        H / 2 + 0.02,
        z * (D / 2 - 0.01),
      );
      g.box(
        0.12,
        0.06,
        0.12,
        CIRON,
        x * (W / 2 - 0.05),
        0.03,
        z * (D / 2 - 0.05),
      );
    }
  g.box(0.22, 0.25, 0.025, GOLD, 0, 0.3, D / 2 + 0.03);
  g.box(0.16, 0.19, 0.02, 0x7a5a22, 0, 0.3, D / 2 + 0.04);
  g.cyl(0.025, 0.025, 0.03, 8, 0x0a0604, 0, 0.32, D / 2 + 0.05, Math.PI / 2);
  g.box(0.016, 0.05, 0.03, 0x0a0604, 0, 0.28, D / 2 + 0.05);
  for (let i = 0; i < 7; i++)
    g.sph(
      0.05 + (i % 3) * 0.015,
      i % 2 ? 0xe8b840 : 0xc8962c,
      (i - 3) * 0.12,
      H - 0.03 + (i % 2) * 0.03,
      ((i % 3) - 1) * 0.1,
    ); // monedas dentro
  return g.build();
})();
const chestLid = (() => {
  const g = new Geo(),
    W = 1.2,
    R = 0.39;
  g.add(
    new THREE.CylinderGeometry(R, R, W - 0.02, 10, 1, false, 0, Math.PI),
    WOODS[2],
    0,
    0,
    R,
    0,
    0,
    Math.PI / 2,
    1,
    1,
    1,
  );
  g.box(W - 0.03, 0.04, 2 * R - 0.01, 0x2a180c, 0, 0.02, R);
  for (const k of [-1, 0, 1])
    g.box(0.05, 0.03, 2 * R - 0.06, 0x1c1008, k * 0.3, -0.005, R); // fondo de la tapa: madera por dentro, para que no se vea hueca al abrir
  for (const k of [-1, 1])
    g.add(
      new THREE.CylinderGeometry(
        R + 0.025,
        R + 0.025,
        0.1,
        10,
        1,
        false,
        0,
        Math.PI,
      ),
      CIRON,
      k * 0.38,
      0,
      R,
      0,
      0,
      Math.PI / 2,
    );
  for (const k of [-1, 1])
    g.add(
      new THREE.CylinderGeometry(
        R + 0.03,
        R + 0.03,
        0.06,
        10,
        1,
        false,
        0,
        Math.PI,
      ),
      GOLD,
      k * (W / 2 - 0.03),
      0,
      R,
      0,
      0,
      Math.PI / 2,
    );
  g.box(W, 0.045, 0.06, GOLD, 0, 0.02, 2 * R);
  g.box(W, 0.045, 0.06, GOLD, 0, 0.02, 0); // borde dorado delante y detrás
  g.box(0.1, 0.2, 0.03, GOLD, 0, -0.06, 2 * R + 0.03);
  g.box(0.06, 0.06, 0.035, 0x7a5a22, 0, -0.13, 2 * R + 0.04); // pestillo que baja a la cerradura
  skullTo(g, 0, R * 0.78, R + R * 0.62, 0.55, BONE, 0); // calavera en la tapa
  return g.build();
})();
function addChest(L, id, x, z) {
  const g = new THREE.Group(),
    a = new THREE.Mesh(chestBase, propMat),
    b = new THREE.Mesh(chestLid, propMat);
  a.userData.keep = b.userData.keep = true;
  b.position.set(0, 0.52, -0.39);
  a.castShadow = b.castShadow = true;
  g.add(a, b);
  g.position.set(x, 0, z);
  L.group.add(g);
  const c = { id, x, z, lid: b, open: false, k: 0 };
  L.chests.push(c);
  return c;
}

// ---- armas en primera persona
const VM = { g: new THREE.Group(), cur: null, w: {}, left: null };
const isBow = (b) => b === "ballesta" || b === "arco",
  isHand = (b) => !!WP[b].hand;
// empuñadura en el origen y hoja hacia +y; arco y ballesta apuntan a -z
const WMODEL = {
  espada: (g) => g.mx("w_espada"),
  lanza: (g) => g.mx("w_lanza"),
  mandoble: (g) => g.mx("w_mandoble"),
  maza: (g) => g.mx("w_maza"),
  martillo: (g) => g.mx("w_martillo"),
  arco: (g) => g.mx("w_ballestaL", 0, -0.06, -0.12, Math.PI),
  ballesta: (g) => g.mx("w_ballesta", 0, -0.06, -0.12, Math.PI),
  dagas: (g) => g.mx("w_dagas"),
  hoz: (g) => g.mx("w_hoz", 0, 0, 0, Math.PI),
  cuchillos(g) {
    for (const s of [-1, 0, 1])
      g.mx("w_cuchillo", s * 0.05, 0, s * 0.012, 0, 1, null, 0, -s * 0.34);
  },
  fuego: (g) => g.sph(0.045, 0xffffff),
  hielo: (g) => g.mx("cristal", 0, 0, 0, 0, 0.12),
  geoda: (g) => g.sph(0.09, 0x9b8a70),
  rayo: (g) => g.sph(0.04, 0xffffff),
  luz: (g) => g.sph(0.048, 0xffffff),
  baculo: (g) => g.mx("w_baculo", 0, 0.22, 0, 0.6),
  hachas: (g) => g.mx("w_hachaA", 0, 0, 0, Math.PI, 1.08),
  hachon: (g) => g.mx("w_hachon"),
  alfanje: (g) => g.mx("w_alfanje"),
  garrote: (g) => g.mx("w_garrote"),
  arrojadiza: (g) => g.mx("w_hachaA", 0, 0, 0, Math.PI, 1.25),
  guadana: (g) => g.mx("w_guadana", 0, 0, 0, Math.PI),
  grimorio: (g) => g.mx("w_libro", 0, 0.2, 0, 0, 1.15),
  calaveras: (g) => g.mx("craneoQ", 0, 0, 0, Math.PI, 0.8),
  drenar: (g) => g.sph(0.05, 0xffffff),
  hueso: (g) => g.mx("w_hueso", 0, 0.22, 0, -1.3),
  colonia: (g) => batStaff(g, 0.22),
  estandarte: (g) => bannerGeo(g),
  ancla: (g) => anchorGeo(g),
  disco: (g) => chakramGeo(g),
  vacio: (g) => g.sph(0.05, 0xffffff),
};
const weaponGeo = {},
  wGeo = (b) =>
    weaponGeo[b] ||
    (weaponGeo[b] = (() => {
      const g = new Geo();
      WMODEL[b](g);
      return g.build();
    })());
const wMat = (b) =>
  isHand(b) && b !== "calaveras" ? glowMat(WP[b].hand) : propMat;
// hechizo flotando sobre la palma: núcleo, llama del color del hechizo y algo propio de cada uno
function spellOrb(b, col) {
  const o = new THREE.Group(),
    c = col || WP[b].hand,
    core = new THREE.Mesh(wGeo(b), wMat(b));
  o.add(core);
  o.core = core;
  o.fl = makeFlames(
    b === "hielo" || b === "rayo" || b === "luz" || b === "calaveras"
      ? [{ x: 0, y: -0.05, z: 0, s: 0.05, c }]
      : [
          { x: 0, y: -0.04, z: 0, s: 0.2, c },
          { x: 0.04, y: -0.04, z: 0.02, s: 0.13, c },
          { x: -0.04, y: -0.04, z: 0.02, s: 0.14, c },
        ],
    true,
  );
  o.add(o.fl);
  o.bits = new THREE.Group();
  o.add(o.bits);
  const bit = (geo, n, r, s) => {
    for (let i = 0; i < n; i++) {
      const m = new THREE.Mesh(geo, glowMat(c));
      m.scale.setScalar(s);
      m.userData = { a: (i / n) * TAU, r };
      o.bits.add(m);
    }
  };
  if (b === "hielo") {
    const g = new Geo().mx("copo").build();
    bit(g, 3, 0.16, 0.045);
  }
  if (b === "luz") {
    const g = new Geo()
        .tor(0.13, 0.006, TAU, 0xffffff)
        .tor(0.17, 0.004, TAU, 0xffffff, 0, 0, 0, 1.2, 0.5)
        .build(),
      m = new THREE.Mesh(g, glowMat(c));
    m.userData = { a: 0, r: 0 };
    o.bits.add(m);
  }
  if (b === "drenar") bit(new Geo().mx("craneoQ").build(), 3, 0.15, 0.22);
  if (b === "rayo") {
    o.arc = new THREE.LineSegments(
      new THREE.BufferGeometry().setAttribute(
        "position",
        new THREE.BufferAttribute(new Float32Array(6 * 5 * 6), 3),
      ),
      new THREE.LineBasicMaterial({
        color: new THREE.Color(0x9cc4ff).multiplyScalar(3),
      }),
    );
    o.arc.frustumCulled = false;
    o.add(o.arc);
  }
  return o;
}
function tickOrb(o, time, k) {
  o.core.rotation.y = time * 2;
  o.scale.setScalar(1 + k * 0.7 + Math.sin(time * 7) * 0.05);
  o.fl.material.uniforms.H.value = rt.height;
  o.fl.material.uniforms.time.value = time;
  for (const m of o.bits.children) {
    const a = m.userData.a + time * 2.6,
      r = m.userData.r;
    m.position.set(
      Math.cos(a) * r,
      Math.sin(time * 3 + a) * 0.03,
      Math.sin(a) * r,
    );
    m.rotation.set(time, time * 1.7, 0);
  }
  if (o.arc) {
    const p = o.arc.geometry.attributes.position;
    let n = 0;
    for (let i = 0; i < 6; i++) {
      const a = Math.random() * TAU,
        b = Math.random() * 2 - 1,
        q = Math.sqrt(1 - b * b),
        d = [Math.cos(a) * q, b, Math.sin(a) * q];
      let x = 0,
        y = 0,
        z = 0;
      for (let s = 0; s < 5; s++) {
        p.setXYZ(n++, x, y, z);
        x += d[0] * 0.045 + (Math.random() - 0.5) * 0.05;
        y += d[1] * 0.045 + (Math.random() - 0.5) * 0.05;
        z += d[2] * 0.045 + (Math.random() - 0.5) * 0.05;
        p.setXYZ(n++, x, y, z);
      }
    }
    p.needsUpdate = true;
  }
}
let wpM = null;
// arma equipada vista desde fuera: en la mano o a la espalda
const gearMats = (RAR_C) =>
  RAR_C.map((c) => {
    const m = propMat.clone();
    m.shininess = 46;
    m.specular = new THREE.Color(0x6a6e78);
    m.emissive = new THREE.Color(c).multiplyScalar(0.16);
    return m;
  });
let gearM = null;
// equipa un personaje: arma en la mano, la otra a la espalda, y escudo, segunda arma o hechizo en la izquierda
function dress(m, w, cur) {
  for (const o of m.gear || []) o.parent.remove(o);
  m.gear = [];
  const by = m.skin.by,
    put = (bone, geo, mat, p, r, s) => {
      const o = new THREE.Mesh(geo, mat);
      o.castShadow = mat !== glowMat;
      o.position.set(...p);
      o.rotation.set(...r);
      o.scale.setScalar(s);
      by[bone].add(o);
      m.gear.push(o);
      return o;
    };
  const a = w[cur],
    b = w[1 - cur],
    st = (k) => k === "baculo" || k === "hueso" || k === "colonia";
  if (a) {
    const H = isHand(a.b),
      mt = H ? wMat(a.b) : gearM[a.r];
    put(
      "handslot.r",
      wGeo(a.b),
      mt,
      [0, H ? 0.25 : st(a.b) ? -0.15 : 0, 0],
      isBow(a.b)
        ? [0, Math.PI, 0]
        : a.b === "grimorio"
          ? [-0.5, Math.PI, 0]
          : a.b === "lanza"
            ? [0.5, 0, 0]
            : [0, 0, 0],
      H ? 1.5 : st(a.b) ? 1.05 : 1.2,
    );
    if ((H && WP[a.b].c === 2) || a.b === "drenar")
      put("handslot.l", wGeo(a.b), mt, [0, 0.25, 0], [0, 0, 0], 1.5);
    if (WP[a.b].dual)
      put("handslot.l", wGeo(a.b), mt, [0, 0, 0], [0, 0, 0], 1.2);
    if (WP[a.b].sh)
      put("handslot.l", VM.sg, gearM[0], [0, 0, 0.13], [0, 0, 0], 1.2);
  }
  if (b && !isHand(b.b)) {
    // las armas largas (lanza, jabalinas, mandoble, báculo) se encogen un poco y se centran en la espalda;
    // antes se colgaban por la empuñadura y el otro extremo sobresalía por encima de la cabeza
    const g = wGeo(b.b),
      lib = isBow(b.b) || b.b === "grimorio";
    if (!g.boundingBox) g.computeBoundingBox();
    const bb = g.boundingBox,
      len = bb.max.y - bb.min.y,
      k = lib ? 1 : Math.min(1, 1.4 / len),
      cy = ((bb.max.y + bb.min.y) / 2) * k;
    put(
      "chest",
      g,
      gearM[b.r],
      isBow(b.b)
        ? [0, -0.38, -0.5] // la ballesta se colgaba tan arriba que quedaba muy por encima de la cabeza
        : b.b === "grimorio"
          ? [0, 0.3, -0.46]
          : [-0.04 + 0.598 * cy, 0.14 + 0.801 * cy, -0.46],
      isBow(b.b)
        ? [Math.PI / 2, 0.5, 0]
        : b.b === "grimorio"
          ? [0, Math.PI, 0.3]
          : [0, 0, 2.5],
      k,
    );
  }
}
const ATKC = {
  espada: "slice",
  lanza: "stab",
  mandoble: "big",
  maza: "chop",
  martillo: "big",
  arco: "shoot",
  ballesta: "shoot",
  dagas: "dual",
  hoz: "slice",
  cuchillos: "throw",
  fuego: "cast",
  hielo: "cast",
  rayo: "cast",
  luz: "raise",
  baculo: "cast",
  hachas: "dual",
  hachon: "big",
  alfanje: "slice",
  garrote: "big",
  arrojadiza: "throw",
  guadana: "big",
  grimorio: "cast",
  calaveras: "cast",
  drenar: "cast",
  hueso: "cast",
  colonia: "cast",
  estandarte: "stab",
  ancla: "big",
  disco: "throw",
  vacio: "cast",
};

// ---- haces de magia: cintas brillantes entre dos puntos
const beams = [],
  RAYK = ["rayo", "luz", "drenar", "alma"],
  RAYC = { rayo: 0x3f86ff, luz: 0x3dff6a, drenar: 0xb03cff, alma: 0xc070ff };
function beam(k, a, b, life = 0.2) {
  const N = 14,
    n = k === "rayo" ? 3 : 2,
    g = new THREE.BufferGeometry(),
    P = new Float32Array(n * 2 * N * 18);
  g.setAttribute("position", new THREE.BufferAttribute(P, 3));
  const m = new THREE.Mesh(
    g,
    new THREE.MeshBasicMaterial({
      color: new THREE.Color(RAYC[k]).multiplyScalar(k === "rayo" ? 5 : 2.6),
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      fog: false,
    }),
  );
  m.frustumCulled = false;
  scene.add(m);
  const q = { k, a, b, t: 0, life, m, N, n, jt: 0 };
  beams.push(q);
  shapeBeam(q);
  if (typeof beamFx === "function") beamFx(k, a, b);
  if (beams.length > 24) dropBeam(0);
  return q;
}
function dropBeam(i) {
  const b = beams.splice(i, 1)[0];
  scene.remove(b.m);
  b.m.geometry.dispose();
  b.m.material.dispose();
}
function shapeBeam(q) {
  const { a, b, N, n, k } = q,
    d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]],
    L = Math.hypot(...d) || 1,
    u = d.map((v) => v / L),
    s = [-u[2], 0, u[0]],
    sl = Math.hypot(...s) || 1,
    A = s.map((v) => v / sl),
    B = [
      u[1] * A[2] - u[2] * A[1],
      u[2] * A[0] - u[0] * A[2],
      u[0] * A[1] - u[1] * A[0],
    ],
    P = q.m.geometry.attributes.position;
  let w = 0;
  for (let z = 0; z < n; z++) {
    const pt = [];
    for (let i = 0; i <= N; i++) {
      const t = i / N,
        e = Math.sin(t * Math.PI);
      let x, y;
      if (k === "rayo") {
        const j = Math.min(0.5, L * 0.06) * (z ? 1.7 : 1) * Math.min(1, e * 3);
        x = (Math.random() - 0.5) * 2 * j;
        y = (Math.random() - 0.5) * 2 * j;
      } else {
        const f = t * L * 1.6 - q.t * 22 + z * Math.PI;
        x = Math.cos(f) * 0.11 * e;
        y = Math.sin(f) * 0.11 * e;
      }
      pt.push([0, 1, 2].map((c) => a[c] + d[c] * t + A[c] * x + B[c] * y));
    }
    const r =
      (k === "rayo" ? (z ? 0.012 : 0.028) : k === "luz" ? 0.035 : 0.03) *
      Math.min(1.6, 0.6 + L * 0.08);
    for (const V of [A, B])
      for (let i = 0; i < N; i++) {
        const p = pt[i],
          o = pt[i + 1];
        for (const [c, f] of [
          [p, -r],
          [p, r],
          [o, r],
          [p, -r],
          [o, r],
          [o, -r],
        ])
          P.setXYZ(w++, c[0] + V[0] * f, c[1] + V[1] * f, c[2] + V[2] * f);
      }
  }
  P.needsUpdate = true;
}
function tickBeams(dt) {
  for (let i = beams.length - 1; i >= 0; i--) {
    const b = beams[i];
    b.t += dt;
    b.jt += dt;
    if (b.t > b.life) {
      dropBeam(i);
      continue;
    }
    if (b.k !== "rayo" || b.jt > 0.045) {
      b.jt = 0;
      shapeBeam(b);
    }
    b.m.material.opacity = Math.min(1, (1 - b.t / b.life) * 1.6);
  }
}
