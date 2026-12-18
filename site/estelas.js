// Estelas que siguen de verdad a la cabeza del arma (maza, martillo, garrote y el golpe doble de las hachas).
// Cada fotograma del golpe se guarda dónde está la punta y una franja de la cabeza; con eso se dibuja una cinta
// que se desvanece. Así la estela siempre coincide con la animación.
const ESTB = {
  maza: { w: 0.42, c: 0xffd890 },
  martillo: { w: 0.45, c: 0xffe27a },
  garrote: { w: 0.5, c: 0xfff0d0 },
  hachas: { w: 0.4, c: 0xffc080 },
};
const EST = { tr: [], tip: {} };
function estTip(b, obj) {
  if (EST.tip[b]) return EST.tip[b];
  const g = obj.geometry;
  if (!g) return null;
  if (!g.boundingBox) g.computeBoundingBox();
  const bb = g.boundingBox,
    mn = bb.min,
    mx = bb.max;
  const ext = [mx.x - mn.x, mx.y - mn.y, mx.z - mn.z],
    ax = ext.indexOf(Math.max(...ext)),
    lo = [mn.x, mn.y, mn.z][ax],
    hi = [mx.x, mx.y, mx.z][ax],
    far = Math.abs(hi) > Math.abs(lo) ? hi : lo,
    c = [(mn.x + mx.x) / 2, (mn.y + mx.y) / 2, (mn.z + mx.z) / 2];
  const tip = c.slice(),
    base = c.slice();
  tip[ax] = far;
  base[ax] = far * (1 - (ESTB[b] ? ESTB[b].w : 0.4));
  return (EST.tip[b] = { tip: new V3(...tip), base: new V3(...base) });
}
function estMesh(col) {
  const N = 40,
    g = new THREE.BufferGeometry();
  g.setAttribute(
    "position",
    new THREE.BufferAttribute(new Float32Array(N * 2 * 3), 3),
  );
  g.setAttribute(
    "color",
    new THREE.BufferAttribute(new Float32Array(N * 2 * 3), 3),
  );
  const idx = [];
  for (let i = 0; i < N - 1; i++) {
    const a = i * 2;
    idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
  }
  g.setIndex(idx);
  const m = new THREE.Mesh(
    g,
    new THREE.MeshBasicMaterial({
      vertexColors: true,
      transparent: true,
      depthWrite: false,
      depthTest: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      fog: false,
      toneMapped: false,
    }),
  );
  m.frustumCulled = false;
  m.renderOrder = 9;
  m.userData = { N, s: [], col: new THREE.Color(col) };
  VM.g.add(m);
  return m;
}
function estTrack(i, b, obj, on, dt, col) {
  let m = EST.tr[i];
  if (!m) m = EST.tr[i] = estMesh(col);
  const u = m.userData;
  u.col.set(col);
  for (const s of u.s) s.a += dt;
  while (u.s.length && u.s[0].a > 0.16) u.s.shift();
  const T0 = obj && obj.visible !== false && estTip(b, obj);
  if (on && T0) {
    const t = T0.tip.clone().applyMatrix4(obj.matrix),
      bs = T0.base.clone().applyMatrix4(obj.matrix),
      L = u.s[u.s.length - 1];
    // entre dos fotogramas se rellena la curva para que no salga a trozos
    if (L) {
      const n = Math.min(4, Math.ceil(L.t.distanceTo(t) / 0.05));
      for (let k = 1; k < n; k++)
        u.s.push({
          t: L.t.clone().lerp(t, k / n),
          b: L.b.clone().lerp(bs, k / n),
          a: L.a * (1 - k / n),
        });
    }
    u.s.push({ t, b: bs, a: 0 });
    while (u.s.length > u.N) u.s.shift();
  }
  const P3 = m.geometry.attributes.position,
    C3 = m.geometry.attributes.color,
    n = u.s.length;
  m.visible = n > 1;
  for (let k = 0; k < u.N; k++) {
    const s = u.s[Math.min(k, n - 1)] || { t: new V3(), b: new V3(), a: 1 },
      f =
        n > 1
          ? Math.max(0, 1 - s.a / 0.16) * Math.min(1, ((k + 1) / n) * 1.4)
          : 0;
    P3.setXYZ(k * 2, s.t.x, s.t.y, s.t.z);
    P3.setXYZ(k * 2 + 1, s.b.x, s.b.y, s.b.z);
    C3.setXYZ(k * 2, u.col.r * f, u.col.g * f, u.col.b * f);
    C3.setXYZ(
      k * 2 + 1,
      u.col.r * f * 0.15,
      u.col.g * f * 0.15,
      u.col.b * f * 0.15,
    );
  }
  P3.needsUpdate = C3.needsUpdate = true;
}
{
  const pv1 = poseVM;
  poseVM = function (dt, time, mv) {
    pv1(dt, time, mv);
    if (!VM || !VM.g) return;
    const W = P.w[P.cur],
      b = W && W.b,
      cfg = ESTB[b],
      A = P.atk;
    const at = A ? A.t / A.dur : 1,
      hd = A && A.hd < A.dur ? A.hd / A.dur : 0.45,
      col =
        W &&
        (W.a.includes("fuego")
          ? 0xff6a30
          : W.a.includes("hielo")
            ? 0x8fe0ff
            : W.r > 1
              ? RAR[W.r].c
              : cfg
                ? cfg.c
                : 0xffffff);
    const mine = cfg && (b !== "hachas" || (A && A.both)),
      on =
        mine &&
        A &&
        !(P.spin > 0) &&
        at > hd * 0.45 &&
        at < Math.min(1, hd + 0.32);
    if (mine) VM.sl.visible = false;
    estTrack(0, b, VM.w[b], on, dt, col);
    estTrack(
      1,
      b,
      b === "hachas" ? VM.off[b] : null,
      on && b === "hachas",
      dt,
      col,
    );
  };
}
