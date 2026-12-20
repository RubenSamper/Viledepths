// ---- Desniveles: estrados redondos de dos escalones en el centro de algunas salas de combate.
// El jugador sube y baja solo; P.y sigue siendo la altura sobre el suelo en el que pisa, así que
// saltos, trampas y daño funcionan igual. P.gy es la altura de ese suelo y P.sv suaviza el escalón.
// Los enemigos también los pisan (solo cambia a qué altura se dibujan).
function groundAt(x, z) {
  if (!G.F) return 0;
  const id = roomOf(x, z),
    r = id >= 0 ? G.F.rooms[id] : null;
  if (!r || !r.tar) return 0;
  let h = 0;
  for (const t of r.tar) if (t[3] > h && Math.hypot(x - t[0], z - t[1]) < t[2]) h = t[3];
  return h;
}
// se llama justo antes de aplicar la gravedad
function groundStep(dt) {
  const g2 = groundAt(P.x, P.z),
    g0 = P.gy || 0;
  P.sv = (P.sv || 0) * Math.exp(-dt * 12);
  if (g2 === g0) return;
  const d = g2 - g0;
  P.gy = g2;
  if (d > 0) {
    // escalón hacia arriba: la cámara sube suave
    P.sv -= d;
    P.y = Math.max(0, P.y - d);
  } else P.y -= d; // sales del borde: caes hasta el suelo de abajo
}
// el estrado se dibuja al construir la planta
{
  const b0 = buildLevel;
  buildLevel = function (F) {
    const L = b0.apply(this, arguments);
    if (F && F.rooms) {
      const st = new THREE.Color(...BIOMES[F.biome].stone.map((v) => v / 255)).convertSRGBToLinear(),
        top = new THREE.MeshLambertMaterial({ color: st.clone().multiplyScalar(1.05), flatShading: true }),
        side = new THREE.MeshLambertMaterial({ color: st.clone().multiplyScalar(0.62), flatShading: true });
      for (const r of F.rooms)
        if (r.tar)
          for (const t of r.tar) {
            const m = new THREE.Mesh(new THREE.CylinderGeometry(t[2], t[2] + 0.12, t[3], 18), [side, top, top]);
            m.position.set(t[0], t[3] / 2, t[1]);
            L.group.add(m);
          }
    }
    return L;
  };
  // al cambiar de planta empiezas en el suelo
  const l0 = loadFloor;
  loadFloor = function () {
    const r = l0.apply(this, arguments);
    if (P) P.gy = P.sv = 0;
    return r;
  };
  // los enemigos se dibujan a la altura del suelo que pisan
  const e0 = tickEnemy;
  tickEnemy = function (e) {
    const r = e0.apply(this, arguments);
    if (e.m && e.m.g && G.F) e.m.g.position.y += groundAt(e.x, e.z);
    return r;
  };
}
