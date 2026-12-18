// Mapa grande (tecla M): lo explorado de la planta, ajustado a la pantalla, con los iconos del minimapa y una leyenda.
function toggleMap() {
  G.bigMap = !G.bigMap;
  sfx("flip");
}
function drawBigMap(w, h) {
  if (!G.bigMap || G.mode !== "play" || G.menu || !G.F) return;
  const F = G.F,
    seen = (r) => G.seen.has(r.id),
    near = (r) => r.links.some((l) => G.seen.has(l));
  let x0 = 1e9,
    y0 = 1e9,
    x1 = -1e9,
    y1 = -1e9;
  for (const r of F.rooms)
    if (seen(r) || near(r)) {
      x0 = Math.min(x0, r.x0);
      y0 = Math.min(y0, r.y0);
      x1 = Math.max(x1, r.x1);
      y1 = Math.max(y1, r.y1);
    }
  if (x0 > x1) {
    x0 = P.x / T - 6;
    x1 = x0 + 12;
    y0 = P.z / T - 6;
    y1 = y0 + 12;
  }
  const pad = 2,
    bw = Math.min(w - 2 * 260, 1100),
    bh = h * 0.6,
    z = Math.min(
      bw / (x1 - x0 + 1 + pad * 2),
      bh / (y1 - y0 + 1 + pad * 2),
      22,
    ),
    mw = (x1 - x0 + 1 + pad * 2) * z,
    mh = (y1 - y0 + 1 + pad * 2) * z,
    ox = Math.max(250, w / 2 - mw / 2 + 110),
    oy = h * 0.43 - mh / 2;
  const tx = (v) => ox + (v / T - x0 + pad) * z,
    tz = (v) => oy + (v / T - y0 + pad) * z,
    s = clamp(z / 9, 0.7, 1.6);
  hx.save();
  hx.fillStyle = "rgba(6,4,3,.72)";
  hx.fillRect(0, 0, w, h);
  hx.fillStyle = "rgba(20,14,10,.94)";
  hx.fillRect(ox - 14, oy - 14, mw + 28, mh + 28);
  hx.strokeStyle = "#8a6a34";
  hx.lineWidth = 2;
  hx.strokeRect(ox - 14, oy - 14, mw + 28, mh + 28);
  hx.strokeStyle = "#4e3a1c";
  hx.lineWidth = 1;
  hx.strokeRect(ox - 8, oy - 8, mw + 16, mh + 16);
  hx.beginPath();
  hx.rect(ox - 8, oy - 8, mw + 16, mh + 16);
  hx.clip();
  for (const c of F.corr)
    if (G.seen.has(c.a) || G.seen.has(c.b)) {
      hx.fillStyle = corrShut(c) ? "#2a1f16" : "#5a4c34";
      for (const [i, j] of c.cells)
        hx.fillRect(tx(i * T), tz(j * T), z + 0.5, z + 0.5);
    }
  if (F.wet) {
    hx.fillStyle = "#2c5a74";
    for (const k of F.wet)
      hx.fillRect(tx((k % F.W) * T), tz(((k / F.W) | 0) * T), z + 0.5, z + 0.5);
  }
  for (const r of F.rooms) {
    const sn = seen(r);
    if (!sn && !near(r)) continue;
    hx.fillStyle = bit(G.active, r.id)
      ? "#9a2218"
      : sn
        ? bit(G.cleared, r.id) || !fightRoom(r)
          ? "#a08c5c"
          : "#6b5a3c"
        : "#2e261d";
    for (let j = r.y0; j <= r.y1; j++)
      for (let i = r.x0, a = -1; i <= r.x1 + 1; i++) {
        const on = i <= r.x1 && F.at(i, j) === r.id;
        if (on && a < 0) a = i;
        if (!on && a >= 0) {
          hx.fillRect(tx(a * T), tz(j * T), (i - a) * z + 0.5, z + 0.5);
          a = -1;
        }
      }
  }
  for (const r of F.rooms) {
    const sn = seen(r);
    if (!sn && !near(r)) continue;
    const done = bit(G.cleared, r.id),
      ic = {
        altar: ["cirio", "#ffe9a8"],
        estatua: ["cirio", "#ffd27a"],
        shop: ["tienda", "#7fe8d8"],
        elite: ["s_kill", "#e0a0f4"],
        exit: done ? ["puerta", "#7fc8ff"] : ["puerta", "#ffb070"],
        boss: done ? ["tumba", "#b8ad93"] : ["corona", "#ff5a3a"],
      }[r.kind];
    if (!ic) continue;
    const rr = 13 * s;
    if (r.kind === "exit" && done) {
      hx.beginPath();
      hx.arc(tx(r.x), tz(r.z), rr + 4 + Math.sin(G.time * 4) * 2, 0, TAU);
      hx.strokeStyle = "rgba(127,200,255,.55)";
      hx.lineWidth = 2.5;
      hx.stroke();
    }
    mapIco(ic[0], tx(r.x), tz(r.z), rr, ic[1], !sn);
  }
  for (const c of level.chests)
    if (G.seen.has(c.id))
      mapIco(
        "baul",
        tx(c.x),
        tz(c.z),
        9 * s,
        c.open ? "#8a7a5a" : "#ffd27a",
        c.open,
      );
  for (const e of G.en.values())
    if (!(ET[e.t].stealth && e.st === ST_MOVE)) {
      hx.fillStyle = "#ff5040";
      hx.fillRect(tx(e.x) - 2, tz(e.z) - 2, 4, 4);
    }
  for (const a of G.allies.values()) {
    const x = tx(a.x),
      y = tz(a.z);
    if (a.down) {
      ico("tumba", x, y, 16 * s, a.gone ? "#a09070" : "#ff5a40");
    } else {
      hx.fillStyle = CLS[a.k].col;
      hx.beginPath();
      hx.arc(x, y, 5 * s, 0, TAU);
      hx.fill();
      hx.strokeStyle = "#000";
      hx.lineWidth = 1.5;
      hx.stroke();
    }
    txt(a.name, x, y - 10 * s, CLS[a.k].col, FNT(14, 600), "center");
  }
  hx.translate(tx(P.x), tz(P.z));
  hx.rotate(-P.yaw);
  hx.scale(s * 1.3, s * 1.3);
  hx.fillStyle = "#fff3d0";
  hx.strokeStyle = "#000";
  hx.lineWidth = 1.5;
  hx.beginPath();
  hx.moveTo(0, -9);
  hx.lineTo(6, 6);
  hx.lineTo(0, 2.5);
  hx.lineTo(-6, 6);
  hx.closePath();
  hx.fill();
  hx.stroke();
  hx.restore();
  // título y leyenda
  txt(
    (G.hz ? "Horda" : "Planta " + G.floor) + " · " + (F.name || ""),
    w / 2,
    oy - 30,
    "#f4e6c4",
    GOT(30),
    "center",
  );
  // leyenda en la esquina: qué es cada icono y color
  const L = [
    ["flecha", "Tú", "#fff3d0"],
    ["punto", "Compañero", "#7fe8a8"],
    ["tumba", "Compañero caído", "#ff5a40"],
    ["ene", "Enemigo", "#ff5040"],
    ["corona", "Jefe", "#ff5a3a"],
    ["tumba", "Jefe vencido", "#b8ad93"],
    ["puerta", "Portal cerrado", "#ffb070"],
    ["puerta", "Portal abierto", "#7fc8ff"],
    ["baul", "Cofre sin abrir", "#ffd27a"],
    ["baulx", "Cofre abierto", "#8a7a5a"],
    ["cirio", "Altar", "#ffe9a8"],
    ["tienda", "Mercader", "#7fe8d8"],
    ["s_kill", "Élite", "#e0a0f4"],
    ["sala", "Sala limpia", "#a08c5c"],
    ["sala", "Sala con enemigos", "#6b5a3c"],
    ["sala", "Combate en curso", "#9a2218"],
    ["sala", "Pasillo cerrado", "#2a1f16"],
    ["sala", "Agua", "#2c5a74"],
  ];
  const rowH = 26,
    lw = 200,
    lh = L.length * rowH + 44,
    lx = Math.max(16, ox - 14 - lw - 18),
    ly0 = Math.max(16, Math.min(oy - 14, h - lh - 110));
  hx.fillStyle = "rgba(20,14,10,.94)";
  hx.fillRect(lx, ly0, lw, lh);
  hx.strokeStyle = "#8a6a34";
  hx.lineWidth = 1.5;
  hx.strokeRect(lx, ly0, lw, lh);
  txt("Leyenda", lx + 14, ly0 + 26, "#c9a458", FNT(17, 600), "left");
  L.forEach(([k, n, c], i) => {
    const x = lx + 24,
      y = ly0 + 50 + i * rowH;
    if (k === "flecha") {
      hx.save();
      hx.translate(x, y);
      hx.fillStyle = c;
      hx.strokeStyle = "#000";
      hx.beginPath();
      hx.moveTo(0, -8);
      hx.lineTo(6, 6);
      hx.lineTo(0, 2);
      hx.lineTo(-6, 6);
      hx.closePath();
      hx.fill();
      hx.stroke();
      hx.restore();
    } else if (k === "punto") {
      hx.fillStyle = c;
      hx.beginPath();
      hx.arc(x, y, 5, 0, TAU);
      hx.fill();
      hx.strokeStyle = "#000";
      hx.stroke();
    } else if (k === "ene") {
      hx.fillStyle = c;
      hx.fillRect(x - 3, y - 3, 6, 6);
    } else if (k === "sala") {
      hx.fillStyle = c;
      hx.fillRect(x - 8, y - 7, 16, 14);
      hx.strokeStyle = "#4e3a1c";
      hx.strokeRect(x - 8, y - 7, 16, 14);
    } else if (k === "tumba") ico("tumba", x, y, 18, c);
    else mapIco(k === "baulx" ? "baul" : k, x, y, 10, c, k === "baulx");
    txt(n, x + 20, y + 5, "#d3c7a8", FNT(15), "left");
  });
  txt(
    (document.body.classList.contains("touch") ? "Toca Mapa" : keyName(B.map)) +
      " para cerrar",
    w / 2,
    oy + mh + 40,
    "#9a8e74",
    FNT(15),
    "center",
  );
}
