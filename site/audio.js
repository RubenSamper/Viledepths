// Música generativa (exploración / combate / jefe) y efectos, todo sintetizado
const AU = {
  ctx: null,
  int: 0,
  boss: 0,
  root: 38,
  vol: 0.8,
  mvol: 0.7,
  next: 0,
  beat: 0,
  mood: "title",
};
const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);
function auInit() {
  if (AU.ctx) {
    AU.ctx.resume();
    return;
  }
  const C = (AU.ctx = new (window.AudioContext || window.webkitAudioContext)());
  const comp = C.createDynamicsCompressor();
  comp.threshold.value = -16;
  comp.ratio.value = 5;
  comp.connect(C.destination);
  AU.master = C.createGain();
  AU.master.gain.value = AU.vol;
  AU.master.connect(comp);
  AU.mus = C.createGain();
  AU.mus.gain.value = AU.mvol;
  AU.mus.connect(AU.master);
  AU.fx = C.createGain();
  AU.fx.connect(AU.master);
  const len = 4.5 * C.sampleRate,
    ir = C.createBuffer(2, len, C.sampleRate);
  for (let c = 0; c < 2; c++) {
    const d = ir.getChannelData(c);
    let lp = 0;
    for (let i = 0; i < len; i++) {
      const k = 1 - i / len;
      lp += (Math.random() * 2 - 1 - lp) * (0.15 + 0.6 * k);
      d[i] = lp * Math.pow(k, 3.2);
    }
  }
  AU.rev = C.createConvolver();
  AU.rev.buffer = ir;
  const rg = C.createGain();
  rg.gain.value = 0.9;
  AU.rev.connect(rg);
  rg.connect(AU.master);
  AU.mr = C.createGain();
  AU.mr.gain.value = 0.55 * AU.mvol;
  AU.mr.connect(AU.rev);
  AU.fr = C.createGain();
  AU.fr.gain.value = 0.22;
  AU.fr.connect(AU.rev);
  const nb = (AU.noise = C.createBuffer(1, C.sampleRate * 2, C.sampleRate)),
    nd = nb.getChannelData(0);
  for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
  // bordón continuo
  AU.dr = [0, 0.07, 12.04, -12].map((o, i) => {
    const s = C.createOscillator(),
      g = C.createGain(),
      f = C.createBiquadFilter();
    s.type = i === 3 ? "sine" : "sawtooth";
    f.type = "lowpass";
    f.frequency.value = 130 + i * 40;
    g.gain.value = i === 3 ? 0.16 : 0.075;
    s.connect(f);
    f.connect(g);
    g.connect(AU.mus);
    g.connect(AU.mr);
    const l = C.createOscillator(),
      lg = C.createGain();
    l.frequency.value = 0.05 + i * 0.023;
    lg.gain.value = 60;
    l.connect(lg);
    lg.connect(f.frequency);
    l.start();
    s.start();
    return { s, o };
  });
  // viento
  const w = C.createBufferSource(),
    wf = C.createBiquadFilter(),
    wg = C.createGain(),
    wl = C.createOscillator(),
    wlg = C.createGain();
  w.buffer = nb;
  w.loop = true;
  wf.type = "bandpass";
  wf.frequency.value = 420;
  wf.Q.value = 2.5;
  wg.gain.value = 0.035;
  wl.frequency.value = 0.07;
  wlg.gain.value = 240;
  wl.connect(wlg);
  wlg.connect(wf.frequency);
  wl.start();
  w.connect(wf);
  wf.connect(wg);
  wg.connect(AU.mus);
  w.start();
  AU.next = C.currentTime + 0.2;
  loadSnd();
  auRoot(AU.root);
  setInterval(auSched, 120);
}
function auRoot(r) {
  AU.root = r;
  if (AU.ctx)
    for (const d of AU.dr)
      d.s.frequency.setTargetAtTime(
        mtof(r - 12 + d.o),
        AU.ctx.currentTime,
        1.5,
      );
}
function auVol(v, m) {
  AU.vol = v;
  AU.mvol = m;
  if (AU.ctx) {
    AU.master.gain.value = v;
    AU.mus.gain.value = m;
    AU.mr.gain.value = 0.55 * m;
  }
}
function tone(
  t,
  f,
  dur,
  type,
  vol,
  { a = 0.01, lp = 0, f2 = 0, out = AU.mus, rev = AU.mr, vib = 0, q = 1 } = {},
) {
  const C = AU.ctx,
    o = C.createOscillator(),
    g = C.createGain();
  o.type = type;
  o.frequency.setValueAtTime(f, t);
  if (f2) o.frequency.exponentialRampToValueAtTime(Math.max(8, f2), t + dur);
  if (vib) {
    const l = C.createOscillator(),
      lg = C.createGain();
    l.frequency.value = 4.6 + Math.random();
    lg.gain.setValueAtTime(0, t);
    lg.gain.linearRampToValueAtTime(f * vib, t + dur * 0.5);
    l.connect(lg);
    lg.connect(o.frequency);
    l.start(t);
    l.stop(t + dur + 0.1);
  }
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(vol, t + a);
  g.gain.setTargetAtTime(0, t + Math.max(a, dur * 0.55), dur * 0.16);
  let n = o;
  if (lp) {
    const b = C.createBiquadFilter();
    b.type = "lowpass";
    b.frequency.value = lp;
    b.Q.value = q;
    o.connect(b);
    n = b;
  }
  n.connect(g);
  if (out) g.connect(out);
  if (rev) g.connect(rev);
  o.start(t);
  o.stop(t + dur + 0.25);
  return g;
}
function nz(
  t,
  dur,
  vol,
  type,
  f,
  f2,
  { q = 1, a = 0.002, out = AU.fx, rev = AU.fr } = {},
) {
  const C = AU.ctx,
    s = C.createBufferSource(),
    b = C.createBiquadFilter(),
    g = C.createGain();
  s.buffer = AU.noise;
  s.loop = true;
  b.type = type;
  b.Q.value = q;
  b.frequency.setValueAtTime(f, t);
  if (f2) b.frequency.exponentialRampToValueAtTime(f2, t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(vol, t + a);
  g.gain.exponentialRampToValueAtTime(0.0004, t + dur);
  s.connect(b);
  b.connect(g);
  if (out) g.connect(out);
  if (rev) g.connect(rev);
  s.start(t, Math.random());
  s.stop(t + dur + 0.05);
}
function choir(t, m, dur, vol, vowel = 0) {
  const C = AU.ctx,
    f = mtof(m),
    g = C.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(vol, t + Math.min(1.6, dur * 0.35));
  g.gain.setTargetAtTime(0, t + dur * 0.72, dur * 0.13);
  g.connect(AU.mus);
  g.connect(AU.mr);
  const fs = [
    [430, 820, 2500],
    [700, 1150, 2700],
    [320, 700, 2300],
  ][vowel].map((v, i) => {
    const b = C.createBiquadFilter();
    b.type = "bandpass";
    b.frequency.value = v;
    b.Q.value = 7;
    const k = C.createGain();
    k.gain.value = [1, 0.55, 0.16][i] * 3;
    b.connect(k);
    k.connect(g);
    return b;
  });
  for (let i = 0; i < 3; i++) {
    const o = C.createOscillator(),
      l = C.createOscillator(),
      lg = C.createGain();
    o.type = "sawtooth";
    o.frequency.value = f;
    o.detune.value = (i - 1) * 9 + Math.random() * 4;
    l.frequency.value = 4.2 + Math.random() * 1.4;
    lg.gain.value = f * 0.006;
    l.connect(lg);
    lg.connect(o.frequency);
    fs.forEach((b) => o.connect(b));
    o.start(t);
    l.start(t);
    o.stop(t + dur + 1);
    l.stop(t + dur + 1);
  }
}
function bell(t, m, vol) {
  [
    [1, 1, 6],
    [2.01, 0.55, 4.2],
    [2.4, 0.5, 3.4],
    [3.01, 0.25, 2.4],
    [4.2, 0.2, 1.6],
    [0.5, 0.6, 7],
  ].forEach(([r, v, d]) =>
    tone(t, mtof(m) * r, d * 0.8, "sine", vol * v, { a: 0.004 }),
  );
}
const PROG = [
    [0, 3, 7],
    [-4, 0, 3],
    [-7, -4, 0],
    [-5, -1, 2],
    [0, 3, 7],
    [1, 5, 8],
    [-2, 2, 5],
    [-5, -1, 2],
  ],
  SCALE = [0, 2, 3, 5, 7, 8, 11, 12, 14, 15];
let mel = 4;
function auSched() {
  const C = AU.ctx;
  if (!C || C.state !== "running") {
    if (C) AU.next = Math.max(AU.next, C.currentTime + 0.1);
    return;
  }
  if (AU.next < C.currentTime - 1) AU.next = C.currentTime + 0.1;
  while (AU.next < C.currentTime + 0.5) {
    const t = AU.next,
      b = AU.beat,
      I = AU.int,
      B = AU.boss,
      bar = Math.floor(b / 16),
      st = b % 16,
      ch = PROG[bar % 8],
      R = AU.root,
      q = B ? 0.155 : lerp(0.25, 0.18, I),
      len = q * 16;
    if (st === 0) {
      ch.forEach((n, i) =>
        choir(
          t,
          R + 12 + n + (i === 2 && bar % 2 ? 0 : 0),
          len * 1.05,
          (0.028 + B * 0.02) * (1 - i * 0.12),
          B ? 1 : bar % 3,
        ),
      );
      if (B) choir(t, R + 24 + ch[1], len, 0.02, 1);
      tone(t, mtof(R + ch[0] - 12), len, "sawtooth", 0.07 + I * 0.05, {
        a: 0.5,
        lp: 240,
      });
      if (B)
        ch.forEach((n) =>
          [1, 2, 4].forEach((h) =>
            tone(t, mtof(R + 12 + n) * h, len, "sine", 0.022 / h, { a: 0.05 }),
          ),
        );
      if (I < 0.5 && bar % 2 === 0 && Math.random() < 0.7)
        bell(t + q * 4, R + 24 + ch[Math.floor(Math.random() * 3)], 0.045);
    }
    if (I < 0.6 && bar % 4 >= 2 && st % 4 === 0 && Math.random() < 0.72) {
      mel = clamp(mel + Math.floor(Math.random() * 5) - 2, 0, 9);
      tone(
        t,
        mtof(R + 24 + SCALE[mel]),
        q * (Math.random() < 0.4 ? 8 : 4.4),
        "sawtooth",
        0.032,
        { a: 0.16, lp: 1100, vib: 0.009 },
      );
    }
    if (I > 0.25) {
      const k =
        [1, 0, 0, 0.45, 0, 0, 0.8, 0, 1, 0, 0.4, 0, 0.75, 0, 0.55, 0.55][st] *
        I;
      if (k) {
        tone(t, 95 + k * 20, 0.42, "sine", 0.42 * k, { f2: 38, a: 0.003 });
        nz(t, 0.12, 0.12 * k, "lowpass", 500, 120, { out: AU.mus, rev: AU.mr });
      }
      if (st % 2 === 0)
        tone(
          t,
          mtof(
            R +
              [ch[0], ch[0], ch[2], ch[0], ch[1], ch[0], ch[2], ch[0] + 12][
                st / 2
              ],
          ),
          q * 1.4,
          "sawtooth",
          0.085 * I,
          { a: 0.008, lp: 620, q: 3 },
        );
      if (B && (st === 4 || st === 12)) {
        nz(t, 0.3, 0.1, "bandpass", 1900, 900, { out: AU.mus, rev: AU.mr });
        tone(t, mtof(R + 12 + (st === 12 ? 6 : 1)), q * 3, "square", 0.045, {
          lp: 900,
          a: 0.02,
        });
      }
      if (st === 8 && bar % 4 === 3)
        nz(t, 1.4, 0.07 * I, "highpass", 3500, 6000, {
          out: AU.mus,
          rev: AU.mr,
          a: 0.02,
        });
    }
    AU.next += q;
    AU.beat++;
  }
}
const SFX = {
  swing: () => nz(AU.t, 0.2, 0.22, "bandpass", 700, 2200, { q: 1.6, a: 0.04 }),
  heavy: () => nz(AU.t, 0.38, 0.32, "bandpass", 300, 1200, { q: 1.4, a: 0.1 }),
  rock: () => {
    nz(AU.t, 0.24, 0.32, "lowpass", 900, 180, { a: 0.015 });
    tone(AU.t, 105, 0.28, "triangle", 0.24, { f2: 58, out: AU.fx, rev: AU.fr });
    nz(AU.t + 0.035, 0.09, 0.2, "bandpass", 1300, 420, { q: 2 });
  },
  stoneRise: () => {
    nz(AU.t, 0.5, 0.28, "lowpass", 520, 120, { a: 0.04 });
    tone(AU.t, 92, 0.5, "triangle", 0.18, { f2: 170, out: AU.fx, rev: AU.fr });
    nz(AU.t + 0.12, 0.18, 0.18, "bandpass", 360, 1100, { q: 2 });
  },
  hit: () => {
    nz(AU.t, 0.13, 0.5, "lowpass", 2400, 300);
    tone(AU.t, 150, 0.16, "triangle", 0.4, { f2: 50, out: AU.fx, rev: AU.fr });
    for (let i = 0; i < 3; i++)
      nz(
        AU.t + i * 0.022,
        0.03,
        0.25,
        "bandpass",
        1800 + Math.random() * 1600,
        0,
        { q: 8 },
      );
  },
  crit: () => {
    SFX.hit();
    tone(AU.t, 880, 0.5, "triangle", 0.12, { out: AU.fx, rev: AU.fr });
    tone(AU.t, 1330, 0.4, "sine", 0.09, { out: AU.fx, rev: AU.fr });
  },
  hurt: () => {
    tone(AU.t, 190, 0.32, "sawtooth", 0.3, {
      f2: 80,
      lp: 800,
      out: AU.fx,
      rev: AU.fr,
    });
    nz(AU.t, 0.2, 0.4, "lowpass", 900, 200);
  },
  block: () => {
    [620, 1130, 1790, 2750].forEach((f, i) =>
      tone(AU.t, f, 0.3, "square", 0.07 / (i + 1), { out: AU.fx, rev: AU.fr }),
    );
    nz(AU.t, 0.08, 0.35, "highpass", 2000);
  },
  parry: () => {
    [900, 1510, 2420, 3900].forEach((f) =>
      tone(AU.t, f, 0.8, "triangle", 0.1, { out: AU.fx, rev: AU.fr }),
    );
    nz(AU.t, 0.12, 0.4, "highpass", 3000);
  },
  shoot: () => {
    nz(AU.t, 0.09, 0.4, "bandpass", 900, 300);
    tone(AU.t, 240, 0.14, "triangle", 0.35, { f2: 90, out: AU.fx, rev: AU.fr });
  },
  fire: () => {
    nz(AU.t, 0.45, 0.32, "bandpass", 500, 1500, { a: 0.03 });
    tone(AU.t, 120, 0.3, "sawtooth", 0.16, {
      f2: 300,
      lp: 700,
      out: AU.fx,
      rev: AU.fr,
    });
  },
  boom: () => {
    nz(AU.t, 0.8, 0.6, "lowpass", 900, 60);
    tone(AU.t, 85, 0.7, "sine", 0.6, { f2: 26, out: AU.fx, rev: AU.fr });
  },
  gate: () => {
    for (let i = 0; i < 8; i++)
      nz(AU.t + i * 0.06, 0.05, 0.25, "bandpass", 700 + i * 60, 0, { q: 5 });
    tone(AU.t + 0.5, 70, 0.6, "sine", 0.6, { f2: 32, out: AU.fx, rev: AU.fr });
    nz(AU.t + 0.5, 0.3, 0.45, "lowpass", 1400, 150);
  },
  roar: () => {
    for (const f of [58, 61, 87])
      tone(AU.t, f * 1.5, 1.7, "sawtooth", 0.28, {
        f2: f * 0.7,
        a: 0.15,
        lp: 700,
        q: 5,
        vib: 0.06,
        out: AU.fx,
        rev: AU.fr,
      });
    nz(AU.t, 1.5, 0.3, "bandpass", 420, 180, { q: 2, a: 0.2 });
  },
  batScreech: () => {
    const f = 760 + Math.random() * 180;
    tone(AU.t, f, 0.5, "sawtooth", 0.14, {
      f2: f * 1.65,
      a: 0.015,
      lp: 2600,
      q: 5,
      vib: 0.07,
      out: AU.fx,
      rev: AU.fr,
    });
    nz(AU.t, 0.28, 0.09, "bandpass", 1100, 3200, { q: 4 });
  },
  batWings: () => {
    for (let i = 0; i < 4; i++)
      nz(
        AU.t + i * 0.05,
        0.065,
        0.08,
        "bandpass",
        900 + i * 220,
        320 + i * 90,
        { q: 2.5 },
      );
    tone(AU.t, 120, 0.25, "triangle", 0.12, {
      f2: 55,
      a: 0.01,
      lp: 450,
      out: AU.fx,
      rev: AU.fr,
    });
  },
  moan: () => {
    const f = 90 + Math.random() * 70;
    tone(AU.t, f, 1, "sawtooth", 0.1, {
      f2: f * 0.72,
      a: 0.2,
      lp: 600,
      q: 6,
      vib: 0.03,
      out: AU.fx,
      rev: AU.fr,
    });
  },
  die: () => {
    for (let i = 0; i < 7; i++)
      nz(
        AU.t + i * 0.045 + Math.random() * 0.03,
        0.04,
        0.32,
        "bandpass",
        900 + Math.random() * 1800,
        0,
        { q: 9 },
      );
    tone(AU.t, 130, 0.6, "sawtooth", 0.16, {
      f2: 40,
      lp: 500,
      out: AU.fx,
      rev: AU.fr,
    });
  },
  chest: () => {
    nz(AU.t, 0.6, 0.2, "bandpass", 300, 700, { q: 8, a: 0.2 });
    [0, 3, 7, 12].forEach((n, i) =>
      tone(AU.t + 0.35 + i * 0.09, mtof(62 + n), 0.9, "triangle", 0.11, {
        out: AU.fx,
        rev: AU.fr,
      }),
    );
  },
  altar: () => {
    [0, 7, 12, 15].forEach((n, i) =>
      choir(AU.t + i * 0.06, AU.root + 24 + n, 3, 0.05, 1),
    );
    bell(AU.t, AU.root + 24, 0.12);
  },
  level: () =>
    [0, 7, 12, 19].forEach((n, i) =>
      tone(AU.t + i * 0.1, mtof(50 + n), 1.2, "triangle", 0.12, {
        out: AU.fx,
        rev: AU.fr,
      }),
    ),
  pick: () =>
    tone(AU.t, 700 + Math.random() * 200, 0.16, "sine", 0.07, {
      f2: 1300,
      out: AU.fx,
      rev: AU.fr,
    }),
  step: () => nz(AU.t, 0.07, 0.1, "lowpass", 500 + Math.random() * 400, 120),
  dash: () => nz(AU.t, 0.28, 0.28, "bandpass", 400, 1600, { a: 0.02 }),
  portal: () => {
    tone(AU.t, 60, 2.4, "sawtooth", 0.3, {
      f2: 22,
      lp: 400,
      out: AU.fx,
      rev: AU.fr,
    });
    nz(AU.t, 2.2, 0.35, "bandpass", 1500, 80, { a: 0.3 });
  },
  flask: () => {
    for (let i = 0; i < 4; i++)
      tone(AU.t + i * 0.09, 260 + i * 60, 0.09, "sine", 0.22, {
        f2: 460,
        out: AU.fx,
        rev: AU.fr,
      });
  },
  heart: () => {
    tone(AU.t, 62, 0.16, "sine", 0.5, { f2: 40, out: AU.fx, rev: null });
    tone(AU.t + 0.2, 56, 0.18, "sine", 0.4, { f2: 36, out: AU.fx, rev: null });
  },
  death: () => {
    bell(AU.t, 38, 0.35);
    tone(AU.t, 110, 3, "sawtooth", 0.2, {
      f2: 30,
      lp: 500,
      out: AU.fx,
      rev: AU.fr,
    });
  },
  no: () =>
    tone(AU.t, 120, 0.12, "square", 0.08, { lp: 500, out: AU.fx, rev: null }),
  ice: () =>
    [1800, 2500, 3300].forEach((f, i) =>
      tone(AU.t + i * 0.03, f, 0.25, "sine", 0.05, {
        f2: f * 0.7,
        out: AU.fx,
        rev: AU.fr,
      }),
    ),
};
// ---------- muestras grabadas (sounds.js). Se cargan después de mostrar el título; mientras tanto suena la síntesis
const SMP = {};
let smpOn = 0,
  smpLoading = false;
function loadSnd() {
  if (smpLoading || !AU.ctx) return;
  smpLoading = true;
  window.sndReady = async () => {
    for (const k in SND) {
      try {
        const b = Uint8Array.from(atob(SND[k]), (c) => c.charCodeAt(0));
        SMP[k] = await AU.ctx.decodeAudioData(b.buffer);
      } catch (e) {}
      SND[k] = null;
    }
    ambience(AU.amb);
  };
  const e = document.createElement("script");
  e.src = "sounds.js";
  document.body.append(e);
}
// x,z opcionales: sitúan el sonido respecto a la cámara
function play(k, { v = 1, r = 1, j = 0.06, x, z, d = 0, rev = 0.25 } = {}) {
  const C = AU.ctx,
    b = SMP[k];
  if (!b || C.state !== "running" || smpOn > 26) return false;
  let pan = 0;
  if (x !== undefined) {
    const dx = x - camera.position.x,
      dz = z - camera.position.z;
    d = Math.hypot(dx, dz);
    const c = Math.cos(camera.rotation.y),
      s = Math.sin(camera.rotation.y);
    pan = clamp((dx * c - dz * s) / Math.max(2.5, d), -1, 1) * 0.75;
  }
  if (d > 34) return true;
  const s = C.createBufferSource(),
    g = C.createGain(),
    p = C.createStereoPanner(),
    f = C.createBiquadFilter();
  s.buffer = b;
  s.playbackRate.value = r * (1 + (Math.random() * 2 - 1) * j);
  g.gain.value = v / (1 + d * 0.13);
  f.type = "lowpass";
  f.frequency.value = Math.max(900, 15000 - d * 620);
  p.pan.value = pan;
  s.connect(f);
  f.connect(g);
  g.connect(p);
  p.connect(AU.fx);
  const q = C.createGain();
  q.gain.value = rev * (1 + d * 0.1);
  p.connect(q);
  q.connect(AU.rev);
  smpOn++;
  s.onended = () => {
    smpOn--;
    p.disconnect();
    q.disconnect();
  };
  s.start();
  return true;
}
const any = (a) => a[(Math.random() * a.length) | 0];
// cada suceso: [muestras, volumen, tono, ¿sonar también la síntesis?]
const SMAP = {
  swing: [["knight_sword1", "knight_sword2", "weapons_ax1"], 0.5, 1.05],
  heavy: [["hknight_slash1", "weapons_ax1"], 0.7, 0.72],
  hit: [
    ["player_axhit1", "player_axhit2", "zombie_z_hit", "zombie_z_shot1"],
    0.75,
    1,
  ],
  crit: [["shambler_smack"], 0.8, 1.1, 1],
  hurt: [
    [
      "player_pain1",
      "player_pain2",
      "player_pain3",
      "player_pain4",
      "player_pain5",
      "player_pain6",
    ],
    0.85,
    1,
  ],
  death: [["player_death1", "player_death3", "player_death5"], 0.9, 0.95, 1],
  block: [["weapons_tink1", "weapons_ric1"], 0.6, 0.8, 1],
  parry: [["weapons_ric1"], 0.7, 1.1, 1],
  shoot: [["weapons_lock4"], 0.7, 1.25, 1],
  fire: [["shalrath_attack2", "wizard_hit"], 0.5, 1.1],
  boom: [["weapons_r_exp3", "shambler_sboom"], 0.7, 1],
  gate: [["doors_winch2"], 0.8, 0.9, 1],
  chest: [["doors_latch2"], 0.9, 0.9, 1],
  pick: [["items_health1"], 0.5, 1.1],
  portal: [["misc_r_tele1", "misc_r_tele3", "misc_r_tele4"], 0.8, 0.8, 1],
  jump: [["player_plyrjmp8"], 0.4, 1],
  land: [["player_land"], 0.5, 1],
  splash: [["misc_water1", "misc_water2"], 0.25, 1.2],
  gib: [["player_gib", "zombie_z_gib"], 0.7, 1],
};
SFX.jump = SFX.land = SFX.splash = SFX.gib = () => {};
const sfxLast = {};
function sfx(n, dist = 0) {
  const C = AU.ctx;
  if (!C || C.state !== "running") return;
  const t = C.currentTime;
  if (t - (sfxLast[n] || 0) < 0.045 || dist > 24) return;
  sfxLast[n] = t;
  const m = SMAP[n];
  if (m && play(any(m[0]), { v: m[1], r: m[2], d: dist }) && !m[3]) return;
  if (m && m[3] && n === "gate")
    setTimeout(() => play("plats_medplat2", { v: 0.9, d: dist }), 480);
  AU.t = t;
  try {
    SFX[n]();
  } catch (e) {}
}
const ui = (k) =>
  play("u_" + k, { v: k === "hover" ? 0.16 : 0.4, j: 0.02, rev: 0.04 });
// voces: [ver, atacar, dolor, morir, quieto], tono
const VOX = {
  esqueleto: [
    [
      "knight_ksight",
      "hknight_grunt",
      "knight_khurt",
      "knight_kdeath",
      "knight_idle",
    ],
    0.9,
  ],
  arquero: [
    ["knight_ksight", null, "knight_khurt", "knight_kdeath", "knight_idle"],
    1.15,
  ],
  esbirro: [
    [
      "zombie_z_pain",
      "zombie_z_miss",
      "zombie_z_pain",
      "zombie_z_fall",
      "zombie_z_idle",
    ],
    1.35,
  ],
  guerrero: [
    [
      "ogre_ogwake",
      "ogre_ogsawatk1",
      "ogre_ogpain1",
      "knight_kdeath",
      "ogre_ogidle",
    ],
    1.15,
  ],
  nigromante: [
    [
      "wizard_wsight",
      "wizard_wattack",
      "wizard_wpain",
      "wizard_wdeath",
      "wizard_widle2",
    ],
    0.85,
  ],
  reptante: [
    [
      "dog_dsight",
      "dog_dattack1",
      "dog_dpain1",
      "dog_ddeath",
      "zombie_z_idle1",
    ],
    0.85,
  ],
  penitente: [
    [
      "wizard_wsight",
      "wizard_wattack",
      "wizard_wpain",
      "wizard_wdeath",
      "wizard_widle2",
    ],
    1,
  ],
  ahorcada: [
    [
      "shalrath_sight",
      "shalrath_attack",
      "shalrath_pain",
      "shalrath_death",
      "shalrath_idle",
    ],
    1.15,
  ],
  verdugo: [
    [
      "ogre_ogwake",
      "ogre_ogsawatk1",
      "ogre_ogpain1",
      "ogre_ogdth",
      "ogre_ogidle",
    ],
    0.85,
  ],
  hueco: [
    [
      "hknight_sight1",
      "hknight_attack1",
      "hknight_pain1",
      "hknight_death1",
      "hknight_idle",
    ],
    0.95,
  ],
  craneo: [
    [
      "demon_sight2",
      "demon_djump",
      "demon_dpain1",
      "demon_ddeath",
      "demon_idle1_alt",
    ],
    1.4,
  ],
  hinchado: [
    ["blob_sight1", "blob_hit1", "blob_hit1", "blob_death1", "zombie_z_idle1"],
    0.9,
  ],
  campanera: [
    ["shalrath_sight", null, "wizard_wpain", "wizard_wdeath", "wizard_widle2"],
    0.8,
  ],
  sombra: [[null, "demon_djump", "shalrath_pain", "shalrath_death", null], 1.3],
  gargola: [
    [
      "demon_sight2",
      "demon_djump",
      "demon_dpain1",
      "demon_ddeath",
      "demon_idle1_alt",
    ],
    0.65,
  ],
  sepulturero: [
    [
      "shambler_ssight",
      "shambler_melee1",
      "shambler_shurt2",
      "shambler_sdeath",
      "shambler_sidle",
    ],
    0.9,
  ],
  novia: [
    [
      "shalrath_sight",
      "shalrath_attack",
      "shalrath_pain",
      "boss2_death",
      "boss2_idle",
    ],
    0.75,
  ],
  rey: [
    [
      "boss1_sight1",
      "boss1_throw",
      "boss1_pain",
      "boss1_death",
      "shambler_sidle",
    ],
    0.9,
  ],
  arbol: [
    ["boss2_sight", "boss2_idle", "blob_hit1", "boss2_death", "boss2_idle"],
    0.8,
  ],
};
let voxT = 0;
function vox(k, i, x, z, v = 0.6, force) {
  const q = VOX[k],
    C = AU.ctx;
  if (!q || !q[0][i] || !C) return;
  const s = Array.isArray(q[0][i]) ? any(q[0][i]) : q[0][i];
  if (!force && C.currentTime - voxT < 0.09) return;
  voxT = C.currentTime;
  play(s, { v, r: q[1], j: 0.09, x, z, rev: 0.4 });
}
// ambiente continuo por zona, con solapes para que no se note el corte
const AMBS = {
  0: [["ambience_drip1", 0.5]],
  1: [
    ["ambience_drip1", 0.6],
    ["ambience_water1", 0.5],
  ],
  2: [["ambience_fire1", 0.8]],
  3: [["ambience_wind2", 0.8]],
  4: [
    ["ambience_wind2", 0.45],
    ["ambience_swamp1", 0.5],
  ],
  5: [["ambience_wind2", 1.3]],
  6: [
    ["ambience_drip1", 0.35],
    ["ambience_wind2", 0.2],
  ],
};
let ambTok = 0;
function ambience(b) {
  AU.amb = b;
  const C = AU.ctx,
    tok = ++ambTok;
  if (!C || b === undefined) return;
  if (AU.ambG) {
    const g = AU.ambG;
    g.gain.setTargetAtTime(0, C.currentTime, 0.8);
    setTimeout(() => g.disconnect(), 5000);
  }
  const G = (AU.ambG = C.createGain());
  G.gain.value = 0;
  G.gain.setTargetAtTime(0.55, C.currentTime, 1.5);
  G.connect(AU.fx);
  for (const [k, v] of AMBS[b] || []) {
    const loop = (t) => {
      const B = SMP[k];
      if (tok !== ambTok || !B) return;
      const f = Math.min(1.6, B.duration * 0.25),
        s = C.createBufferSource(),
        g = C.createGain();
      s.buffer = B;
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(v, t + f);
      g.gain.setValueAtTime(v, t + B.duration - f);
      g.gain.linearRampToValueAtTime(0, t + B.duration);
      s.connect(g);
      g.connect(G);
      s.start(t);
      setTimeout(
        () => loop(t + B.duration - f),
        Math.max(50, (t - C.currentTime + B.duration - f - 0.4) * 1000),
      );
    };
    loop(C.currentTime + 0.1);
  }
}
function thunder() {
  play("ambience_thunder1", { v: 0.7, r: 0.9, rev: 0.5 });
}
