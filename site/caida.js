// Caídas en grupo. Si te derriban y queda alguien en pie, sale un aviso, tu cuerpo brilla en rojo y tus compañeros
// tienen 15 s para llegar y mantener pulsado Usar 2 s para levantarte. Si no llegan, vuelves en la siguiente planta
// (en Horda, al acabar la oleada). Revivir no quita estadísticas: quita una parte de la ceniza del que vuelve.
const DOWN_T = 15,
  LIFT_T = 2,
  ASH_LIFT = 0.15,
  ASH_LATE = 0.2,
  DMK = new Map();
let dmGeo = null;
function downMark(col) {
  if (!dmGeo)
    dmGeo = {
      beam: new THREE.CylinderGeometry(0.14, 0.32, 16, 14, 1, true),
      ring: new THREE.RingGeometry(0.85, 1.15, 40),
    };
  const mk = (o) =>
    new THREE.MeshBasicMaterial({
      color: col || 0xff4a30,
      transparent: true,
      opacity: o,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      depthTest: false,
      side: THREE.DoubleSide,
    });
  const g = new THREE.Group(),
    b = new THREE.Mesh(dmGeo.beam, mk(0.3)),
    r = new THREE.Mesh(dmGeo.ring, mk(0.9));
  b.position.y = 8;
  r.rotation.x = -Math.PI / 2;
  r.position.y = 0.08;
  b.renderOrder = r.renderOrder = 999;
  b.frustumCulled = r.frustumCulled = false;
  g.add(b, r);
  g.b = b;
  g.r = r;
  scene.add(g);
  return g;
}
const downLeft = (a) =>
  Math.max(0, Math.ceil(DOWN_T - (G.time - (a.downAt || G.time))));
function downAlert(a) {
  a.downAt = G.time;
  G.alarm = 1.6;
  sfx("death");
  msg(a.name + " ha caído. ¡Levántalo antes de " + DOWN_T + " s!", "#ff6a50");
}
// cada fotograma: marca roja sobre los caídos, tu cuenta atrás y la vuelta en Horda
function tickDown(dt, time) {
  G.alarm = Math.max(0, (G.alarm || 0) - dt);
  for (const [id, a] of G.allies) {
    let m = DMK.get(id);
    const on = G.mode === "play" && a.down && !a.gone;
    if (on) {
      if (!m) DMK.set(id, (m = downMark()));
      const fast = downLeft(a) <= 5,
        p = 0.5 + 0.5 * Math.sin(time * (fast ? 10 : 4));
      m.visible = true;
      m.position.set(a.x, 0, a.z);
      const near = clamp((Math.hypot(P.x - a.x, P.z - a.z) - 1.5) / 5, 0.12, 1);
      m.b.material.opacity = (0.16 + 0.18 * p) * near;
      m.r.material.opacity = 0.45 + 0.5 * p;
      m.r.scale.setScalar(1 + 0.3 * p);
    } else if (m) m.visible = false;
  }
  // tu propio cuerpo: rayo de luz dorado que se ve desde cualquier sitio mientras estás caído
  {
    let m = DMK.get("__me");
    if (G.mode === "play" && P.down) {
      if (!m) DMK.set("__me", (m = downMark(0xffe9a8)));
      const p = 0.5 + 0.5 * Math.sin(time * 3);
      m.visible = true;
      m.position.set(P.x, 0, P.z);
      m.b.material.opacity = 0.32 + 0.2 * p;
      m.r.material.opacity = 0.5 + 0.4 * p;
      m.r.scale.setScalar(1 + 0.25 * p);
    } else if (m) m.visible = false;
  }
  for (const [id, m] of DMK)
    if (id !== "__me" && !G.allies.has(id)) {
      scene.remove(m);
      DMK.delete(id);
    }
}
// lógica (va con el juego, no con el dibujo): avisos, cuenta atrás propia y vuelta en Horda
function tickDownLogic(dt) {
  for (const a of G.allies.values()) {
    if (a.down && !a.wasDown) downAlert(a);
    a.wasDown = a.down;
  }
  // mientras alguien levanta a un caído, su cuenta atrás se para (en todas las pantallas)
  for (const [id, a] of G.allies)
    if (
      a.down &&
      !a.gone &&
      a.downAt &&
      (beingLifted(id) ||
        (G.act && G.act.k === "lift" && G.act.id === id && G.liftT > 0))
    )
      a.downAt += dt;
  if (P && P.down && !P.gone && G.dead && beingLifted(Net.me)) G.dead += dt;
  if (!P || !P.down || G.mode !== "play") return;
  const up = someoneUp();
  if (!P.gone && up && G.time - G.dead > DOWN_T) {
    P.gone = true;
    msg(
      "Nadie llegó a tiempo. " +
        (G.hz
          ? "Vuelves al acabar la oleada"
          : "Vuelves en la siguiente planta"),
      "#ff8a6a",
    );
    save();
  }
  if (G.hz && G.hz.s !== 1 && up && G.time - G.dead > 1)
    comeBack(P.gone ? ASH_LATE : ASH_LIFT, true);
}
// volver: aquí mismo (levantado) o al empezar la planta siguiente
function comeBack(fr, here) {
  const lost = Math.round(P.ash * fr);
  P.ash -= lost;
  P.down = false;
  P.gone = false;
  P.atk = null;
  P.hp = Math.round(S.hp * (here ? 0.4 : 0.6));
  P.st = S.st;
  P.mp = Math.max(P.mp, S.mp * 0.5);
  P.inv = 2.5;
  G.dead = 0;
  GFX.flash = 0.35;
  GFX.fade = 0;
  sfx("altar");
  healFx(P.x, P.y, P.z);
  msg(
    (here ? "Te han levantado. " : "Vuelves a la vigilia. ") +
      (lost ? "Pierdes " + lost + " de ceniza" : "No tenías ceniza que perder"),
    "#7fe8a8",
  );
  save();
}
// bajar de planta: mantener pulsado Usar 3 segundos junto al pozo (en grupo, te marca listo o no listo)
const DESC_T = 1.5;
function tickDescHold(dt) {
  const a = G.act;
  if (!a || a.k !== "down" || !keys[B.use]) {
    G.descT = 0;
    return;
  }
  if (G.descT < 0) return;
  G.descT = (G.descT || 0) + dt;
  if (G.descT < DESC_T) return;
  G.descT = -1; /* no se repite hasta soltar la tecla */
  doDescend();
}
function doDescend() {
  if (G.cards) closeCards();
  if (!(G.downOK > G.time) && askLeftChests()) return;
  G.downOK = 0;
  if (Net.on && G.allies.size) toggleReady();
  else if (isHost()) hostDescend();
  else Net.emit("dn", G.floor);
}
// mantener pulsado Usar junto a un caído
function tickLift(dt) {
  const a = G.act;
  if (!a || a.k !== "lift" || !keys[B.use]) {
    G.liftT = 0;
    return;
  }
  G.liftT = (G.liftT || 0) + dt;
  if (G.liftT < LIFT_T * (1 - 0.15 * (meta.up.vela || 0))) return;
  G.liftT = 0;
  a.a.lifted = G.time + 3;
  Net.emit("up", a.id);
  logSum("levantar");
  sfx("altar");
  msg("Levantas a " + a.a.name, "#7fe8a8");
}
function liftAct() {
  for (const [id, a] of G.allies)
    if (
      a.down &&
      !a.gone &&
      !(a.lifted > G.time) &&
      Math.hypot(P.x - a.x, P.z - a.z) < 2.4
    )
      return {
        k: "lift",
        id,
        a,
        t: "Mantén pulsado para levantar a " + a.name,
      };
  return null;
}
// pantalla: borde rojo al avisar, cuenta atrás sobre cada caído y flecha si está fuera de la vista
function drawDown(w, h, mini) {
  drawReady(w, h);
  if (G.alarm > 0) {
    const k = Math.min(1, G.alarm) * (0.55 + 0.45 * Math.sin(G.time * 14)),
      g = hx.createRadialGradient(
        w / 2,
        h / 2,
        Math.min(w, h) * 0.3,
        w / 2,
        h / 2,
        Math.max(w, h) * 0.7,
      );
    g.addColorStop(0, "rgba(200,30,20,0)");
    g.addColorStop(1, "rgba(200,30,20," + (0.45 * k).toFixed(3) + ")");
    hx.fillStyle = g;
    hx.fillRect(0, 0, w, h);
  }
  // me están levantando: barra de progreso en el centro con el tiempo que falta
  if (P.down) {
    let lf = null;
    for (const id of G.allies.keys()) {
      const q = Net.peers.get(id);
      if (q && q.p && q.p.lf === Net.me && q.p.lp > 0) lf = { n: G.allies.get(id).name, p: q.p.lp, t: q.p.lt || 3 };
    }
    G.revP = lf ? lerp(G.revP || 0, lf.p, 0.35) : 0;
    if (lf) {
      const bw = Math.min(w * 0.36, 380),
        bx = w / 2 - bw / 2,
        by = h * 0.5 + 40;
      hx.fillStyle = "rgba(0,0,0,.6)";
      hx.fillRect(bx - 14, by - 62, bw + 28, 96);
      hx.strokeStyle = "#7fe8a8";
      hx.lineWidth = 1;
      hx.strokeRect(bx - 14, by - 62, bw + 28, 96);
      txt(lf.n + " te está reviviendo", w / 2, by - 30, "#bff5d2", FNT(20, 600), "center");
      hx.fillStyle = "#1c2a20";
      hx.fillRect(bx, by - 8, bw, 16);
      hx.fillStyle = "#58d68a";
      hx.fillRect(bx, by - 8, bw * G.revP, 16);
      hx.strokeStyle = "#7fe8a8";
      hx.strokeRect(bx, by - 8, bw, 16);
      txt(Math.max(0, (1 - lf.p) * lf.t).toFixed(1) + " s", w / 2, by + 26, "#e8dcc0", FNT(16), "center");
    }
  }
  if (P.down) return;
  for (const a of G.allies.values()) {
    if (!a.down) continue;
    const d = Math.round(Math.hypot(P.x - a.x, P.z - a.z)),
      s = a.gone
        ? "Vuelve en la " + (G.hz ? "siguiente oleada" : "siguiente planta")
        : "Levántalo · " + downLeft(a) + " s · " + d + " m",
      c = a.gone ? "#b8ad93" : downLeft(a) <= 5 ? "#ff5a40" : "#ffb08a";
    if (d > 20) continue; /* el aviso solo se ve si estás cerca */
    const p = proj(a.x, 1, a.z),
      m = 46;
    if (p && p[0] > m && p[0] < w - m && p[1] > m && p[1] < h - m) {
      ico("tumba", p[0], p[1] + 26, 22, c);
      txt(s, p[0], p[1] + 54, c, FNT(16, 600), "center");
      continue;
    }
    if (a.gone) continue;
    const dx = a.x - P.x,
      dz = a.z - P.z,
      cy = Math.cos(P.yaw),
      sny = Math.sin(P.yaw),
      qx = dx * cy - dz * sny,
      qy = dx * sny + dz * cy,
      ql = Math.hypot(qx, qy) || 1,
      sx = qx / ql,
      sy = qy / ql; // derecha / delante en pantalla
    const k = Math.min(
        (w / 2 - m) / Math.max(0.01, Math.abs(sx)),
        (h / 2 - m) / Math.max(0.01, Math.abs(sy)),
      ),
      x = w / 2 + sx * k,
      y = clamp(h / 2 + sy * k, h * 0.16, h * 0.72);
    hx.save();
    hx.translate(x, y);
    hx.rotate(Math.atan2(sy, sx));
    hx.fillStyle = c;
    hx.strokeStyle = "#000";
    hx.lineWidth = 2;
    hx.beginPath();
    hx.moveTo(18, 0);
    hx.lineTo(-8, -12);
    hx.lineTo(-3, 0);
    hx.lineTo(-8, 12);
    hx.closePath();
    hx.fill();
    hx.stroke();
    hx.restore();
    txt(
      a.name + " · " + downLeft(a) + " s",
      clamp(x, 90, w - 90),
      clamp(y + (y > h / 2 ? -24 : 30), 30, h - 20),
      c,
      FNT(15, 600),
      "center",
    );
  }
}
// tu propio aviso mientras estás en el suelo
// espectar: elegir a quién seguir (dir +1 siguiente, -1 anterior)
function specCycle(dir) {
  const l = [...G.allies].filter(([, a]) => !a.down).map(([id]) => id);
  if (l.length < 2) return;
  const i = Math.max(0, l.indexOf(G.specId));
  G.specId = l[(i + dir + l.length) % l.length];
}
addEventListener("mousedown", (e) => {
  if (G.spec && e.isTrusted && document.pointerLockElement) specCycle(e.button === 2 ? -1 : 1);
});
function downLine() {
  if (!G.allies.size || !someoneUp()) return "";
  return P.gone
    ? (G.hz
        ? "Vuelves al acabar la oleada"
        : "Vuelves en la siguiente planta") +
        " y pierdes el " +
        Math.round(ASH_LATE * 100) +
        " % de tu ceniza"
    : "Un compañero puede levantarte: quedan " +
        downLeft({ downAt: G.dead }) +
        " s (pierdes el " +
        Math.round(ASH_LIFT * 100) +
        " % de tu ceniza)";
}
// minimapa: medallón con borde y símbolo, para que se lea bien sobre cualquier sala
function mapIco(k, x, y, r, c, dim) {
  hx.beginPath();
  hx.arc(x, y, r, 0, TAU);
  hx.fillStyle = dim ? "rgba(20,14,10,.75)" : "#140e0a";
  hx.fill();
  hx.lineWidth = 1.6;
  hx.strokeStyle = dim ? "rgba(160,140,100,.5)" : c;
  hx.stroke();
  ico(k, x, y, r * 1.25, dim ? "rgba(200,180,140,.55)" : c);
}

// quién está levantando a quién: viaja en la presencia (lf = id del caído)
const beingLifted = (id) => {
  for (const pid of G.allies.keys()) {
    const q = Net.peers.get(pid);
    if (q && q.p && q.p.lf === id) return true;
  }
  return false;
};
{
  const csL = charState;
  charState = function () {
    const o = csL();
    if (G.act && G.act.k === "lift" && keys[B.use] && G.liftT > 0)
      (o.lf = G.act.id),
        (o.lt = LIFT_T * (1 - 0.15 * (meta.up.vela || 0))),
        (o.lp = Math.min(1, G.liftT / o.lt));
    return o;
  };
}

// ---- listos para bajar: en grupo, todos tienen que pasar por el portal antes de cambiar de planta
function readyState() {
  const miss = [];
  let n = 1,
    r = 0;
  if (P.rdy === G.floor || P.down) r++;
  else miss.push("tú");
  for (const [id, a] of G.allies) {
    n++;
    const q = Net.peers.get(id);
    if (a.down || a.gone || (q && q.p && q.p.rdy === G.floor)) r++;
    else miss.push(a.name);
  }
  return { n, r, miss };
}
function toggleReady() {
  if (P.rdy === G.floor) {
    P.rdy = 0;
    sfx("no");
    msg("Ya no estás listo para bajar", "#d9cdb0");
    return;
  }
  P.rdy = G.floor;
  sfx("portal");
  const s = readyState();
  msg(
    s.r >= s.n
      ? "Bajáis todos"
      : "Estás listo. Esperando al resto (" + s.r + "/" + s.n + ")",
    "#8dffb0",
  );
}
function tickReady() {
  if (
    !isHost() ||
    !Net.on ||
    !G.allies.size ||
    G.endT ||
    !G.F ||
    !bit(G.cleared, G.F.exit)
  )
    return;
  const s = readyState();
  if (s.r >= s.n && s.r > (P.down ? 0 : 0)) {
    if ([...G.allies.values()].some((a) => !a.down && !a.gone) || !P.down)
      hostDescend();
  }
}
function drawReady(w, h) {
  if (!Net.on || !G.allies.size || !G.F || !bit(G.cleared, G.F.exit)) return;
  const s = readyState();
  if (!s.r) return;
  const t =
      "Listos para bajar: " +
      s.r +
      "/" +
      s.n +
      (s.miss.length ? " · falta " + s.miss.join(", ") : ""),
    y = 74;
  hx.font = FNT(18, 600);
  const tw = hx.measureText(t).width + 36;
  hx.fillStyle = "rgba(10,7,5,.72)";
  hx.fillRect(w / 2 - tw / 2, y - 18, tw, 32);
  hx.strokeStyle = P.rdy === G.floor ? "#8dffb0" : "#c9a458";
  hx.lineWidth = 1;
  hx.strokeRect(w / 2 - tw / 2 + 0.5, y - 17.5, tw - 1, 31);
  txt(
    t,
    w / 2,
    y + 5,
    P.rdy === G.floor ? "#8dffb0" : "#ffe3a8",
    FNT(18, 600),
    "center",
  );
  if (G.rdyAsk)
    txt("Pulsa " + keyName(B.c1) + " para bajar con el grupo · " + keyName(B.c2) + " para quedarte", w / 2, y + 34, "#ffe3a8", FNT(16, 600), "center");
}
{
  const csR = charState;
  charState = function () {
    const o = csR();
    if (P && P.rdy === G.floor) o.rdy = G.floor;
    return o;
  };
  const tdl = tickDownLogic;
  tickDownLogic = function (dt) {
    tdl(dt);
    tickReady();
  };
}

// un compañero quiere bajar y tú no estás listo: aviso en el centro. Se acepta o se rechaza con las teclas de carta (no con Usar,
// que ya abre cofres y tienda: si te alejaste es porque aún tienes algo que hacer)
function readyAsk() {
  if (!Net.on || !G.allies.size || P.down || !G.F || G.endT || P.rdy === G.floor || !bit(G.cleared, G.F.exit))
    return [];
  const l = [];
  for (const [id, a] of G.allies) {
    const q = Net.peers.get(id);
    if (!a.down && !a.gone && q && q.p && q.p.rdy === G.floor) l.push(a.name);
  }
  return l;
}
{
  const tdl2 = tickDownLogic;
  tickDownLogic = function (dt) {
    tdl2(dt);
    const l = readyAsk(),
      k = l.length ? G.floor + "|" + l.join(",") : "",
      free = !G.cards && !G.menu && !G.info && G.mode === "play",
      k1 = free && !!keys[B.c1],
      k2 = free && !!keys[B.c2];
    if (k && G.rdyNo === k) {
      G.rdyAsk = null; // ya dijiste que no a esta petición
    } else {
      G.rdyAsk = l.length ? l : null;
      if (k && G.rdyKey !== k) {
        sfx("portal");
        banner(l.join(", ") + (l.length > 1 ? " quieren bajar" : " quiere bajar"), "Pulsa " + keyName(B.c1) + " para bajar con el grupo · " + keyName(B.c2) + " para quedarte");
      }
    }
    G.rdyKey = k;
    if (G.rdyAsk && k1 && !G.rdyK1) {
      P.rdy = G.floor;
      G.rdyAsk = null;
      sfx("portal");
      msg("Aceptas bajar con el grupo", "#8dffb0");
    } else if (G.rdyAsk && k2 && !G.rdyK2) {
      G.rdyNo = k;
      G.rdyAsk = null;
      sfx("no");
      msg("Te quedas: sigues sin estar listo", "#d9cdb0");
    }
    G.rdyK1 = k1;
    G.rdyK2 = k2;
  };
}
