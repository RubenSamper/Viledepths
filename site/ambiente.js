// ---- Ambiente por planta: partículas suaves y sonidos lejanos según el bioma. No cambia nada del juego.
// 0 Catacumbas · 1 Cisternas · 2 Abadía calcinada · 3 Camposanto · 4 Bosque · 5 Páramo · 6 Fortaleza
// (la Forja y la Ciénaga ya tienen lo suyo en peligros.js)
const AMBX = { t: 6, fl: null };
const ambR = (a, b) => a + Math.random() * (b - a);
// n partículas por segundo repartidas entre los fotogramas
function ambN(dt, rate, fn) {
  for (let n = rate * dt; n > 0; n--) if (n >= 1 || Math.random() < n) fn();
}
// punto aleatorio alrededor del jugador
function ambAt(r0, r1) {
  const a = Math.random() * TAU,
    r = ambR(r0, r1);
  return [P.x + Math.cos(a) * r, P.z + Math.sin(a) * r];
}
const ambSnd = () => AU.ctx && AU.ctx.state === "running";
// sonidos sintetizados (el juego no trae muestras de estos)
const AMBS_FX = {
  // campana lejana
  bell: () => {
    AU.t = AU.ctx.currentTime;
    bell(AU.t, AU.root + 12, 0.07);
  },
  // madera que cruje
  creak: () => {
    AU.t = AU.ctx.currentTime;
    nz(AU.t, 0.9, 0.05, "bandpass", 240, 760, { q: 7, a: 0.25 });
  },
  // racha de viento
  wind: () => {
    AU.t = AU.ctx.currentTime;
    nz(AU.t, 3.2, 0.1, "bandpass", 260, 640, { q: 0.8, a: 1.3 });
  },
  // brasas que crepitan
  crackle: () => {
    AU.t = AU.ctx.currentTime;
    for (let k = 0; k < 5; k++)
      nz(AU.t + k * ambR(0.03, 0.12), 0.04, 0.07, "highpass", 3000, 5200);
  },
};
// relámpago: destello blanco azulado y el trueno un poco después
function ambLightning() {
  if (!AMBX.fl) {
    AMBX.fl = document.createElement("div");
    AMBX.fl.style.cssText =
      "position:fixed;inset:0;background:#cfe0ff;opacity:0;pointer-events:none;z-index:4;transition:opacity .12s";
    document.body.append(AMBX.fl);
  }
  const f = AMBX.fl,
    on = (o) => (f.style.opacity = o);
  on(0.5);
  setTimeout(() => on(0.05), 90);
  setTimeout(() => on(0.35), 180);
  setTimeout(() => on(0), 300);
  setTimeout(
    () => {
      if (ambSnd()) play("ambience_thunder1", { v: 0.8 });
    },
    ambR(350, 1400),
  );
}
// partícula suave con las texturas del Particle Pack que ya trae el juego (circle_05, star_04…)
function ambP(tex, x, y, z, o) {
  fx(tex, x, y, z, Object.assign({ fin: 0.35 }, o));
}
// cada bioma: partículas por segundo, y sonido cada cierto tiempo (segundos mín-máx)
const AMBX_B = {
  0: {
    snd: [25, 50, () => sfx("rock", 18)],
    fx(dt) {
      ambN(dt, 4, () => {
        const [x, z] = ambAt(1.5, 9);
        ambP("circle_05", x, ambR(0.3, 3), z, { c: 0x9a9080, a: 0.3, s: 0.1, life: 5, vx: ambR(-0.05, 0.05), vy: ambR(-0.02, 0.05), vz: ambR(-0.05, 0.05), glow: 0.9 });
      });
      ambN(dt, 0.4, () => {
        const [x, z] = ambAt(2, 8);
        part(x, 3.3, z, 0, 0, 0, 0xa8c4d8, 0.05, 1.4, 9);
      });
    },
  },
  1: {
    snd: [7, 16, () => sfx("splash", 16)],
    fx(dt) {
      ambN(dt, 1.4, () => {
        const [x, z] = ambAt(2, 9);
        part(x, 3.3, z, 0, 0, 0, 0x8cc4e8, 0.055, 1.4, 9);
      });
      ambN(dt, 3, () => {
        const [x, z] = ambAt(1.5, 8);
        ambP("circle_05", x, ambR(0.2, 1.6), z, { c: 0x6a8c9c, a: 0.28, s: 0.09, life: 4, vx: ambR(-0.04, 0.04), vy: ambR(0, 0.05), vz: ambR(-0.04, 0.04), glow: 0.9 });
      });
    },
  },
  2: {
    snd: [14, 30, () => AMBS_FX.crackle()],
    fx(dt) {
      // brasas que suben y ceniza que cae
      ambN(dt, 7, () => {
        const [x, z] = ambAt(1.5, 9);
        ambP("circle_05", x, ambR(0.1, 1.2), z, { c: Math.random() < 0.5 ? 0xff6a20 : 0xffb050, a: 0.9, s: ambR(0.07, 0.13), s1: 0.03, life: ambR(2, 3.5), vx: ambR(-0.25, 0.25), vy: ambR(0.5, 1.2), vz: ambR(-0.25, 0.25) });
      });
      ambN(dt, 4, () => {
        const [x, z] = ambAt(1, 8);
        ambP("circle_05", x, ambR(2, 3.4), z, { c: 0x5a4c44, a: 0.5, s: 0.08, life: 5, vx: ambR(-0.15, 0.15), vy: -ambR(0.2, 0.5), vz: ambR(-0.15, 0.15), add: false });
      });
    },
  },
  3: {
    snd: [35, 70, () => AMBS_FX.bell()],
    fx(dt) {
      // niebla baja que se arrastra por el suelo
      ambN(dt, 1.3, () => {
        const [x, z] = ambAt(3, 12);
        fx("smoke_07", x, ambR(0.25, 0.8), z, { add: false, c: 0x8498a8, a: 0.15, s: 3, s1: 5, life: 4, vx: ambR(-0.12, 0.12), vz: ambR(-0.12, 0.12) });
      });
    },
  },
  4: {
    snd: [20, 40, () => AMBS_FX.creak()],
    fx(dt) {
      // luciérnagas
      ambN(dt, 3, () => {
        const [x, z] = ambAt(2, 11);
        ambP("circle_05", x, ambR(0.5, 2.6), z, { c: Math.random() < 0.7 ? 0xd8ff7a : 0x9affc8, a: 0.9, s: 0.2, s1: 0.16, life: ambR(3, 6), vx: ambR(-0.3, 0.3), vy: ambR(-0.1, 0.2), vz: ambR(-0.3, 0.3), fin: 0.4 });
      });
    },
  },
  5: {
    snd: [12, 24, () => AMBS_FX.wind()],
    fx(dt) {
      // nieve que cae empujada por el viento: copos suaves y alguno con forma de estrella
      ambN(dt, 30, () => {
        const [x, z] = ambAt(0.5, 9),
          star = Math.random() < 0.35;
        ambP(star ? "star_04" : "circle_05", x, ambR(3, 5), z, { c: 0xe8f2ff, a: star ? 1 : 0.9, s: star ? 0.17 : 0.11, life: 4, vx: ambR(0.4, 1.0), vy: -ambR(0.9, 1.6), vz: ambR(-0.3, 0.3), vr: star ? ambR(-2, 2) : 0, glow: 1.2 });
      });
    },
  },
  6: {
    snd: [18, 40, () => ambLightning()],
    fx(dt) {
      // ceniza fría que flota
      ambN(dt, 4, () => {
        const [x, z] = ambAt(1.5, 9);
        ambP("circle_05", x, ambR(0.3, 3), z, { c: 0x70708a, a: 0.45, s: 0.09, life: 5, vx: ambR(-0.1, 0.1), vy: ambR(-0.05, 0.15), vz: ambR(-0.1, 0.1), add: false });
      });
    },
  },
};
function ambTick(dt) {
  if (!G.F || G.hz || !P || G.menu) return;
  const b = AMBX_B[G.F.biome];
  if (!b) return;
  if (GFX && GFX.low) return;
  b.fx(dt);
  AMBX.t -= dt;
  if (AMBX.t <= 0) {
    AMBX.t = ambR(b.snd[0], b.snd[1]);
    if (ambSnd() && !P.down) b.snd[2]();
  }
}
{
  const f0 = tickHazards;
  tickHazards = function (dt) {
    const r = f0.apply(this, arguments);
    ambTick(dt);
    return r;
  };
}

// ======================= vida extra: bichos, luz, telarañas, charcos y sucesos raros =======================
// Todo se reconstruye al cambiar de planta y es solo visual (nada de esto hace daño ni bloquea).
const AMBV = { F: null, g: null, crit: [], beams: [], webs: [], pud: [], rip: [], torchNear: [], tn: 0, ev: 40, time: 0 };
// cuántos bichos hay por bioma: ratas, ranas, cuervos
const AMBV_N = {
  0: { rat: 0, frog: 0, crow: 0 },
  1: { rat: 0, frog: 0, crow: 0 },
  2: { rat: 0, frog: 0, crow: 2 },
  3: { rat: 0, frog: 0, crow: 5 },
  4: { rat: 0, frog: 0, crow: 4 },
  5: { rat: 0, frog: 0, crow: 0 },
  6: { rat: 0, frog: 0, crow: 3 },
};
const AMBV_BEAM = { 0: 0xb8c8d8, 1: 0x9fd0e0, 2: 0xff9a60, 3: 0xa0b8d0, 4: 0xd8f090, 5: 0xc8e0ff, 6: 0x9090c8 };
let ambGeo = null;
function ambMats() {
  if (ambGeo) return ambGeo;
  const bx = (w, h, d) => new THREE.BoxGeometry(w, h, d),
    lm = (c) => new THREE.MeshLambertMaterial({ color: c, flatShading: true });
  // telaraña pintada en un canvas (sin archivos)
  const cv = document.createElement("canvas");
  cv.width = cv.height = 128;
  const x = cv.getContext("2d");
  x.strokeStyle = "rgba(235,235,235,.7)";
  x.lineWidth = 1.2;
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2;
    x.beginPath();
    x.moveTo(64, 64);
    x.lineTo(64 + Math.cos(a) * 62, 64 + Math.sin(a) * 62);
    x.stroke();
  }
  for (let r = 10; r < 62; r += 10) {
    x.beginPath();
    for (let i = 0; i <= 9; i++) {
      const a = (i / 9) * Math.PI * 2,
        q = r * (i % 2 ? 0.92 : 1);
      x[i ? "lineTo" : "moveTo"](64 + Math.cos(a) * q, 64 + Math.sin(a) * q);
    }
    x.closePath();
    x.stroke();
  }
  const tex = new THREE.CanvasTexture(cv);
  // degradado vertical para que el haz se difumine hacia abajo
  const cg = document.createElement("canvas");
  cg.width = 4;
  cg.height = 64;
  const gx = cg.getContext("2d"),
    gr = gx.createLinearGradient(0, 0, 0, 64);
  gr.addColorStop(0, "rgba(255,255,255,1)");
  gr.addColorStop(0.55, "rgba(255,255,255,.35)");
  gr.addColorStop(1, "rgba(255,255,255,0)");
  gx.fillStyle = gr;
  gx.fillRect(0, 0, 4, 64);
  ambGeo = {
    beamTex: new THREE.CanvasTexture(cg),
    ratB: bx(0.34, 0.13, 0.14),
    ratH: bx(0.13, 0.1, 0.1),
    ratT: bx(0.26, 0.03, 0.03),
    frogB: bx(0.22, 0.12, 0.26),
    frogE: bx(0.05, 0.05, 0.05),
    crowB: bx(0.36, 0.17, 0.17),
    crowH: bx(0.11, 0.1, 0.1),
    crowK: bx(0.1, 0.03, 0.04),
    crowW: bx(0.16, 0.02, 0.34),
    rat: lm(0x3a2a20),
    ratL: lm(0x6a4a4a),
    frog: lm(0x3c6a30),
    crow: lm(0x14141a),
    beak: lm(0x808078),
    web: new THREE.MeshBasicMaterial({ map: tex, transparent: true, side: THREE.DoubleSide, depthWrite: false, opacity: 0.6 }),
    puddle: new THREE.MeshBasicMaterial({ color: 0x080e14, transparent: true, opacity: 0.55, depthWrite: false }),
    sheen: new THREE.MeshBasicMaterial({ color: 0x40607a, transparent: true, opacity: 0.1, depthWrite: false, blending: THREE.AdditiveBlending }),
    circ: new THREE.CircleGeometry(1, 22),
    web2: new THREE.PlaneGeometry(1.9, 1.9, 6, 6),
  };
  return ambGeo;
}
// modelos del propio juego, a tamaño de bicho: la rata es el sabueso pequeño; el murciélago, el murciélago umbrío
MONS.ambRata = { m: "dog", h: 0.32, tint: 0xc8b8a0 };
MONS.ambMurci = { m: "murcielago", h: 0.6, tint: 0xb8b8c8 };
function ambMk(type) {
  const R = spawnMon(type === "rat" ? "ambRata" : "ambMurci");
  R.g.traverse((o) => (o.castShadow = false));
  R.g.sk = R.skin;
  return R.g;
}
// un sitio aleatorio y transitable de alguna sala, lejos del jugador
// con un generador con semilla todos los jugadores ven los bichos en el mismo sitio
function ambSpot(minD, RA = Math.random) {
  const R = G.F.rooms;
  for (let k = 0; k < 30; k++) {
    const r = R[(RA() * R.length) | 0],
      x = r.x + (RA() - 0.5) * (r.x1 - r.x0 + 1) * T * 0.8,
      z = r.z + (RA() - 0.5) * (r.y1 - r.y0 + 1) * T * 0.8;
    if (G.F.cellAt(x, z) === -1) continue;
    if (Math.hypot(x - r.x, z - r.z) < 2.8) continue;
    if (minD && Math.hypot(x - P.x, z - P.z) < minD) continue;
    return [x, z, r.h || 5.5];
  }
  return null;
}
function ambBuild(F) {
  if (AMBV.g) {
    scene.remove(AMBV.g);
    AMBV.g = null;
  }
  Object.assign(AMBV, { crit: [], beams: [], webs: [], pud: [], rip: [], torchNear: [], tn: 0 });
  if (!F || G.hz || AMBX_B[F.biome] === undefined || qLv >= 2) return;
  // todo con semilla de la planta: todos los jugadores ven lo mismo y en el mismo sitio
  const RA = rng(hash2((G.seed ^ 0x51a7) >>> 0, G.floor * 7 + 1)),
    A = ambMats(),
    g = (AMBV.g = new THREE.Group()),
    b = F.biome,
    rooms = F.rooms;
  scene.add(g);
  // bichos
  const N = AMBV_N[b] || {};
  // los murciélagos cuelgan del techo: solo hay en plantas con techo
  for (const type of ["rat", "frog", "crow"])
    for (let i = 0; i < (N[type] || 0) && !(type === "crow" && BIOMES[b].out); i++) {
      const m = ambMk(type);
      m.visible = false;
      g.add(m);
      AMBV.crit.push({ m, type, R: rng(hash2((G.seed ^ 0x9e37) >>> 0, G.floor * 31 + AMBV.crit.length)), st: "gone", t: RA() * 6, x: 0, z: 0, y: 0, vx: 0, vz: 0 });
    }
  for (const r of rooms) {
    if (r.id === 0) continue;
    const w = (r.x1 - r.x0 + 1) * T,
      d = (r.y1 - r.y0 + 1) * T;
    // haz de luz: solo bajo techo y saliendo de una grieta que se ve en el techo
    if (!BIOMES[b].out && RA() < 0.3) {
      // propio generador por sala: lo que haya en la sala (que puede variar al montar) no desplaza el resto del azar compartido
      const RB = rng(hash2((G.seed ^ 0x3c71) >>> 0, G.floor * 131 + r.id)),
        H = r.h || 5.5;
      // el haz cae a suelo libre: nunca sobre una columna, un mueble ni la galería con su escalera
      let bx = 0,
        bz = 0,
        okp = false;
      for (let t = 0; t < 14 && !okp; t++) {
        bx = r.x + (RB() - 0.5) * w * 0.5;
        bz = r.z + (RB() - 0.5) * d * 0.5;
        okp =
          F.cellAt(bx, bz) !== -1 &&
          !(r.cols || []).filter((c) => c.t !== "deco" && c.t !== "estatua").some((c) => Math.hypot(c.x - bx, c.z - bz) < (c.r || 1) + 1.9) &&
          !(r.up && [r.up.p, r.up.s].some((q) => bx > q[0] - 1.8 && bx < q[2] + 1.8 && bz > q[1] - 1.8 && bz < q[3] + 1.8));
      }
      if (!okp) continue;
      const ang = RB() * TAU,
        ca = Math.cos(ang),
        sa = Math.sin(ang),
        L0 = 0.8 + RB() * 0.6,
        W0 = 0.08 + RB() * 0.05,
        L1 = L0 * 1.5,
        W1 = 0.7 + RB() * 0.5,
        ox = (RB() - 0.5) * 0.6,
        oz = (RB() - 0.5) * 0.6,
        // el haz es un tronco largo y fino que se abre hacia el suelo, siguiendo la grieta
        c = (l, w2, y, px, pz) => [px + ca * l - sa * w2, y, pz + sa * l + ca * w2],
        top = [c(-L0, -W0, H, 0, 0), c(L0, -W0, H, 0, 0), c(L0, W0, H, 0, 0), c(-L0, W0, H, 0, 0)],
        bot = [c(-L1, -W1, 0, ox, oz), c(L1, -W1, 0, ox, oz), c(L1, W1, 0, ox, oz), c(-L1, W1, 0, ox, oz)],
        pos = [],
        uv = [],
        idx = [];
      for (let k = 0; k < 4; k++) {
        const k2 = (k + 1) % 4,
          o = pos.length / 3;
        pos.push(...top[k], ...top[k2], ...bot[k2], ...bot[k]);
        uv.push(0, 1, 1, 1, 1, 0, 0, 0);
        idx.push(o, o + 1, o + 2, o, o + 2, o + 3);
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
      geo.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
      geo.setIndex(idx);
      const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: A.beamTex, color: AMBV_BEAM[b], transparent: true, opacity: 0.2, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
      m.position.set(bx, 0, bz);
      m.frustumCulled = false;
      g.add(m);
      // la grieta del techo: borde roto y oscuro con el brillo de dentro
      const sh = new THREE.Shape(),
        pts = [];
      for (let k = 0; k <= 8; k++) pts.push([-L0 + (2 * L0 * k) / 8, (RB() - 0.5) * 0.18]);
      sh.moveTo(pts[0][0], pts[0][1] - W0 * 1.6);
      for (const q of pts) sh.lineTo(q[0], q[1] - W0 * (1 + RB() * 0.8));
      for (let k = pts.length - 1; k >= 0; k--) sh.lineTo(pts[k][0], pts[k][1] + W0 * (1 + RB() * 0.8));
      const gg = new THREE.ShapeGeometry(sh);
      for (const [col, y, add, sc] of [[0x050505, 0.03, false, 1.5], [AMBV_BEAM[b], 0.045, true, 0.85]]) {
        const cm = new THREE.Mesh(gg, new THREE.MeshBasicMaterial({ color: col, transparent: add, opacity: add ? 0.95 : 1, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending, depthWrite: false, side: THREE.DoubleSide }));
        cm.rotation.set(Math.PI / 2, 0, ang);
        cm.position.set(bx, H - y, bz);
        cm.scale.set(sc, sc, 1);
        g.add(cm);
      }
      AMBV.beams.push({ m, ph: RB() * 6, h: H, pt: 0, bx, bz, ox, oz, L1, W1 });
    }
    // telarañas en las esquinas de arriba
    if (!BIOMES[b].out && RA() < 0.5)
      for (let k = 0; k < 1 + (RA() < 0.4); k++) {
        const cx = RA() < 0.5 ? r.x0 * T + 0.2 : (r.x1 + 1) * T - 0.2,
          cz = RA() < 0.5 ? r.y0 * T + 0.2 : (r.y1 + 1) * T - 0.2;
        if (F.cellAt(cx, cz) === -1) continue;
        const m = new THREE.Mesh(A.web2.clone(), A.web);
        m.position.set(cx, (r.h || 5.5) - 1.1, cz);
        m.lookAt(r.x, m.position.y, r.z);
        g.add(m);
        AMBV.webs.push({ m, ph: RA() * 6, o: m.geometry.attributes.position.array.slice() });
      }
    // charcos donde gotea
    if ((b === 0 || b === 1 || b === 3 || b === 4) && RA() < 0.5)
      for (let k = 0; k < 1 + (RA() < 0.5); k++) {
        const x = r.x + (RA() - 0.5) * w * 0.6,
          z = r.z + (RA() - 0.5) * d * 0.6,
          s = 0.5 + RA() * 0.7;
        if (F.cellAt(x, z) === -1 || Math.hypot(x - r.x, z - r.z) < 2.6) continue;
        // contorno desigual: radio distinto en cada punto y charco alargado
        const geo = A.circ.clone(),
          pa = geo.attributes.position,
          h1 = RA() * 6,
          h2 = RA() * 6,
          h3 = RA() * 6,
          sx = 0.8 + RA() * 0.9,
          sz = 0.7 + RA() * 0.7,
          rot = RA() * TAU;
        for (let i = 1; i < pa.count; i++) {
          const a = Math.atan2(pa.getY(i), pa.getX(i)),
            f = 0.82 + 0.2 * Math.sin(a * 2 + h1) + 0.14 * Math.sin(a * 3 + h2) + 0.08 * Math.sin(a * 5 + h3);
          pa.setXY(i, pa.getX(i) * f, pa.getY(i) * f);
        }
        for (const [mat, y, k2] of [[A.puddle, 0.022, 1], [A.sheen, 0.026, 0.7]]) {
          const m = new THREE.Mesh(geo, mat);
          m.rotation.set(-Math.PI / 2, 0, rot);
          m.position.set(x + (k2 < 1 ? 0.04 : 0), y, z);
          m.scale.set(s * sx * k2, s * sz * k2, 1);
          g.add(m);
        }
        AMBV.pud.push({ x, z, s, t: RA() * 3, h: r.h || 5.5, out: !!BIOMES[b].out, R: rng(hash2((G.seed ^ 0xd41b) >>> 0, G.floor * 17 + AMBV.pud.length)) });
      }
  }
}
// tres chispas hacia arriba y polillas alrededor de las antorchas cercanas
function ambTorches(dt) {
  if (!level || !level.torches) return;
  AMBV.tn -= dt;
  if (AMBV.tn <= 0) {
    AMBV.tn = 0.6;
    AMBV.torchNear = level.torches.filter((q) => Math.hypot(q.x - P.x, q.z - P.z) < 13);
  }
  const moths = G.F.biome <= 4 && G.F.biome !== 2;
  for (const q of AMBV.torchNear) {
    ambN(dt, 1.1, () => part(q.x + ambR(-0.1, 0.1), q.y + 0.15, q.z + ambR(-0.1, 0.1), ambR(-0.15, 0.15), ambR(0.5, 1.1), ambR(-0.15, 0.15), 0xff9a40, 0.04, 1.2));
    if (moths)
      ambN(dt, 0.5, () => {
        const a = Math.random() * TAU;
        ambP("circle_05", q.x + Math.cos(a) * 0.5, q.y + ambR(-0.3, 0.3), q.z + Math.sin(a) * 0.5, { c: 0xe8dca8, a: 0.7, s: 0.06, life: 1.6, vx: -Math.sin(a) * 0.8, vz: Math.cos(a) * 0.8, vy: ambR(-0.1, 0.2) });
      });
  }
}
function ambCrit(dt) {
  const t = AMBV.time;
  for (const c of AMBV.crit) {
    const m = c.m;
    if (c.st === "gone") {
      c.t -= dt;
      m.visible = false;
      if (c.t <= 0 && !P.down) {
        // el sitio sale de la semilla; si estás encima, espera y vuelve a intentarlo en el mismo
        if (!c.sp) c.sp = ambSpot(0, c.R) || [0, 0, 0, 1];
        const s = c.sp;
        if (s[3] || Math.hypot(s[0] - P.x, s[1] - P.z) < (c.type === "crow" ? 8 : 9)) {
          if (s[3]) c.sp = null;
          c.t = 5;
        } else {
          c.x = s[0];
          c.z = s[1];
          c.h = s[2];
          c.y = c.type === "crow" ? c.h : 0;
          c.st = "idle";
          c.rot = c.R() * TAU;
          c.sp = null;
          m.visible = true;
        }
      }
      continue;
    }
    const d = Math.hypot(P.x - c.x, P.z - c.z),
      alarm = c.type === "crow" ? 5.5 : c.type === "frog" ? 3.4 : 4.2;
    if (c.st === "idle") {
      if (c.type === "crow") {
        // el murciélago cuelga boca abajo del techo
        m.rotation.set(Math.PI, c.rot, 0);
        m.position.y = c.h - 0.05;
      } else {
        m.rotation.y = c.rot + Math.sin(t * 3 + c.x) * 0.2;
        m.position.y = 0;
        if (d < 14) animate(m.sk, "idle", t + c.x, true, 1);
      }
      if (d < alarm && !P.down) {
        const a = Math.atan2(c.z - P.z, c.x - P.x) + ambR(-0.5, 0.5);
        c.vx = Math.cos(a);
        c.vz = Math.sin(a);
        c.st = "flee";
        c.t = c.type === "crow" ? 4.5 : 2.2;
        c.fl = 0;
        if (c.type === "crow") {
          c.vy = -1.2;
          m.rotation.set(0, 0, 0);
          if (ambSnd()) sfx("batWings", d);
        }
      }
    } else {
      c.t -= dt;
      c.fl += dt;
      const sp = c.type === "rat" ? 3.6 : 3.4;
      let nx = c.x + c.vx * sp * dt,
        nz2 = c.z + c.vz * sp * dt;
      if (c.type !== "crow" && G.F.cellAt(nx, nz2) === -1) {
        const a = Math.atan2(c.vz, c.vx) + (Math.random() < 0.5 ? 1.1 : -1.1);
        c.vx = Math.cos(a);
        c.vz = Math.sin(a);
        nx = c.x;
        nz2 = c.z;
      }
      c.x = nx;
      c.z = nz2;
      m.rotation.y = Math.atan2(c.vx, c.vz);
      if (c.type === "rat") animate(m.sk, "run", c.fl * 2.2, true, 1);
      else {
        // cae un momento al soltarse y luego sube a media altura
        c.vy += dt * 3.2;
        c.y = Math.min(Math.max(1.6, c.h - 1.8), Math.max(1.2, c.y + Math.min(c.vy, 1.4) * dt));
        m.position.y = c.y + Math.sin(c.fl * 5) * 0.12;
        if (d < 16) animate(m.sk, "run", c.fl * 2.6, true, 1);
      }
      if (c.t <= 0 || d > 22) {
        c.st = "gone";
        c.t = 20 + c.R() * 25;
        m.visible = false;
      }
    }
    m.position.x = c.x;
    m.position.z = c.z;
  }
}
function ambDecor(dt) {
  const t = AMBV.time;
  for (const q of AMBV.beams) {
    q.m.material.opacity = 0.18 + 0.05 * Math.sin(t * 0.6 + q.ph);
    const d = Math.hypot(q.bx - P.x, q.bz - P.z);
    if (d < 16) {
      q.pt -= dt;
      if (q.pt <= 0) {
        q.pt = 0.7;
        const col = AMBV_BEAM[G.F.biome];
        // mancha de luz en el suelo y destello donde entra por el techo
        fx("light_02", q.bx + q.ox, 0.05, q.bz + q.oz, { flat: true, c: col, a: 0.4, s: q.W1 * 3.2, s1: q.W1 * 3.5, life: 1.4 });
        fx("flare_01", q.bx, q.h - 0.15, q.bz, { c: col, a: 0.3, s: 1.3, s1: 1.5, life: 1.4 });
      }
    }
    if (d < 13)
      ambN(dt, 3, () => {
        const k = Math.random(),
          y = q.h * (1 - k) + 0.2,
          r = (Math.random() - 0.5) * q.W1 * k;
        ambP("circle_05", q.bx + q.ox * k + r, y, q.bz + q.oz * k + r, { c: AMBV_BEAM[G.F.biome], a: 0.55, s: 0.06, life: 4, vy: ambR(-0.02, 0.06), vx: ambR(-0.03, 0.03) });
      });
  }
  // la telaraña queda fija en la esquina y solo el borde de atrás respira un poco hacia dentro y hacia fuera
  for (const q of AMBV.webs) {
    if (Math.hypot(q.m.position.x - P.x, q.m.position.z - P.z) > 14) continue;
    const a = q.m.geometry.attributes.position,
      w = Math.sin(t * 0.8 + q.ph) * 0.07;
    for (let i = 0; i < a.count; i++) {
      const x = q.o[i * 3],
        y = q.o[i * 3 + 1];
      a.array[i * 3 + 2] = w * Math.min(1, Math.hypot(x, y) / 0.95);
    }
    a.needsUpdate = true;
  }
  for (const q of AMBV.pud) {
    if (Math.hypot(q.x - P.x, q.z - P.z) > 13) continue;
    q.t -= dt;
    if (q.t <= 0) {
      q.t = 1.5 + q.R() * 2;
      const x = q.x + (q.R() - 0.5) * 0.4 * q.s,
        z = q.z + (q.R() - 0.5) * 0.4 * q.s;
      if (q.out) {
        // al aire libre no hay techo del que gotee: solo se riza el agua
        AMBV.rip.push({ t: 0, x, z, snd: 0 });
      } else {
        // la gota sale del techo de la sala y cae con la gravedad: la onda y el sonido llegan justo al tocar el agua
        const ft = Math.sqrt((2 * (q.h - 0.05)) / 9);
        part(x, q.h - 0.05, z, 0, 0, 0, 0xa8c4d8, 0.05, ft, 9);
        AMBV.rip.push({ t: ft, x, z, snd: 1 });
      }
    }
  }
  for (let i = AMBV.rip.length - 1; i >= 0; i--) {
    const r = AMBV.rip[i];
    r.t -= dt;
    if (r.t <= 0) {
      fx("circle_02", r.x, 0.04, r.z, { flat: true, c: 0xa8c8e0, a: 0.7, s: 0.12, s1: 0.9, life: 1.1, glow: 1 });
      if (r.snd && ambSnd()) {
        const d = Math.hypot(r.x - P.x, r.z - P.z);
        if (d < 14) tone(AU.ctx.currentTime, 1500 + Math.random() * 500, 0.1, "sine", 0.09 * (1 - d / 14) ** 2, { a: 0.002, f2: 650, out: AU.fx, rev: AU.fr });
      }
      AMBV.rip.splice(i, 1);
    }
  }
}
// sucesos raros: uno cada 45-90 s según el bioma
const AMBV_EV = {
  quake: () => {
    G.shake = Math.max(G.shake || 0, 0.5);
    if (ambSnd()) sfx("rock", 4);
    for (let i = 0; i < 30; i++) {
      const [x, z] = ambAt(0.5, 6);
      ambP("circle_05", x, ambR(2.5, 4), z, { c: 0x8a8070, a: 0.5, s: 0.1, life: 2.2, vy: -ambR(0.6, 1.4), add: false });
    }
  },
  whisper: () => {
    if (!ambSnd()) return;
    AU.t = AU.ctx.currentTime;
    for (let k = 0; k < 4; k++) nz(AU.t + k * 0.32, 0.45, 0.035, "bandpass", 1500 + k * 120, 2500, { q: 3, a: 0.2 });
  },
  door: () => {
    if (!ambSnd()) return;
    AMBS_FX.creak();
    sfx("gate", 20);
  },
  choir: () => {
    if (!ambSnd()) return;
    AU.t = AU.ctx.currentTime;
    [0, 7, 12].forEach((n, i) => choir(AU.t + i * 0.2, AU.root + 12 + n, 5, 0.022, 1));
  },
  water: () => {
    if (!ambSnd()) return;
    sfx("splash", 14);
    setTimeout(() => ambSnd() && sfx("splash", 18), 700);
  },
  howl: () => {
    if (ambSnd()) sfx("moan", 22);
  },
};
const AMBV_EVB = { 0: ["quake", "door"], 1: ["water", "door"], 2: ["choir", "quake"], 3: ["choir", "whisper", "door"], 4: ["howl", "whisper"], 5: ["whisper", "howl"], 6: ["quake", "whisper"] };
function ambLife(dt) {
  if (AMBV.F !== G.F) {
    AMBV.F = G.F;
    ambBuild(G.F);
  }
  if (!AMBV.g) return;
  AMBV.time += dt;
  ambCrit(dt);
  ambDecor(dt);
  ambTorches(dt);
  AMBV.ev -= dt;
  if (AMBV.ev <= 0) {
    AMBV.ev = ambR(45, 90);
    const l = AMBV_EVB[G.F.biome];
    if (l && !P.down) AMBV_EV[l[(Math.random() * l.length) | 0]]();
  }
}
{
  const f1 = ambTick;
  ambTick = function (dt) {
    f1.apply(this, arguments);
    if (AMBV.g) AMBV.g.visible = qLv < 2;
    if (G.F && !G.hz && P && !G.menu && qLv < 2) ambLife(dt);
  };
}
