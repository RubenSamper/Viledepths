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
