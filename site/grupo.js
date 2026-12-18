// Dificultad según el grupo. Al entrar en cada sala con enemigos, al cambiar de planta y en cada oleada de Horda se mira a todos los que juegan: el arma que llevan en la mano
// (rareza y temple) y los dones que tienen. Ese poder medio se compara con el que se espera en la planta
// o la oleada. Con varios jugadores los enemigos ganan vida, daño y número según cuántos sois y lo fuertes
// que vais; jugando solo apenas cambia nada.
function grpK() {
  const key = G.floor + "|" + G.active + "|" + (G.hz ? G.hz.w : 0);
  if (G.grp && G.grpKey === key) return G.grp;
  G.grpKey = key; // se recalcula solo al cambiar de sala, planta u oleada
  const L = [[P ? P.w[P.cur] : { r: 0, lvl: 1 }, P ? P.boons : {}]];
  for (const q of Net.peers.values()) {
    const p = q.p;
    if (!(+p.j > 0) || !Array.isArray(p.wp)) continue;
    const w = p.wp[num(p.cu, 0, 1) | 0] || p.wp[0];
    if (!Array.isArray(w)) continue;
    L.push([
      { r: num(w[1], 0, 3) | 0, lvl: num(w[2], 1, 99, 1) | 0 },
      p.bo && typeof p.bo === "object" ? p.bo : {},
    ]);
  }
  const E = 1 + 0.13 * (Math.max(1, G.floor) - 1);
  let s = 0;
  for (const [w, bo] of L) {
    let nb = 0;
    for (const v of Object.values(bo)) nb += clamp(+v || 0, 0, 9);
    s +=
      RAR[w.r || 0].m *
      (1 + 0.11 * ((w.lvl || 1) - 1)) *
      (1 + 0.035 * Math.min(nb, 40));
  }
  const n = L.length,
    pw = clamp(s / n / E, 0.7, 2.4),
    k = n > 1 ? Math.sqrt(pw) : clamp(Math.sqrt(pw), 0.95, 1.1);
  return (G.grp = {
    n,
    pw,
    k,
    hp: (1 + 0.7 * (n - 1)) * k,
    boss: (1 + 0.9 * (n - 1)) * k,
    dm: (1 + 0.15 * (n - 1)) * (n > 1 ? Math.sqrt(k) : 1),
    cnt: 1 + 0.65 * (n - 1),
    cap: 1 + 0.45 * (n - 1),
  });
}
// para enseñarlo en la pausa
function grpLine() {
  const g = grpK();
  return g.n > 1
    ? "Sois " +
        g.n +
        ". Los enemigos tienen ×" +
        g.hp.toFixed(2).replace(".", ",") +
        " de vida, ×" +
        g.dm.toFixed(2).replace(".", ",") +
        " de daño y vienen más."
    : "";
}
