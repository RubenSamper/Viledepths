// Fases de los jefes (en los dos modos). Al bajar de dos tercios y de un tercio de vida rugen, se vuelven
// intocables un momento, llaman refuerzos y cambian: más rápidos, una corona de orbes y, al final, ondas que hay que saltar.
const FASE_C = [0, 0x5a2200, 0x5a0014],
  FASE_L = [0, 0xff8a2a, 0xff2a4a];
function bossFase(e) {
  const T = ET[e.t];
  if (!T.boss || e.hp <= 0) return;
  const want = e.f < 0.34 ? 3 : e.f < 0.67 ? 2 : 1;
  if (want <= (e.fase || 1)) return;
  e.fase = want;
  e.inv = 1.6;
  e.spT = 2.6;
  e.kx = e.kz = 0;
  setSt(e, ST_SUM);
  Net.emit("bp", e.id, want);
  onFase(e.id, want);
}
function onFase(id, n) {
  const e = G.en.get(id);
  if (!e || n < 2 || n > 3) return;
  e.fase = n;
  const T = ET[e.t],
    d = dist(e, P);
  sfx("roar", d * 0.4);
  G.shake = Math.max(G.shake, 0.85);
  ringFx(e.x, e.z, 10, FASE_L[n - 1], 0, 18);
  burst(e.x, 1.6, e.z, 34, FASE_L[n - 1], 6, 0.2, 1, 9, 1);
  flashL(e.x, 2, e.z, FASE_L[n - 1], 40);
  banner(
    T.n,
    n === 2
      ? "Second phase: it gets furious and calls its own"
      : "Last phase: it holds back no more",
  );
  if (d < 7 && !P.down) {
    const a = Math.atan2(P.x - e.x, P.z - e.z);
    P.vx = (P.vx || 0) + Math.sin(a) * 13;
    P.vz = (P.vz || 0) + Math.cos(a) * 13;
  }
  e.m.mat.emissive.setHex(FASE_C[n - 1]);
  e.m.mat.userData.base = FASE_C[n - 1];
}
// ataques nuevos según la fase; los lanza quien lleva a los enemigos
function bossSpecial(e, dt) {
  const T = ET[e.t];
  if (e.inv > 0) e.inv -= dt;
  if (!T.boss || (e.fase || 1) < 2 || e.inv > 0) return;
  e.spT = (e.spT ?? 4) - dt;
  if (e.spT > 0) return;
  const f3 = e.fase >= 3;
  e.spT = f3 ? 5.2 : 7.5;
  e.spK = (e.spK || 0) + 1;
  if (f3 && e.spK % 2 === 0) {
    Net.emit("bw", e.id);
    bossWave(e.id);
    return;
  }
  const n = f3 ? 16 : 11,
    o = Math.random() * TAU,
    dm = eDmg(e) * 0.4;
  for (let i = 0; i < n; i++) {
    const a = o + (i / n) * TAU;
    foeShot(
      "orbe",
      e.x + Math.sin(a) * 1.3,
      1.25,
      e.z + Math.cos(a) * 1.3,
      Math.sin(a) * 8.5,
      0,
      Math.cos(a) * 8.5,
      dm,
    );
  }
}
// onda de choque en el suelo: se esquiva saltando
function bossWave(id) {
  const e = G.en.get(id);
  if (!e) return;
  const d = dist(e, P);
  sfx("boom", d);
  G.shake = Math.max(G.shake, clamp(0.9 - d * 0.03, 0.2, 0.7));
  burst(e.x, 0.1, e.z, 30, 0x7a6a55, 5, 0.14, 0.9, 9, 1);
  ringFx(e.x, e.z, 17, 0xff3a2a, eDmg(e) * 0.55, 9);
  ringFx(e.x, e.z, 17, 0xffa040, 0, 7);
}
