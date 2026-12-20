// Bucle de juego, jugador, enemigos, anfitrión, interfaz
const $ = (s) => document.querySelector(s),
  el = (t, c, x) => {
    const e = document.createElement(t);
    if (c) e.className = c;
    if (x !== undefined) e.textContent = x;
    return e;
  };
const store = {
  get(k, d) {
    try {
      return JSON.parse(localStorage.getItem("vigilia_" + k)) ?? d;
    } catch (e) {
      return d;
    }
  },
  set(k, v) {
    try {
      localStorage.setItem("vigilia_" + k, JSON.stringify(v));
    } catch (e) {}
  },
  del(k) {
    try {
      localStorage.removeItem("vigilia_" + k);
    } catch (e) {}
  },
};
const G = {
  mode: "title",
  F: null,
  seed: 1,
  floor: 1,
  cleared: 0,
  active: 0,
  wave: {},
  lives: 3,
  wn: 0,
  en: new Map(),
  nid: 1,
  time: 0,
  projs: [],
  rings: [],
  tele: [],
  orbs: [],
  gems: [],
  hz: null,
  floats: [],
  msgs: [],
  allies: new Map(),
  cards: null,
  paused: false,
  menu: null,
  shake: 0,
  intro: 0,
  seen: new Set(),
  known: new Set(),
  act: null,
  boss: null,
  dead: 0,
  spk: 0,
  dif: 0,
  party: {},
  coop: false,
  corpses: [],
};
const meta = Object.assign(
  { bones: 0, up: {}, best: 0, wins: 0 },
  store.get("meta", {}),
);
meta.up = meta.up || {};
// dificultades: empiezas en la primera y cada victoria desbloquea la siguiente (quien ya ganó antes conserva lo suyo)
meta.dmax = Math.min(DIFS.length - 1, Math.max(meta.dmax | 0, meta.wins | 0));
const opt = Object.assign(
  { sens: 1, vol: 0.8, mus: 0.7, name: "", cls: 0, dif: 0, q: "auto" },
  store.get("opt", {}),
);
opt.dif = Math.min(opt.dif | 0, meta.dmax);
let P = null,
  S = null;
const B = Object.assign(
  Object.fromEntries(Object.entries(ACTIONS).map(([k, a]) => [k, a[1]])),
  opt.keys || {},
);
for (const k in B) if (!ACTIONS[k]) delete B[k];
if (B.info === "Tab" && !Object.values(B).includes("KeyC")) B.info = "KeyC";
for (const k of ["hab", "reroll"])
  if (Object.keys(B).some((q) => q !== k && B[q] === B[k]))
    B[k] =
      ["KeyR", "KeyT", "KeyG", "KeyV", "KeyX", "KeyZ"].find(
        (c) => !Object.values(B).includes(c),
      ) || B[k];
opt.cls = opt.cls >= 0 && opt.cls < CLS.length ? opt.cls | 0 : 0;
const KN = {
  Space: "Espacio",
  ShiftLeft: "Mayús izq.",
  ShiftRight: "Mayús der.",
  ControlLeft: "Ctrl izq.",
  ControlRight: "Ctrl der.",
  AltLeft: "Alt",
  AltRight: "Alt Gr",
  Tab: "Tabulador",
  Enter: "Intro",
  Backspace: "Retroceso",
  CapsLock: "Bloq Mayús",
  ArrowUp: "Flecha arriba",
  ArrowDown: "Flecha abajo",
  ArrowLeft: "Flecha izq.",
  ArrowRight: "Flecha der.",
  Mouse0: "Clic izq.",
  Mouse1: "Clic central",
  Mouse2: "Clic der.",
  Mouse3: "Ratón lateral 1",
  Mouse4: "Ratón lateral 2",
  Semicolon: "Ñ",
  IntlBackslash: "<",
};
const keyName = (c, raw) => {
  if (!raw && typeof PAD !== "undefined" && PAD.on && typeof PADL !== "undefined") {
    const a = Object.keys(B).find((k) => B[k] === c);
    if (a && PADL[a]) return PADL[a];
  }
  if (
    document.body.classList.contains("touch") &&
    typeof TLBL !== "undefined"
  ) {
    const a = Object.keys(B).find((k) => B[k] === c);
    if (a && TLBL[a]) return TLBL[a];
  }
  return KN[c] || c.replace(/^Key|^Digit/, "").replace(/^Numpad/, "Num ");
};
const keys = {},
  inp = { fire: false, alt: false, mx: 0, my: 0, jx: 0, jy: 0 };
const isHost = () => !Net.on || Net.hostId() === Net.me;
const bit = (m, i) => Math.floor(m / 2 ** i) % 2 === 1;
const fightRoom = (r) =>
  r.kind !== "horda" &&
  r.kind !== "altar" &&
  r.kind !== "chest" &&
  r.kind !== "shop" &&
  r.kind !== "evento" &&
  r.kind !== "estatua";
const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const icon = (k, c) => {
  const s = el("span", "ico");
  if (Object.prototype.hasOwnProperty.call(ICONS, k))
    s.innerHTML =
      '<svg viewBox="0 0 512 512" aria-hidden="true">' + ICONS[k] + "</svg>";
  if (c) s.style.color = c;
  return s;
};
const msg = (t, c) => {
  G.msgs.push({ t, c, at: G.time });
  if (G.msgs.length > 5) G.msgs.shift();
};

// ---------- jugador
const HPCUT_MAX = 50; // lo máximo de vida máxima que se puede entregar al huesero, en %
const mkW = (b, r, lvl, a = []) => ({ b, r, lvl, a });
function wName(w) {
  return (
    WP[w.b].n +
    (w.a[0] && !WP[w.b].heal ? " " + AFX[w.a[0]].n : "") +
    (w.lvl > 1 ? " +" + (w.lvl - 1) : "")
  );
}
function wDmg(w) {
  return WP[w.b].dmg * RAR[w.r].m * (1 + 0.11 * (w.lvl - 1));
}
function newPlayer(c) {
  const C = CLS[c];
  return {
    cls: c,
    lv: 1,
    xp: 0,
    ash: 0,
    boons: {},
    w: C.w.map((b) => mkW(b, 0, 1)),
    cur: 0,
    hp: 9999,
    st: 999,
    mp: 999,
    flasks: 3 + (meta.up.frasco || 0),
    opened: [],
    altar: -1,
    kills: 0,
    t: 0,
    lvQ: 0,
    alma: 0,
    x: 0,
    y: 0,
    z: 0,
    vy: 0,
    yaw: 0,
    pitch: 0,
    vx: 0,
    vz: 0,
    cd: 0,
    dash: 0,
    dashCd: 0,
    inv: 0,
    block: 0,
    down: false,
    atk: null,
    an: 0,
    bob: 0,
    stDelay: 0,
    swap: 0,
    dx: 0,
    dz: 0,
    rev: 0,
    ls: 0,
    combo: 0,
    comboT: 0,
    comboPulse: 0,
    emb: 0,
    cdMax: 1,
    curse: 0,
    dashU: 0,
    ab: 0,
    furia: 0,
    sombra: 0,
    guard: 0,
    altCd: 0,
    spin: 0,
    leapT: 0,
    slamT: 0,
    chg: null,
    shF: 0,
    shB: 0,
    rrF: 0,
    rrN: 0,
    hpCut: 0,
    pact: 0,
  };
}
function recalc() {
  const C = CLS[P.cls],
    b = (k) => P.boons[k] || 0;
  S = {
    hp: C.hp + 10 * (meta.up.vida || 0) + 20 * b("vigor"),
    st: C.st + 22 * (b("t_aire") + b("b_aire")) + 20 * b("c_aire"),
    stR: 32 * (1 + 0.12 * b("c_aire")),
    mp: C.mp + 20 * (b("h_fe") + b("n_fe")),
    mpR: 7 * (1 + 0.15 * (b("h_fe") + b("n_fe"))) * (C.mp > 90 ? 1.75 : 1),
    dmg:
      (1 +
        0.12 *
          (b("t_filo") +
            b("c_filo") +
            b("h_filo") +
            b("b_filo") +
            b("n_filo"))) *
      (1 + 0.05 * (meta.up.filo || 0)),
    leech: 0.02 * b("t_sed"),
    burn: 0.2 * (b("c_veneno") + b("h_ascua") + b("n_plaga")),
    ice: 0.18 * (b("h_frio") + b("n_tumba")),
    stun: 0.1 * b("b_aturde"),
    sp: C.sp * (1 + 0.06 * b("c_vel")),
    crit: 0.05 + 0.07 * b("c_ojo") + 0.06 * (b("b_crit") + b("n_ojo")),
    critD: 2 + 0.3 * b("c_letal"),
    thorns: 25 * b("t_puas"),
    red: 0.93 ** b("egida") * 0.94 ** b("b_piel"),
    ash: 1,
    orb: 0.075,
    alma: b("alma"),
    fl: 3 + (meta.up.frasco || 0),
    last: 1.4 + 0.35 * (b("t_remate") + b("b_brutal")),
    reach: 1 + 0.1 * b("t_ancha"),
    voto: 12 * b("t_voto"),
    caza: 0.22 * b("c_caza"),
    cadena: b("h_cadena"),
    heal: 1 + 0.35 * b("h_luz"),
    rabia: 0.22 * b("b_rabia"),
    giro: 0.4 * b("b_giro"),
    festin: 3 * b("b_sed"),
    hambre: 1 + 0.35 * b("n_drena"),
    estalla: 0.2 * b("n_estalla"),
    abN:
      b("t_juicio") +
      b("c_sombra") +
      b("h_meteoro") +
      b("b_grito") +
      b("n_siega"),
    onda: 0.4 * b("t_onda"),
    parry: 1.2 * (1 + 0.6 * b("t_parry")),
    parryH: 6 * b("t_parry"),
    blockC: 1 - 0.25 * b("t_muro"),
    salva: b("c_salva") + b("h_doble") + b("b_salva") + b("n_alma"),
    pierce: b("c_perf") + b("n_perf"),
    dashCd: DASH_CD * 0.85 ** b("c_pies"),
    emb: 0.4 * b("c_emb"),
    radio: 1 + 0.25 * b("h_radio"),
    fast: 1 + 0.08 * b("ritmo"),
    pausa: COMBO_PAUSE * 0.78 ** b("ritmo"),
    tanda: 3 + b("tanda"),
    dashN: 1 + b("doble"),
    nova: 1 + 0.5 * b("h_nova"),
    novaC: 24 - 3 * b("h_nova"),
    cosecha: 5 * (b("h_cosecha") + b("n_cosecha")),
  };
  S.ab = 1 + 0.3 * S.abN;
  S.abCd = C.ab.cd * 0.88 ** S.abN;
  S.cdr = 1;
  applyEq(); /* anillos, amuletos, armadura... */
  // maldición de la tumba: cada resurrección quita vida y daño hasta matar a un jefe
  S.hp = Math.round(S.hp * CURSE_HP ** P.curse);
  S.hp = Math.max(8, Math.round(S.hp * (1 - (P.hpCut || 0) / 100))); // vida máxima entregada al huesero
  if (P.pact & 1) S.dmg *= 1.45; // pacto del filo (altar de sangre)
  if (P.pact & 2) S.festin = (S.festin || 0) + S.hp * 0.05; // pacto de la sed: cada baja cura un 5 %
  if (P.pact & 4) (S.st *= 1.4), (S.stR *= 1.4); // aguas vivas (fuente maldita)
  if (P.pact & 8) (S.mp *= 1.5), (S.mpR *= 1.5), (S.abCd *= 0.85); // aguas lunares
  if (P.pact & 16) (S.sp *= 1.12), (S.ice += 0.25); // aguas gélidas
  if (P.pact & 32) (S.crit += 0.12), (S.critD += 0.5); // contrato de sombras (mercader oscuro)
  if (P.pact & 64) (S.red *= 0.85), (S.thorns += 15); // piel de ceniza
  if (P.pact & 128) (S.fl += 2), (S.leech += 0.04); // frasco sin fondo
  S.dmg *= CURSE_DM ** P.curse;
  P.hp = Math.min(P.hp, S.hp);
  P.st = Math.min(P.st, S.st);
  P.mp = Math.min(P.mp, S.mp);
}
const xpNeed = (l) => 75 + 48 * l + 4 * l * l;
const roomOf = (x, z) => {
  const c = G.F.cellAt(x, z);
  return c >= 0 && c < 1000 ? c : -1;
};
// mueve un círculo por la rejilla; lock = sala de la que no puede salir
function slide(o, dx, dz, r, lock, ghost, push) {
  const F = G.F,
    ok = (x, z) => {
      const c = F.cellAt(x, z);
      return (
        c !== -1 &&
        !(o === P && c >= 1000 && corrShut(F.corr[c - 1000])) &&
        (o === P || push || !F.pits.size || !F.pitAt(x, z)) &&
        (lock < 0 ? !(o === P && c < 1000 && bit(G.active, c)) : c === lock)
      );
    };
  const free = (x, z) =>
    ok(x - r, z - r) &&
    ok(x + r, z - r) &&
    ok(x - r, z + r) &&
    ok(x + r, z + r);
  const n = Math.max(1, Math.ceil(Math.hypot(dx, dz) / 0.3));
  let hit = false;
  for (let i = 0; i < n; i++) {
    if (free(o.x + dx / n, o.z)) o.x += dx / n;
    else hit = true;
    if (free(o.x, o.z + dz / n)) o.z += dz / n;
    else hit = true;
  }
  const id = roomOf(o.x, o.z);
  if (id >= 0 && !ghost)
    for (const c of F.rooms[id].cols) {
      if (o === P && c.h < 1.2 && P.y + (P.gy || 0) > c.h - 0.15) continue;
      /* lo bajo se puede saltar */ const d = Math.hypot(o.x - c.x, o.z - c.z),
        m = c.r + r;
      if (d < m && d > 0.001) {
        const px = o.x,
          pz = o.z;
        o.x = c.x + ((o.x - c.x) / d) * m;
        o.z = c.z + ((o.z - c.z) / d) * m;
        if (!free(o.x, o.z)) {
          o.x = px;
          o.z = pz;
        }
        hit = true;
      }
    }
  return hit;
}
function inside(o, id, m) {
  if (roomOf(o.x, o.z) !== id) return false;
  for (const [a, b] of [
    [m, 0],
    [-m, 0],
    [0, m],
    [0, -m],
  ]) {
    const c = G.F.cellAt(o.x + a, o.z + b);
    if (c !== id && c !== -1) return false;
  }
  return true;
}
// salas cerradas: una puerta (o pasillo) solo se abre si al menos una de las dos salas que une ya está limpia
// una sala se puede atravesar si se llega a ella desde el principio pasando solo por salas limpias (o sin combate);
// así las salas de cofre y de mercader también se abren solo cuando limpias la sala de combate que da a ellas
let _rchK = "",
  _rch = new Set();
const reachR = () => {
  const F = G.F,
    k = G.floor + "|" + String(G.cleared) + "|" + (F && F.rooms.length);
  if (k === _rchK && _rch._f === F) return _rch;
  _rchK = k;
  _rch = new Set();
  _rch._f = F;
  if (!F || !F.rooms.length) return _rch;
  const pass = (id) => {
      const r = F.rooms[id];
      return !r || !fightRoom(r) || bit(G.cleared, id);
    },
    q = [0];
  _rch.add(0);
  while (q.length) {
    const id = q.shift();
    if (!pass(id)) continue;
    for (const c of F.corr || []) {
      const o = c.a === id ? c.b : c.b === id ? c.a : -1;
      if (o >= 0 && !_rch.has(o)) {
        _rch.add(o);
        q.push(o);
      }
    }
  }
  return _rch;
};
const roomDone = (id) => {
    const r = G.F.rooms[id];
    if (!r) return true;
    if (fightRoom(r)) return bit(G.cleared, id);
    return reachR().has(id);
  },
  corrShut = (q) => !!q && !roomDone(q.a) && !roomDone(q.b),
  doorShut = (d) => d.to !== undefined && !roomDone(d.room) && !roomDone(d.to);
function lockedRoom() {
  const r = roomOf(P.x, P.z);
  return r >= 0 && bit(G.active, r) ? r : -1;
}
// al cerrarse la sala, quien esté en el umbral queda dentro
function pullIn(id) {
  if (inside(P, id, 0.9)) return;
  for (const d of G.F.rooms[id].doors)
    if (Math.hypot(P.x - d.x, P.z - d.z) < 5) {
      P.x = d.x - d.dx * 1.8;
      P.z = d.z - d.dy * 1.8;
      return;
    }
}
function tickPlayer(dt) {
  if (G.drag && !G.menu && !document.pointerLockElement) {
    if (G.cx < 0.04) inp.mx -= dt * 2.6;
    else if (G.cx > 0.96) inp.mx += dt * 2.6;
  }
  P.t += dt;
  P.comboPulse = Math.max(0, (P.comboPulse || 0) - dt);
  const W = P.w[P.cur],
    wd = WP[W.b];
  P.yaw -= inp.mx;
  P.pitch = clamp(P.pitch - inp.my, -1.45, 1.45);
  inp.mx = inp.my = 0;
  if (P.dashU > 0) {
    P.dashCd -= dt;
    if (P.dashCd <= 0) {
      P.dashU--;
      P.dashCd = P.dashU > 0 ? S.dashCd : 0;
    }
  } else P.dashCd = 0;
  for (const k of [
    "cd",
    "inv",
    "swap",
    "stDelay",
    "comboT",
    "emb",
    "ab",
    "furia",
    "sombra",
    "guard",
    "altCd",
    "spin",
    "leapT",
    "slamT",
  ])
    P[k] = Math.max(0, P[k] - dt);
  if (!P.comboT) P.combo = 0;
  if (P.down) {
    P.vx = P.vz = 0;
    P.block = 0;
    P.atk = null;
    return;
  }
  let mx = (keys[B.right] ? 1 : 0) - (keys[B.left] ? 1 : 0) + inp.jx,
    mz = (keys[B.fwd] ? 1 : 0) - (keys[B.back] ? 1 : 0) + inp.jy;
  const ml = Math.hypot(mx, mz);
  if (ml > 1) {
    mx /= ml;
    mz /= ml;
  }
  const s = Math.sin(P.yaw),
    c = Math.cos(P.yaw),
    wx = -s * mz + c * mx,
    wz = -c * mz - s * mx;
  P.dash -= dt;
  const wet = G.F.biome === 1 && P.y <= 0 ? 0.93 : 1,
    sp =
      S.sp *
      wet *
      (P.sombra > 0 ? 1.5 : 1) *
      (P.block ? 0.5 : 1) *
      (P.atk && wd.heavy ? 0.75 : 1) *
      (P.aimC ? 0.55 : 1);
  if (P.dash > 0) {
    P.vx = P.dx * 17;
    P.vz = P.dz * 17;
  } else {
    const k = 1 - Math.exp(-dt * (P.y > 0 ? 5 : 13));
    P.vx = lerp(P.vx, wx * sp, k);
    P.vz = lerp(P.vz, wz * sp, k);
  }
  slide(P, P.vx * dt, P.vz * dt, 0.42, lockedRoom());
  if (P.chg) tickCharge(W, wd);
  if (P.spinS) tickSpin(W, wd);
  if (P.leap) {
    P.vx = P.leap.x * 6;
    P.vz = P.leap.z * 6;
  }
  groundStep(dt);
  P.vy -= 21 * dt;
  P.y += P.vy * dt;
  if (P.y <= 0 && (P.y < -0.3 || overPit())) {
    P.vx = P.vz = 0;
    if (P.y < -2.7) pitFall();
  } else if (P.y <= 0) {
    if (P.dash <= 0 && !G.F.pitAt(P.x, P.z))
      P.safe = [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ].some(([a, b]) => G.F.pitAt(P.x + a, P.z + b))
        ? P.safe || { x: P.x, z: P.z }
        : { x: P.x, z: P.z };
    if (P.leap) leapLand();
    if (P.vy < -6) sfx("land");
    P.y = 0;
    P.vy = 0;
  }
  const v = Math.hypot(P.vx, P.vz);
  if (P.y === 0 && P.dash <= 0) {
    P.bob += v * dt * 1.55;
    const n = Math.floor(P.bob / Math.PI);
    if (n !== P.ls && v > 1) {
      P.ls = n;
      stepSnd();
    }
  }
  if (P.stDelay <= 0 && !P.block) P.st = Math.min(S.st, P.st + S.stR * dt);
  P.mp = Math.min(S.mp, P.mp + S.mpR * dt);
  // bloqueo / nova
  if (wd.alt === "cargado") {
    P.block = 0;
    tickAim(dt, W, wd);
  } else if (wd.alt === "garfio") {
    P.block = 0;
    tickAncla(dt, W, wd);
  } else if (wd.alt === "abanico") {
    P.block = 0;
    if (inp.alt) {
      inp.alt = false;
      fanAtk(W, wd);
    }
  } else if (wd.alt) {
    P.block = 0;
    if (inp.alt) {
      inp.alt = false;
      altAtk(W, wd);
    }
  } else if (wd.t === "melee") {
    if (inp.alt && P.st > 2 && !P.atk) {
      if (!P.block) P.block = 0.001;
      P.block += dt;
    } else P.block = 0;
  } else {
    P.block = 0;
    if (inp.alt && P.cd <= 0) {
      inp.alt = false;
      if (wd.heal) selfHeal();
      else if (SALT[W.b]) spellAlt(W, wd);
      else nova();
    }
  }
  if (
    inp.fire &&
    P.cd <= 0 &&
    !P.block &&
    !P.aimC &&
    P.swap <= 0 &&
    P.spin <= 0 &&
    !P.chg &&
    !P.leap
  )
    attack(W, wd);
  if (P.atk) {
    const a = P.atk;
    a.t += dt;
    if (!a.done && a.t >= a.hd) {
      a.done = true;
      a.fn();
    }
    if (a.t >= a.dur) P.atk = null;
  }
  // entorno
  const r = roomOf(P.x, P.z);
  if (r >= 0) {
    G.seen.add(r);
    // punto de reaparición: al entrar en la sala de la estatua, si morimos volvemos aquí y no al inicio de la planta
    if (G.F.rooms[r].kind === "estatua" && !G.ck) {
      G.ck = { x: P.x, z: P.z, yaw: P.yaw };
      msg("Punto de reaparición guardado", "#ffd27a");
    }
    G.spk -= dt;
    for (const q of G.F.rooms[r].spikes)
      if (
        P.y < 0.4 &&
        P.y > -0.5 &&
        Math.abs(P.x - q.x) < 1.4 &&
        Math.abs(P.z - q.z) < 1.4 &&
        spikeK(q) > 0.7 &&
        G.spk <= 0
      ) {
        G.spk = 0.9;
        hurt(14 * dmMul(threat()), null, true);
      }
  }
}
const spikeK = (q) => {
  const t = (G.time + q.ph) % 4;
  return t < 0.6
    ? 0.12
    : t < 0.75
      ? (t - 0.6) / 0.15
      : t < 1.7
        ? 1
        : t < 2.1
          ? 1 - (t - 1.7) / 0.4
          : 0;
};
function doDash() {
  if (!P || P.down) return;
  if (P.dashU >= S.dashN || P.dash > 0 || P.st < stC(15)) {
    sfx("no");
    return;
  }
  const v = Math.hypot(P.vx, P.vz),
    s = Math.sin(P.yaw),
    c = Math.cos(P.yaw);
  if (v > 1) {
    P.dx = P.vx / v;
    P.dz = P.vz / v;
  } else {
    P.dx = s;
    P.dz = c;
  }
  P.dash = 0.2;
  P.inv = Math.max(P.inv, 0.3);
  if (!P.dashU) P.dashCd = S.dashCd;
  P.dashU++;
  P.st -= stC(15);
  P.stDelay = 0.5;
  if (S.emb) P.emb = 2.2;
  sfx("dash");
}
function doJump() {
  if (P && !P.down && P.y === 0) {
    P.vy = 7.4;
    P.y = 0.01;
    sfx("jump");
  }
}
function doFlask() {
  if (!P || P.down) return;
  if (P.flasks <= 0 || P.hp >= S.hp) {
    sfx("no");
    return;
  }
  P.flasks--;
  P.hp = Math.min(S.hp, P.hp + S.hp * 0.4);
  sfx("flask");
  burst(P.x, 1, P.z, 18, 0xff5544, 1.5, 0.12, 0.7, -2);
}
function swapW() {
  if (!P || P.down) return;
  P.cur ^= 1;
  P.swap = 0.28;
  P.atk = null;
  P.cd = 0.2;
}
const fwd = () => {
  const c = Math.cos(P.pitch);
  return [-Math.sin(P.yaw) * c, Math.sin(P.pitch), -Math.cos(P.yaw) * c];
};
function attack(W, wd) {
  if (wd.t === "disco" && G.discs.some((d) => !d.alt)) {
    P.cd = 0.1;
    return;
  } /* el disco aún no ha vuelto */
  if (wd.t === "summon" && G.bats.length >= batMax()) {
    sfx("no");
    P.cd = P.cdMax = 0.35;
    P.full = G.time;
    return;
  } /* con todas las nubes fuera, hay que esperar a que se acabe una */
  const fast0 =
      S.fast * (W.a.includes("prisa") ? 1.15 : 1) * (P.furia > 0 ? 1.3 : 1),
    fast = wd.fastMax ? Math.min(fast0, wd.fastMax) : fast0;
  if (wd.mana ? P.mp < wd.mana : P.st < stC(wd.st)) {
    sfx("no");
    P.cd = P.cdMax = 0.35;
    P.tired = G.time;
    return;
  }
  if (wd.mana) P.mp -= wd.mana;
  else {
    P.st -= stC(wd.st);
    P.stDelay = Math.max(P.stDelay, 0.45);
  }
  // tres golpes seguidos y una pausa: el tercero pega más
  P.comboPulse = 0;
  P.an++;
  const alt = P.an % 2,
    fin = !wd.slow && ++P.combo >= S.tanda;
  P.cd = P.cdMax = wd.rate / fast + (fin ? S.pausa : 0);
  P.fT = G.time;
  P.fM = P.cdMax;
  /* recarga del clic izquierdo, aparte de la del derecho */ P.comboT =
    wd.rate / fast + 0.7;
  if (fin) {
    P.combo = 0;
    P.comboT = 0;
    P.comboPulse = 0.28;
  }
  let pw = fin ? S.last : 1;
  if (P.emb > 0) {
    pw *= 1 + S.emb;
    P.emb = 0;
  }
  if (wd.t === "melee") {
    sfx(wd.snd || (wd.heavy ? "heavy" : "swing"));
    P.atk = {
      t: 0,
      dur: (wd.rate / fast) * 0.95,
      hd: wd.hd / fast,
      alt,
      fn: () => {
        let n = 0;
        const f = Math.atan2(-Math.sin(P.yaw), -Math.cos(P.yaw)),
          hit = new Set();
        for (const e of [...G.en.values()]) {
          if (e.st === ST_SPAWN) continue;
          const d = dist(e, P),
            R = ET[e.t].r * e.sc;
          if (d - R > wd.rng * S.reach) continue;
          if (
            d > R + 0.4 &&
            Math.abs(angDiff(Math.atan2(e.x - P.x, e.z - P.z), f)) >
              wd.arc * (S.arcM || 1)
          )
            continue;
          strike(e, wDmg(W) * pw, W, wd.kn * (fin ? 1.6 : 1), wd.heavy || fin);
          hit.add(e.id);
          n++;
        }
        const round = (x, z, r, k) => {
          for (const e of [...G.en.values()])
            if (
              e.st !== ST_SPAWN &&
              !hit.has(e.id) &&
              Math.hypot(e.x - x, e.z - z) < r + ET[e.t].r * e.sc
            )
              strike(e, wDmg(W) * k, W, wd.kn * 0.7, wd.heavy);
        };
        if (wd.wave) {
          const x = P.x + Math.sin(f) * 1.9,
            z = P.z + Math.cos(f) * 1.9,
            WR = 4.6;
          novaFx(x, z, WR, 1, 1);
          fxSlam(x, z, WR, 0xffd860);
          sfx("slam");
          sfx("boom", 5);
          burst(x, 0.1, z, 34, 0x8a7a60, 6, 0.14, 0.8, 9, 1);
          for (let k = 0; k < 10; k++) {
            const a = (k / 10) * TAU;
            part(
              x + Math.cos(a) * WR * 0.7,
              0.1,
              z + Math.sin(a) * WR * 0.7,
              Math.cos(a) * 3,
              2.2,
              Math.sin(a) * 3,
              0xb89a60,
              0.3,
              0.5,
              9,
            );
          }
          flashL(x, 0.6, z, 0xffd860, 16);
          round(x, z, WR, wd.wave * pw);
          G.shake = Math.max(G.shake, 0.6);
        } /* temblor del martillo: más grande y más visible */
        if (S.giro && fin) {
          novaFx(P.x, P.z, 3.3, 3, 1);
          round(P.x, P.z, 3.3, S.giro);
        }
        if (n) {
          G.shake = Math.max(G.shake, wd.heavy ? 0.35 : 0.16);
        }
        if (S.onda && fin)
          shoot({
            k: "onda",
            dmg: wDmg(W) * S.onda,
            sp: 18,
            pr: 0.7,
            pierce: 9,
            W,
            life: 0.7,
          });
      },
    };
  } else if (wd.t === "summon") batCast(W, wd, pw);
  else if (TATK[wd.t]) TATK[wd.t](W, wd, pw);
  else if (wd.t === "ray") rayAtk(W, wd, pw);
  else {
    const n = (wd.n5 || wd.fan || 1) + S.salva,
      base = wd.spread || 0.06,
      lz = wd.lanzar,
      dur = lz ? 0.6 / fast : Math.min(0.35, wd.rate * 0.8);
    const go = () => {
      sfx(wd.snd);
      if (wd.hand)
        flashL(P.x + fwd()[0], PW() + 1.5, P.z + fwd()[2], wd.hand, 16);
      G.shake = Math.max(G.shake, 0.1);
      for (let i = 0; i < n; i++) {
        const sp =
          n === 1
            ? 0
            : wd.n5
              ? (Math.random() - 0.5) * 2 * base
              : (i - (n - 1) / 2) * base;
        shoot({
          k: W.b,
          dmg: wDmg(W) * pw * (n > 1 && !wd.n5 && !wd.fan ? 0.75 : 1),
          sp: wd.sp,
          pr: wd.pr,
          pierce: (wd.pierce || 0) + S.pierce,
          kn: wd.kn,
          hom: wd.hom,
          splash: (wd.splash || 0) * S.radio,
          yw: sp,
          pt: wd.n5 ? (Math.random() - 0.5) * base * 1.3 : 0,
          W,
          life: 2.2,
        });
      }
    };
    P.atk = { t: 0, dur, hd: lz ? dur * 0.44 : 9, done: !lz, alt, fn: go };
    if (!lz) go(); /* el hacha sale de la mano en el momento de soltarla */
  }
}
function nova() {
  if (P.mp < S.novaC) {
    sfx("no");
    P.cd = P.cdMax = 0.35;
    P.tired = G.time;
    return;
  }
  P.mp -= S.novaC;
  P.cd = P.cdMax = 1.2;
  P.an++;
  sfx(P.cls === 4 ? "bone" : "frz");
  sfx("boom", 8);
  G.shake = 0.3;
  novaFx(P.x, P.z, 5, P.cls === 4 ? 2 : 0, 1);
  for (const e of [...G.en.values()])
    if (dist(e, P) < 5 + ET[e.t].r)
      strike(
        e,
        18 * S.nova * (1 + 0.11 * (P.w[P.cur].lvl - 1)),
        { a: ["hielo"] },
        13,
        true,
      );
}
function shoot(o) {
  const [fa, fb, fc] = (() => {
      P.yaw += o.yw || 0;
      P.pitch += o.pt || 0;
      const f = fwd();
      P.yaw -= o.yw || 0;
      P.pitch -= o.pt || 0;
      return f;
    })(),
    s = Math.sin(P.yaw),
    q = Math.cos(P.yaw),
    sd =
      o.k !== "onda" && WP[o.k] && WP[o.k].hand && WP[o.k].c === 2 && P.an % 2
        ? -1
        : 1,
    x = P.x + q * 0.22 * sd + fa * 0.5,
    y = PW() + 1.48 + fb * 0.5,
    z = P.z - s * 0.22 * sd + fc * 0.5;
  let a = fa,
    b = fb,
    c = fc;
  if (o.k === "geoda") {
    const t = rayAim(40, false, true),
      dx = t.x - x,
      dy = t.y - y,
      dz = t.z - z,
      d = Math.hypot(dx, dy, dz);
    if (d > 0.3) {
      a = dx / d;
      b = dy / d;
      c = dz / d;
    }
  }
  addProj({
    own: "me",
    x,
    y,
    z,
    vx: a * o.sp,
    vy: b * o.sp,
    vz: c * o.sp,
    ...o,
    hit: new Set(),
  });
  Net.emit(
    "pj",
    o.k,
    ...[x, y, z, a * o.sp, b * o.sp, c * o.sp].map((v) => +v.toFixed(2)),
  );
}
// golpe del jugador local a un enemigo: calcula crítico y estados y avisa al anfitrión
function strike(e, dmg, W, kn, heavy, noproc) {
  if (!e || e.gone) return;
  const T = ET[e.t],
    dx = e.x - P.x,
    dz = e.z - P.z,
    l = Math.hypot(dx, dz) || 1;
  dmg *=
    S.dmg *
    (0.92 + Math.random() * 0.16) *
    (P.furia > 0 ? 1.35 : 1) *
    (1 + S.rabia * (1 - clamp(P.hp / S.hp, 0, 1))) *
    (e.f < 0.4 ? 1 + S.caza : 1);
  const cr =
    !noproc &&
    (P.sombra > 0 ? 0 : Math.random()) <
      S.crit +
        (W && W.a.includes("filo") ? 0.12 : 0) +
        ((W && W.b && WP[W.b].crit) || 0);
  if (cr) dmg *= S.critD;
  let blk = false;
  if (
    T.shield &&
    !heavy &&
    !cr &&
    e.st === ST_MOVE &&
    Math.abs(angDiff(e.yaw, Math.atan2(-dx, -dz))) < 1
  ) {
    dmg *= 0.25;
    blk = true;
    kn *= 0.3;
  }
  let fl = 0;
  const hlz = W && W.b && WP[W.b].heal;
  /* un arma que cura no aplica estados de ataque */ if (!hlz) {
    if (
      (W && W.a.includes("fuego")) ||
      Math.random() < S.burn + ((W && W.b && WP[W.b].bleed) || 0)
    )
      fl |= 1;
    if (
      (W && (W.a.includes("hielo") || (W.b && WP[W.b].ice))) ||
      Math.random() < S.ice
    )
      fl |= 2;
    if (heavy || Math.random() < S.stun) fl |= 4;
  }
  const lee =
    S.leech +
    (W && W.a.includes("sangre") ? 0.04 : 0) +
    ((W && W.b && WP[W.b].leech) || 0) * S.hambre;
  if (lee) P.hp = Math.min(S.hp, P.hp + Math.min(dmg * lee, S.hp * 0.05));
  sfx(blk ? "block" : cr ? "crit" : "hit");
  G.floats.push({
    x: e.x + (Math.random() - 0.5) * 0.5,
    y: T_h(e) * 0.85,
    z: e.z,
    t: 0,
    s: Math.round(dmg),
    c: cr ? "#ffcf5a" : blk ? "#8a9098" : "#f2e8d0",
    b: cr,
  });
  if (G.floats.length > 40) G.floats.shift();
  hitFx(e, dx / l, dz / l, blk);
  const a = [
    e.id,
    +dmg.toFixed(1),
    +((dx / l) * kn).toFixed(1),
    +((dz / l) * kn).toFixed(1),
    fl,
  ];
  if (isHost()) hostHit(...a);
  else Net.emit("h", ...a);
}
const T_h = (e) => (e.m ? e.m.def.h : 1.8) * e.sc;
function hitFx(e, dx, dz, blk) {
  e.flash = 1;
  fxHit(
    e.x - (dx || 0) * 0.4,
    T_h(e) * 0.62,
    e.z - (dz || 0) * 0.4,
    blk ? 0xffd08a : 0xfff0d0,
    blk,
  );
  if (!blk && Math.random() < 0.4) vox(ET[e.t].k, 2, e.x, e.z, 0.55);
  if (blk) {
    burst(e.x - dx * 0.5, 1.2, e.z - dz * 0.5, 10, 0xffd08a, 4, 0.07, 0.3, 9);
    return;
  }
  const g = ET[e.t].k === "ahorcada",
    y = T_h(e) * 0.6;
  for (let i = 0; i < 12; i++)
    part(
      e.x - dx * 0.2,
      y + (Math.random() - 0.5) * 0.5,
      e.z - dz * 0.2,
      dx * 3 + (Math.random() - 0.5) * 4,
      Math.random() * 3.5,
      dz * 3 + (Math.random() - 0.5) * 4,
      g ? 0x9ffff0 : ET[e.t].bony ? (i % 3 ? 0x9a8a66 : 0x6a1010) : 0x7a0c0c,
      0.05 + Math.random() * 0.07,
      0.9,
      g ? 0 : 12,
      g ? 0 : 1,
    );
  if (Math.random() < 0.5 && !g)
    splat(
      e.x + dx * Math.random(),
      e.z + dz * Math.random(),
      0.7 + Math.random(),
    );
}
function hurt(d, src, pure) {
  if (!P || P.down || P.inv > 0 || G.mode !== "play" || G.menu === "end")
    return false;
  d *=
    S.red *
    (P.guard > 0 ? 0.6 : 1) *
    (P.rockCharge || P.rockArmor ? 0.65 : 1) *
    (P.furia > 0 ? 0.8 : 1);
  if (!pure && P.block && src) {
    const a = Math.atan2(src.x - P.x, src.z - P.z),
      f = Math.atan2(-Math.sin(P.yaw), -Math.cos(P.yaw));
    if (Math.abs(angDiff(a, f)) < 1.2) {
      if (P.block < 0.22) {
        sfx("parry");
        P.shHit = 0.3;
        GFX.flash = 0.12;
        P.st = Math.min(S.st, P.st + 20);
        if (src.id) {
          strike(src, wDmg(P.w[P.cur]) * S.parry, P.w[P.cur], 8, true);
          P.hp = Math.min(S.hp, P.hp + S.parryH);
        }
        burst(
          src.x * 0.4 + P.x * 0.6,
          1.4,
          src.z * 0.4 + P.z * 0.6,
          20,
          0xffe0a0,
          6,
          0.08,
          0.4,
          6,
        );
        return false;
      }
      sfx("block");
      P.shHit = 0.22;
      P.st -= stC((d * 0.8 + 8) * S.blockC);
      P.stDelay = 0.7;
      G.shake = 0.2;
      if (P.st > 0) {
        d *= 0.15;
      } else {
        P.st = 0;
        d *= 0.6;
        P.block = 0;
      }
    }
  }
  P.hp -= d;
  P.inv = 0.25;
  GFX.hurt = Math.min(1, GFX.hurt + 0.35 + d / S.hp);
  G.shake = Math.max(G.shake, 0.3 + d / S.hp);
  sfx("hurt");
  if (S.thorns && src && src.id) strike(src, S.thorns, null, 3, false, true);
  if (P.hp <= 0) {
    if (S.alma && P.alma !== G.floor) {
      P.alma = G.floor;
      P.hp = S.hp * 0.4;
      P.inv = 2;
      sfx("altar");
      GFX.flash = 0.4;
      msg("La última vela te devuelve");
      return true;
    }
    if (hasU("vigilia") && P.uAlma !== G.floor) {
      P.uAlma = G.floor;
      P.hp = S.hp * 0.5;
      P.inv = 2;
      sfx("altar");
      sfx("slam");
      GFX.flash = 0.5;
      novaFx(P.x, P.z, 4.5, 1, 1);
      for (const e of [...G.en.values()])
        if (e.st !== ST_SPAWN && Math.hypot(e.x - P.x, e.z - P.z) < 4.5)
          strike(e, 10, null, 14, true, true);
      msg("La segunda vigilia te sostiene", "#ffd27a");
      return true;
    }
    P.hp = 0;
    P.down = true;
    P.gone = false;
    logSum("caidas", 1, true);
    P.atk = null;
    sfx("death");
    G.dead = G.time;
    if (G.cards) closeCards();
    save();
  }
  return true;
}
function gainXp(x) {
  P.xp += x;
  while (P.xp >= xpNeed(P.lv)) {
    P.xp -= xpNeed(P.lv);
    P.lv++;
    P.lvQ++;
    P.hp = Math.min(S.hp, P.hp + S.hp * 0.2);
    sfx("level");
    fxLevel(
      P.x - Math.sin(P.yaw) * 1.8,
      PW() + 1.3,
      P.z - Math.cos(P.yaw) * 1.8,
    );
    msg("Nivel " + P.lv + ": elige un don", "#f0b04a");
  }
}

// ---------- proyectiles, anillos, avisos
const PK = {
  ballesta: { c: 0xffd9a0, g: 0.12 },
  arco: { c: 0xd8e8a0, g: 0.12 },
  flecha: { c: 0x8fe04a, g: 0.3 },
  cuchillos: { c: 0xa0ffd0, g: 0.1, m: "w_cuchillo", rx: Math.PI / 2 },
  arrojadiza: { c: 0xffa060, g: 0.16, m: "w_hachaA", sp: 1, s: 1.2 },
  fuego: { c: 0xff2a0a, g: 0.7, l: 10 },
  hielo: {
    c: 0x9fe8ff,
    g: 0.6,
    l: 7,
    m: "cristal",
    rx: Math.PI / 2,
    s: 0.28,
    gl: 1,
  },
  baculo: { c: 0xd040ff, g: 0.9, l: 12, s: 1.7 },
  calaveras: { c: 0x7dff5a, g: 0.6, l: 7, m: "craneoQ", s: 1.25 },
  hueso: { c: 0xd8c0ff, g: 0.3, lance: 1 },
  grimorio: { c: 0xe8dcb0, g: 0.22 },
  onda: { c: 0xffe6b0, g: 0.9 },
  orbe: { c: 0xff2248, g: 0.75, l: 7 },
  luz: { c: 0x8dffb0, g: 0.6, l: 8 },
  cera: { c: 0xffc050, g: 0.75, l: 7 },
  ascua: { c: 0xff4a10, g: 0.85, l: 8 },
  alma: { c: 0xa050ff, g: 0.75, l: 7 },
};
const projGeo = {};
function addProj(p) {
  const k = PK[p.k];
  if (!k) return;
  if (WP[p.k] && WP[p.k].heal) p.heal = 1;
  /* orbe de luz: busca compañeros y cura */ if (!projGeo[p.k]) {
    const g = new Geo();
    if (
      p.k === "ballesta" ||
      p.k === "arco" ||
      p.k === "flecha" ||
      p.k === "dardo"
    ) {
      g.cyl(0.018, 0.018, 0.8, 5, 0x9a8050, 0, 0, 0, Math.PI / 2);
      g.cone(0.04, 0.14, 4, STEEL, 0, 0, 0.45, Math.PI / 2);
    } else if (k.m)
      g.mx(
        k.m,
        0,
        k.sp ? -0.2 : 0,
        0,
        k.sp ? -Math.PI / 2 : 0,
        k.s || 1,
        null,
        k.rx || 0,
      );
    else if (k.lance) {
      g.cone(0.075, 1.5, 5, BONE, 0, 0, 0, Math.PI / 2);
      for (let i = 0; i < 4; i++)
        g.cone(
          0.03,
          0.24,
          4,
          BONE2,
          Math.cos(i * 1.57) * 0.06,
          Math.sin(i * 1.57) * 0.06,
          -0.3 + i * 0.12,
          Math.PI / 2 + 0.6,
        );
    } else if (p.k === "grimorio")
      g.cone(0.05, 0.45, 4, BONE, 0, 0, 0, Math.PI / 2);
    else if (p.k === "onda")
      g.tor(0.7, 0.05, Math.PI, 0xffffff, 0, 0, 0, Math.PI / 2, 0, 0);
    else g.sph(0.15 * (k.s || 1), 0xffffff);
    projGeo[p.k] = g.build();
  }
  p.m = new THREE.Mesh(
    projGeo[p.k],
    ["ballesta", "arco", "flecha", "grimorio", "dardo"].includes(p.k) ||
      (k.m && !k.gl) ||
      k.lance
      ? propMat
      : glowMat(k.c),
  );
  p.m.position.set(p.x, p.y, p.z);
  p.m.lookAt(p.x + p.vx, p.y + p.vy, p.z + p.vz);
  if (p.big) p.m.scale.multiplyScalar(p.big);
  scene.add(p.m);
  p.life = p.life || 4;
  spellCast(p);
  G.projs.push(p);
  if (G.projs.length > 160) {
    const o = G.projs.shift();
    scene.remove(o.m);
  }
}
function tickProjs(dt) {
  for (let i = G.projs.length - 1; i >= 0; i--) {
    const p = G.projs[i],
      k = PK[p.k];
    p.life -= dt;
    if (p.heal) healSeek(p, dt);
    else if (p.hom) {
      let t = null,
        bd = 12;
      for (const e of G.en.values()) {
        if (e.st === ST_SPAWN || p.hit.has(e.id)) continue;
        const d = Math.hypot(e.x - p.x, e.z - p.z);
        if (
          d < bd &&
          ((e.x - p.x) * p.vx + (e.z - p.z) * p.vz) / (d * 14 || 1) > 0.1
        ) {
          bd = d;
          t = e;
        }
      }
      if (t) {
        const v = Math.hypot(p.vx, p.vy, p.vz),
          dx = t.x - p.x,
          dy = T_h(t) * 0.6 - p.y,
          dz = t.z - p.z,
          d = Math.hypot(dx, dy, dz) || 1,
          q = 1 - Math.exp(-dt * 6);
        p.vx = lerp(p.vx, (dx / d) * v, q);
        p.vy = lerp(p.vy, (dy / d) * v, q);
        p.vz = lerp(p.vz, (dz / d) * v, q);
        const n = v / (Math.hypot(p.vx, p.vy, p.vz) || 1);
        p.vx *= n;
        p.vy *= n;
        p.vz *= n;
        p.m.lookAt(p.x + p.vx, p.y + p.vy, p.z + p.vz);
      }
    }
    const n = Math.max(1, Math.ceil((Math.hypot(p.vx, p.vy, p.vz) * dt) / 0.5));
    let dead = p.life <= 0,
      boom = false;
    for (let q = 0; q < n && !dead; q++) {
      p.x += (p.vx * dt) / n;
      p.y += (p.vy * dt) / n;
      p.z += (p.vz * dt) / n;
      const c = G.F.cellAt(p.x, p.z);
      if (
        (c === -1 &&
          !(
            G.F.wet &&
            p.y > 0.2 &&
            G.F.wet.has(Math.floor(p.z / T) * G.F.W + Math.floor(p.x / T))
          )) ||
        p.y < 0.03 ||
        p.y > 9
      ) {
        dead = boom = true;
        break;
      }
      if (c >= 0 && c < 1000)
        for (const o of G.F.rooms[c].cols)
          if (
            Math.hypot(p.x - o.x, p.z - o.z) < o.r * 0.85 &&
            p.y < (o.t === "col" ? 99 : 1.2)
          ) {
            dead = boom = true;
            break;
          }
      if (dead) break;
      if (p.trap && isHost())
        for (const e of G.en.values())
          if (
            e.st !== ST_SPAWN &&
            !p.hit.has(e.id) &&
            Math.hypot(p.x - e.x, p.z - e.z) < ET[e.t].r * e.sc + 0.2
          ) {
            p.hit.add(e.id);
            hitFx(e, Math.sign(p.vx), Math.sign(p.vz));
            hostHit(e.id, p.dmg * 1.4, p.vx * 0.15, p.vz * 0.15, 0);
            dead = boom = true;
            break;
          }
      if (dead) break;
      if (p.own === "foe") {
        if (
          !P.down &&
          Math.hypot(p.x - P.x, p.z - P.z) < 0.5 &&
          p.y > P.y + (P.gy || 0) &&
          p.y < P.y + (P.gy || 0) + 1.85
        ) {
          hurt(p.dmg, { x: p.x - p.vx, z: p.z - p.vz });
          dead = boom = true;
        }
      } else if (p.heal) {
        if (healTouch(p)) {
          dead = true;
          break;
        }
      } else
        for (const e of G.en.values()) {
          if (e.st === ST_SPAWN || p.hit.has(e.id)) continue;
          const R = ET[e.t].r * e.sc * 0.95 + p.pr;
          if (Math.hypot(p.x - e.x, p.z - e.z) < R && p.y < T_h(e) + 0.15) {
            p.hit.add(e.id);
            if (p.own === "me" && !p.splash) strike(e, p.dmg, p.W, p.kn || 2);
            if (p.own === "me" && bounceP(p, e)) {
            } else if (p.splash || p.hit.size > p.pierce) {
              dead = boom = true;
            }
            break;
          }
        }
    }
    if (k.l && Math.random() < dt * 50)
      part(
        p.x,
        p.y,
        p.z,
        Math.random() - 0.5,
        Math.random() * 0.8,
        Math.random() - 0.5,
        k.c,
        0.22,
        0.45,
      );
    else if (!k.l && Math.random() < dt * 40)
      part(p.x, p.y, p.z, 0, 0, 0, k.c, k.g * 0.5, 0.2);
    if (dead) {
      if (p.onEnd) p.onEnd();
      if (boom) {
        spellHit(p);
        fxBoom(p.x, p.y, p.z, k.c, k.l);
        burst(
          p.x,
          p.y,
          p.z,
          k.l ? 20 : 6,
          k.c,
          k.l ? 4 : 2,
          k.l ? 0.18 : 0.07,
          0.45,
          2,
        );
        if (k.l) {
          flashL(p.x, p.y, p.z, k.c, 22);
          sfx("boom", dist(p, P) + 6);
        }
        if (p.splash && p.own === "me")
          for (const e of [...G.en.values()]) {
            const d = Math.hypot(e.x - p.x, e.z - p.z) - ET[e.t].r * e.sc;
            if (d < p.splash) strike(e, p.dmg * (d < 0.5 ? 1 : 0.65), p.W, 4);
          }
      }
      scene.remove(p.m);
      G.projs.splice(i, 1);
    } else {
      p.m.position.set(p.x, p.y, p.z);
      if (k.sp) p.m.rotateX(dt * 22);
      spellTrail(p, dt);
    }
  }
}
function addArea(x, z, r, d, dmg) {
  const e = { gone: false, st: ST_MOVE };
  tele(e, x, z, r, d);
  G.areas.push({ x, z, r, dmg, at: G.time + d });
  if (G.areas.length > 60) G.areas.shift();
}
function tickAreas() {
  for (let i = G.areas.length - 1; i >= 0; i--) {
    const a = G.areas[i];
    if (G.time < a.at) {
      if (Math.random() < 0.15)
        part(
          a.x + (Math.random() - 0.5) * a.r,
          4 + Math.random() * 3,
          a.z + (Math.random() - 0.5) * a.r,
          0,
          -9,
          0,
          0xff6a20,
          0.25,
          0.5,
        );
      continue;
    }
    G.areas.splice(i, 1);
    sfx("boom", dist(a, P));
    flashL(a.x, 1, a.z, 0xff6a20, 20);
    fxAreaHit(a.x, a.z, a.r, 0xff3a20);
    burst(a.x, 0.3, a.z, 22, 0xff6a20, 5, 0.2, 0.6, 5);
    if (dist(a, P) < a.r + 0.2 && P.y < 2) hurt(a.dmg, a, true);
  }
}
const fl = [];
function flashL(x, y, z, c, i) {
  fl.push({ x, y, z, c, i, t: 0 });
  if (fl.length > 4) fl.shift();
}
const ringGeo = new THREE.RingGeometry(0.9, 1, 48).rotateX(-Math.PI / 2),
  discGeo = new THREE.CircleGeometry(1, 40).rotateX(-Math.PI / 2);
function ringFx(x, z, max, c, dmg = 0, sp = 13) {
  fxRing(x, z, max, c, dmg);
  const m = new THREE.Mesh(
    ringGeo,
    new THREE.MeshBasicMaterial({
      color: new THREE.Color(c).multiplyScalar(2),
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
    }),
  );
  m.position.set(x, 0.12, z);
  scene.add(m);
  G.rings.push({ x, z, r: 0.4, max, dmg, sp, m, hit: false });
  flashL(x, 1, z, c, 24);
}
function tickRings(dt) {
  for (let i = G.rings.length - 1; i >= 0; i--) {
    const r = G.rings[i];
    r.r += r.sp * dt;
    r.m.scale.set(r.r, 1, r.r);
    r.m.material.opacity = clamp(2 * (1 - r.r / r.max), 0, 1);
    if (r.dmg) {
      for (let q = 0; q < 2; q++) {
        const a = Math.random() * TAU;
        part(
          r.x + Math.cos(a) * r.r,
          0.1,
          r.z + Math.sin(a) * r.r,
          0,
          2,
          0,
          0x8a7a60,
          0.12,
          0.4,
          6,
          1,
        );
      }
      if (!r.hit && P.y < 0.4) {
        const d = Math.hypot(P.x - r.x, P.z - r.z);
        if (Math.abs(d - r.r) < 0.55) {
          r.hit = true;
          hurt(r.dmg, { x: r.x, z: r.z }, true);
        }
      }
    }
    if (r.r > r.max) {
      scene.remove(r.m);
      r.m.material.dispose();
      G.rings.splice(i, 1);
    }
  }
  for (let i = G.tele.length - 1; i >= 0; i--) {
    const t = G.tele[i];
    t.t += dt;
    t.m.material.opacity = 0.07 + 0.2 * (t.t / t.d) + 0.06 * Math.sin(t.t * 25);
    t.in.scale.setScalar(Math.min(1, t.t / t.d));
    if (t.t > t.d || t.e.gone || t.e.st === ST_STAG) {
      scene.remove(t.m);
      G.tele.splice(i, 1);
    }
  }
}
function tele(e, x, z, r, d) {
  fxTele(x, z, r, d);
  const mt = new THREE.MeshBasicMaterial({
      color: 0xb01408,
      transparent: true,
      depthWrite: false,
      opacity: 0.2,
    }),
    m = new THREE.Mesh(discGeo, mt),
    q = new THREE.Mesh(discGeo, mt);
  m.position.set(x, 0.09, z);
  m.scale.set(r, 1, r);
  q.position.y = 0.015;
  m.add(q);
  scene.add(m);
  G.tele.push({ m, in: q, t: 0, d, e });
}

// ---------- enemigos: parte común (todas las máquinas)
// nivel del enemigo: un punto por encima de la media del grupo, y nunca por debajo de lo que pide la planta
function threat() {
  const l = [P.lv];
  for (const q of Net.peers.values())
    if (+q.p.j > 0) l.push(num(q.p.lv, 1, 999, 1));
  return (
    DIFS[G.dif].lv +
    Math.max(
      floorLv(G.floor),
      Math.ceil(l.reduce((a, b) => a + b, 0) / l.length) + 1,
    )
  );
}
const nPlayers = () =>
  1 + [...Net.peers.values()].filter((q) => +q.p.j > 0).length;
function mkEnemy(id, t, x, z, elite, lv) {
  elite = num(elite, 0, 4) | 0;
  lv = lv || threat() + (ET[t].boss || elite ? 1 : 0);
  const T = ET[t],
    sc = (T.sc || T.sc0 || 1) * (elite ? 1.28 : 1),
    m = spawnModel(T.md || T.k);
  m.g.scale.setScalar(sc);
  m.g.position.set(x, 0, z);
  scene.add(m.g);
  const e = {
    id,
    t,
    lv,
    x,
    z,
    tx: x,
    tz: z,
    yaw: 0,
    ty: 0,
    sc,
    elite,
    m,
    st: ST_SPAWN,
    stT: 0,
    done: false,
    hp: 1,
    max: 1,
    f: 1,
    kx: 0,
    kz: 0,
    cd: 0.5 + Math.random(),
    slow: 0,
    burn: 0,
    flash: 0,
    ph: Math.random() * 6,
    sd: Math.random() < 0.5 ? 1 : -1,
    seen: G.time,
    px: x,
    pz: z,
    pat: 0,
  };
  if (T.stealth) m.mat.transparent = true;
  if (elite) {
    m.mat.emissive.set(ELITE[elite].c);
    m.mat.userData.base = ELITE[elite].c;
  }
  e.max =
    T.hp *
    hpMul(lv) *
    (elite ? 2.7 : 1) *
    (T.boss ? 0.85 : 1) *
    (T.boss ? grpK().boss : grpK().hp) *
    deepHp();
  e.hp = e.max;
  G.en.set(id, e);
  if (T.boss) {
    G.boss = e;
    G.bossT = G.time;
  }
  burst(x, 0.2, z, 14, 0x55504a, 2, 0.2, 0.8, 3, 1);
  return e;
}
const eDmg = (e) =>
  ET[e.t].dmg *
  dmMul(e.lv) *
  (e.elite ? 1.3 : 1) *
  DIFS[G.dif].dm *
  grpK().dm *
  deepDm();
function setSt(e, s) {
  e.st = s;
  e.stT = 0;
  e.done = false;
  onSt(e);
}
function slamAt(e, x, z, r, ring) {
  const d = dist(e, P);
  if (Math.hypot(P.x - x, P.z - z) < r + 0.25 && P.y < 1.4) hurt(eDmg(e), e);
  G.shake = Math.max(G.shake, clamp(0.8 - d * 0.04, 0, 0.6));
  sfx("boom", d);
  fxAreaHit(x, z, r, 0xff6a30);
  burst(x, 0.1, z, 24, 0x7a6a55, 4, 0.12, 0.8, 9, 1);
  if (ring) ringFx(x, z, ring, 0xff6a30, eDmg(e) * 0.6, 10);
}
function onSt(e) {
  const T = ET[e.t];
  if (T.k === "murcielago") {
    const d = Math.hypot(e.x - P.x, e.z - P.z);
    if (e.st === ST_WIND) sfx("batScreech", d);
    else if (e.st === ST_RUSH) sfx("batWings", d);
  }
  if (e.st === ST_WIND && T.ai === "bomb") {
    tele(e, e.x, e.z, T.rad, T.wind);
    vox(T.k, 1, e.x, e.z, 0.8, true);
    return;
  }
  if (e.st === ST_WIND && T.ai === "pounce") {
    const q = T.lsp * T.lt;
    tele(
      e,
      e.x + Math.sin(e.yaw) * q,
      e.z + Math.cos(e.yaw) * q,
      T.rad,
      T.wind + T.lt,
    );
    return;
  }
  if (e.st === ST_REC && T.ai === "pounce") {
    slamAt(e, e.x, e.z, T.rad, e.elite ? 8 : 0);
    return;
  }
  if (e.st === ST_WIND && (T.ai === "slam" || T.ai === "boss")) {
    const o = (T.off * e.sc) / (T.sc || 1),
      r = T.rad * (e.elite ? 1.2 : 1);
    tele(e, e.x + Math.sin(e.yaw) * o, e.z + Math.cos(e.yaw) * o, r, T.wind);
  }
  if (
    T.boss &&
    (e.st === ST_CAST ||
      e.st === ST_SUM ||
      e.st === ST_SPAWN ||
      e.st === ST_RAIN)
  )
    sfx("roar");
  if (e.st === ST_WIND) vox(T.k, 1, e.x, e.z, T.boss ? 1 : 0.55);
  if (e.st === ST_SPAWN || (T.boss && (e.st === ST_SUM || e.st === ST_CAST)))
    setTimeout(
      () => vox(T.k, 0, e.x, e.z, T.boss ? 1.2 : 0.5, T.boss),
      T.boss ? 100 : Math.random() * 900,
    );
}
function tickEnemy(e, dt) {
  const T = ET[e.t];
  e.stT += dt;
  e.flash = Math.max(0, e.flash - dt * 6);
  if (e.st === ST_WIND && !e.done && e.stT >= T.wind) {
    e.done = true; // impacto: cada jugador comprueba si le alcanza
    const d = dist(e, P);
    if (T.ai === "slam" || T.ai === "boss") {
      const o = (T.off * e.sc) / (T.sc || 1);
      slamAt(
        e,
        e.x + Math.sin(e.yaw) * o,
        e.z + Math.cos(e.yaw) * o,
        T.rad * (e.elite ? 1.2 : 1),
        T.boss ? 15 : e.elite ? 8 : 0,
      );
    } else if (T.ai === "bomb") {
      slamAt(e, e.x, e.z, T.rad, 0);
      flashL(e.x, 1, e.z, 0xb8d838, 30);
      burst(e.x, 1, e.z, 50, 0xb8d838, 7, 0.2, 0.8, 4);
    } else if (T.ai === "support") {
      ringFx(e.x, e.z, 14, 0x58ff88);
      if (AU.ctx && AU.ctx.state === "running")
        bell(AU.ctx.currentTime, AU.root + 19, 0.16);
    } else if (T.ai === "melee") {
      sfx("swing", d);
      if (
        d < T.rng * Math.max(1, e.sc) + 0.55 &&
        P.y < 1.9 &&
        Math.abs(angDiff(Math.atan2(P.x - e.x, P.z - e.z), e.yaw)) < T.arc
      )
        hurt(eDmg(e), e);
    }
  }
  if (
    e.st === ST_RUSH &&
    !e.done &&
    T.ai !== "pounce" &&
    dist(e, P) < T.r * e.sc + 0.75 &&
    P.y < 1.5
  ) {
    e.done = true;
    hurt(eDmg(e) * 0.9, e);
  }
  if (e.st === ST_MOVE && Math.random() < dt * 0.07) vox(T.k, 4, e.x, e.z, 0.4);
  // animación
  const m = e.m,
    j = m.j,
    mv = Math.hypot(e.x - e.px, e.z - e.pz) / Math.max(dt, 0.001);
  e.px = e.x;
  e.pz = e.z;
  e.ph +=
    (Math.min(mv, 9) * dt * (T.k === "reptante" ? 3.2 : 2.3)) / e.sc + dt * 0.6;
  const w = Math.sin(e.ph),
    am = Math.min(1, mv / 2.5);
  let up = 0,
    lean = 0,
    aR = -0.25 + w * 0.3 * am,
    aL = -0.35 - w * 0.3 * am;
  const k = e.stT / T.wind;
  if (e.st === ST_WIND) {
    if (k < 1) {
      aR = lerp(aR, -2.9, Math.min(1, k * 1.5));
      lean = -0.22 * k;
    } else {
      aR = 0.35;
      lean = 0.38;
    }
    if (T.ai === "bomb") {
      aR = aL = -1.5;
      lean = Math.sin(e.stT * 40) * 0.12;
    }
    if (T.ai === "ranged" || T.ai === "support") {
      aL = aR = k < 1 ? -1.9 * k - 0.3 : -1.4;
    }
    if (T.k === "ahorcada") aL = aR * 0.95;
  } else if (e.st === ST_REC) {
    aR = lerp(0.35, aR, Math.min(1, e.stT * 2.5));
    lean = lerp(0.35, 0, Math.min(1, e.stT * 2.5));
  } else if (e.st === ST_RUSH) {
    lean = 0.5;
    aR = -1.3;
    aL = -1.3;
  } else if (e.st === ST_CAST || e.st === ST_RAIN) {
    aR = aL = -2.7 + Math.sin(e.stT * 14) * 0.15;
  } else if (e.st === ST_SUM) {
    aR = aL = -2.2;
    lean = -0.25;
  } else if (e.st === ST_STAG) {
    lean = -0.35;
    aR = aL = -0.8;
  }
  if (m.def.parts.legL) {
    j.legL.rotation.x = w * 0.65 * am;
    j.legR.rotation.x = -w * 0.65 * am;
    up = Math.abs(w) * 0.05 * am;
  }
  if (T.k === "reptante") {
    aL = w * 0.7 * am;
    aR = -w * 0.7 * am;
    if (e.st === ST_WIND) lean = -0.3;
    if (e.st === ST_RUSH) {
      up = Math.sin(Math.min(1, e.stT / T.lt) * Math.PI) * 0.9;
      aL = aR = -0.8;
    }
    j.body.rotation.z = w * 0.09 * am;
  }
  if (T.ai === "pounce" && e.st === ST_RUSH)
    up = Math.sin(Math.min(1, e.stT / T.lt) * Math.PI) * 2.6;
  if (T.k === "craneo") {
    aL = aR = 0;
    j.armL.rotation.z = Math.sin(e.ph * 9) * 0.6;
    j.armR.rotation.z = -j.armL.rotation.z;
  }
  if (T.stealth) {
    const o = e.st === ST_MOVE ? 0.13 : 1;
    m.mat.opacity = lerp(m.mat.opacity, o, 1 - Math.exp(-dt * 9));
    j.eyes.visible = m.mat.opacity > 0.3;
  }
  if (m.def.float) up = 0.1 + Math.sin(e.ph * 1.6) * 0.08;
  j.body.position.y = m.baseY + up;
  j.body.rotation.x = lerp(j.body.rotation.x, lean, 1 - Math.exp(-dt * 16));
  j.armR.rotation.x = lerp(j.armR.rotation.x, aR, 1 - Math.exp(-dt * 24));
  j.armL.rotation.x = lerp(j.armL.rotation.x, aL, 1 - Math.exp(-dt * 24));
  j.head.rotation.z = Math.sin(e.ph * 0.7) * 0.07;
  if (m.skin) {
    const K = m.skin,
      A = K.K,
      at = { T: animLen(K, A.atk) },
      w0 = T.wind,
      fast = mv > 3.4;
    K.t +=
      dt *
      (mv > 0.25
        ? clamp(mv / (fast ? 5.2 : 1.7), 0.6, 2.2) / Math.max(0.8, e.sc)
        : 1);
    let n = "idle",
      t = K.t,
      lp = true,
      mx = 1 - Math.exp(-dt * 13);
    if (e.st === ST_SPAWN && !K.mdl) {
      n = "spawn";
      t = clamp(e.stT / 0.9, 0, 1) * clip(n).T;
      lp = false;
      mx = e.stT < 0.06 ? 1 : mx * 1.4;
    } else if (e.st === ST_CAST || e.st === ST_SUM || e.st === ST_RAIN) {
      n = A.cast || A.atk;
      t = e.stT * 1.2;
    } else if (e.st === ST_WIND) {
      const h = at.T * A.hit;
      n = A.aim && k < 0.7 ? A.aim : A.atk;
      lp = n === A.aim;
      t = lp ? K.t : k < 1 ? h * k : h + (e.stT - w0) * 1.4;
      mx = Math.min(1, mx * 1.8);
    } else if (e.st === ST_REC) {
      n = A.atk;
      lp = false;
      t = at.T * A.hit + 0.15 + e.stT * 1.3;
    } else if (e.st === ST_STAG) {
      n = "hit";
      lp = false;
      t = e.stT * 1.3;
      mx = Math.min(1, mx * 2);
    } else if (e.st === ST_RUSH) {
      n = A.rush || "run";
      lp = !A.rush;
      t = A.rush ? (e.stT / T.lt) * animLen(K, n) : K.t * 1.6;
    } else if (mv > 0.25) n = fast ? "run" : "walk";
    animate(K, n, t, lp, Math.min(1, mx));
    if (A.fly) up = A.fly + Math.sin(e.ph * 1.6) * 0.1;
    if (T.ai === "pounce" && e.st === ST_RUSH)
      up = Math.sin(Math.min(1, e.stT / T.lt) * Math.PI) * 2.2;
    if (K.eye) K.eye.visible = !A.clear || m.mat.opacity > 0.5;
  }
  const sp =
    e.st === ST_SPAWN && !(m.skin && !m.skin.mdl)
      ? clamp(e.stT / (T.boss ? 1.6 : 0.9), 0, 1)
      : 1;
  m.g.position.set(e.x, (sp - 1) * T_h(e) * 0.95 + (m.skin ? up : 0), e.z);
  m.g.rotation.y = e.yaw;
  if (e.st === ST_SPAWN && Math.random() < dt * 22)
    part(
      e.x + (Math.random() - 0.5),
      0.05,
      e.z + (Math.random() - 0.5),
      0,
      2,
      0,
      0x4a4038,
      0.13,
      0.5,
      7,
      1,
    );
  const b = m.mat.userData.base || 0;
  m.mat.emissive.setHex(b);
  if (e.flash > 0) m.mat.emissive.addScalar(e.flash * 0.06);
  if (e.slow > 0) {
    m.mat.emissive.r += 0.0;
    m.mat.emissive.b += 0.16;
    m.mat.emissive.g += 0.07;
  }
  if (e.burn > 0) {
    m.mat.emissive.r += 0.14;
    m.mat.emissive.g += 0.035;
    if (Math.random() < dt * 16)
      part(
        e.x + (Math.random() - 0.5) * 0.6,
        Math.random() * T_h(e),
        e.z + (Math.random() - 0.5) * 0.6,
        0,
        1.6,
        0,
        0xff6a20,
        0.24,
        0.5,
      );
  }
  const wi = e.st === ST_WIND || e.st === ST_CAST;
  j.eyes.scale.setScalar(wi ? 1.35 : 1);
  if (T.ai === "bomb" && e.st === ST_WIND)
    m.g.scale.setScalar(e.sc * (1 + 0.3 * Math.min(1, k)));
  if (
    (T.ai === "ranged" || T.ai === "support") &&
    e.st === ST_WIND &&
    k < 1 &&
    Math.random() < dt * 60
  )
    part(
      e.x + Math.sin(e.yaw) * 0.6 + (Math.random() - 0.5) * 0.4,
      1.5,
      e.z + Math.cos(e.yaw) * 0.6 + (Math.random() - 0.5) * 0.4,
      0,
      0.3,
      0,
      PK[T.pk].c,
      0.3 * k + 0.1,
      0.3,
    );
}
function freeModel(m) {
  scene.remove(m.g);
  m.mat.dispose();
  if (m.skin) {
    if (m.skin.sk) m.skin.sk.dispose();
    if (m.skin.eye) m.skin.eye.material.dispose();
    if (m.skin.geo) {
      m.skin.geo.setIndex(null);
      m.skin.geo.deleteAttribute("uv");
      m.skin.geo.dispose();
    }
  }
}
function tickCorpses(dt) {
  for (let i = G.corpses.length - 1; i >= 0; i--) {
    const c = G.corpses[i];
    c.t += dt;
    if (c.t < 2.2)
      animate(c.m.skin, "death", c.t * 1.3, false, 1 - Math.exp(-dt * 14));
    if (G.F.pits.size && G.F.pitAt(c.m.g.position.x, c.m.g.position.z)) {
      c.m.g.position.y = Math.max(-3.1, c.m.g.position.y - dt * 8);
      if (c.t > 4) {
        freeModel(c.m);
        G.corpses.splice(i, 1);
      }
      continue;
    }
    if (c.m.g.position.y > 0)
      c.m.g.position.y = Math.max(0, c.m.g.position.y - dt * 4);
    if (c.t > 5) c.m.g.position.y -= dt * 0.5;
    if (c.t > 6.5) {
      freeModel(c.m);
      G.corpses.splice(i, 1);
    }
  }
}
function removeEnemy(e, corpse) {
  if (e.gone) return;
  e.gone = true;
  G.en.delete(e.id);
  if (corpse && e.m.skin) {
    e.m.mat.emissive.setHex(0);
    if (e.m.skin.eye) e.m.skin.eye.visible = false;
    for (const o of e.m.g.children[0].children)
      if (o.isSkinnedMesh && o.material !== e.m.mat) o.visible = false;
    if (ET[e.t].stealth) e.m.mat.opacity = 1;
    G.corpses.push({ m: e.m, t: 0 });
    if (G.corpses.length > 10) freeModel(G.corpses.shift().m);
  } else freeModel(e.m);
  if (G.boss === e) G.boss = null;
}
function onDead(id, t, x, z, elite) {
  const e = G.en.get(id),
    T = ET[t];
  if (!T) return;
  const h = e ? T_h(e) : 1.8,
    sk = e && e.m.skin;
  if (e) removeEnemy(e, true);
  const d = Math.hypot(x - P.x, z - P.z);
  vox(T.k, 3, x, z, T.boss ? 1.3 : 0.75, true);
  fxDeath(x, z, h, T.boss, T.bony);
  sfx("die", d);
  if (!T.bony && t !== 3) sfx("gib", d + 4);
  P.kills++;
  const bony = T.bony;
  P.mp = Math.min(S.mp, P.mp + S.cosecha);
  P.st = Math.min(S.st, P.st + S.voto);
  if (S.festin && !P.down) P.hp = Math.min(S.hp, P.hp + S.festin);
  corpseBoom(x, z);
  for (let i = 0; i < (T.boss ? 130 : sk ? 14 : 34); i++)
    part(
      x + (Math.random() - 0.5) * 0.6,
      Math.random() * h,
      z + (Math.random() - 0.5) * 0.6,
      (Math.random() - 0.5) * 6,
      Math.random() * 5,
      (Math.random() - 0.5) * 6,
      t === 3
        ? 0x9ffff0
        : bony
          ? i % 2
            ? 0xa89468
            : 0x3a3a3e
          : i % 3
            ? 0x7a0c0c
            : 0x8a6a5c,
      0.07 + Math.random() * 0.12,
      1.4,
      t === 3 ? -1 : 12,
      t === 3 ? 0 : 1,
    );
  if (!bony && t !== 3) {
    splat(x, z, 2.4);
    splat(x + 0.5, z - 0.3, 1.5);
  }
  for (let i = 0; i < 8; i++)
    part(
      x,
      1,
      z,
      (P.x - x) * 0.9 + (Math.random() - 0.5) * 2,
      1 + Math.random(),
      (P.z - z) * 0.9 + (Math.random() - 0.5) * 2,
      0xffc46a,
      0.16,
      0.9,
    );
  if (P.down && !T.boss) {
  }
  (G.hz ? (v) => hzGem(v * 2, x, z) : gainXp)(
    T.xp * (1 + 0.14 * (G.floor - 1)) * (elite ? 3 : 1) * 0.8,
  );
  P.ash += Math.round(
    (T.boss ? 80 : T.xp * 0.3) *
      (1 + 0.1 * (G.floor - 1)) *
      DIFS[G.dif].r *
      S.ash *
      (elite ? 3 : 1),
  );
  if (Math.random() < S.orb * (elite ? 4 : 1) || T.boss) addOrb(x, z);
  if (((G.F.mut && G.F.mut.id === "volatil") || elite === 3) && !T.boss) {
    ringFx(x, z, 3.2, 0xff3010);
    sfx("boom", d);
    G.bombs.push({ x, z, at: G.time + 0.25 });
  }
  if (T.boss) {
    logEv("j_" + T.k);
    GFX.flash = 0.5;
    G.shake = 1;
    sfx("boom");
    sfx("roar");
    if (P.curse && !P.down) {
      P.curse--;
      recalc();
      msg("La maldición de la tumba se debilita", "#f0b04a");
    }
    msg(T.n + " ha caído", "#f0b04a");
    if (G.floor === FINAL_FLOOR) G.endT = G.time + 4.5;
  }
}
function addOrb(x, z) {
  const m = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.13, 0),
    glowMat(0xff3020),
  );
  m.position.set(x, 0.7, z);
  scene.add(m);
  G.orbs.push({ x, z, m, t: 0 });
}
function tickOrbs(dt) {
  for (let i = G.orbs.length - 1; i >= 0; i--) {
    const o = G.orbs[i];
    o.t += dt;
    const d = dist(o, P);
    if (d < 4 && !P.down && P.hp < S.hp) {
      o.x += ((P.x - o.x) / d) * dt * 7;
      o.z += ((P.z - o.z) / d) * dt * 7;
    }
    o.m.position.set(o.x, 0.7 + Math.sin(o.t * 3) * 0.12, o.z);
    o.m.rotation.y += dt * 2;
    if (Math.random() < dt * 7)
      part(o.x, 0.7, o.z, 0, 0.7, 0, 0xff3020, 0.2, 0.5);
    if (d < 0.8 && !P.down && P.hp < S.hp) {
      P.hp = Math.min(S.hp, P.hp + S.hp * 0.12);
      sfx("pick");
      scene.remove(o.m);
      G.orbs.splice(i, 1);
    }
  }
}

// ---------- anfitrión: IA, oleadas, reglas
function players() {
  const l = [{ id: Net.me, x: P.x, z: P.z, down: P.down, sm: P.sombra > 0 }];
  for (const q of Net.peers.values())
    if (+q.p.j > 0 && Array.isArray(q.p.p) && (G.hz || +q.p.fl === G.floor))
      l.push({
        id: q.id,
        x: num(q.p.p[0], -999, 9999),
        z: num(q.p.p[2], -999, 9999),
        down: !!q.p.dn,
        sm: !!q.p.sm,
      });
  return l;
}
function spawnPos(r, pl) {
  for (let i = 0; i < 60; i++) {
    const x = lerp(r.x0 * T + 1.3, (r.x1 + 1) * T - 1.3, Math.random()),
      z = lerp(r.y0 * T + 1.3, (r.y1 + 1) * T - 1.3, Math.random());
    if (
      (G.F.pits.size &&
        [
          [0.8, 0.8],
          [-0.8, 0.8],
          [0.8, -0.8],
          [-0.8, -0.8],
        ].some(([a, b]) => G.F.pitAt(x + a, z + b))) ||
      G.F.traps.some(
        (t) => t.k !== "guillotina" && Math.hypot(t.x - x, t.z - z) < 1.5,
      ) ||
      roomOf(x, z) !== r.id ||
      roomOf(x + 0.9, z + 0.9) !== r.id ||
      roomOf(x - 0.9, z - 0.9) !== r.id ||
      r.cols.some((c) => Math.hypot(c.x - x, c.z - z) < c.r + 0.9)
    )
      continue;
    if (i < 45 && pl.some((p) => Math.hypot(p.x - x, p.z - z) < 5)) continue;
    return [x, z];
  }
  return [r.x, r.z + 2.4];
}
function composeRoom(r) {
  const f = G.floor,
    np = nPlayers();
  if (r.kind === "boss") return [[[bossOf(f), 0]]];
  let b =
    (6.4 + f * 1.05 + (r.kind === "exit" ? 2.5 : 0)) *
    grpK().cnt *
    (G.F.mut && G.F.mut.id === "horda" ? 1.5 : 1) *
    DIFS[G.dif].b;
  b = Math.min(b, 52);
  const av = ET.map((t, i) => [t, i]).filter(([t]) => !t.boss && t.min <= f),
    all = [],
    cnt = {},
    far = (t) => t.ai === "ranged" || t.ai === "support" || t.ai === "heal";
  const ne =
    r.kind === "elite"
      ? 1 + (f > 5 ? 1 : 0)
      : r.kind === "exit" && f > 1
        ? 1
        : (f > 6 && Math.random() < 0.3)
          ? 1
          : 0;
  for (let i = 0; i < ne; i++) {
    const c = av.filter(([t]) => t.cost >= 1.5 && t.ai !== "bomb"),
      q = c[Math.floor(Math.random() * c.length)];
    all.push([q[1], 1 + Math.floor(Math.random() * 4)]);
    b -= q[0].cost * 1.6;
  }
  // cada sala mezcla unos pocos tipos para que se note el cambio de una a otra
  const mix = av
    .slice()
    .sort(() => Math.random() - 0.5)
    .slice(0, 4);
  if (!mix.some(([t]) => !far(t) && t.cost <= 1)) mix.push(av[0]);
  while (b > 0.6 && all.length < 34) {
    const o = mix.filter(
        ([t]) =>
          t.cost <= b + 0.3 &&
          !(far(t) && (cnt.far || 0) >= 2 + f / 3) &&
          !((t.ai === "support" || t.ai === "heal") && cnt.sup) &&
          !(t.ai === "bomb" && (cnt.bomb || 0) >= 2 + f / 4),
      ),
      q = o[Math.floor(Math.random() * o.length)];
    if (!q) break;
    all.push([q[1], 0]);
    b -= q[0].cost;
    if (far(q[0])) cnt.far = (cnt.far || 0) + 1;
    if (q[0].ai === "support" || q[0].ai === "heal") cnt.sup = 1;
    if (q[0].ai === "bomb") cnt.bomb = (cnt.bomb || 0) + 1;
  }
  const w = [],
    size = clamp(5 + Math.floor(f / 2) + np - 1, 5, 12);
  while (all.length) w.push(all.splice(0, size));
  if (w.length > 1 && w[w.length - 1].length < 2)
    w[w.length - 2].push(...w.pop());
  return w;
}
function spawnWave(id) {
  const r = G.F.rooms[id],
    w = G.wave[id];
  if (!w || !w.length) return false;
  for (const [t, el] of w.shift()) {
    const b = ET[t].boss,
      [x, z] = b ? [r.x, r.z] : spawnPos(r, players());
    const e = mkEnemy(G.nid++, t, x, z, el);
    e.room = id;
    const p = players()[0];
    e.yaw = Math.atan2(p.x - x, p.z - z);
    onSt(e);
  }
  return true;
}
function hostTick(dt) {
  const pl = players(),
    F = G.F,
    alive = pl.filter((p) => !p.down),
    seenPl = alive.filter((p) => !p.sm);
  if (!alive.length) {
    G.wipeT = (G.wipeT || 0) + dt;
    if (G.wipeT > 2.6) {
      G.wipeT = 0;
      G.lives--;
      G.wn++;
      G.active = 0;
      G.wave = {};
      if (G.hz && G.hz.s !== 3) {
        G.hz.s = 0;
        G.hz.t = 14;
      }
      for (const e of [...G.en.values()]) removeEnemy(e);
      onWipe();
    }
  } else G.wipeT = 0;
  // la sala se cierra y aparecen los enemigos solo cuando están dentro todos los que siguen en pie
  if (alive.length && pl.length === nPlayers()) {
    const id = roomOf(alive[0].x, alive[0].z);
    if (
      id >= 0 &&
      !bit(G.active, id) &&
      !bit(G.cleared, id) &&
      fightRoom(F.rooms[id]) &&
      alive.every((p) => inside(p, id, 1.6))
    ) {
      G.active += 2 ** id;
      G.wave[id] = composeRoom(F.rooms[id]);
      spawnWave(id);
      gateFx(id);
    }
  }
  for (const r of F.rooms)
    if (bit(G.active, r.id)) {
      let n = 0;
      for (const e of G.en.values()) if (e.room === r.id) n++;
      if (!n && !spawnWave(r.id)) {
        G.active -= 2 ** r.id;
        G.cleared += 2 ** r.id;
        onCleared(r.id);
      } else if (
        n &&
        !alive.some((p) => roomOf(p.x, p.z) === r.id) &&
        alive.length
      ) {
        G.empty = (G.empty || 0) + dt;
        if (G.empty > 8) {
          G.empty = 0;
          for (const e of [...G.en.values()])
            if (e.room === r.id) removeEnemy(e);
          G.active -= 2 ** r.id;
          delete G.wave[r.id];
        }
      } else G.empty = 0;
    }
  if (G.hz) hzHost(dt);
  iaPrep(seenPl, dt);
  for (const e of [...G.en.values()]) ai(e, dt, seenPl);
}
function hostHit(id, d, kx, kz, fl) {
  const e = G.en.get(id);
  if (!e || e.st === ST_SPAWN || e.inv > 0) return;
  const T = ET[e.t],
    w = T.boss ? 0.06 : e.elite ? 0.4 : T.k === "verdugo" ? 0.35 : 1;
  if (e.elite === 2) d *= 0.6;
  e.hp -= d;
  e.f = e.hp / e.max;
  if (T.boss) bossFase(e);
  e.kx += kx * w;
  e.kz += kz * w;
  if (fl & 1) e.burn = 3;
  if (fl & 2) e.slow = T.boss ? 0.6 : 2.4;
  if (
    !T.boss &&
    e.st !== ST_RUSH &&
    ((fl & 4 && !e.elite) || d > e.max * 0.34) &&
    e.st !== ST_STAG
  )
    setSt(e, ST_STAG);
  if (T.blink && !T.boss && e.hp > 0 && Math.random() < 0.3 && e.st !== ST_WIND)
    blink(e);
  if (e.hp <= 0) kill(e);
}
const CIRIO_JEFE = 0.08; // probabilidad de que un jefe deje un cirio
function kill(e) {
  const a = [e.id, e.t, +e.x.toFixed(1), +e.z.toFixed(1), e.elite];
  if (ET[e.t].boss) {
    if (
      G.lives < 3 + (meta.up.cirio || 0) &&
      Math.random() < CIRIO_JEFE + 0.02 * ((P && P.boons.suerte) | 0)
    ) {
      G.lives++;
      msg("Milagro: el jefe deja un cirio encendido. Una vida más", "#ffe9a8");
      sfx("altar");
    }
    for (const o of [...G.en.values()])
      if (o !== e && o.room === e.room) {
        const b = [o.id, o.t, +o.x.toFixed(1), +o.z.toFixed(1), 0];
        Net.emit("d", ...b);
        onDead(...b);
      }
    G.wave[e.room] = [];
  }
  Net.emit("d", ...a);
  onDead(...a);
}
function blink(e) {
  const r = G.F.rooms[e.room];
  if (!r) return;
  const t = e.tg;
  burst(e.x, 1.2, e.z, 16, 0x9ffff0, 2, 0.2, 0.6);
  if (t)
    for (let i = 0; i < 12; i++) {
      const a = Math.random() * TAU,
        q = 3.5 + Math.random() * 3,
        x = t.x + Math.cos(a) * q,
        z = t.z + Math.sin(a) * q;
      if (
        roomOf(x, z) === r.id &&
        !G.F.pitAt(x, z) &&
        roomOf(x + 1, z + 1) === r.id &&
        roomOf(x - 1, z - 1) === r.id
      ) {
        e.x = x;
        e.z = z;
        break;
      }
    }
  burst(e.x, 1.2, e.z, 16, 0x9ffff0, 2, 0.2, 0.6);
}
function foeShot(k, x, y, z, vx, vy, vz, dmg) {
  const a = [k, ...[x, y, z, vx, vy, vz, dmg].map((v) => +v.toFixed(2))];
  Net.emit("fp", ...a);
  foeProj(...a);
}
function foeProj(k, x, y, z, vx, vy, vz, dmg) {
  addProj({ own: "foe", k, x, y, z, vx, vy, vz, dmg, pr: 0.2, life: 6 });
  sfx("fire", Math.hypot(x - P.x, z - P.z));
}
// línea despejada dentro de la sala, con el ancho del enemigo
function seeLine(a, b, w, air) {
  const pit = (x, z) => !air && G.F.pits.size > 0 && G.F.pitAt(x, z);
  const dx = b.x - a.x,
    dz = b.z - a.z,
    d = Math.hypot(dx, dz),
    n = Math.ceil(d / 0.7),
    id = a.room,
    px = (-dz / (d || 1)) * w,
    pz = (dx / (d || 1)) * w;
  for (let i = 1; i < n; i++) {
    const x = a.x + (dx * i) / n,
      z = a.z + (dz * i) / n;
    if (
      roomOf(x + px, z + pz) !== id ||
      roomOf(x - px, z - pz) !== id ||
      pit(x + px, z + pz) ||
      pit(x - px, z - pz)
    )
      return false;
  }
  return true;
}
// mapa de distancias por casillas desde cada objetivo, compartido por los enemigos de la sala
const navC = new Map();
function navTo(e, tg) {
  const F = G.F,
    r = F.rooms[e.room],
    ti = Math.floor(tg.x / T),
    tj = Math.floor(tg.z / T),
    key = e.room + ":" + ti + ":" + tj + ":" + G.floor + ":" + G.seed;
  let D = navC.get(key);
  if (!D) {
    if (navC.size > 60) navC.clear();
    D = new Map([[ti + tj * 1000, 0]]);
    const q = [[ti, tj]];
    while (q.length) {
      const [i, j] = q.shift(),
        d = D.get(i + j * 1000);
      for (const [a, b] of [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ]) {
        const k = i + a + (j + b) * 1000;
        if (
          !D.has(k) &&
          F.at(i + a, j + b) === r.id &&
          !F.pits.has((j + b) * F.W + i + a)
        ) {
          D.set(k, d + 1);
          q.push([i + a, j + b]);
        }
      }
    }
    navC.set(key, D);
  }
  const i = Math.floor(e.x / T),
    j = Math.floor(e.z / T);
  let best = [tg.x, tg.z],
    bd = D.get(i + j * 1000) ?? 99;
  for (let a = -1; a <= 1; a++)
    for (let b = -1; b <= 1; b++) {
      const d = D.get(i + a + (j + b) * 1000);
      if (
        d === undefined ||
        d >= bd ||
        (a &&
          b &&
          (D.get(i + a + j * 1000) === undefined ||
            D.get(i + (j + b) * 1000) === undefined))
      )
        continue;
      bd = d;
      best = [(i + a + 0.5) * T, (j + b + 0.5) * T];
    }
  return best;
}
function ai(e, dt, pl) {
  const T = ET[e.t],
    F = G.F;
  if (
    F.pits.size &&
    e.st !== ST_SPAWN &&
    F.pitAt(e.x, e.z) &&
    (Math.abs(e.kx) + Math.abs(e.kz) < 5 ||
      (F.pitAt(e.x + 0.5, e.z) &&
        F.pitAt(e.x - 0.5, e.z) &&
        F.pitAt(e.x, e.z + 0.5) &&
        F.pitAt(e.x, e.z - 0.5)))
  ) {
    G.pitK = (G.pitK || 0) + 1;
    return kill(e);
  }
  e.slow = Math.max(0, e.slow - dt);
  if (e.burn > 0) {
    e.burn -= dt;
    e.hp -= dt * (5 + e.max * 0.025) * (T.boss ? 0.35 : 1);
    e.f = e.hp / e.max;
    if (e.hp <= 0) return kill(e);
  }
  if (e.elite === 4 && e.hp < e.max) {
    e.hp = Math.min(e.max, e.hp + e.max * 0.012 * dt);
    e.f = e.hp / e.max;
  }
  const fury = T.boss && (e.fase || 1) >= 2,
    k =
      (e.slow > 0 ? 0.5 : 1) *
      (e.elite === 1 ? 1.35 : 1) *
      (G.F.mut && G.F.mut.id === "prisa" ? 1.25 : 1) *
      (T.boss ? [1, 1, 1.1, 1.24][e.fase || 1] : 1);
  if (Math.abs(e.kx) + Math.abs(e.kz) > 0.1) {
    slide(
      e,
      e.kx * dt,
      e.kz * dt,
      T.r * 0.8,
      e.room,
      false,
      !T.boss && !e.elite,
    );
    const q = Math.exp(-dt * 7);
    e.kx *= q;
    e.kz *= q;
  }
  let tg = null,
    bd = 1e9;
  for (const p of pl) {
    const d = dist(e, p) + (roomOf(p.x, p.z) === e.room ? 0 : 50);
    if (d < bd) {
      bd = d;
      tg = p;
    }
  }
  if (tg) e.lastTg = { x: tg.x, z: tg.z, id: tg.id };
  else if (
    e.lastTg &&
    (e.st === ST_WIND ||
      e.st === ST_RUSH ||
      e.st === ST_CAST ||
      e.st === ST_RAIN ||
      e.st === ST_SUM)
  )
    tg = e.lastTg;
  else e.lastTg = null;
  /* si te vuelves invisible a mitad de un ataque, lo terminan contra donde te vieron y luego pierden el rastro */ e.tg =
    tg;
  e.cd -= dt * k;
  if (!tg) {
    if (e.st === ST_SPAWN) {
      if (e.stT > (T.boss ? 1.8 : 0.9)) setSt(e, ST_MOVE);
      return;
    }
    if (e.st !== ST_MOVE) setSt(e, ST_MOVE);
    e.cd = Math.max(e.cd, 0.5);
    if (pl.length || !T.sp) return;
    /* buscan a ciegas */ e.lostT = (e.lostT || 0) - dt;
    if (e.lostT <= 0) {
      e.lostT = 0.7 + Math.random();
      e.lostA = Math.random() * TAU;
    }
    e.yaw += clamp(angDiff(e.lostA, e.yaw), -3 * dt, 3 * dt);
    slide(
      e,
      Math.sin(e.yaw) * T.sp * 0.35 * dt,
      Math.cos(e.yaw) * T.sp * 0.35 * dt,
      T.r * 0.85,
      e.room,
    );
    return;
  }
  const dx = tg.x - e.x,
    dz = tg.z - e.z,
    d = Math.hypot(dx, dz) || 1,
    want = Math.atan2(dx, dz),
    turn = (s) => {
      e.yaw += clamp(angDiff(want, e.yaw), -s * dt, s * dt);
    };
  if (e.st === ST_SPAWN) {
    if (e.stT > (T.boss ? 1.8 : 0.9)) setSt(e, ST_MOVE);
    return;
  }
  if (T.boss) bossSpecial(e, dt);
  if (e.st === ST_STAG) {
    if (e.stT > 0.45) {
      setSt(e, ST_MOVE);
      e.cd = Math.max(e.cd, 0.3);
    }
    return;
  }
  if (T.ai === "heal" && e.st === ST_CAST)
    return healCast(e, dt); /* la Plañidera canaliza su curación */
  if (e.st === ST_REC) {
    if (e.stT > T.rec * (fury ? 0.6 : 1)) {
      setSt(e, ST_MOVE);
      e.cd =
        T.cd *
        (0.7 + Math.random() * 0.6) *
        (fury ? 0.55 : 1) *
        (T.boss ? 1 : AGR.cd);
    }
    return;
  }
  if (e.st === ST_WIND) {
    if (e.stT < T.wind * 0.55 && T.ai !== "pounce") turn(5);
    if (T.ai === "heal" && e.stT >= T.wind + 0.12) {
      healShot(e, want, d);
      setSt(e, ST_REC);
      return;
    }
    if (T.ai === "bomb") {
      if (e.stT >= T.wind + 0.06) kill(e);
      return;
    }
    if (T.ai === "pounce" && e.stT >= T.wind) {
      setSt(e, ST_RUSH);
      return;
    }
    if (
      (T.ai === "leap" && e.stT >= T.wind) ||
      (e.rush && e.stT >= T.wind * 0.9)
    ) {
      e.rush = false;
      e.yaw = want;
      setSt(e, ST_RUSH);
      return;
    }
    if (e.stT >= T.wind + 0.12) {
      if (T.ai === "support")
        for (const o of G.en.values())
          if (o !== e && o.room === e.room && !ET[o.t].boss) {
            o.hp = Math.min(o.max, o.hp + o.max * 0.22);
            o.f = o.hp / o.max;
          }
      if (
        T.raise &&
        G.en.size < 14 &&
        (e.raised || 0) < 3 &&
        Math.random() < 0.45
      ) {
        e.raised = (e.raised || 0) + 1;
        const r = F.rooms[e.room],
          t = ET.findIndex((q) => q.k === "esbirro");
        for (let i = 0; i < 2; i++) {
          const a = e.yaw + (i ? 1 : -1),
            x = e.x + Math.sin(a) * 1.6,
            z = e.z + Math.cos(a) * 1.6,
            ok =
              r &&
              inside({ x, z }, e.room, 0.5) &&
              !r.cols.some((c) => Math.hypot(c.x - x, c.z - z) < c.r + 0.5),
            p = ok ? [x, z] : spawnPos(r, []),
            q = mkEnemy(G.nid++, t, p[0], p[1], 0);
          q.room = e.room;
          q.yaw = e.yaw;
        }
        sfx("roar", d);
      } else if ((T.ai === "ranged" || T.ai === "support") && !e.lluvia) {
        const n = T.multi
            ? e.elite
              ? 5
              : G.floor > 4
                ? 3
                : 1
            : e.elite
              ? 3
              : 1,
          v = T.ps * (1 + Math.min(0.4, G.floor * 0.03));
        for (let i = 0; i < n; i++) {
          const a = want + (i - (n - 1) / 2) * 0.2;
          foeShot(
            T.pk,
            e.x + Math.sin(a) * 0.7,
            1.5,
            e.z + Math.cos(a) * 0.7,
            Math.sin(a) * v,
            (-0.4 / d) * v,
            Math.cos(a) * v,
            eDmg(e),
          );
        }
      }
      e.lluvia = 0;
      setSt(e, ST_REC);
    }
    return;
  }
  if (e.st === ST_RUSH) {
    const hit = slide(
      e,
      Math.sin(e.yaw) * T.lsp * k * dt,
      Math.cos(e.yaw) * T.lsp * k * dt,
      T.r * 0.85,
      e.room,
    );
    if (e.stT > T.lt || (hit && e.stT > 0.12)) {
      if (T.boss) {
        const w = fury;
        setSt(e, w ? ST_WIND : ST_REC);
      } else setSt(e, ST_REC);
    }
    return;
  }
  if (e.st === ST_CAST) {
    turn(3);
    const ph = Math.floor(e.stT / (fury ? 0.38 : 0.5));
    if (ph > 0 && ph !== e.vol) {
      e.vol = ph;
      const n = (fury ? 16 : 12) + (T.k === "novia" ? 4 : 0),
        kd = T.k === "novia" ? "cera" : T.k === "rey" ? "ascua" : "orbe",
        off = ph * 0.17;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * TAU + off;
        foeShot(
          kd,
          e.x + Math.sin(a) * 1.3,
          1.25,
          e.z + Math.cos(a) * 1.3,
          Math.sin(a) * 8,
          0,
          Math.cos(a) * 8,
          eDmg(e) * 0.6,
        );
      }
    }
    if (e.stT > 1.9) {
      e.vol = 0;
      setSt(e, ST_REC);
    }
    return;
  }
  if (e.st === ST_RAIN) {
    const ph = Math.floor(e.stT / 0.55);
    if (ph !== e.vol && ph < (fury ? 5 : 4)) {
      e.vol = ph;
      const r = F.rooms[e.room],
        spots = pl.map((p) => [p.x, p.z]);
      for (let i = 0; i < (fury ? 5 : 3); i++) spots.push(spawnPos(r, []));
      for (const [x, z] of spots) {
        const a = [
          +x.toFixed(1),
          +z.toFixed(1),
          2.3,
          1,
          +(eDmg(e) * 0.75).toFixed(1),
        ];
        Net.emit("ar", ...a);
        addArea(...a);
      }
    }
    if (e.stT > 2.6) {
      e.vol = -1;
      setSt(e, ST_REC);
    }
    return;
  }
  if (e.st === ST_SUM) {
    if (!e.done && e.stT > 0.9) {
      e.done = true;
      play("m_sum", { v: 0.8, x: e.x, z: e.z });
      const r = F.rooms[e.room],
        n = 2 + (nPlayers() - 1) + (fury ? 1 : 0);
      for (let i = 0; i < n; i++) {
        const [x, z] = spawnPos(r, pl),
          q = mkEnemy(G.nid++, i % 2 ? 1 : T.add, x, z, false);
        q.room = e.room;
      }
    }
    if (e.stT > 1.4) (setSt(e, ST_MOVE), (e.cd = 1));
    return;
  }
  // ---- moverse: rodean, esperan turno, se anticipan y aceleran con inercia (ver ia.js)
  if (T.ai === "heal") return healAI(e, dt, tg, d, k);
  // si no avanzan (esquina, mueble), dan un rodeo lateral
  if (T.sp) {
    if (e.ut === undefined || d < T.rng + 0.8) {
      e.ut = 0;
      e.ux = e.x;
      e.uz = e.z;
    }
    e.ut += dt;
    if (e.ut > 0.6) {
      if (Math.hypot(e.x - e.ux, e.z - e.uz) < T.sp * 0.12) {
        e.nud = 0.5;
        e.sd *= -1;
      }
      e.ut = 0;
      e.ux = e.x;
      e.uz = e.z;
    }
    if (e.nud > 0) {
      e.nud -= dt;
      e.vx = e.vz = 0;
      slide(
        e,
        ((-dz / d) * e.sd - (dx / d) * 0.3) * T.sp * k * dt,
        ((dx / d) * e.sd - (dz / d) * 0.3) * T.sp * k * dt,
        T.r * 0.85,
        e.room,
      );
      return;
    }
  }
  const inR = roomOf(tg.x, tg.z) === e.room,
    spd =
      T.sp * k * (1 + Math.min(0.35, G.floor * 0.015)) * (T.boss ? 1 : AGR.sp),
    air = T.ai === "ranged" || T.ai === "support" || T.ai === "pounce";
  // a dónde van: su hueco alrededor del jugador, o donde estará si son rápidos
  let gx = tg.x,
    gz = tg.z;
  const sl = e.slot;
  if ((T.ai === "leap" || T.ai === "pounce" || T.sp >= 4.5) && tg.vx) {
    const lead = clamp(d / (T.sp * 1.5), 0, 0.65);
    gx += tg.vx * lead;
    gz += tg.vz * lead;
  }
  if (sl && inR) {
    const rg = T.rng * Math.max(1, e.sc / (T.sc || 1));
    e.wt = (e.wt || 0) + dt;
    const R = sl.on ? Math.max(0.7, rg * 0.7) : rg + 2.3 + sl.ring * 1.2,
      sw = sl.on ? 0 : Math.sin(e.wt * 0.9 + e.id) * 0.8;
    gx = tg.x + Math.sin(sl.a + sw / R) * R;
    gz = tg.z + Math.cos(sl.a + sw / R) * R;
    if (!sl.on && d > rg + 0.9) e.cd = Math.max(e.cd, 0.3);
    /* esperan su turno */ if (roomOf(gx, gz) !== e.room) {
      gx = tg.x;
      gz = tg.z;
    }
  }
  turn(T.boss ? 3.5 : 7);
  const ex = gx - e.x,
    ez = gz - e.z,
    el = Math.hypot(ex, ez) || 1;
  let mx = ex / el,
    mz = ez / el;
  if (T.ai === "ranged" || T.ai === "support") {
    mx = dx / d;
    mz = dz / d;
    e.sdT = (e.sdT || 0) - dt;
    if (e.sdT <= 0) {
      e.sdT = 1.4 + Math.random() * 1.8;
      if (Math.random() < 0.55) e.sd *= -1;
    }
    const q = d < 6.5 ? -1 : d > 11 ? 1 : 0,
      sx = -mz * e.sd,
      sz = mx * e.sd;
    mx = mx * q + sx * 0.6;
    mz = mz * q + sz * 0.6;
  } else if (
    ((T.ai === "leap" && d < 4) ||
      (T.ai === "pounce" && d < 5) ||
      (T.stealth && d < 6)) &&
    e.cd > 0
  ) {
    const sx = (-dz / d) * e.sd,
      sz = (dx / d) * e.sd;
    mx = sx - (dx / d) * 0.2;
    mz = sz - (dz / d) * 0.2;
  } else if (sl && inR) {
    const s = clamp(el / 1.1, 0, 1);
    mx *= s;
    mz *= s;
    if (sl.on && d < T.rng * Math.max(1, e.sc / (T.sc || 1)) * 0.75) {
      if (el < 0.9) mx = mz = 0;
      else {
        mx *= 0.7;
        mz *= 0.7;
        if (el > 1.6) e.cd = Math.max(e.cd, 0.15);
      }
    }
  } else if (d < T.rng * Math.max(1, e.sc / (T.sc || 1)) * 0.75) {
    mx = mz = 0;
  }
  // con una pared o un foso por medio, siguen el camino de casillas de la sala
  if (
    !T.ether &&
    T.sp &&
    el > 1 &&
    !seeLine(e, { x: gx, z: gz }, T.r * 0.85 + 0.12, air)
  ) {
    const w = navTo(e, roomOf(gx, gz) === e.room ? { x: gx, z: gz } : tg),
      wx = w[0] - e.x,
      wz = w[1] - e.z,
      wl = Math.hypot(wx, wz) || 1;
    mx = wx / wl;
    mz = wz / wl;
    if (!inR || !seeLine(e, tg, T.r * 0.85 + 0.12, air))
      e.cd = Math.max(e.cd, 0.2);
  }
  for (const o of G.en.values())
    if (o !== e && o.room === e.room) {
      const q = dist(e, o),
        m = (T.r * e.sc + ET[o.t].r * o.sc) * 1.05;
      if (q < m && q > 0.01) {
        const f = ((m - q) / m) * 1.6;
        mx += ((e.x - o.x) / q) * f;
        mz += ((e.z - o.z) / q) * f;
      }
    }
  const r = F.rooms[e.room];
  if (r)
    for (const c of r.cols) {
      const q = Math.hypot(c.x - e.x, c.z - e.z);
      if (q < c.r + T.r + 0.8 && (c.x - e.x) * mx + (c.z - e.z) * mz > 0) {
        const sx = -(c.z - e.z) / q,
          sz = (c.x - e.x) / q,
          s = Math.sign(sx * mx + sz * mz) || e.sd || 1;
        mx += sx * s * 1.2;
        mz += sz * s * 1.2;
      }
    }
  // inercia: aceleran y frenan poco a poco, sin temblar
  const l = Math.hypot(mx, mz),
    v = l > 0.05 ? (spd * Math.min(1, l)) / l : 0,
    a = 1 - Math.exp(-dt * (T.boss ? 5 : 8));
  e.vx = (e.vx || 0) + (mx * v - (e.vx || 0)) * a;
  e.vz = (e.vz || 0) + (mz * v - (e.vz || 0)) * a;
  if (
    Math.abs(e.vx) + Math.abs(e.vz) > 0.04 &&
    slide(e, e.vx * dt, e.vz * dt, T.r * 0.85, e.room, T.ether)
  ) {
    e.vx *= 0.6;
    e.vz *= 0.6;
    if (Math.random() < dt * 2) e.sd *= -1;
  }
  if (e.cd > 0 || !inR) return;
  if (T.boss) {
    if (d < T.rng + 0.6 && Math.random() < 0.62) setSt(e, ST_WIND);
    else {
      let s = T.pat[e.pat++ % T.pat.length];
      if (
        s === ST_SUM &&
        [...G.en.values()].filter((o) => o.room === e.room).length >
          2 + nPlayers()
      )
        s = ST_CAST;
      if (T.blink && Math.random() < 0.5) blink(e);
      e.yaw = want;
      if (s === ST_RUSH) {
        e.rush = true;
        setSt(e, ST_WIND);
      } else setSt(e, s);
    }
  } else if (d < T.rng * Math.max(1, e.sc) + 0.2) {
    if (T.ai === "melee" || T.ai === "slam") {
      if (Math.abs(angDiff(want, e.yaw)) < 0.6) setSt(e, ST_WIND);
    } else setSt(e, ST_WIND);
  } else if (T.charge && d > 4 && d < 10 && Math.random() < dt * 1.2) {
    e.rush = true;
    e.yaw = want;
    setSt(e, ST_WIND);
  }
}
// ---------- sucesos de sala (todas las máquinas)
function gateFx(id) {
  sfx("gate");
  if (G.F.rooms[id] && G.F.rooms[id].kind === "boss")
    setTimeout(() => sfx("sting"), 700);
  if (!P.down) pullIn(id);
  if (roomOf(P.x, P.z) === id && G.F.rooms[id].kind === "boss") {
    const t = ET[bossOf(G.floor)];
    banner(t.n, t.lore);
  }
}
function onCleared(id) {
  const r = G.F.rooms[id];
  G.seen.add(id);
  sfx("gate");
  sfx("unlock");
  rewardChest(id);
  if (id === G.F.exit) {
    msg("El pozo se abre", "#f0b04a");
    sfx("portal");
  } else msg("Sala purgada");
  save();
}
function rewardChest(id) {
  const r = G.F.rooms[id];
  if (
    ["elite", "exit", "boss"].includes(r.kind) &&
    !level.chests.some((c) => c.id === id)
  ) {
    const c = addChest(
      level,
      id,
      r.x + (r.kind === "boss" || r.kind === "exit" ? 5.4 : 3.3),
      r.z,
    );
    if (P.opened.includes(id)) {
      c.open = true;
      c.k = 1;
    } else burst(c.x, 0.6, c.z, 30, 0xffc46a, 3, 0.16, 0.8);
  }
}
function onWipe() {
  for (const p of G.projs) scene.remove(p.m);
  G.projs = [];
  if (G.lives <= 0) {
    endRun();
    return;
  }
  P.down = false;
  P.gone = false;
  P.hp = S.hp;
  P.st = S.st;
  P.mp = S.mp;
  P.flasks = Math.max(P.flasks, 2);
  toStart();
  P.inv = 2;
  GFX.fade = 0;
  sfx("altar");
  banner(
    G.lives === 1 ? "Te queda un cirio" : "Te quedan " + G.lives + " cirios",
    G.ck ? "Despiertas junto a la estatua" : "Despiertas junto al altar",
  );
  save();
}
function toStart() {
  const s = G.ck || G.F.start;
  P.safe = null;
  P.x = s.x;
  P.z = s.z;
  P.y = 0;
  P.vx = P.vz = P.vy = 0;
  P.yaw = s.yaw;
  P.pitch = 0;
}
function loadFloor(f) {
  clearGems();
  clearFx();
  for (const c of G.corpses) freeModel(c.m);
  G.corpses = [];
  G.endT = 0;
  G.bombs = [];
  G.areas = [];
  for (const e of [...G.en.values()]) removeEnemy(e);
  for (const p of G.projs) scene.remove(p.m);
  for (const o of G.orbs) scene.remove(o.m);
  for (const r of G.rings) scene.remove(r.m);
  for (const t of G.tele) scene.remove(t.m);
  G.projs = [];
  G.orbs = [];
  G.rings = [];
  G.tele = [];
  G.floats = [];
  fl.length = 0;
  G.floor = f;
  G.F = G.hz ? genHorde(G.seed, f) : genFloor(G.seed, f);
  G.active = 0;
  G.wave = {};
  G.ck = null;
  G.seen = new Set([0]);
  G.boss = null;
  G.act = null;
  G.offer = null;
  while (G.meteors.length) dropMeteor(0);
  if (G.npc) {
    freeModel(G.npc);
    G.npc = null;
  }
  buildLevel(G.F);
  if (level.npc) {
    G.npc = spawnModel(level.npc.v ? "huesero" : "mercader");
    G.npc.g.position.set(level.npc.x, 0.12, level.npc.z);
    G.npc.g.rotation.y = level.npc.a;
    scene.add(G.npc.g);
  }
  auRoot(BIOMES[G.F.biome].root + (f > 9 ? f % 3 : 0));
  ambience(G.F.biome);
  if (P) {
    toStart();
    for (const c of level.chests)
      if (P.opened.includes(c.id)) {
        c.open = true;
        c.k = 1;
      }
    if (P.down) comeBack(ASH_LATE, false);
  }
  GFX.fade = 0;
}
function floorBanner() {
  if (G.hz) {
    banner("Horda", G.F.name + ". Resiste " + HZ_N + " oleadas");
    return;
  }
  const m = G.F.mut;
  banner(
    "Planta " + G.floor,
    G.F.name + (m ? " · " + m.n + ": " + m.d.toLowerCase() : ""),
  );
}
function enterFloor(f, fresh) {
  if (fresh) {
    P.opened = [];
  }
  loadFloor(f);
  floorBanner();
  if (!G.hz) meta.best = Math.max(meta.best, f);
  store.set("meta", meta);
}
// antes de bajar: avisar si alguien se deja cofres sin abrir en la planta
function askLeftChests() {
  const mine = level.chests.filter((c) => !c.open).length,
    oth = [...G.allies.values()].filter((a) => a.oc > 0 && !a.gone);
  if (!mine && !oth.length) return false;
  const parts = [];
  if (mine)
    parts.push(
      "a ti te " +
        (mine === 1 ? "queda 1 cofre" : "quedan " + mine + " cofres"),
    );
  for (const a of oth)
    parts.push("a " + a.name + " " + (a.oc === 1 ? "1" : a.oc));
  sfx("no");
  showCards({
    hi: "baul",
    title: "¿Bajar sin abrir los cofres?",
    col: "#ffd27a",
    sub:
      "Quedan cofres sin abrir en esta planta: " +
      parts.join(", ") +
      ". Al bajar se pierden. En el mapa salen en dorado.",
    o: [
      {
        i: "puerta",
        n: "Bajar igualmente",
        d: "Os vais a la siguiente planta",
        f: () => {
          closeCards();
          G.downOK = G.time + 1;
          doDescend();
        },
      },
      {
        i: "baul",
        n: "Volver a por ellos",
        d: "Te quedas en esta planta",
        f: () => closeCards(),
      },
    ],
  });
  return true;
}
function hostDescend() {
  if (G.endT || !bit(G.cleared, G.F.exit)) return;
  G.cleared = 0;
  sfx("portal");
  enterFloor(G.floor + 1, true);
  save();
}
// Guardado. Cada máquina guarda el mundo, su personaje y una copia del personaje de cada compañero (por nombre):
// así el grupo se puede retomar aunque el compañero entre desde otra dirección u otro navegador.
const key = (n) =>
    String(n || "")
      .trim()
      .toLowerCase()
      .slice(0, 16),
  runKey = () => (G.coop ? "runc" : "run");
function charState() {
  return {
    n: (opt.name || "Sin nombre").slice(0, 16),
    k: P.cls,
    hp: Math.round((P.hp / S.hp) * 100) / 100,
    dn: P.down ? (P.gone ? 2 : 1) : 0,
    oc: level && level.chests ? level.chests.filter((c) => !c.open).length : 0,
    lv: P.lv,
    cu: P.cur,
    wp: P.w.map((w) => [w.b, w.r, w.lvl, w.a]),
    bo: P.boons,
    eq: eqPack(P.eq),
    ch: [
      Math.round(P.xp),
      P.ash,
      P.flasks,
      P.kills,
      Math.round(P.t),
      P.curse,
      P.lvQ,
      P.alma,
      P.altar,
      P.opened,
      P.shF,
      P.shB,
      P.rrF,
      P.rrN,
      P.hpCut || 0,
      P.pact | 0,
    ],
  };
}
function charOf(p) {
  const o = {};
  for (const k of ["n", "k", "hp", "dn", "lv", "cu", "wp", "bo", "eq", "ch"])
    o[k] = p[k];
  return JSON.stringify(o).length < 2600 && Array.isArray(o.ch) ? o : null;
}
function loadChar(o) {
  const c = num(o.k, 0, CLS.length - 1) | 0,
    p = newPlayer(c),
    g = readGear(o),
    h = Array.isArray(o.ch) ? o.ch : [],
    i = (k, hi, d = 0) => num(h[k], 0, hi, d) | 0;
  p.lv = num(o.lv, 1, 999, 1) | 0;
  g.w
    .filter((w) => WP[w.b].c === c)
    .forEach((w, q) => {
      p.w[q] = w;
    });
  if (p.w[0].b === p.w[1].b && JSON.stringify(o.wp).match(/cetro|grimorio/))
    p.w[1] = { ...p.w[1], b: CLS[c].w.find((b) => b !== p.w[0].b) };
  p.shF = i(10, 9999);
  p.shB = i(11, 1023);
  p.rrF = i(12, 9999);
  p.rrN = i(13, 9);
  p.hpCut = i(14, HPCUT_MAX);
  p.pact = i(15, 255);
  p.cur = g.cur;
  p.boons = g.bo;
  p.eq = readEq(o.eq);
  p.xp = i(0, 1e7);
  p.ash = i(1, 1e7);
  p.flasks = i(2, 99);
  p.kills = i(3, 1e7);
  p.t = i(4, 1e7);
  p.curse = i(5, 3);
  p.lvQ = i(6, 99);
  p.alma = i(7, 9999);
  p.altar = h[8] === -1 ? -1 : i(8, 9999);
  p.opened = (Array.isArray(h[9]) ? h[9] : [])
    .slice(0, 20)
    .map((v) => num(v, 0, 30) | 0);
  if (o.dn) p.curse = Math.min(3, p.curse + 1);
  p.hpF = o.dn ? 0.5 : Math.max(0.3, num(o.hp, 0, 1, 1));
  return p;
}
function wakeUp(op) {
  recalc();
  P.hp = Math.round(S.hp * (P.hpF || 1));
  P.st = S.st;
  P.mp = S.mp;
  if (op) P.opened = op;
}
function trackParty() {
  for (const q of Net.peers.values())
    if (+q.p.j > 0 && +q.p.fl === G.floor && key(q.p.n)) {
      const c = charOf(q.p);
      if (c) G.party[key(q.p.n)] = c;
    }
}
// personajes guardados de quien ahora no está en la sala
function absent() {
  const on = new Set([
      key(opt.name),
      ...[...Net.peers.values()].map((q) => (+q.p.j > 0 ? key(q.p.n) : "")),
    ]),
    l = [];
  let n = 0;
  for (const k in G.party) {
    if (on.has(k)) continue;
    const s = JSON.stringify(G.party[k]).length;
    if (n + s > 3000 || l.length > 3) break;
    n += s;
    l.push(G.party[k]);
  }
  return l;
}
function save() {
  if (!P || G.mode !== "play" || G.lives <= 0) return;
  trackParty();
  store.set(runKey(), {
    v: 3,
    dif: G.dif,
    seed: G.seed,
    floor: G.floor,
    hz: G.hz ? G.hz.w : 0,
    cleared: G.cleared,
    lives: G.lives,
    cb: G.cirioB ? 1 : 0,
    me: charState(),
    party: G.party,
  });
}

// ---------- interacción y cartas
const roomsLeft = () =>
    G.F.rooms.filter((r) => fightRoom(r) && !bit(G.cleared, r.id)).length,
  raiseCost = () => 80 + 30 * G.floor,
  someoneUp = () => [...G.allies.values()].some((a) => !a.down);
function rise() {
  P.down = false;
  P.curse = Math.min(3, P.curse + 1);
  recalc();
  P.hp = Math.round(S.hp * 0.5);
  P.st = S.st;
  P.mp = S.mp / 2;
  const s = G.F.start;
  P.x = s.x;
  P.z = s.z;
  P.y = 0;
  P.vx = P.vz = P.vy = 0;
  P.yaw = s.yaw;
  P.pitch = 0;
  P.inv = 2;
  GFX.flash = 0.4;
  GFX.fade = 0;
  sfx("altar");
  banner(
    "Vuelves de la tumba",
    "Maldición " +
      ROMAN(P.curse) +
      ": menos vida y menos daño hasta que caiga un jefe",
  );
  save();
}
function findAct() {
  if (!P || P.down) return null;
  {
    const l = liftAct();
    if (l) return l;
  }
  for (const d of G.F.doors)
    if (
      bit(G.active, d.room) &&
      roomOf(P.x, P.z) !== d.room &&
      Math.hypot(P.x - d.x, P.z - d.z) < 2
    )
      return { k: "cross", d, t: "Colarte bajo la reja para ayudar" };
  const st = G.F._st;
  if (st && Math.hypot(P.x - st.x, P.z - st.z) < 2.4)
    return { k: "estatua", t: "Ofrecer ceniza a la estatua" };
  const r = G.F.rooms[0];
  if ((!G.hz || G.hz.s !== 1) && Math.hypot(P.x - r.x, P.z - r.z) < 3.4) {
    return {
      k: "altar",
      t:
        P.altar === G.floor
          ? "Ofrecer ceniza en el altar"
          : "Rezar ante el altar",
    };
  }
  const sr = G.F.rooms[roomOf(P.x, P.z)];
  if (sr && sr.kind === "shop" && Math.hypot(P.x - sr.x, P.z - sr.z) < 3.3)
    return { k: "shop", t: sr.vend ? "Comprar al huesero" : "Comprar al mercader" };
  for (const c of level.chests)
    if (!c.open && Math.hypot(P.x - c.x, P.z - c.z) < 2.3)
      return {
        k: "chest",
        c,
        t:
          G.F.rooms[c.id] && G.F.rooms[c.id].kind === "boss"
            ? "Abrir el cofre del jefe: ceniza, un arma y equipo"
            : G.F.rooms[c.id] && G.F.rooms[c.id].kind === "elite"
              ? "Abrir el cofre de la élite: ceniza, un arma y equipo"
              : "Abrir el cofre: ceniza y un premio a elegir",
      };
  const e = G.F.rooms[G.F.exit];
  if (
    !G.endT &&
    bit(G.cleared, G.F.exit) &&
    Math.hypot(P.x - e.x, P.z - e.z) < 2.6
  )
    return {
      k: "down",
      t:
        P.rdy === G.floor && Net.on && G.allies.size
          ? "Mantén pulsado para dejar de estar listo"
          : "Mantén pulsado para bajar a la planta " + (G.floor + 1),
    };
  return null;
}
function interact() {
  const a = G.act;
  if (!a) return;
  if (a.k === "lift" || a.k === "shut") return; // se levanta manteniendo pulsado (tickLift)
  if (a.k === "cross") {
    P.x = a.d.x - a.d.dx * 1.8;
    P.z = a.d.z - a.d.dy * 1.8;
    sfx("gate");
    return;
  }
  if (a.k === "estatua") {
    sfx("altar");
    altarCards();
    return;
  }
  if (a.k === "altar") {
    if (P.altar !== G.floor) {
      P.altar = G.floor;
      P.hp = S.hp;
      P.flasks = Math.max(P.flasks, S.fl);
      P.mp = S.mp;
      sfx("altar");
      GFX.flash = 0.2;
      msg("Punto de control: si caes, despertarás aquí", "#f0b04a");
      save();
    }
    altarCards();
  }
  if (a.k === "shop") shopCards();
  if (a.k === "chest") {
    logSum("cofres", 1, true);
    a.c.open = true;
    P.opened.push(a.c.id);
    sfx("chest");
    burst(a.c.x, 0.8, a.c.z, 40, 0xffc46a, 3, 0.16, 1, -1);
    lootCards(a.c);
  }
  /* bajar: se hace manteniendo pulsado Usar 3 segundos (tickDescHold) */
}
const clsW = () => Object.keys(WP).filter((b) => WP[b].c === P.cls);
function rollW(best, rnd = Math.random) {
  const f = G.floor,
    b = clsW(),
    q = rnd() + Math.min(0.16, f * 0.012) + (best ? 0.3 : 0),
    r = q > 1.22 && f > 4 ? 3 : q > 0.95 ? 2 : q > 0.55 ? 1 : 0,
    a = Object.keys(AFX)
      .map((k) => [rnd(), k])
      .sort((a, b) => a[0] - b[0])
      .map((q) => q[1])
      .slice(0, Math.min(2, r)),
    k = b[(rnd() * b.length) | 0],
    lv = Math.max(
      1,
      Math.round(f * 0.85),
      Math.ceil((P.lv || 1) * 0.6),
      ...P.w.map((w) => w.lvl || 1),
    );
  return mkW(k, r, lv, WP[k].heal ? [] : a);
} /* las armas nuevas siguen el progreso del personaje y no quedan por debajo de lo que ya lleva */
const wDesc = (w) =>
  WP[w.b].heal
    ? "Cura, sin daño, " +
      WP[w.b].mana.toString().replace(".", ",") +
      " de maná" +
      (WP[w.b].e ? ". " + WP[w.b].e : "")
    : Math.round(wDmg(w)) +
      (WP[w.b].n5 || WP[w.b].fan ? " × " + (WP[w.b].n5 || WP[w.b].fan) : "") +
      " de daño, " +
      (WP[w.b].mana ? WP[w.b].mana + " de maná" : WP[w.b].st + " de aguante") +
      (WP[w.b].e ? ". " + WP[w.b].e : "") +
      (w.a.length ? " · " + w.a.map((a) => AFX[a].d).join(" · ") : "");
// las armas son raras: solo los jefes las aseguran
const WCH = { boss: 1, elite: 1, exit: 0.12, chest: 0.25 };
// Armas: la primera es la principal y la segunda la secundaria. Antes de soltar una, se elige cuál y se confirma.
const SLOT = ["principal", "secundaria"];
function weaponCard(best, note = "", w = rollW(best)) {
  const v = Math.round(18 + 8 * G.floor * RAR[w.r].m);
  swapPick(w, {
    note,
    back: {
      i: "fundir",
      n: "Fundirla",
      d: "No te la quedas: la rompes y te da +" + v + " de ceniza",
      f: () => {
        P.ash += v;
        sfx("pick");
        closeCards();
        save();
      },
    },
  });
}
// paso 1: qué arma quieres sustituir (o la otra salida: fundir, no comprar...)
function swapPick(w, o) {
  showCards({
    hi: "w_" + w.b,
    title: wName(w),
    shop: o.shop,
    sub: o.note || "",
    weapon: {
      i: "w_" + w.b,
      c: RAR[w.r].c,
      label: "Arma del cofre",
      rarity: RAR[w.r].n,
      d: wDesc(w),
    },
    question: "¿Qué arma sueltas para quedártela?",
    col: RAR[w.r].c,
    o: [
      ...[0, 1].map((i) => ({
        i: "w_" + P.w[i].b,
        ic: RAR[P.w[i].r].c,
        n: "Soltar " + wName(P.w[i]),
        d:
          (i === P.cur
            ? "La que llevas en la mano"
            : "La que llevas a la espalda") +
          ". " +
          wDesc(P.w[i]),
        f: () => swapSure(w, i, o),
      })),
      o.back,
    ],
  });
}
// paso 2: aviso claro y confirmación
// al cambiar un arma, la que sueltas se funde y da ceniza (misma cuenta que al fundir una del cofre)
function meltAsh(w) {
  return Math.round(18 + 8 * G.floor * RAR[w.r].m);
}
function swapSure(w, i, o) {
  showCards({
    hi: "w_" + w.b,
    title: "¿Soltar " + wName(P.w[i]) + "?",
    shop: o.shop,
    sub:
      "Vas a soltar " +
      wName(P.w[i]) +
      " y en su lugar llevarás " +
      wName(w) +
      ". El arma que sueltas se funde y te da +" + meltAsh(P.w[i]) + " de ceniza." +
      (o.cost ? " Cuesta " + o.cost + " de ceniza." : ""),
    col: "#ffb08a",
    o: [
      {
        i: "w_" + w.b,
        ic: RAR[w.r].c,
        n: "Sí, cambiar",
        d: "Te quedas con " + wName(w),
        f: () => {
          if (o.pay && !o.pay()) {
            sfx("no");
            return;
          }
          const ma = meltAsh(P.w[i]);
          P.ash += ma;
          msg("Arma antigua fundida: +" + ma + " de ceniza", "#ffd27a");
          P.w[i] = w;
          P.cur = i;
          P.swap = 0.3;
          sfx("pick");
          msg("Nueva arma: " + wName(w), RAR[w.r].c);
          save();
          if (o.done) o.done();
          else closeCards();
        },
      },
      {
        i: "swap",
        n: "No, volver",
        d: "Elegir otra opción",
        f: () => swapPick(w, o),
      },
    ],
  });
}
function lootCards(c) {
  const kind = G.F.rooms[c.id].kind,
    ash = Math.round((14 + 5 * G.floor) * DIFS[G.dif].r);
  P.ash += ash;
  G.floats.push({
    x: c.x,
    y: 1.4,
    z: c.z,
    t: 0,
    s: "+" + ash + " de ceniza",
    c: "#ffd27a",
    b: 0,
  });
  // jefe y élite: arma y además una pieza de equipo (una carta detrás de otra)
  if (kind === "boss" || kind === "elite") {
    G.cardQ = [
      () =>
        eqCard(
          rollEq(kind === "boss"),
          kind === "boss" ? "Del cofre del jefe. " : "Del cofre de la élite. ",
        ),
    ];
    weaponCard(
      kind === "boss",
      (kind === "boss" ? "Cofre del jefe" : "Cofre de la élite") +
        ". Ceniza ganada en el cofre: +" +
        ash +
        " de ceniza. Luego viene una pieza de equipo. ",
    );
    return;
  }
  if (Math.random() < (WCH[kind] || 0)) {
    weaponCard(false, "Ceniza ganada en el cofre: +" + ash + " de ceniza. ");
    return;
  }
  // cofre normal: tres premios a elegir de una lista variada
  const a2 = Math.round(26 + 9 * G.floor),
    x = Math.round(xpNeed(P.lv) * 0.35),
    w = P.w[P.cur],
    it = rollEq(),
    bh = 4 + G.floor * 2,
    pool = [
      {
        p: 3,
        o: {
          i: EQT[eqSlot(it)],
          ic: RAR[it.r].c,
          n: eqName(it),
          d: "Equipo (" + RAR[it.r].n + "): " + eqDesc(it),
          f: () => eqCard(it, "Del cofre. "),
        },
      },
      {
        p: 1.4,
        o: {
          i: "w_" + w.b,
          tc: "#ff8a6a",
          n: "Templar " + WP[w.b].n.toLowerCase(),
          d:
            "El arma de tu mano sube a +" +
            w.lvl +
            (WP[w.b].heal
              ? ": curación " +
                Math.round(healFr(w) * 100) +
                " % → " +
                Math.round(healFr({ ...w, lvl: w.lvl + 1 }) * 100) +
                " %"
              : ": daño " +
                Math.round(wDmg(w)) +
                " → " +
                Math.round(wDmg({ ...w, lvl: w.lvl + 1 }))),
          f: () => {
            w.lvl++;
            recalc();
            sfx("altar");
            closeCards();
            save();
          },
        },
      },
      {
        p: boonPool().length ? 0.55 : 0,
        o: {
          i: "don",
          tc: "#ffd27a",
          n: "Un don",
          d: "Eliges una mejora nueva, como al subir de nivel",
          f: () => {
            P.lvQ++;
            sfx("level");
            closeCards();
            save();
          },
        },
      },
      {
        p: 1,
        o: {
          i: "cura",
          tc: "#8dffb0",
          n: "Agua bendita",
          d:
            "Te cura toda la vida" + (P && CLS[P.cls].nomp ? "" : " y el maná"),
          f: () => {
            P.hp = S.hp;
            P.mp = S.mp;
            healFx(P.x, P.y, P.z);
            sfx("heal");
            closeCards();
            save();
          },
        },
      },
      {
        p: 1,
        o: {
          i: "frasco",
          tc: "#ff7a8a",
          n: "Un frasco",
          d: "Cura el 40 % de tu vida. Llevas " + P.flasks,
          f: () => {
            P.flasks++;
            sfx("flask");
            closeCards();
            save();
          },
        },
      },
      {
        p: 0.35,
        o: {
          i: "frasco",
          tc: "#ff7a8a",
          n: "Dos frascos",
          d: "Llevas " + P.flasks + ", tendrás " + (P.flasks + 2),
          f: () => {
            P.flasks += 2;
            sfx("flask");
            closeCards();
            save();
          },
        },
      },
      {
        p: 1,
        o: {
          i: "ceniza",
          tc: "#ffd27a",
          n: "Más ceniza",
          d: "+" + a2 + ". Se gasta en el altar y en el mercader",
          f: () => {
            P.ash += a2;
            sfx("coins");
            closeCards();
            save();
          },
        },
      },
      {
        p: 1,
        o: {
          i: "hueso",
          tc: "#d8b8ff",
          n: "Un hueso de santo",
          d:
            "+" +
            x +
            " de experiencia (te faltan " +
            Math.max(0, Math.round(xpNeed(P.lv) - P.xp)) +
            " para subir)",
          f: () => {
            closeCards();
            gainXp(x);
            save();
          },
        },
      },
      {
        p: 0.5,
        o: {
          i: "alma",
          tc: "#e8dcc0",
          n: "Reliquia de huesos",
          d:
            "+" +
            bh +
            " huesos para las reliquias del menú: se quedan aunque pierdas",
          f: () => {
            meta.bones += bh;
            store.set("meta", meta);
            sfx("bone");
            closeCards();
            save();
          },
        },
      },
    ],
    pick = [];
  const left = pool.filter((q) => q.p > 0);
  while (pick.length < 3 && left.length) {
    let t = Math.random() * left.reduce((s, q) => s + q.p, 0),
      k = 0;
    while ((t -= left[k].p) > 0) k++;
    pick.push(left.splice(k, 1)[0].o);
  }
  showCards({
    hi: "baul",
    title: "Cofre",
    sub:
      "Ceniza ganada en el cofre: +" +
      ash +
      " de ceniza. Elige además un premio:",
    o: pick,
  });
}
function altarCards() {
  const w = P.w[P.cur],
    c1 = 35 + 24 * w.lvl,
    c2 = 35 + 9 * G.floor,
    c3 = 160 + 35 * G.floor,
    c4 = 500 + 120 * G.floor,
    can = G.lives < 3 + (meta.up.cirio || 0) && isHost() && !G.cirioB,
    buy = (c, f) => () => {
      if (P.ash < c) {
        sfx("no");
        return;
      }
      P.ash -= c;
      f();
      sfx("altar");
      save();
      altarCards();
    };
  showCards({
    altar: true,
    title: "Altar de la vigilia",
    sub: "Tienes " + P.ash + " de ceniza",
    o: [
      {
        i: "w_" + w.b,
        tc: "#ff8a6a",
        n: "Templar " + WP[w.b].n.toLowerCase(),
        d:
          c1 +
          " de ceniza · " +
          (WP[w.b].heal
            ? "curación " +
              Math.round(healFr(w) * 100) +
              " % → " +
              Math.round(healFr({ ...w, lvl: w.lvl + 1 }) * 100) +
              " %"
            : "daño " +
              Math.round(wDmg(w)) +
              " → " +
              Math.round(wDmg({ ...w, lvl: w.lvl + 1 }))),
        x: P.ash < c1,
        f: buy(c1, () => {
          w.lvl++;
        }),
      },
      {
        i: "frasco",
        tc: "#ff7a8a",
        n: "Llenar un frasco",
        d: c2 + " de ceniza · llevas " + P.flasks,
        x: P.ash < c2,
        f: buy(c2, () => {
          P.flasks++;
        }),
      },
      {
        i: "don",
        tc: "#ffd27a",
        n: "Recibir un don",
        d: c3 + " de ceniza · eliges una mejora nueva",
        x: P.ash < c3,
        f: buy(c3, () => {
          P.lvQ++;
        }),
      },
      ...(can
        ? [
            {
              i: "cirio",
              tc: "#ffe9a8",
              n: "Encender un cirio",
              d: c4 + " de ceniza · una vida más. Solo una vez por partida",
              x: P.ash < c4,
              f: buy(c4, () => {
                G.lives++;
                G.cirioB = 1;
              }),
            },
          ]
        : []),
    ],
  });
}
const BNEED = {
  t_parry: ["espada"],
  t_muro: ["espada"],
  h_radio: ["fuego", "baculo"],
  h_doble: ["fuego", "hielo", "baculo"],
  h_cadena: ["rayo"],
  h_luz: ["luz"],
  c_salva: ["ballesta", "cuchillos", "jabalinas", "disco"],
  c_perf: ["ballesta", "cuchillos", "jabalinas"],
  b_salva: ["arrojadiza"],
  n_alma: ["calaveras", "grimorio", "hueso", "colonia"],
  n_perf: ["calaveras", "grimorio", "hueso"],
  n_drena: ["drenar", "guadana"],
};
function boonPool() {
  const ok = (k) => (P.boons[k] || 0) < BOONS[k].mx,
    has = (b) => P.w.some((w) => w.b === b);
  return Object.keys(BOONS)
    .filter(
      (k) =>
        ok(k) &&
        (BOONS[k].c === P.cls || BOONS[k].c === -1) &&
        !(BNEED[k] && !BNEED[k].some(has)),
    )
    .sort(() => Math.random() - 0.5);
}
// color de cada tipo de don
const GCOL = {
  Defensa: "#9fb8d8",
  Ritmo: "#ffd27a",
  Ataque: "#ff8a6a",
  Guardia: "#c8b890",
  Recursos: "#7fe8a8",
  Habilidad: "#e0a0f4",
  Críticos: "#ff6a8a",
  Disparo: "#d8e8a0",
  Esquiva: "#9fdcf0",
  Fuego: "#ff9a50",
  Hielo: "#9fe8ff",
  Rayo: "#a8c8ff",
  Luz: "#8dffb0",
  Furia: "#ff6a40",
  Vida: "#ff7a8a",
  Maldiciones: "#c89aff",
  Suerte: "#b8f070",
};
// resumen corto de un arma: datos, qué hace (una frase) y su clic derecho
function wShort(w) {
  const d = WP[w.b],
    e = (d.e || "")
      .replace(/\.? ?(Clic derecho:|Con el botón secundario).*$/, "")
      .split(/(?<=\.) /)[0]
      .replace(/\.$/, "");
  return (
    (d.heal ? "Cura, sin daño" : Math.round(wDmg(w)) + " de daño") +
    ", " +
    (d.mana
      ? String(d.mana).replace(".", ",") + " de maná"
      : d.st + " de aguante") +
    " · " +
    e +
    " · Clic derecho: " +
    altDescW(w.b) +
    (w.a.length ? " · " + w.a.map((k) => AFX[k].d).join(" · ") : "")
  );
}
function boonCards(skip = []) {
  const tok = G.floor + ":" + P.lv + ":" + P.lvQ,
    pool = boonPool(),
    fresh = pool.filter((k) => !skip.includes(k)),
    all = fresh.length > 2 ? fresh : pool,
    own = all.filter((k) => BOONS[k].c === P.cls),
    com = all.filter((k) => BOONS[k].c === -1),
    R = own.slice(0, 2);
  if (com.length && (own.length < 3 || Math.random() < 0.6)) R.push(com[0]);
  else if (own[2]) R.push(own[2]);
  while (R.length < 3) {
    const k = all.find((k) => !R.includes(k));
    if (!k) break;
    R.push(k);
  }
  if (!R.length) {
    P.lvQ = 0;
    P.ash += 60;
    return;
  }
  if (
    G.offer &&
    G.offer.tok === tok &&
    G.offer.R.every((k) => pool.includes(k))
  )
    R.splice(0, 9, ...G.offer.R);
  G.offer = { tok, R: R.slice() };
  showCards({
    boon: true,
    re: rrLeft(),
    title: "Elige un don",
    sub:
      CLS[P.cls].n +
      ", nivel " +
      P.lv +
      (P.lvQ > 1 ? " · te quedan " + P.lvQ + " por elegir" : ""),
    o: R.map((k) => {
      const b = BOONS[k],
        n = P.boons[k] || 0;
      return {
        i: k,
        tc: GCOL[b.g],
        g: b.g + (b.c < 0 ? " · para todos" : " · " + CLS[b.c].n),
        n: b.n,
        d: b.d,
        v:
          "Nivel " +
          (n + 1) +
          " de " +
          b.mx +
          (n ? ": " + b.v(n) + " → " + b.v(n + 1) : ": " + b.v(1)),
        f: () => {
          P.boons[k] = n + 1;
          P.lvQ--;
          G.offer = null;
          recalc();
          if (k === "vigor") P.hp = Math.min(S.hp, P.hp + 20);
          sfx("level");
          closeCards();
          save();
        },
      };
    }),
  });
}
// texto de las cartas: una idea por línea y las cifras con su color (daño rojo, aguante verde, maná azul, ceniza dorada...)
function richD(d, tag = "span") {
  const box = el(tag, "rd");
  if (!d) return box;
  const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
  const paint = (s) =>
    esc(s)
      .replace(/(\d+(?: × \d+)? de daño)/g, '<b class="c-dm">$1</b>')
      .replace(/(\d+ de aguante)/g, '<b class="c-st">$1</b>')
      .replace(/(\d+(?:[.,]\d+)? de maná)/g, '<b class="c-mp">$1</b>')
      .replace(/(\+?\d+ de ceniza)/g, '<b class="c-ash">$1</b>')
      .replace(/(\+\d+ de experiencia)/g, '<b class="c-xp">$1</b>')
      .replace(/([+-]\d+(?:[.,]\d+)? ?%[^,.·]*)/g, '<b class="c-up">$1</b>')
      .replace(
        /\b(común|raro|maldito|legendario)\b/g,
        (m) =>
          '<b style="color:' + RAR.find((r) => r.n === m).c + '">' + m + "</b>",
      )
      .replace(/(daño \d+ → \d+)/g, '<b class="c-dm">$1</b>');
  const parts =
    tag === "p"
      ? [d]
      : d
          .split(/ · |(?<=[.:!?])(?<!Clic derecho:) (?=[A-ZÁÉÍÓÚÑ¿¡+\d])/)
          .map((s) => s.trim())
          .filter(Boolean);
  box.innerHTML = parts
    .map(
      (s, i) =>
        '<span class="ln' + (i ? "" : " l0") + '">' + paint(s) + "</span>",
    )
    .join("");
  return box;
}
function showCards(c) {
  G.cards = c;
  const b = $("#cards");
  b.replaceChildren();
  const h = el("h3", "", c.title);
  if (c.hi) h.prepend(icon(c.hi));
  if (c.col) h.style.color = c.col;
  const row = el("div", "row" + (c.o.length > 3 ? " many" : ""));
  c.o.forEach((o, i) => {
    const q = el("button", "card" + (o.x ? " off" : "")),
      tc = o.tc || o.ic || c.col || "#d9b45f";
    q.style.setProperty("--tc", tc);
    q.append(el("kbd", "", i < 3 ? keyName(B["c" + (i + 1)]) : i + 1));
    if (o.i) {
      q.classList.add("wi");
      q.append(icon(o.i, tc));
    }
    if (o.g) q.append(el("i", "", o.g));
    q.append(el("b", "", o.n), richD(o.d));
    if (o.v) q.append(el("em", o.v === "Vendido" ? "sold" : "", o.v));
    q.onclick = () => pickCard(i);
    row.append(q);
  });
  b.append(h, richD(c.sub, "p"));
  if (c.weapon) {
    const wi = el("div", "weapon-info"),
      copy = el("div", "weapon-copy");
    wi.style.setProperty("--weapon-color", c.weapon.c);
    wi.append(icon(c.weapon.i, c.weapon.c));
    copy.append(
      el("b", "weapon-label", c.weapon.label + " · " + c.weapon.rarity),
      richD(c.weapon.d),
    );
    wi.append(copy);
    b.append(wi);
  }
  if (c.question) {
    const q = el("div", "weapon-question");
    q.append(icon("swap", c.col), el("span", "", c.question));
    b.append(q);
  }
  b.append(row);
  if (c.re !== undefined) {
    const q = el("button", "re");
    q.append(
      el("kbd", "", keyName(B.reroll)),
      icon("dado"),
      c.re
        ? "Cambiar las cartas (te " +
            (c.re > 1 ? "quedan " + c.re : "queda 1") +
            " en esta planta)"
        : "Sin más cambios en esta planta",
    );
    q.disabled = !c.re;
    q.onclick = reroll;
    b.append(q);
  }
  if (c.shop) {
    // cerrar la tienda con Usar (la misma tecla con la que se abre)
    const q = el("button", "re hide");
    q.append(el("kbd", "", keyName(B.use)), "Cerrar la tienda");
    q.onclick = () => {
      closeCards();
      sfx("flip");
    };
    b.append(q);
  }
  if (!c.altar && !c.shop) {
    const q = el("button", "re hide");
    q.append(
      el("kbd", "", keyName(B.cards)),
      "Ocultar para mirar tu equipo; vuelve con " +
        (document.body.classList.contains("touch")
          ? "el botón Cartas"
          : keyName(B.cards)),
    );
    q.onclick = toggleCards;
    b.append(q);
  }
  b.hidden = false;
}
// ocultar las cartas para mirar estadísticas o armas, y volver a sacarlas igual que estaban
function toggleCards() {
  if (G.cards && !G.cards.altar && !G.cards.shop) {
    G.hidC = G.cards;
    G.cards = null;
    $("#cards").hidden = true;
    sfx("flip");
  } else if (!G.cards && G.hidC) {
    const c = G.hidC;
    G.hidC = null;
    showCards(c);
    sfx("flip");
  }
}
// cerrar con Usar lo que esté abierto (menos la pausa): guía, estadísticas, mapa grande y cartas
function closeByUse() {
  if (G.menu === "guia") {
    closeGuide();
    return true;
  }
  if (G.mode !== "play" || G.menu) return false;
  if (G.info) {
    toggleInfo();
    return true;
  }
  if (G.cards) {
    if (G.cards.altar || G.cards.shop || G.evOpen) {
      G.evOpen = false;
      closeCards();
      sfx("flip");
    } else toggleCards(); // cofre o dones: se ocultan, y vuelven con su tecla
    return true;
  }
  if (G.bigMap) {
    toggleMap();
    return true;
  }
  return false;
}
function closeCards() {
  G.cards = null;
  $("#cards").hidden = true;
  if (G.cardQ && G.cardQ.length) {
    const f = G.cardQ.shift();
    setTimeout(() => {
      if (!G.cards && G.mode === "play") f();
    }, 250);
  }
} /* G.cardQ: cartas que vienen después (equipo tras el arma) */
function pickCard(i) {
  if (G.cards && G.cards.o[i]) G.cards.o[i].f();
}
function tickInteract(dt) {
  G.act = findAct();
  tickDownLogic(dt);
  tickLift(dt);
  tickDescHold(dt);
  tickLogros(dt);
  const combat = lockedRoom() >= 0 || (!!G.hz && (G.hz.s === 1 || G.gemFly));
  $("#cards").classList.toggle("dim", combat && !!G.cards);
  if (
    G.cards &&
    ((G.cards.altar &&
      (!G.act || (G.act.k !== "altar" && G.act.k !== "estatua"))) ||
      (G.cards.shop && (!G.act || G.act.k !== "shop")))
  )
    closeCards();
  if (
    !G.cards &&
    !G.hidC &&
    G.menu !== "end" &&
    P.lvQ > 0 &&
    !combat &&
    !P.down &&
    !(G.act && (G.act.k === "altar" || G.act.k === "estatua") && G.actHold)
  )
    boonCards();
}

// ---------- red: enviar y aplicar
Net.onEv = (from, t, a) => {
  if (G.mode !== "play") return;
  const A = a.map((v) => (typeof v === "string" ? v : num(v, -1e5, 1e5))),
    host = from === Net.hostId(),
    near = Math.hypot((A[1] || 0) - P.x, (A[3] || 0) - P.z);
  const same = +(Net.peers.get(from) || { p: {} }).p.fl === G.floor;
  if (t === "h" && isHost() && same) {
    const e = G.en.get(A[0]);
    if (e) {
      hitFx(e, Math.sign(A[2]) * 0.7, Math.sign(A[3]) * 0.7);
      hostHit(
        A[0],
        clamp(A[1], 0, 1e5),
        clamp(A[2], -20, 20),
        clamp(A[3], -20, 20),
        A[4] | 0,
      );
    }
  } else if (t === "pj" && PK[A[0]] && same) {
    const b = WP[A[0]] || {};
    addProj({
      own: "them",
      from,
      k: A[0],
      x: A[1],
      y: A[2],
      z: A[3],
      vx: clamp(A[4], -50, 50),
      vy: clamp(A[5], -50, 50),
      vz: clamp(A[6], -50, 50),
      pr: b.pr || 0.5,
      pierce: b.pierce || 0,
      splash: b.splash || 0,
      life: A[0] === "onda" ? 0.7 : 2.2,
      hit: new Set(),
    });
    const pr = G.projs[G.projs.length - 1];
    if (pr) pr.hom = b.hom;
    sfx(b.snd || "swing", near + 4);
  } else if (t === "bp" && same) onFase(A[0] | 0, A[1] | 0);
  else if (t === "bw" && same) bossWave(A[0] | 0);
  else if (t === "tr" && same) fireTrap(A[0] | 0, false);
  else if (t === "nv" && same)
    ringFx(A[0], A[1], clamp(A[2] || 5, 1, 9), NVC[A[3] | 0] || NVC[0]);
  else if (t === "ry" && same && RAYK[A[0]]) {
    const k = RAYK[A[0]],
      q = A.slice(1, 7);
    if (q.length === 6) {
      beam(
        k,
        q.slice(0, 3),
        q.slice(3),
        k === "drenar" || k === "luz" ? 0.32 : 0.22,
      );
      burst(q[3], q[4], q[5], 6, RAYC[k], 2, 0.12, 0.3);
      if (k !== "drenar")
        sfx(
          k === "luz" ? "heal" : "zap",
          Math.hypot(q[0] - P.x, q[2] - P.z) + 3,
        );
    }
  } else if (t === "hl" && same && a[0] === Net.me && !P.down) {
    P.hp = Math.min(S.hp, P.hp + (S.hp * clamp(A[1], 0, 200)) / 1000);
    GFX.heal = 0.5;
    healFx(P.x, P.y, P.z);
    sfx("heal");
    const w = G.allies.get(from);
    if (w && !(G.healM > G.time)) {
      G.healM = G.time + 4;
      msg(w.name + " te cura", "#6dff8a");
    }
  } else if (t === "ab" && same) {
    const w = G.allies.get(from);
    if (A[0] === 6 || A[0] === 8) {
      if (w) {
        w.spin = 0.5;
        swoosh(
          A[1],
          1.1,
          A[2],
          w.yaw,
          3.4,
          A[0] === 8 ? 0xb070ff : 0xbcd4ff,
          SPIN_T,
        );
        fxSpin(
          A[1],
          1.1,
          A[2],
          3.4,
          A[0] === 8 ? 0xb070ff : 0xbcd4ff,
          A[0] === 8 ? LEAP_T * 0.72 : SPIN_T,
        );
      }
      sfx("heavy", Math.hypot(A[1] - P.x, A[2] - P.z) + 3);
    } else if (A[0] === 9) {
      fxSlam(A[1], A[2], 5, 0xb070ff);
      ringFx(A[1], A[2], 5, NVC[2]);
      burst(A[1], 0.1, A[2], 24, 0x8a7a60, 5, 0.13, 0.8, 9, 1);
      sfx("slam", Math.hypot(A[1] - P.x, A[2] - P.z));
    } else allyAbility(A[0] | 0, A[1], A[2]);
  } else if (t === "fp" && host && PK[A[0]])
    foeProj(
      A[0],
      A[1],
      A[2],
      A[3],
      clamp(A[4], -30, 30),
      clamp(A[5], -30, 30),
      clamp(A[6], -30, 30),
      clamp(A[7], 0, 1e4),
    );
  else if (t === "ar" && host)
    addArea(
      A[0],
      A[1],
      clamp(A[2], 0.5, 6),
      clamp(A[3], 0.3, 4),
      clamp(A[4], 0, 1e4),
    );
  else if (t === "d" && host)
    onDead(A[0], A[1] | 0, A[2], A[3], clamp(A[4] | 0, 0, 4));
  else if (t === "up" && same && a[0] === Net.me && P.down && !P.gone)
    comeBack(ASH_LIFT, true);
  else if (t === "dn" && isHost() && A[0] === G.floor) hostDescend();
};
function applyWorld(first) {
  const h = Net.peers.get(Net.hostId()),
    w = h && h.p.w;
  if (!w || typeof w !== "object") return false;
  G.dif = num(w.df, 0, DIFS.length - 1) | 0;
  const f = num(w.f, 1, 9999, 1) | 0,
    seed = num(w.r, 0, 4294967295, 1) >>> 0;
  const hz = Array.isArray(w.hz);
  if (first || seed !== G.seed || hz !== !!G.hz || (!hz && f !== G.floor)) {
    const nw = seed === G.seed;
    G.seed = seed;
    G.cleared = 0;
    G.hz = hz ? hzNew(num(w.hz[0], 1, HZ_N, 1) | 0) : null;
    if (hz) hzSync(w.hz);
    enterFloor(f, true);
    if (!first && nw) {
      sfx("portal");
    }
    G.wn = num(w.wn, 0, 1e6);
    first = true;
  }
  const c = num(w.c, 0, 2 ** 20),
    a = num(w.a, 0, 2 ** 20);
  for (const r of G.F.rooms) {
    if (bit(c, r.id) && !bit(G.cleared, r.id)) {
      G.cleared += 2 ** r.id;
      if (first) rewardChest(r.id);
      else onCleared(r.id);
    }
    if (bit(a, r.id) && !bit(G.active, r.id)) gateFx(r.id);
  }
  G.active = a;
  G.lives = num(w.l, 0, 9);
  if (hz) {
    G.floor = f;
    hzSync(w.hz);
  }
  if (Array.isArray(w.e))
    for (const q of w.e.slice(0, 60)) {
      if (!Array.isArray(q)) continue;
      const id = num(q[0], 0, 1e9),
        t = num(q[1], 0, ET.length - 1) | 0;
      let e = G.en.get(id);
      if (!e) {
        if (G.deadIds && G.deadIds.has(id)) continue;
        e = mkEnemy(
          id,
          t,
          num(q[2], 0, 1e5) / 100,
          num(q[3], 0, 1e5) / 100,
          q[7],
          num(q[9], 1, 9999, 1),
        );
        G.nid = Math.max(G.nid, id + 100);
        onSt(e);
      }
      e.seen = G.time;
      e.tx = num(q[2], 0, 1e5) / 100;
      e.tz = num(q[3], 0, 1e5) / 100;
      e.ty = num(q[4], -1e4, 1e4) / 100;
      e.f = num(q[5], 0, 1000) / 1000;
      e.hp = e.max * e.f;
      const s = num(q[6], 0, 8) | 0;
      if (s !== e.st) {
        e.yaw = e.ty;
        e.st = s;
        e.stT = 0;
        e.done = false;
        onSt(e);
      }
      const fx = q[8] | 0;
      e.burn = fx & 1 ? 1 : 0;
      e.slow = fx & 2 ? 1 : 0;
      e.room = roomOf(e.tx, e.tz);
    }
  for (const e of [...G.en.values()]) if (G.time - e.seen > 0.5) removeEnemy(e);
  const wn = num(w.wn, 0, 1e6);
  if (wn !== G.wn) {
    G.wn = wn;
    onWipe();
  }
  return true;
}
function netSend(dt) {
  if (!Net.on) return;
  Net.t += dt;
  if (Net.t < 0.066) return;
  Net.t = 0;
  const r = (v) => Math.round(v * 100) / 100,
    st = {
      ...charState(),
      fl: G.floor,
      p: [r(P.x), r(P.y + (P.gy || 0)), r(P.z), r(P.yaw % TAU), r(P.pitch)],
      an: P.an,
      bl: P.block ? 1 : 0,
      sm: P.sombra > 0 ? 1 : 0,
    };
  if (isHost())
    st.w = {
      r: G.seed,
      f: G.floor,
      c: G.cleared,
      a: G.active,
      l: G.lives,
      wn: G.wn,
      df: G.dif,
      sc: absent(),
      hz: G.hz ? [G.hz.w, G.hz.s, Math.round(G.hz.t * 10) / 10, G.hz.left] : 0,
      e: [...G.en.values()]
        .slice(0, 45)
        .map((e) => [
          e.id,
          e.t,
          Math.round(e.x * 100),
          Math.round(e.z * 100),
          Math.round((e.yaw % TAU) * 100),
          Math.max(1, Math.round(e.f * 1000)),
          e.st,
          e.elite,
          (e.burn > 0 ? 1 : 0) | (e.slow > 0 ? 2 : 0),
          e.lv,
        ]),
    };
  Net.send(st);
}
const own = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
function readGear(p) {
  const w = (Array.isArray(p.wp) ? p.wp : [])
      .slice(0, 2)
      .map((q) => (Array.isArray(q) ? [oldW(q[0], +p.k), ...q.slice(1)] : q))
      .filter((q) => Array.isArray(q) && own(WP, q[0]))
      .map((q) =>
        mkW(
          q[0],
          num(q[1], 0, 3) | 0,
          num(q[2], 1, 999, 1) | 0,
          (Array.isArray(q[3]) ? q[3] : [])
            .filter((a) => own(AFX, a))
            .slice(0, 2),
        ),
      ),
    bo = {};
  if (p.bo && typeof p.bo === "object")
    for (const k in p.bo)
      if (own(BOONS, k)) bo[k] = num(p.bo[k], 1, BOONS[k].mx, 1) | 0;
  return { w, bo, cur: p.cu ? 1 : 0 };
}
function dressAlly(a, p) {
  a.eq = p.eq;
  const s = JSON.stringify([p.wp, p.cu]);
  if (s === a.gs) return;
  a.gs = s;
  a.gear = readGear(p);
  dress(a.m, a.gear.w, a.gear.cur);
}
function tickAllies(dt) {
  const ids = new Set();
  for (const q of Net.peers.values()) {
    const p = q.p;
    if (!(+p.j > 0) || !Array.isArray(p.p) || +p.fl !== G.floor) continue;
    ids.add(q.id);
    let a = G.allies.get(q.id);
    const k = num(p.k, 0, CLS.length - 1) | 0;
    if (!a || a.k !== k || a.lk !== lookKey(p.lk)) {
      if (a) freeModel(a.m);
      const m = spawnModel("aliado" + k);
      applyLook(m, p.lk);
      scene.add(m.g);
      a = {
        lk: lookKey(p.lk),
        m,
        x: num(p.p[0], 0, 9999),
        y: 0,
        z: num(p.p[2], 0, 9999),
        yaw: 0,
        ph: 0,
        an: p.an,
        at: 0,
        name: String(p.n || "Alguien").slice(0, 16),
        k,
      };
      G.allies.set(q.id, a);
      if (!G.known.has(q.id)) {
        G.known.add(q.id);
        msg(a.name + " se une a la vigilia");
        sfx("altar");
      }
    }
    a.name = String(p.n || "Alguien").slice(0, 16);
    a.hp = num(p.hp, 0, 1);
    a.lv = num(p.lv, 1, 999, 1) | 0;
    a.down = !!p.dn;
    a.gone = +p.dn === 2;
    a.oc = num(p.oc, 0, 99, 0) | 0;
    {
      const o = p.sm ? 0.22 : 1;
      if (a.m.mat.opacity !== o) {
        a.m.mat.transparent = o < 1;
        a.m.mat.opacity = o;
        a.m.mat.needsUpdate = true;
      }
    }
    a.spin = Math.max(0, (a.spin || 0) - dt);
    dressAlly(a, p);
    a.bo = p.bo;
    const s = 1 - Math.exp(-dt * 14),
      tx = num(p.p[0], 0, 9999),
      tz = num(p.p[2], 0, 9999),
      ox = a.x,
      oz = a.z;
    if (Math.hypot(tx - a.x, tz - a.z) > 8) {
      a.x = tx;
      a.z = tz;
    }
    a.x = lerp(a.x, tx, s);
    a.y = lerp(a.y, num(p.p[1], -4, 9), s);
    a.z = lerp(a.z, tz, s);
    a.yaw += angDiff(num(p.p[3], -9, 9) + Math.PI, a.yaw) * s;
    const v = Math.hypot(a.x - ox, a.z - oz) / Math.max(dt, 0.001);
    a.ph += v * dt * 2.2;
    if (p.an !== a.an) {
      a.an = p.an;
      a.at = 0.42;
      sfx("swing", Math.hypot(a.x - P.x, a.z - P.z) + 8);
    }
    a.at = Math.max(0, a.at - dt);
    const hw = a.gear.w[a.gear.cur],
      K = a.m.skin;
    if (hw && isHand(hw.b) && !a.down && Math.random() < dt * 34) {
      const s = WP[hw.b].c === 2 && Math.random() < 0.5 ? -1 : 1;
      part(
        a.x + Math.cos(a.yaw) * -0.5 * s + Math.sin(a.yaw) * 0.35,
        a.y + 1.25,
        a.z + Math.sin(a.yaw) * 0.5 * s + Math.cos(a.yaw) * 0.35,
        0,
        0.9,
        0,
        WP[hw.b].hand,
        0.26,
        0.4,
      );
    }
    if (hw && hw.r && Math.random() < dt * 5 * hw.r)
      part(
        a.x + Math.sin(a.yaw) * 0.6 + (Math.random() - 0.5) * 0.5,
        a.y + 1 + Math.random() * 0.7,
        a.z + Math.cos(a.yaw) * 0.6 + (Math.random() - 0.5) * 0.5,
        0,
        0.4,
        0,
        RAR[hw.r].c,
        0.1,
        0.6,
      );
    // animación del compañero
    const ac = (hw && ATKC[hw.b]) || "chop",
      fwdV = (a.x - ox) * Math.sin(a.yaw) + (a.z - oz) * Math.cos(a.yaw),
      dur = clip(ac).T;
    K.t += dt * (v > 0.4 ? clamp(v / 5, 0.6, 1.8) : 1);
    a.dt = a.down ? (a.dt || 0) + dt : 0;
    let n = "stand",
      t = K.t,
      lp = true,
      mx = 1 - Math.exp(-dt * 12);
    if (a.down) {
      n = "fall";
      lp = false;
      t = a.dt;
    } else if (a.spin > 0) {
      n = "spin";
      lp = false;
      t = clip("spin").T * (0.25 + 0.55 * (1 - a.spin / 0.5));
      mx = Math.min(1, mx * 2.4);
    } else if (a.at > 0) {
      n = ac;
      lp = false;
      t = dur * (0.18 + 0.62 * (1 - a.at / 0.42));
      mx = Math.min(1, mx * 2.4);
    } else if (p.bl) n = "guard";
    else if (a.y > 0.25) n = "air";
    else if (v > 0.4) n = fwdV < -0.01 ? "back" : v > 2.6 ? "jog" : "walk";
    else if (hw && ac === "shoot") n = "aim";
    animate(K, n, t, lp, Math.min(1, mx));
    a.m.g.rotation.set(0, a.yaw, 0);
    a.m.g.position.set(a.x, a.y, a.z);
  }
  for (const [id, a] of G.allies)
    if (!ids.has(id)) {
      freeModel(a.m);
      G.allies.delete(id);
      if (!Net.peers.has(id)) {
        G.known.delete(id);
        msg(a.name + " se ha ido. Su personaje queda guardado");
        save();
      }
    }
}

// ---------- paso de simulación
function sim(dt) {
  G.time += dt;
  if (G.endT && G.time > G.endT) {
    G.endT = 0;
    if (G.floor === FINAL_FLOOR) showEnd();
  }
  tickPlayer(dt);
  if (isHost()) hostTick(dt);
  else applyWorld(false);
  if (G.mode !== "play") return;
  const h = isHost(),
    s = 1 - Math.exp(-dt * 13);
  for (const e of [...G.en.values()]) {
    if (!h) {
      e.x = lerp(e.x, e.tx, s);
      e.z = lerp(e.z, e.tz, s);
      e.yaw += angDiff(e.ty, e.yaw) * s;
    }
    tickEnemy(e, dt);
  }
  for (const b of G.bombs.filter((b) => G.time > b.at)) {
    G.bombs.splice(G.bombs.indexOf(b), 1);
    if (dist(b, P) < 2.6) hurt(15 * dmMul(threat()), b, true);
  }
  tickAreas();
  tickCorpses(dt);
  tickProjs(dt);
  tickRings(dt);
  tickOrbs(dt);
  tickAllies(dt);
  tickMagic(dt);
  tickSwoosh(dt);
  tickTraps(dt);
  hzTick(dt, G.time);
  if (G.mode !== "play") return;
  tickInteract(dt);
  netSend(dt);
  if (Net.err) {
    msg(Net.err + ". Sigues en solitario");
    Net.err = "";
  }
  G.trkT = (G.trkT || 0) + dt;
  if (G.trkT > 0.3) {
    G.trkT = 0;
    trackParty();
  }
  G.saveT = (G.saveT || 0) + dt;
  if (G.saveT > 8) {
    G.saveT = 0;
    save();
  }
  if (G.info) {
    G.infoT -= dt;
    if (G.infoT <= 0) {
      G.infoT = 0.5;
      drawInfo();
    }
  }
  const bossOn = G.boss && bit(G.active, G.F.exit);
  AU.boss = bossOn ? 1 : 0;
  AU.int = lerp(AU.int, G.active && lockedRoom() >= 0 ? 1 : 0, dt * 1.5);
}
let lightT = 0,
  heartT = 0;
function visuals(dt, time) {
  const L = level;
  if (!L) return;
  for (const g of L.gates) {
    const t = bit(G.active, g.room) || (g.d && doorShut(g.d)) ? 1 : 0;
    g.k += clamp(t - g.k, -dt * 1.6, dt * 3.2);
    g.m.position.y = (G.F.out ? -3.7 : 3.65) * (1 - g.k) ** 1.5;
  }
  if (L.sky) {
    L.sky.position.copy(camera.position);
    L.sky.material.uniforms.time.value = time;
  }
  for (const c of L.chests) {
    c.k = lerp(c.k, c.open ? 1 : 0, 1 - Math.exp(-dt * 5));
    c.lid.rotation.x = -c.k * 1.9;
    if (!c.open && Math.random() < dt * 5)
      part(
        c.x + (Math.random() - 0.5) * 1.2,
        0.35 + Math.random() * 0.6,
        c.z + (Math.random() - 0.5) * 0.8,
        0,
        0.5 + Math.random() * 0.4,
        0,
        0xffd27a,
        0.07,
        1.1,
      ); /* destellos si está sin abrir */
  }
  for (const s of L.spikes) s.m.position.y = -1 + spikeK(s.s);
  const op = bit(G.cleared, G.F.exit) ? 1 : 0,
    u = L.portal.material.uniforms;
  u.time.value += dt;
  u.on.value = lerp(u.on.value, op, dt * 2);
  const ex = L.portal.position,
    on = u.on.value;
  L.arch.visible = on > 0.02;
  L.arch.position.y = -4.6 * (1 - Math.min(1, on * 1.15)) ** 2;
  if (op && on < 0.85 && L.arch.visible) {
    G.shake = Math.max(G.shake, 0.12);
    for (let i = 0; i < 3; i++) {
      const a = Math.random() * TAU;
      part(
        ex.x + Math.cos(a) * 2.2,
        0.1,
        ex.z + Math.sin(a) * 2.2,
        Math.cos(a),
        2,
        Math.sin(a),
        0x7a6a55,
        0.16,
        0.9,
        6,
        1,
      );
    }
  }
  L.gems.forEach((m, i) => {
    const a = time * 0.7 + (i / 6) * TAU;
    m.position.set(
      Math.cos(a) * 2.25,
      2 + Math.sin(a) * 2.15,
      Math.sin(time * 1.3 + i) * 0.3,
    );
    m.rotation.set(a, time, 0);
  });
  if (L.altar) {
    L.rune.material.uniforms.time.value = L.ray.material.uniforms.time.value =
      time;
    L.halo.rotation.z = time * 0.25;
    if (Math.random() < dt * 9) {
      const a = Math.random() * TAU,
        q = L.altar.position,
        k = Math.random() * 2.6;
      part(
        q.x + Math.cos(a) * k,
        0.2,
        q.z + Math.sin(a) * k,
        0,
        0.55,
        0,
        0xffc870,
        0.07,
        4,
      );
    }
  }
  if (op && Math.random() < dt * 26) {
    const a = Math.random() * TAU;
    part(
      ex.x + Math.cos(a) * 2,
      0.1,
      ex.z + Math.sin(a) * 2,
      -Math.cos(a) * 0.9,
      1.2 + Math.random(),
      -Math.sin(a) * 0.9,
      BIOMES[G.F.biome].torch,
      0.16,
      1.5,
    );
  }
  tickLand(dt, time);
  tickFx(dt);
  tickDown(dt, time);
  if (L.water) {
    const n = L.water.material.normalMap;
    n.offset.x += dt * 0.02;
    n.offset.y += dt * 0.013;
  }
  const cx = camera.position,
    hot = G.F.biome === 2,
    snow = G.F.biome === 5,
    rnd = (k) => (Math.random() - 0.5) * k;
  if (Math.random() < dt * 14)
    part(
      cx.x + rnd(14),
      Math.random() * 4,
      cx.z + rnd(14),
      rnd(0.25),
      hot ? 0.5 : -0.06,
      rnd(0.25),
      hot ? 0xff5a20 : 0x8a8a78,
      hot ? 0.05 : 0.035,
      4,
    );
  if (G.F.out && !snow) {
    G.thT = (G.thT === undefined ? 25 : G.thT) - dt;
    if (G.thT < 0) {
      G.thT = 35 + Math.random() * 50;
      GFX.flash = Math.max(GFX.flash, 0.09);
      setTimeout(thunder, 900 + Math.random() * 1400);
    }
  }
  if (snow)
    for (let i = 0; i < 3; i++)
      part(
        cx.x + rnd(22),
        5 + Math.random() * 2,
        cx.z + rnd(22),
        1.2 + rnd(0.6),
        -1.9,
        rnd(0.8),
        0xb8c8d8,
        0.05,
        3.4,
      );
  else if (G.F.out && Math.random() < dt * 6)
    part(
      cx.x + rnd(20),
      4 + Math.random() * 3,
      cx.z + rnd(20),
      0.9,
      -0.8,
      rnd(0.8),
      G.F.biome === 4 ? 0x4a5a2a : 0x5a4a34,
      0.08,
      5,
      0.1,
      1,
    );
  lightT -= dt;
  const rm = G.F.cellAt(cx.x, cx.z);
  if (lightT <= 0) {
    lightT = 0.25;
    const b = L.torches
        .map((t) => ({
          t,
          d: Math.hypot(t.x - cx.x, t.z - cx.z) - (t.room === rm ? 8 : 0),
        }))
        .sort((a, b) => a.d - b.d)
        .slice(0, pool.length)
        .map((o) => o.t),
      fr = new Set(b);
    for (const l of pool)
      if (fr.has(l.userData.t)) fr.delete(l.userData.t);
      else l.userData.want = null;
    for (const l of pool)
      if (!b.includes(l.userData.t)) {
        const t = fr.values().next().value;
        if (t) {
          fr.delete(t);
          l.userData.nx = t;
        }
      }
  }
  pool.forEach((l, i) => {
    const d = l.userData;
    if (d.nx) {
      d.k -= dt * 5;
      if (d.k <= 0 || !d.t) {
        d.t = d.nx;
        d.nx = null;
        d.k = 0;
        l.position.set(d.t.x, d.t.y, d.t.z);
      }
    } else d.k = Math.min(1, d.k + dt * 4);
    l.intensity = d.t
      ? d.k *
        34 *
        d.t.pw *
        (1 +
          0.13 * Math.sin(time * 11 + i * 9) +
          0.09 * Math.sin(time * 23.7 + i * 4))
      : 0;
  });
  const src = [
    ...fl.map((f) => {
      f.t += dt;
      return {
        x: f.x,
        y: f.y,
        z: f.z,
        c: f.c,
        i: f.i * Math.max(0, 1 - f.t * 2.6),
      };
    }),
    ...G.projs
      .filter((p) => PK[p.k].l)
      .map((p) => ({ x: p.x, y: p.y, z: p.z, c: PK[p.k].c, i: PK[p.k].l })),
  ].sort(
    (a, b) =>
      Math.hypot(a.x - cx.x, a.z - cx.z) - Math.hypot(b.x - cx.x, b.z - cx.z),
  );
  while (fl.length && fl[0].t > 0.4) fl.shift();
  dyn.forEach((l, i) => {
    const s = src[i];
    l.intensity = s ? s.i : 0;
    if (s) {
      l.position.set(s.x, s.y, s.z);
      l.color.set(s.c);
    }
  });
  if (rm >= 0 && rm < 1000) {
    const r = G.F.rooms[rm];
    if (keyLight.userData.r !== r) {
      keyLight.userData.r = r;
      keyLight.position.set(
        r.x + (G.F.out ? 9 : 2.5),
        G.F.out ? 18 : r.h - 0.35,
        r.z - (G.F.out ? 10 : -1.6),
      );
      keyLight.angle = G.F.out ? 0.85 : 1.15;
      keyLight.target.position.set(r.x - 0.5, 0, r.z - 0.5);
      keyLight.intensity = 0;
    }
  }
  keyLight.intensity = lerp(
    keyLight.intensity,
    G.F.out
      ? 620
      : keyLight.userData.r && keyLight.userData.r.kind === "boss"
        ? 300
        : 120,
    dt * 2,
  );
  keyLight.castShadow = GFX.shadows;
  tickParticles(dt);
  GFX.hurt = Math.max(0, GFX.hurt - dt * 1.7);
  GFX.heal = Math.max(0, (GFX.heal || 0) - dt * 1.1);
  GFX.flash = Math.max(0, GFX.flash - dt * 1.5);
  GFX.fade = Math.min(1, GFX.fade + dt * 0.9);
  G.shake = clamp(G.shake - dt * 2.2, 0, 1);
}
// muerto en cooperativo: la cámara sigue al compañero
function spectate() {
  const al = [...G.allies].filter(([, x]) => !x.down),
    a = (al.find(([id]) => id === G.specId) || al[0] || [])[1];
  if (!a) return null;
  const p = clamp(P.pitch, -1, 0.35),
    c = Math.cos(p);
  let k = 3.6;
  for (; k > 0.8; k -= 0.3) {
    const q = G.F.cellAt(
      a.x + Math.sin(P.yaw) * c * k,
      a.z + Math.cos(P.yaw) * c * k,
    );
    if (q !== -1) break;
  }
  camera.position.set(
    a.x + Math.sin(P.yaw) * c * k,
    Math.max(0.4, a.y + 1.9 - Math.sin(p) * k),
    a.z + Math.cos(P.yaw) * c * k,
  );
  camera.rotation.set(p, P.yaw, 0);
  pLight.position.set(a.x, a.y + 2, a.z);
  pLight.intensity = 14;
  GFX.low = 1;
  return a;
}
function camPlay(dt, time) {
  const k = G.shake * G.shake * 0.25,
    b = Math.sin(P.bob),
    m = clamp(Math.hypot(P.vx, P.vz) / 6, 0, 1),
    dn = P.down ? 1 : 0;
  G.cdn = lerp(G.cdn || 0, dn, 1 - Math.exp(-dt * 5));
  camera.position.set(
    P.x + (Math.random() - 0.5) * k,
    P.y +
      (P.gy || 0) +
      (P.sv || 0) +
      1.65 -
      G.cdn * 1.3 +
      Math.abs(b) * 0.07 * m +
      (Math.random() - 0.5) * k,
    P.z + (Math.random() - 0.5) * k,
  );
  const str = P.vx * Math.cos(P.yaw) - P.vz * Math.sin(P.yaw);
  camera.rotation.set(
    P.pitch,
    P.yaw,
    -str * 0.0035 + G.cdn * 0.5 + (Math.random() - 0.5) * k * 0.5,
  );
  const f = fwd();
  pLight.position.set(
    P.x - Math.cos(P.yaw) * 0.35 + f[0] * 0.3,
    P.y + (P.gy || 0) + 1.5,
    P.z + Math.sin(P.yaw) * 0.35 + f[2] * 0.3,
  );
  pLight.intensity =
    17 * (1 + 0.07 * Math.sin(time * 13) + 0.05 * Math.sin(time * 29));
  GFX.low = lerp(GFX.low, P.hp < S.hp * 0.3 ? 1 : 0, dt * 3);
  if (P.hp < S.hp * 0.3 && !P.down) {
    heartT -= dt;
    if (heartT <= 0) {
      heartT = 1;
      sfx("heart");
      GFX.hurt = Math.max(GFX.hurt, 0.25);
    }
  }
  // arma en mano
  const turn = bodyTurn();
  if (turn) {
    camera.rotation.y = P.yaw + turn;
    camera.rotation.z += Math.sin(turn) * 0.05;
  }
  if (P.slamT > 0) camera.rotation.x -= P.slamT * 0.35;
  const wd = WP[P.w[P.cur].b],
    A = P.atk,
    up = A ? Math.sin(clamp(A.t / A.dur, 0, 1) * Math.PI) : 0;
  poseVM(dt, time, m);
  // la luz que llevas toma el color del hechizo
  _c.set(
    P.furia > 0 ? 0xff7a40 : P.sombra > 0 ? 0x50c890 : wd.hand || 0xffb06a,
  );
  if (wd.hand) {
    _c.lerp(_e7, 0.32);
    pLight.intensity *= 1.15 + up * 0.7;
    vmLight.position.set(0, -0.08, -0.5);
    vmLight.intensity = 1.1 + up * 2;
  } else vmLight.position.set(-0.35, 0.3, -0.1);
  pLight.color.lerp(_c, 1 - Math.exp(-dt * 7));
  vmLight.color.copy(pLight.color);
}
const _e7 = new THREE.Color(0xffc890);

// ---------- HUD
const hc = $("#hud"),
  hx = hc.getContext("2d");
const FNT = (s, w = 500) => `${w} ${s}px Grenze, Georgia, serif`;
function proj(x, y, z) {
  _v.set(x, y, z).project(camera);
  return _v.z > 1 || _v.z < -1
    ? null
    : [(_v.x * 0.5 + 0.5) * innerWidth, (-_v.y * 0.5 + 0.5) * innerHeight];
}
function txt(s, x, y, c, f, al = "left", sh = 1) {
  hx.font = f;
  hx.textAlign = al;
  if (sh) {
    hx.fillStyle = "rgba(0,0,0,.85)";
    hx.fillText(s, x + 1.5, y + 1.5);
  }
  hx.fillStyle = c;
  hx.fillText(s, x, y);
}
function flameI(x, y, s, t, on = 1) {
  if (!on) {
    hx.strokeStyle = "rgba(160,160,160,.35)";
    hx.lineWidth = 1;
    hx.beginPath();
    hx.moveTo(x, y);
    hx.quadraticCurveTo(x + 3, y - s * 0.5, x, y - s);
    hx.stroke();
    return;
  }
  const w = Math.sin(t * 11 + x) * s * 0.08;
  for (const [k, c] of [
    [1, "#ff7a22"],
    [0.6, "#ffd27a"],
  ]) {
    hx.fillStyle = c;
    hx.beginPath();
    hx.moveTo(x - s * 0.28 * k, y - s * 0.2);
    hx.quadraticCurveTo(x - s * 0.3 * k, y, x, y);
    hx.quadraticCurveTo(x + s * 0.3 * k, y, x + s * 0.28 * k, y - s * 0.2);
    hx.quadraticCurveTo(x + s * 0.2 * k, y - s * 0.55 * k, x + w, y - s * k);
    hx.quadraticCurveTo(
      x - s * 0.22 * k,
      y - s * 0.5 * k,
      x - s * 0.28 * k,
      y - s * 0.2,
    );
    hx.fill();
  }
}
const GOT = (n) => `600 ${n}px "Grenze Gotisch", Grenze, serif`,
  icP = {};
// icono vectorial dibujado en el lienzo
function ico(k, x, y, s, c, a = 1) {
  let p = icP[k];
  if (!p) {
    p = icP[k] = new Path2D();
    for (const m of (ICONS[k] || "").matchAll(/ d="([^"]+)"/g))
      p.addPath(new Path2D(m[1]));
  }
  hx.save();
  hx.translate(x - s / 2, y - s / 2);
  hx.scale(s / 512, s / 512);
  hx.globalAlpha *= a;
  hx.fillStyle = c;
  hx.fill(p);
  hx.restore();
}
const lg = (x0, y0, x1, y1, ...c) => {
  const g = hx.createLinearGradient(x0, y0, x1, y1);
  c.forEach((v, i) => g.addColorStop(i / (c.length - 1), v));
  return g;
};
// barra forjada: canal hundido, líquido con brillo, marco de latón y remate en punta
function forged(x, y, w, h, v, lag, cols, tip = 1) {
  const pt = h * 0.62 * tip;
  hx.beginPath();
  hx.moveTo(x, y);
  hx.lineTo(x + w, y);
  hx.lineTo(x + w + pt, y + h / 2);
  hx.lineTo(x + w, y + h);
  hx.lineTo(x, y + h);
  hx.closePath();
  hx.save();
  hx.fillStyle = "#0b0807";
  hx.fill();
  hx.clip();
  const W = w + pt;
  if (lag > v) {
    hx.fillStyle = "#e8c9a0";
    hx.fillRect(x, y, W * lag, h);
  }
  hx.fillStyle = lg(0, y, 0, y + h, cols[0], cols[1], cols[2]);
  hx.fillRect(x, y, W * v, h);
  hx.fillStyle = "rgba(255,255,255,.16)";
  hx.fillRect(x, y + h * 0.16, W * v, Math.max(1, h * 0.13));
  if (h > 14) {
    hx.fillStyle = "rgba(0,0,0,.28)";
    for (let k = 1; k < 10; k++)
      hx.fillRect(x + (W * k) / 10, y + h * 0.72, 1, h * 0.28);
  }
  hx.restore();
  hx.lineWidth = h > 14 ? 3 : 2;
  hx.strokeStyle = "#17110b";
  hx.stroke();
  hx.lineWidth = 1.4;
  hx.strokeStyle = lg(0, y, 0, y + h, "#d8b468", "#8a6a34", "#4e3a1c");
  hx.stroke();
}
function medal(x, y, r, k, c, ring, rc) {
  hx.beginPath();
  hx.arc(x, y, r, 0, TAU);
  const g = hx.createRadialGradient(x, y - r * 0.4, r * 0.1, x, y, r);
  g.addColorStop(0, "#3a2c22");
  g.addColorStop(1, "#0e0a08");
  hx.fillStyle = g;
  hx.fill();
  ico(k, x, y, r * 1.22, c);
  hx.lineWidth = r * 0.16;
  hx.strokeStyle = "#17110b";
  hx.stroke();
  if (ring !== undefined) {
    hx.lineWidth = r * 0.11;
    hx.strokeStyle = "#4e3a1c";
    hx.beginPath();
    hx.arc(x, y, r, 0, TAU);
    hx.stroke();
    hx.strokeStyle = rc || "#e8b64a";
    hx.beginPath();
    hx.arc(x, y, r, -Math.PI / 2, -Math.PI / 2 + TAU * clamp(ring, 0, 1));
    hx.stroke();
  }
  hx.lineWidth = 1.2;
  hx.strokeStyle = "#a98542";
  hx.beginPath();
  hx.arc(x, y, r * 1.09, 0, TAU);
  hx.stroke();
}
// hueco de habilidad: icono, sombra de recarga, tecla y número
function slot(x, y, s, o) {
  hx.beginPath();
  const c = s * 0.16;
  hx.moveTo(x + c, y);
  hx.lineTo(x + s - c, y);
  hx.lineTo(x + s, y + c);
  hx.lineTo(x + s, y + s - c);
  hx.lineTo(x + s - c, y + s);
  hx.lineTo(x + c, y + s);
  hx.lineTo(x, y + s - c);
  hx.lineTo(x, y + c);
  hx.closePath();
  hx.fillStyle = lg(0, y, 0, y + s, "rgba(46,36,28,.94)", "rgba(14,10,8,.94)");
  hx.fill();
  hx.save();
  hx.clip();
  ico(o.i, x + s / 2, y + s / 2, s * 0.68, o.c, o.off ? 0.35 : 1);
  if (o.k > 0) {
    hx.fillStyle = "rgba(0,0,0,.66)";
    hx.beginPath();
    hx.moveTo(x + s / 2, y + s / 2);
    hx.arc(
      x + s / 2,
      y + s / 2,
      s,
      -Math.PI / 2 + TAU * (1 - o.k),
      -Math.PI / 2 + TAU,
    );
    hx.closePath();
    hx.fill();
  }
  hx.restore();
  hx.lineWidth = 3;
  hx.strokeStyle = "#17110b";
  hx.stroke;
  hx.beginPath();
  hx.moveTo(x + c, y);
  hx.lineTo(x + s - c, y);
  hx.lineTo(x + s, y + c);
  hx.lineTo(x + s, y + s - c);
  hx.lineTo(x + s - c, y + s);
  hx.lineTo(x + c, y + s);
  hx.lineTo(x, y + s - c);
  hx.lineTo(x, y + c);
  hx.closePath();
  hx.stroke();
  hx.lineWidth = o.on ? 2 : 1.3;
  hx.strokeStyle = o.on ? "#ffd27a" : "#8a6a34";
  hx.stroke();
  if (o.n !== undefined) {
    txt(o.n, x + s - 5, y + s - 5, "#fff0cc", FNT(s * 0.34, 600), "right");
  }
  if (o.pips)
    for (let i = 0; i < o.pips[1]; i++) {
      hx.fillStyle = i < o.pips[0] ? "#ffd27a" : "rgba(240,225,190,.25)";
      hx.save();
      hx.translate(x + s / 2 + (i - (o.pips[1] - 1) / 2) * 9, y - 8);
      hx.rotate(Math.PI / 4);
      hx.fillRect(-2.6, -2.6, 5.2, 5.2);
      hx.restore();
    }
  if (o.key) txt(o.key, x + s / 2, y + s + 16, "#c9bb98", FNT(14), "center");
}
function hud(dt, time) {
  const dpr = Math.min(2, devicePixelRatio || 1),
    w = innerWidth,
    h = innerHeight;
  if (hc.width !== Math.round(w * dpr) || hc.height !== Math.round(h * dpr)) {
    hc.width = w * dpr;
    hc.height = h * dpr;
  }
  hx.setTransform(dpr, 0, 0, dpr, 0, 0);
  hx.clearRect(0, 0, w, h);
  if (G.mode !== "play") return;
  const sm = w < 760,
    tch = document.body.classList.contains("touch"),
    mini = sm || tch;
  // enemigos
  for (const e of G.en.values())
    if (
      !ET[e.t].boss &&
      e.st &&
      (e.f < 0.999 || e.elite || dist(e, P) < 9) &&
      !(ET[e.t].stealth && e.st === ST_MOVE)
    ) {
      const p = proj(e.x, T_h(e) + 0.25, e.z);
      if (p) {
        const q = clamp(560 / dist(e, P) / 5, 18, 78),
          hh = e.elite ? 6 : 4;
        hx.fillStyle = "#120c09";
        hx.fillRect(p[0] - q / 2 - 2, p[1] - 2, q + 4, hh + 4);
        hx.fillStyle = lg(
          0,
          p[1],
          0,
          p[1] + hh,
          e.elite ? "#d79aec" : "#d23a2a",
          e.elite ? "#8a4aa8" : "#7a1510",
        );
        hx.fillRect(p[0] - q / 2, p[1], q * Math.max(0, e.f), hh);
        hx.strokeStyle = e.elite ? "#e8b64a" : "#6b5330";
        hx.lineWidth = 1;
        hx.strokeRect(p[0] - q / 2 - 1.5, p[1] - 1.5, q + 3, hh + 3);
        txt(
          (e.elite
            ? ET[e.t].n + " " + ELITE[e.elite].n.toLowerCase() + ", nv "
            : "Nv ") + e.lv,
          p[0],
          p[1] - 6,
          e.elite ? "#ecc8f8" : "#d9cdb0",
          FNT(e.elite ? 15 : 13),
          "center",
        );
      }
    }
  drawBats();
  for (const a of G.allies.values()) {
    const p = proj(a.x, a.down ? 1 : a.y + 2.35, a.z);
    if (p) {
      const gw = a.gear && a.gear.w[a.gear.cur];
      txt(
        a.name + (a.down ? " ha caído" : ""),
        p[0],
        p[1] - (gw ? 17 : 0),
        a.down ? "#ff6a50" : CLS[a.k].col,
        FNT(16, 600),
        "center",
      );
      if (gw) txt(wName(gw), p[0], p[1], RAR[gw.r].c, FNT(14), "center");
    }
  }
  for (let i = G.floats.length - 1; i >= 0; i--) {
    const f = G.floats[i];
    f.t += dt;
    if (f.t > 0.8) {
      G.floats.splice(i, 1);
      continue;
    }
    const p = proj(f.x, f.y + f.t * 1.2, f.z);
    if (p) {
      hx.globalAlpha = clamp((0.8 - f.t) * 3, 0, 1);
      txt(
        f.s,
        p[0],
        p[1],
        f.c,
        FNT((f.b ? 34 : 21) * (1 + Math.max(0, 0.12 - f.t) * 4), 600),
        "center",
      );
      hx.globalAlpha = 1;
    }
  }
  // mira y recarga del ataque
  const W = P.w[P.cur],
    W0 = WP[W.b],
    W2 = P.w[P.cur ^ 1];
  if (!P.down) {
    hx.save();
    hx.translate(w / 2, h / 2);
    hx.fillStyle = "rgba(245,232,200,.9)";
    hx.strokeStyle = "rgba(0,0,0,.55)";
    hx.lineWidth = 1;
    const g = P.atk ? 9 : 6;
    for (let k = 0; k < 4; k++) {
      hx.rotate(Math.PI / 2);
      hx.beginPath();
      hx.moveTo(g, 0);
      hx.lineTo(g + 6, -2);
      hx.lineTo(g + 6, 2);
      hx.closePath();
      hx.fill();
      hx.stroke();
    }
    hx.fillRect(-1, -1, 2, 2);
    hx.restore();
    if (P.cd > 0 && P.cdMax > 0.3) {
      hx.lineWidth = 2.5;
      hx.strokeStyle = "rgba(240,192,96,.9)";
      hx.beginPath();
      hx.arc(
        w / 2,
        h / 2,
        22,
        -Math.PI / 2,
        -Math.PI / 2 + TAU * (1 - P.cd / P.cdMax),
      );
      hx.stroke();
    }
    if (P.full && G.time - P.full < 1.2)
      txt(
        "Ya tienes " +
          batMax() +
          " nubes: espera a que se acabe una (" +
          Math.ceil(batLeft()) +
          " s)",
        w / 2,
        h / 2 + 50,
        "#8dffb0",
        FNT(18, 600),
        "center",
      );
    else if (P.tired && G.time - P.tired < 0.8)
      txt(
        W0.mana || (W0.t === "shot" && P.mp < S.novaC && P.st > W0.st)
          ? "Sin maná"
          : "Sin aguante",
        w / 2,
        h / 2 + 50,
        "#ff8a6a",
        FNT(18, 600),
        "center",
      );
  }
  if (G.allies.size && !P.down) {
    const id = roomOf(P.x, P.z);
    if (
      id >= 0 &&
      fightRoom(G.F.rooms[id]) &&
      !bit(G.active, id) &&
      !bit(G.cleared, id)
    ) {
      const f = [...G.allies.values()]
        .filter((a) => !a.down && !inside(a, id, 1.6))
        .map((a) => a.name);
      txt(
        f.length
          ? "Las rejas esperan a " + f.join(", ")
          : inside(P, id, 1.6)
            ? ""
            : "Entra hasta dentro para empezar",
        w / 2,
        h * 0.3,
        "#ffe3a8",
        FNT(22, 600),
        "center",
      );
    }
  }
  if (GFX.heal > 0) {
    const g = hx.createRadialGradient(
      w / 2,
      h / 2,
      h * 0.3,
      w / 2,
      h / 2,
      w * 0.62,
    );
    g.addColorStop(0, "rgba(60,255,110,0)");
    g.addColorStop(1, "rgba(60,255,110," + GFX.heal * 0.55 + ")");
    hx.fillStyle = g;
    hx.fillRect(0, 0, w, h);
  }
  if (P.sombra > 0) {
    const k = Math.min(1, P.sombra * 2),
      g = hx.createRadialGradient(
        w / 2,
        h / 2,
        h * 0.25,
        w / 2,
        h / 2,
        w * 0.6,
      );
    g.addColorStop(0, "rgba(6,24,16,0)");
    g.addColorStop(1, "rgba(6,24,16," + 0.8 * k + ")");
    hx.fillStyle = g;
    hx.fillRect(0, 0, w, h);
  }
  // ---- relicario: retrato, vida, aguante y fe
  const hp = clamp(P.hp / S.hp, 0, 1);
  G.hpLag =
    G.hpLag === undefined || hp > G.hpLag
      ? hp
      : Math.max(hp, G.hpLag - dt * 0.35);
  const sc = tch ? 0.68 : sm ? 0.72 : w < 1100 ? 0.86 : 1,
    R = 40 * sc,
    mx0 = 22 + R,
    my0 = tch ? 22 + R : h - 28 - R;
  if (!tch) {
    hx.fillStyle = lg(0, h - 170, 0, h, "rgba(0,0,0,0)", "rgba(0,0,0,.55)");
    hx.fillRect(0, h - 170, w, 170);
  }
  const x0 = mx0 + R * 0.9,
    lw = Math.min(290 * sc, Math.max(120, w - (tch ? 250 : 120))),
    low = hp < 0.3 ? 0.5 + 0.5 * Math.sin(time * 7) : 0;
  forged(x0, my0 - 25 * sc, lw, 24 * sc, hp, G.hpLag, [
    hp < 0.3 ? `rgb(${220 + low * 35},${50 + low * 60},40)` : "#d4352a",
    "#a11a14",
    "#5a0c0a",
  ]);
  txt(
    Math.ceil(P.hp) + " / " + Math.round(S.hp),
    x0 + lw / 2 + R * 0.2,
    my0 - 7.5 * sc,
    "#fff0dc",
    FNT(18 * sc + 1, 600),
    "center",
  );
  const noMp = CLS[P.cls].nomp;
  forged(x0, my0 + 5 * sc, lw * 0.78, 13 * sc, clamp(P.st / S.st, 0, 1), 0, [
    "#b8cc6a",
    "#7f9440",
    "#4a5a22",
  ]);
  txt(
    Math.floor(P.st) + " / " + Math.round(S.st),
    x0 + lw * 0.39 + R * 0.2,
    my0 + 15.5 * sc,
    "#f4f8e4",
    FNT(11 * sc + 2, 600),
    "center",
  );
  if (!noMp) {
    forged(x0, my0 + 24 * sc, lw * 0.66, 13 * sc, clamp(P.mp / S.mp, 0, 1), 0, [
      "#8fb4ec",
      "#4c73b8",
      "#27406e",
    ]);
    txt(
      Math.floor(P.mp) + " / " + Math.round(S.mp),
      x0 + lw * 0.33 + R * 0.2,
      my0 + 34.5 * sc,
      "#eef4ff",
      FNT(11 * sc + 2, 600),
      "center",
    );
  }
  if (!mini) {
    txt("Aguante", x0 + lw * 0.78 + 16, my0 + 16, "#c9d49a", FNT(14));
    if (!noMp) txt("Maná", x0 + lw * 0.66 + 16, my0 + 35, "#b0c8f0", FNT(14));
  } /* números dentro de las barras; sin maná para las clases que no lo usan */
  medal(mx0, my0, R, "cl" + P.cls, CLS[P.cls].col, P.xp / xpNeed(P.lv));
  hx.beginPath();
  hx.arc(mx0, my0 + R * 1.02, R * 0.34, 0, TAU);
  hx.fillStyle = "#5a130e";
  hx.fill();
  hx.lineWidth = 1.5;
  hx.strokeStyle = "#d8b468";
  hx.stroke();
  txt(
    P.lv,
    mx0,
    my0 + R * 1.02 + 6 * sc,
    "#ffe9b8",
    FNT(17 * sc + 1, 600),
    "center",
  );
  // cirios: las vidas arden sobre la barra
  for (let i = 0; i < Math.max(3, G.lives); i++) {
    const cx = x0 + (24 + i * 22) * sc,
      on = i < G.lives,
      ch = (on ? 17 : 7) * sc,
      cy = my0 - 27 * sc;
    hx.fillStyle = on
      ? lg(cx - 4, 0, cx + 4, 0, "#a08e64", "#f0e2b8", "#8a784e")
      : "#57503f";
    hx.fillRect(cx - 4 * sc, cy - ch, 8 * sc, ch);
    if (on) hx.fillRect(cx + 1.5 * sc, cy - ch, 4 * sc, ch * 0.55);
    flameI(cx, cy - ch - 1, 15 * sc, time, on);
  }
  {
    const bf = [
      [P.guard, "Protegida", "#ffe08a"],
      [P.rockArmor ? P.rockArmor.t : 0, "Armadura pétrea", "#c9b894"],
      [P.sombra, "Sombra", "#7fe8a8"],
      [P.furia, "Furia", "#ff9a50"],
    ].find((q) => q[0] > 0);
    if (bf)
      txt(
        bf[1] + " " + Math.ceil(bf[0]) + " s",
        w / 2,
        h * 0.7,
        bf[2],
        GOT(26),
        "center",
      );
  }
  if (P.curse && !P.down) {
    const cx = x0 + (34 + Math.max(3, G.lives) * 22) * sc;
    ico("s_kill", cx + 8, my0 - 38 * sc, 18, "#c98adf");
    txt(
      "Maldición " + ROMAN(P.curse),
      cx + 22,
      my0 - 32 * sc,
      "#d8a4ec",
      FNT(15),
    );
  }
  // ---- habilidades
  if (!tch) {
    const z = sm ? 40 : 52,
      gp = 9,
      N = 6,
      sx = sm
        ? w - (z + gp) * N - 12
        : clamp(w / 2 - (z * N + gp * (N - 1)) / 2, x0 + lw + 70, w),
      sy = h - z - 30,
      at = hotbar(W, W0, W2);
    at.forEach((o, i) => {
      if (sm) o.key = null;
      slot(sx + i * (z + gp), sy, z, o);
    });
    const rx = w - 24,
      ry = sm ? h - 92 : h - 30;
    if (!sm) {
      txt(wName(W), rx, ry - 34, RAR[W.r].c, GOT(25), "right");
      txt("Arma " + SLOT[P.cur], rx, ry - 62, "#b8ad93", FNT(15), "right");
      hx.font = FNT(18, 600);
      const as = P.ash + " de ceniza",
        tw = hx.measureText(as).width;
      txt(as, rx, ry, "#e8dcc0", FNT(18, 600), "right");
      ico("ceniza", rx - tw - 16, ry - 6, 20, "#b8ad93");
      if (w > 1180)
        txt(
          keyName(B.info) + "  Estadísticas",
          rx - tw - 46,
          ry,
          "#a89c80",
          FNT(15),
          "right",
        );
    }
  }
  // ---- planta y grupo
  let ty = tch ? my0 + R + 30 : 40;
  txt(
    G.hz ? "Oleada " + G.hz.w + " de " + HZ_N : "Planta " + G.floor,
    22,
    ty,
    "#f0e6cc",
    GOT(mini ? 22 : 31),
  );
  if (!mini || G.hz) {
    txt(G.hz ? hzLine() : G.F.name, 22, ty + 22, "#b8ad93", FNT(16));
    ty += 22;
  }
  if (tch) {
    txt(
      P.flasks + " frascos, " + P.ash + " de ceniza",
      22,
      ty + 20,
      "#d9cdb0",
      FNT(15),
    );
    ty += 20;
  }
  if (Net.on) {
    txt("Sala " + Net.code, 22, ty + 22, "#ffd27a", FNT(16, 600));
    ty += 22;
  }
  for (const a of G.allies.values()) {
    ty += mini ? 30 : 46;
    const r = mini ? 11 : 17,
      ax = 22 + r,
      ay = ty + (mini ? -6 : -6);
    medal(
      ax,
      ay,
      r,
      a.down ? "s_kill" : "cl" + a.k,
      a.down ? "#ff6a50" : CLS[a.k].col,
    );
    txt(
      a.name,
      ax + r + 9,
      ay - 3,
      a.down ? "#ff8a6a" : "#e8dcc0",
      FNT(mini ? 14 : 16, 600),
    );
    hx.font = FNT(mini ? 14 : 16, 600);
    const nw = hx.measureText(a.name).width;
    txt("nv " + a.lv, ax + r + 16 + nw, ay - 3, "#a89c80", FNT(14));
    forged(
      ax + r + 9,
      ay + 3,
      mini ? 70 : 116,
      mini ? 5 : 8,
      a.down ? 0 : a.hp,
      0,
      ["#d4352a", "#a11a14", "#5a0c0a"],
    );
  }
  let y = ty + (mini ? 30 : 42);
  for (const m of G.msgs) {
    const a = G.time - m.at;
    if (a > 4.5) continue;
    hx.globalAlpha = clamp((4.5 - a) * 1.5, 0, 1);
    txt(m.t, 22, y, m.c || "#d9cdb0", FNT(17));
    hx.globalAlpha = 1;
    y += 23;
  }
  // ---- mapa
  const mr = mini ? 46 : 80,
    mx = w - mr - 24,
    my = mr + 24,
    z = mini ? 3.2 : 5;
  hx.save();
  hx.beginPath();
  hx.arc(mx, my, mr, 0, TAU);
  hx.fillStyle = "rgba(14,10,8,.8)";
  hx.fill();
  hx.clip();
  const tx = (v) => mx + (v / T - P.x / T) * z,
    tz = (v) => my + (v / T - P.z / T) * z,
    F = G.F;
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
    const s = G.seen.has(r.id),
      nb = r.links.some((l) => G.seen.has(l));
    if (!s && !nb) continue;
    hx.fillStyle = bit(G.active, r.id)
      ? "#9a2218"
      : s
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
    if (s)
      for (const t of r.traps)
        if (t.k === "foso") {
          hx.fillStyle = "#0c0807";
          hx.fillRect(
            tx(t.x - T / 2) + 0.6,
            tz(t.z - T / 2) + 0.6,
            z - 1.2,
            z - 1.2,
          );
        }
    const done = bit(G.cleared, r.id),
      ic = {
        altar: ["cirio", "#ffe9a8"],
        estatua: ["cirio", "#ffd27a"],
        shop: ["tienda", "#7fe8d8"],
        elite: ["s_kill", "#e0a0f4"],
        exit: done ? ["puerta", "#7fc8ff"] : ["puerta", "#ffb070"],
        boss: done ? ["tumba", "#b8ad93"] : ["corona", "#ff5a3a"],
      }[r.kind];
    if (ic) {
      const rr = mini ? 7 : 10.5;
      if (r.kind === "exit" && done) {
        hx.beginPath();
        hx.arc(tx(r.x), tz(r.z), rr + 3 + Math.sin(G.time * 4) * 1.5, 0, TAU);
        hx.strokeStyle = "rgba(127,200,255,.55)";
        hx.lineWidth = 2;
        hx.stroke();
      }
      mapIco(ic[0], tx(r.x), tz(r.z), rr, ic[1], !s);
    }
  }
  for (const c of level.chests)
    if (G.seen.has(c.id))
      mapIco(
        "baul",
        tx(c.x),
        tz(c.z),
        mini ? 5.5 : 8,
        c.open ? "#8a7a5a" : "#ffd27a",
        c.open,
      );
  for (const a of G.allies.values()) {
    if (a.down) {
      const p = 0.5 + 0.5 * Math.sin(G.time * 8);
      hx.beginPath();
      hx.arc(tx(a.x), tz(a.z), 7 + p * 4, 0, TAU);
      hx.strokeStyle = a.gone
        ? "rgba(160,140,110,.6)"
        : "rgba(255,70,50," + (0.5 + 0.5 * p) + ")";
      hx.lineWidth = 2.2;
      hx.stroke();
      ico("tumba", tx(a.x), tz(a.z), 11, a.gone ? "#a09070" : "#ff5a40");
      continue;
    }
    hx.fillStyle = CLS[a.k].col;
    hx.beginPath();
    hx.arc(tx(a.x), tz(a.z), 3.4, 0, TAU);
    hx.fill();
    hx.strokeStyle = "#000";
    hx.stroke();
  }
  for (const e of G.en.values())
    if (!(ET[e.t].stealth && e.st === ST_MOVE)) {
      hx.fillStyle = "#ff5040";
      hx.fillRect(tx(e.x) - 1.5, tz(e.z) - 1.5, 3, 3);
    }
  hx.translate(mx, my);
  hx.rotate(-P.yaw);
  hx.fillStyle = "#fff3d0";
  hx.strokeStyle = "#000";
  hx.beginPath();
  hx.moveTo(0, -8);
  hx.lineTo(5, 5);
  hx.lineTo(0, 2);
  hx.lineTo(-5, 5);
  hx.closePath();
  hx.fill();
  hx.stroke();
  hx.restore();
  hx.lineWidth = 7;
  hx.strokeStyle = "#17110b";
  hx.beginPath();
  hx.arc(mx, my, mr + 2, 0, TAU);
  hx.stroke();
  hx.lineWidth = 3;
  hx.strokeStyle = lg(0, my - mr, 0, my + mr, "#d8b468", "#7a5c2c", "#4e3a1c");
  hx.stroke();
  for (let k = 0; k < 8; k++) {
    hx.save();
    hx.translate(mx, my);
    hx.rotate((k * Math.PI) / 4);
    hx.fillStyle = "#c9a458";
    hx.beginPath();
    hx.moveTo(0, -mr - (k % 2 ? 6 : 10));
    hx.lineTo(3.4, -mr);
    hx.lineTo(-3.4, -mr);
    hx.closePath();
    hx.fill();
    hx.restore();
  }
  // ---- jefe
  if (G.boss) {
    const b = G.boss,
      q = Math.min(600, w * (mini ? 0.42 : 0.5)),
      by = tch ? 44 : sm ? 190 : 40,
      k = clamp(b.f, 0, 1),
      cx = w / 2;
    G.bLag = G.bLagE !== b ? 1 : Math.max(k, G.bLag - dt * 0.15);
    G.bLagE = b;
    txt(ET[b.t].n, cx, by, "#f4e6c4", GOT(mini ? 21 : 34), "center");
    forged(
      cx,
      by + 12,
      q / 2,
      mini ? 9 : 14,
      clamp((k - 0.5) * 2, 0, 1) * 0 + 1,
      0,
      ["#0b0807", "#0b0807", "#0b0807"],
    );
    hx.save();
    hx.translate(cx, 0);
    hx.scale(-1, 1);
    forged(0, by + 12, q / 2, mini ? 9 : 14, k, G.bLag, [
      "#e0402e",
      "#a11a14",
      "#54090a",
    ]);
    hx.restore();
    forged(cx, by + 12, q / 2, mini ? 9 : 14, k, G.bLag, [
      "#e0402e",
      "#a11a14",
      "#54090a",
    ]);
    for (const f of [1 / 3, 2 / 3])
      for (const s of [-1, 1]) {
        hx.fillStyle = b.f < f ? "rgba(255,220,160,.35)" : "#ffd27a";
        hx.fillRect(
          cx + (s * f * q) / 2 - 1.5,
          by + 12 - (mini ? 6 : 9),
          3,
          mini ? 12 : 18,
        );
      }
    medal(cx, by + 19 - (mini ? 3 : 0), mini ? 10 : 15, "corona", "#ffd27a");
  }
  // ---- avisos
  if (G.act && !(G.cards && !G.cards.boon)) {
    const t = G.act.t,
      k = tch ? "" : keyName(B.use);
    hx.font = FNT(20, 600);
    const tw = hx.measureText(t).width,
      kw = k ? Math.max(28, hx.measureText(k).width + 16) : 0,
      X = w / 2 - (tw + kw + 10) / 2,
      Y = h * 0.62;
    hx.fillStyle = "rgba(12,9,7,.78)";
    hx.fillRect(X - 14, Y - 25, tw + kw + 38, 38);
    if (k) {
      hx.fillStyle = "#2c2118";
      hx.fillRect(X, Y - 20, kw, 28);
      hx.strokeStyle = "#c9a458";
      hx.lineWidth = 1.5;
      hx.strokeRect(X, Y - 20, kw, 28);
      txt(k, X + kw / 2, Y, "#ffe3a8", FNT(18, 600), "center");
    }
    txt(t, X + kw + 10, Y + 1, "#ffe3a8", FNT(20, 600));
    if (G.act.k === "lift" || G.act.k === "down") {
      const bw = tw + kw + 38,
        dn = G.act.k === "down";
      hx.fillStyle = "#2a120c";
      hx.fillRect(X - 14, Y + 15, bw, 7);
      hx.fillStyle = dn ? "#f0c060" : "#7fe8a8";
      hx.fillRect(
        X - 14,
        Y + 15,
        bw *
          clamp(
            dn ? Math.max(0, G.descT || 0) / DESC_T : (G.liftT || 0) / LIFT_T,
            0,
            1,
          ),
        7,
      );
    }
  }
  if (!tch && !(window.PAD && PAD.on) && !G.menu && !document.pointerLockElement && !G.drag)
    txt(
      "Haz clic para controlar la cámara",
      w / 2,
      h * 0.54,
      "#ffe3a8",
      FNT(24, 600),
      "center",
    );
  drawDown(w, h, mini);
  drawAim(w, h);
  if (G.hidC && !G.cards) {
    const s = document.body.classList.contains("touch")
        ? "Toca Cartas para ver las cartas pendientes"
        : keyName(B.cards) + ": ver las cartas pendientes",
      y = h - (mini ? 120 : 150);
    hx.font = FNT(18, 600);
    const tw = hx.measureText(s).width;
    hx.fillStyle = "rgba(14,10,8,.82)";
    hx.fillRect(w / 2 - tw / 2 - 16, y - 22, tw + 32, 34);
    hx.strokeStyle = "#c9a458";
    hx.lineWidth = 1;
    hx.strokeRect(w / 2 - tw / 2 - 16, y - 22, tw + 32, 34);
    txt(s, w / 2, y + 1, "#ffe3a8", FNT(18, 600), "center");
  }
  if (G.spec) {
    txt(
      "Has caído. Sigues a " + G.spec.name,
      w / 2,
      h * 0.72,
      "#ff8a6a",
      GOT(30),
      "center",
    );
    txt(downLine(), w / 2, h * 0.72 + 28, "#e8dcc0", FNT(18), "center");
    if ([...G.allies.values()].filter((x) => !x.down).length > 1)
      txt((window.PAD && PAD.on ? "LB / RB" : "Clic izq. / Clic der.") + ": cambiar de jugador", w / 2, h * 0.72 + 56, "#ffd27a", FNT(18), "center");
  } else if (P.down) {
    txt(
      G.allies.size ? "Has caído" : "Tu vela se apaga",
      w / 2,
      h * 0.4,
      "#d0392c",
      GOT(mini ? 44 : 76),
      "center",
    );
    if (G.allies.size)
      txt(downLine(), w / 2, h * 0.4 + 40, "#e8dcc0", FNT(18), "center");
  }
  drawBigMap(w, h);
}
let banT = 0;
function banner(a, b) {
  const q = $("#banner");
  q.replaceChildren(el("h2", "", a), el("p", "", b || ""));
  q.className = "on";
  clearTimeout(banT);
  banT = setTimeout(() => (q.className = ""), 3800);
}

// ---------- partidas y menús
const show = (id) => {
  for (const q of document.querySelectorAll(".screen")) q.hidden = q.id !== id;
  G.menu = id;
};
// secciones compartidas entre el título y la pausa: se mueven al panel que las pide
function tab(host, id) {
  const h = $(host),
    n = $(id);
  for (const c of [...h.children]) $("#store").append(c);
  h.append(n);
  h.scrollTop = 0;
  if (id === "#keybox") {
    G.bind = null;
    drawKeys();
  }
  for (const b of document.querySelectorAll("#pause nav [data-t]"))
    b.setAttribute(
      "aria-current",
      b.dataset.t.split(" ").includes(id.slice(1)),
    );
}
function sub(t, ids) {
  $("#subt").textContent = t;
  multiTab("#subc", ids);
  show("sub");
}
// pestañas dentro de una pantalla: Opciones (Ajustes, Controles) y Ayuda (Cómo se juega, Guía de controles)
const TABN = {
  optbox: "Ajustes",
  keybox: "Controles",
  helpbox: "Cómo se juega",
  guiabox: "Guía de controles",
};
function multiTab(host, ids) {
  const h = $(host);
  for (const c of [...h.querySelectorAll(".tabb > *")]) $("#store").append(c);
  for (const c of [...h.children])
    if (!c.matches(".tabs,.tabb")) $("#store").append(c);
  const bar = el("div", "tabs"),
    body = el("div", "tabb");
  body.id = host.slice(1) + "b";
  bar.setAttribute("role", "tablist");
  h.replaceChildren(bar, body);
  bar.hidden = ids.length < 2;
  const go = (k) => {
    [...bar.children].forEach((x, j) =>
      x.setAttribute("aria-selected", j === k),
    );
    const id = "#" + ids[k];
    if (id === "#guiabox") drawGuide("#guiabox");
    tab("#" + body.id, id);
  };
  ids.forEach((n, k) => {
    const b = el("button", "", TABN[n] || n);
    b.setAttribute("role", "tab");
    b.onclick = () => go(k);
    bar.append(b);
  });
  go(0);
}
function home() {
  G.bind = null;
  drawTitle();
  show("title");
}
// Si el navegador rechaza capturar el ratón (p. ej. tras esperar a la red), cada clic vuelve a intentarlo
function lockFailed() {
  if (G.lockClick) G.drag = true;
}
function lock(click) {
  if (
    document.body.classList.contains("touch") ||
    G.mode !== "play" ||
    document.pointerLockElement
  )
    return;
  G.lockClick = !!click;
  try {
    const p = $("#gl").requestPointerLock();
    if (p && p.catch) p.catch(lockFailed);
  } catch (e) {
    lockFailed();
  }
}
function hotbar(W, W0, W2) {
  const full = W0.t === "summon" && G.bats.length >= batMax();
  return [
    {
      i: "w_" + W.b,
      c:
        W.r || !W0.hand
          ? RAR[W.r].c
          : "#" +
            new THREE.Color(W0.hand)
              .lerp(new THREE.Color(0xffffff), 0.25)
              .getHexString(),
      k: P.fM > 0.3 ? clamp((P.fT + P.fM - G.time) / P.fM, 0, 1) : 0,
      key: keyName(B.fire),
      on: 1,
      pips: W0.slow ? null : [P.comboPulse > 0 ? S.tanda : P.combo, S.tanda],
      off: W0.mana ? P.mp < W0.mana : P.st < W0.st,
      ...(full
        ? { k: batLeft() / BAT_T, n: Math.ceil(batLeft()), off: 1 }
        : {}),
    },
    W0.alt
      ? {
          i:
            W0.alt === "giro"
              ? "b_giro"
              : W0.alt === "salto"
                ? "salto"
                : W0.alt === "cargado"
                  ? "c_ojo"
                  : W0.alt === "abanico"
                    ? "c_salva"
                    : ALTI[W0.alt] || "carga",
          c: "#ffd9a0",
          k:
            W0.alt === "cargado"
              ? P.aimC
                ? 1 - P.aimC.t / (W0.chgT || 1)
                : P.altCd / 0.9
              : P.altCd /
                (W0.alt === "abanico" ? W0.fanCd || 2.6 : W0.altCd || ALT_CD),
          key: keyName(B.alt),
          off:
            P.st <
            (W0.alt === "cargado"
              ? AIM_ST
              : W0.alt === "abanico"
                ? ALT_ST * 0.8
                : ALT_ST),
        }
      : W0.t === "melee"
        ? { i: "t_muro", c: "#d8cba8", key: keyName(B.alt), on: P.block > 0 }
        : W0.heal
          ? {
              i: "vigor",
              c: "#6dff8a",
              key: keyName(B.alt),
              off: P.mp < 30,
              on: P.altFl > G.time,
            }
          : SALT[W.b]
            ? {
                i: SALT[W.b].i,
                c: SALT[W.b].c,
                k: P.altCd / SALT[W.b].cd,
                key: keyName(B.alt),
                off: P.mp < SALT[W.b].mp,
                on: P.altFl > G.time,
              }
            : {
                i: "h_nova",
                c: P.cls === 4 ? "#c89aff" : "#9fdcf0",
                key: keyName(B.hab),
                off: P.mp < S.novaC,
              },
    {
      i: "a" + P.cls,
      c: CLS[P.cls].col,
      k: P.ab / S.abCd,
      key: keyName(B.hab),
      on: P.furia > 0 || P.sombra > 0 || P.guard > 0,
      n: P.ab > 0 ? Math.ceil(P.ab) : undefined,
    },
    { i: "w_" + W2.b, c: RAR[W2.r].c, key: keyName(B.swap), off: 1 },
    {
      i: "dash",
      c: "#bfe0ee",
      k: P.dashU >= S.dashN ? P.dashCd / S.dashCd : 0,
      key: keyName(B.dash),
      pips: S.dashN > 1 ? [S.dashN - P.dashU, S.dashN] : null,
      off: P.st < 12,
    },
    {
      i: "frasco",
      c: "#e0574a",
      key: keyName(B.flask),
      n: P.flasks,
      off: !P.flasks,
    },
  ];
}
function hideInfo() {
  G.info = false;
  $("#info").hidden = true;
}
function unlock() {
  hideInfo();
  if (document.pointerLockElement) document.exitPointerLock();
  for (const k in keys) keys[k] = false;
  inp.fire = inp.alt = false;
}
function begin() {
  G.mode = "play";
  G.paused = false;
  show(null);
  closeCards();
  $("#touch").hidden = !document.body.classList.contains("touch");
  document.body.classList.add("playing");
  G.msgs = [];
  G.cdn = 0;
  if (!meta.guia) {
    firstGuide();
    return;
  }
  lock();
}
function newRun(coop) {
  auInit();
  G.party = {};
  G.cirioB = 0;
  G.coop = coop === true;
  P = newPlayer(opt.cls);
  recalc();
  P.hp = S.hp;
  P.st = S.st;
  P.mp = S.mp;
  G.seed = (Math.random() * 4294967295) >>> 0;
  G.cleared = 0;
  G.dif = Math.min(opt.dif, meta.dmax);
  G.hz = opt.modo === 1 ? hzNew(1) : null;
  G.hzLoot = false;
  G.hzWon = 0;
  G.lives = 3 + (meta.up.cirio || 0);
  G.wn = 0;
  begin();
  enterFloor(1, true);
  save();
}
function contRun(k = "run") {
  const r = store.get(k);
  if (!r || !(r.me || r.P)) return;
  auInit();
  G.party = r.party && typeof r.party === "object" ? r.party : {};
  if (r.me) {
    P = loadChar(r.me);
    opt.cls = P.cls;
  } else {
    P = Object.assign(newPlayer(r.P.cls), r.P);
    for (const k in P.boons)
      if (!own(BOONS, k)) {
        P.lvQ += P.boons[k];
        delete P.boons[k];
      } else P.boons[k] = Math.min(P.boons[k], BOONS[k].mx);
    P.w = P.w.map((w, i) =>
      own(WP, w.b) && WP[w.b].c === P.cls ? w : { ...w, b: CLS[P.cls].w[i] },
    );
    P.hpF = 0.8;
  }
  const op = P.opened;
  G.coop = k === "runc";
  G.seed = r.seed;
  G.dif = num(r.dif, 0, DIFS.length - 1) | 0;
  G.cleared = 0;
  G.lives = r.lives;
  G.cirioB = r.cb ? 1 : 0;
  G.wn = 0;
  G.hz = r.hz ? hzNew(r.hz) : null;
  G.hzLoot = false;
  G.hzWon = 0;
  begin();
  recalc();
  P.st = S.st;
  P.mp = S.mp;
  loadFloor(r.floor);
  wakeUp(op);
  G.cleared = r.cleared;
  for (const q of G.F.rooms)
    if (bit(G.cleared, q.id)) {
      G.seen.add(q.id);
      rewardChest(q.id);
    }
  floorBanner();
}
const newCode = () => {
  const a = "ABCDEFGHJKLMNPRSTUVWXYZ";
  let s = "";
  for (let i = 0; i < 4; i++) s += a[(Math.random() * a.length) | 0];
  return s;
};
const netMsg = (e) =>
  e && e.message === "nored"
    ? "Esta vista no puede conectar jugadores. Abre el juego desde claude.ai con tu sesión iniciada, o usa «Jugar.bat» de la carpeta del juego."
    : "No se ha podido conectar. Inténtalo de nuevo.";
async function hostGame(code) {
  const c = code || newCode();
  await Net.open(c);
  Net.takeSeat();
  return c;
}
const chooseChar = (l) =>
  new Promise((ok) => {
    const b = $("#nmsg");
    b.replaceChildren(
      "Hay personajes guardados en esta partida. ¿Eres alguno?",
      el("br"),
    );
    const add = (t, v) => {
      const q = el("button", "", t);
      q.onclick = () => {
        b.textContent = "Conectando…";
        ok(v);
      };
      b.append(q);
    };
    for (const c of l)
      add(
        String(c.n).slice(0, 16) +
          " · " +
          CLS[num(c.k, 0, CLS.length - 1) | 0].n +
          ", nivel " +
          (num(c.lv, 1, 999, 1) | 0),
        c,
      );
    add("Empezar de cero con " + CLS[opt.cls].n, null);
  });
async function joinGame(code) {
  code = code.trim().toUpperCase();
  if (!/^[A-Z]{4}$/.test(code)) throw new Error("code");
  auInit();
  await Net.open(code);
  const t0 = performance.now();
  while (!(Net.peers.get(Net.order()[0]) || { p: {} }).p.w) {
    if (performance.now() - t0 > 7000) {
      Net.close();
      throw new Error("empty");
    }
    await new Promise((r) => setTimeout(r, 120));
  }
  const hp = Net.peers.get(Net.order()[0]).p,
    taken = [...Net.peers.values()].some(
      (q) => +q.p.j > 0 && key(q.p.n) === key(opt.name),
    );
  if (taken) {
    Net.close();
    throw new Error("name");
  }
  const sv = (Array.isArray(hp.w.sc) ? hp.w.sc : [])
    .slice(0, 4)
    .filter((c) => c && typeof c === "object" && key(c.n));
  let mine =
    sv.find(
      (c) =>
        key(c.n) === key(opt.name) &&
        (num(c.k, 0, CLS.length - 1) | 0) === opt.cls,
    ) || null;
  if (!mine && sv.length) mine = await chooseChar(sv);
  /* solo se recupera solo si es la misma clase que has elegido; si no, se pregunta */ if (
    !Net.on
  )
    throw new Error("empty");
  if (mine) {
    opt.name = String(mine.n).slice(0, 16);
    store.set("opt", opt);
  }
  G.wn = 0;
  G.seed = -1;
  G.party = {};
  G.coop = true;
  const f = num(hp.w.f, 1, 9999, 1) | 0,
    sd = num(hp.w.r, 0, 4294967295, 1) >>> 0;
  if (mine) {
    P = loadChar(mine);
    opt.cls = P.cls;
  } else {
    P = newPlayer(opt.cls);
    if (f > 1 || num(hp.lv, 1, 999, 1) > 2) {
      const ls = [...Net.peers.values()]
        .filter((q) => +q.p.j > 0)
        .map((q) => num(q.p.lv, 1, 999, 1));
      P.lv = Math.max(1, Math.round(ls.reduce((a, b) => a + b, 0) / ls.length));
      P.lvQ = P.lv - 1;
      for (const w of P.w) {
        w.lvl = Math.max(1, Math.round(f * 0.85));
        w.r = f > 4 ? 1 : 0;
      }
    }
  }
  const op = P.opened;
  recalc();
  Net.takeSeat();
  begin();
  applyWorld(true);
  wakeUp(mine ? op : null);
  for (const c of level.chests)
    if (P.opened.includes(c.id)) {
      c.open = true;
      c.k = 1;
    }
  if (mine)
    msg(
      "Recuperas tu personaje: " + CLS[P.cls].n + ", nivel " + P.lv,
      "#ffd27a",
    );
  save();
}
function toTitle() {
  heroName = "";
  G.hidC = null;
  G.cardQ = [];
  $("#logro").hidden = true;
  G.toasts = [];
  G.toastOn = 0;
  Net.close();
  for (const a of G.allies.values()) freeModel(a.m);
  G.allies.clear();
  unlock();
  G.mode = "title";
  G.paused = false;
  closeCards();
  document.body.classList.remove("playing");
  $("#touch").hidden = true;
  $("#banner").className = "";
  P = null;
  G.seed = 77;
  loadFloor(1);
  AU.int = AU.boss = 0;
  GFX.hurt = GFX.low = 0;
  drawTitle();
  show("title");
}
function bonesFor() {
  return Math.round((G.floor * 6 + P.kills * 0.25) * DIFS[G.dif].r);
}
function endRun(win) {
  G.mode = "over";
  $("#logro").hidden = true;
  store.del(runKey());
  const b = bonesFor();
  meta.bones += b;
  store.set("meta", meta);
  const t = Math.round(P.t / 60);
  Net.close();
  unlock();
  $("#touch").hidden = true;
  closeCards();
  document.body.classList.remove("playing");
  $("#over h2").textContent =
    win && G.hz
      ? "La horda se rinde"
      : win
        ? "La vigilia termina"
        : "Se apagó el último cirio";
  $("#oicon").replaceChildren(icon(win ? "corona" : "s_kill"));
  $("#over p").textContent =
    win && G.hz
      ? "Veinte oleadas y cuatro jefes. Nadie más cruza el río esta noche."
      : win
        ? "El Rey duerme y tú subes con la última vela encendida."
        : "La oscuridad se queda con lo que llevabas. Los huesos, no.";
  $("#ostat").replaceChildren(
    ...[
      G.hz ? ["puerta", "Oleada", G.hz.w] : ["puerta", "Planta", G.floor],
      ["s_crit", "Nivel", P.lv],
      ["s_kill", "Muertos", P.kills],
      ["cirio", "Minutos", t],
      ["hueso", "Huesos ganados", b],
    ].map(([i, n, v]) => {
      const d = el("div");
      d.append(icon(i), el("b", "", v), el("span", "", n));
      return d;
    }),
  );
  show("over");
  AU.int = AU.boss = 0;
}
function showEnd() {
  closeCards();
  $("#banner").className = "";
  meta.wins++;
  const dOld = meta.dmax;
  meta.dmax = Math.max(meta.dmax, Math.min(G.dif + 1, DIFS.length - 1));
  store.set("meta", meta);
  unlock();
  const b = $("#end .t");
  b.replaceChildren(...ENDTXT.map((t) => el("p", "", t)));
  if (meta.dmax > dOld) b.append(el("p", "", "Dificultad desbloqueada: " + DIFS[meta.dmax].n));
  show("end");
  sfx("altar");
}
// Escape también suelta el ratón: el navegador puede avisar dos veces, así que se ignora el segundo aviso
function pause() {
  if (G.mode !== "play" || G.menu) return;
  G.pauseAt = performance.now();
  unlock();
  G.paused = true;
  drawPause();
  show("pause");
}
function resume(key) {
  if (performance.now() - (G.pauseAt || 0) < 250) return;
  G.bind = null;
  store.set("opt", opt);
  if (key && !document.body.classList.contains("touch")) {
    show("veil");
    return;
  }
  /* con teclado el navegador no deja recuperar el ratón: se vuelve con un clic */ G.paused = false;
  show(null);
  G.resAt = performance.now();
  relock(8);
}
// tras soltar el ratón, el navegador tarda un momento en dejar capturarlo otra vez: se reintenta
function relock(n) {
  if (G.mode !== "play" || G.menu || document.pointerLockElement || n <= 0)
    return;
  lock();
  setTimeout(() => relock(n - 1), 300);
}
// armería de pruebas (solo jugando en solitario): equipa cualquier arma de tu clase en la mano que llevas
function armory() {
  if (!P || Net.on || G.mode !== "play") return;
  const cur = P.w[P.cur],
    lv = cur.lvl || 1;
  showCards({
    hi: "w_" + cur.b,
    title: "Armería de pruebas",
    col: "#ffd27a",
    sub:
      "Elige un arma para probarla. Se pone en tu arma " +
      SLOT[P.cur] +
      ", al mismo nivel que la que llevas.",
    o: clsW().map((b) => ({
      i: "w_" + b,
      tc: b === cur.b ? "#8a7a5a" : RAR[0].c,
      g:
        b === cur.b
          ? "La llevas ahora"
          : P.w[P.cur ^ 1].b === b
            ? "La llevas en la otra mano"
            : "Arma",
      n: WP[b].n,
      d: wShort(mkW(b, 0, lv)),
      f: () => {
        closeCards();
        if (P.w[P.cur ^ 1].b === b) {
          P.cur ^= 1;
        } else P.w[P.cur] = mkW(b, 0, lv);
        P.swap = 0.28;
        P.atk = null;
        recalc();
        P.mp = S.mp;
        P.st = S.st;
        sfx("flip");
      },
    })),
  });
}
function drawPause() {
  $("#barm").hidden = Net.on;
  $("#pcode").textContent = Net.on ? "Sala " + Net.code : "";
  $("#bopen").hidden = Net.on;
  $("#pnote").textContent = Net.on
    ? "En cooperativo el juego no se detiene. " + grpLine()
    : "";
  multiTab("#ptab", ["optbox", "keybox"]);
}
// ficha de personaje: todo lo que cuenta para el daño, con los números reales
function statRows() {
  const W = P.w[P.cur],
    d = WP[W.b],
    one = wDmg(W) * S.dmg * (d.n5 || d.fan ? (d.n5 || d.fan) + S.salva : 1),
    fast = S.fast * (W.a.includes("prisa") ? 1.15 : 1),
    crit = S.crit + (d.crit || 0) + (W.a.includes("filo") ? 0.12 : 0),
    cyc = d.slow ? d.rate / fast : (d.rate * S.tanda) / fast + S.pausa,
    hits = d.slow ? 1 : S.tanda - 1 + S.last,
    p = (v) => Math.round(v * 100) + " %",
    n1 = (v) => v.toFixed(1).replace(".", ","),
    lee =
      S.leech +
      (W.a.includes("sangre") ? 0.04 : 0) +
      ((d.leech || 0) + (d.drain || 0)) * S.hambre,
    t = Math.round(P.t);
  return [
    [
      "s_dmg",
      "Daño por " +
        (d.t === "melee" ? "golpe" : d.t === "summon" ? "mordisco" : "disparo"),
      Math.round(one),
    ],
    [
      "s_dmg",
      "Daño por segundo",
      Math.round(((one * hits) / cyc) * (1 + crit * (S.critD - 1))),
    ],
    d.slow
      ? null
      : [
          "t_remate",
          "Golpes por tanda",
          S.tanda + " (el último × " + n1(S.last) + ")",
        ],
    ["s_crit", "Probabilidad de crítico", p(crit)],
    ["c_letal", "Daño crítico", "× " + n1(S.critD)],
    ["s_vida", "Vida", Math.ceil(P.hp) + " / " + S.hp],
    ["s_arm", "Daño que evitas", p(1 - S.red)],
    ["s_st", "Aguante", Math.round(S.st) + " (+" + n1(S.stR) + " por segundo)"],
    ["s_mp", "Maná", Math.round(S.mp) + " (+" + n1(S.mpR) + " por segundo)"],
    ["s_vel", "Velocidad", n1(S.sp) + " m/s"],
    S.cdr < 1
      ? ["ritmo", "Reducción de recarga", Math.round((1 - S.cdr) * 100) + " %"]
      : null,
    ["ritmo", "Ataques por segundo", n1(fast / d.rate)],
    ["s_dash", "Esquivas", S.dashN + " (" + n1(S.dashCd) + " s cada una)"],
    lee ? ["t_sed", "Robo de vida", p(lee)] : null,
    S.burn || d.bleed || W.a.includes("fuego")
      ? [
          ["t_sed", "c_veneno", "h_ascua", "b_sed", "n_plaga"][P.cls],
          ["Quemar", "Envenenar", "Quemar", "Hacer sangrar", "Pudrir"][P.cls],
          p(W.a.includes("fuego") ? 1 : Math.min(1, S.burn + (d.bleed || 0))),
        ]
      : null,
    S.ice || d.ice || W.a.includes("hielo")
      ? ["h_frio", "Ralentizar", p(d.ice || W.a.includes("hielo") ? 1 : S.ice)]
      : null,
    ["a" + P.cls, CLS[P.cls].ab.n, n1(S.abCd) + " s de recarga"],
    S.thorns ? ["t_puas", "Daño devuelto", S.thorns] : null,
    P.curse
      ? [
          "s_kill",
          "Maldición " + ROMAN(P.curse),
          "−" +
            Math.round((1 - CURSE_HP ** P.curse) * 100) +
            " % vida, −" +
            Math.round((1 - CURSE_DM ** P.curse) * 100) +
            " % daño",
        ]
      : null,
    ["s_kill", "Enemigos muertos", P.kills],
    ["cirio", "Tiempo", Math.floor(t / 60) + " min " + (t % 60) + " s"],
  ].filter(Boolean);
}
function statBox() {
  const b = el("div", "stats");
  for (const [i, n, v] of statRows()) {
    const r = el("div", "bo"),
      l = el("span");
    l.append(icon(i), n);
    r.append(l, el("em", "", v));
    b.append(r);
  }
  return b;
}
function toggleInfo() {
  G.info = !G.info;
  if (G.info) {
    for (const k in keys) keys[k] = false;
    inp.fire = inp.alt = false;
    inp.mx = inp.my = 0;
  }
  $("#info").hidden = !G.info;
  G.infoT = 0.5;
  if (G.info) drawInfo();
}
// panel de estadísticas (tecla C): una tarjeta por jugador, con armas, clic derecho, habilidad (R) y dones; se desplaza con la rueda
const ALTD = {
  giro: "Giro: vuelta entera que golpea todo a tu alrededor",
  carga: "Carga: embistes hacia delante atropellando",
  salto: "Salto: saltas y clavas el arma en el suelo",
  cargado: "Disparo cargado: mantén y suelta, atraviesa a varios",
  abanico: "Doble: lanzas dos a la vez",
};
function altDescW(b) {
  const d = WP[b];
  if (SALT[b]) return SALT[b].n + " (" + SALT[b].mp + " de maná)";
  if (d.heal) return "Curarte: un cuarto de tu vida (30 de maná)";
  if (d.alt) return ALTD[d.alt] || d.alt;
  return d.t === "melee"
    ? "Bloquear: paras los golpes de frente; justo a tiempo, los devuelves"
    : "Onda: daña y empuja a tu alrededor";
}
function infoCards() {
  const one = (name, c, lv, w, cur, bo, me, eq) => {
    const d = el("div", "who1" + (me ? " me" : "")),
      h = el("h3", "", name);
    d.style.setProperty("--cc", CLS[c].col);
    h.style.color = CLS[c].col;
    d.append(h, el("p", "", CLS[c].n + ", nivel " + lv));
    w.forEach((q, i) => {
      const r = el("div", "gear"),
        b = el("b", "", wName(q)),
        dw = WP[q.b],
        e = (dw.e || "").replace(
          /\.? ?(Clic derecho:|Con el botón secundario).*$/,
          "",
        );
      b.style.color = RAR[q.r].c;
      const st =
        (dw.heal ? "Cura, sin daño" : Math.round(wDmg(q)) + " de daño") +
        ", " +
        (dw.mana
          ? String(dw.mana).replace(".", ",") + " de maná"
          : dw.st + " de aguante");
      r.append(
        icon("w_" + q.b, RAR[q.r].c),
        b,
        el(
          "span",
          "gq",
          (i === cur ? "En la mano" : "A la espalda") +
            " · " +
            RAR[q.r].n +
            " · " +
            st,
        ),
        el("span", "", e),
        el("span", "galt", "Clic derecho · " + altDescW(q.b)),
      );
      d.append(r);
    });
    const A = CLS[c].ab,
      ab = el("div", "gear abil");
    ab.append(
      icon("a" + c, "#" + new THREE.Color(A.c).getHexString()),
      el("b", "", A.n + " (R)"),
      el("span", "", A.d),
      el(
        "span",
        "gq",
        "Recarga " +
          (me ? String(Math.round(S.abCd * 10) / 10).replace(".", ",") : A.cd) +
          " s",
      ),
    );
    d.append(el("h4", "", "Habilidad"), ab);
    d.append(el("h4", "", "Equipo"), eqBox(eq));
    if (me)
      d.append(
        el("h4", "", "Estadísticas con " + WP[P.w[P.cur].b].n.toLowerCase()),
        statBox(),
      );
    const e = Object.entries(bo);
    d.append(el("h4", "", e.length ? "Dones" : "Sin dones todavía"));
    const bs = el("div", "stats");
    d.append(bs);
    for (const [k, n] of e) {
      const r = el("div", "bo");
      const l = el("span");
      l.append(icon(k), BOONS[k].n);
      r.append(l, el("em", "", BOONS[k].v(n)));
      r.title = BOONS[k].d;
      bs.append(r);
    }
    return d;
  };
  return [
    one(opt.name || "Tú", P.cls, P.lv, P.w, P.cur, P.boons, true, P.eq),
    ...[...G.allies.values()]
      .filter((a) => a.gear)
      .map((a) =>
        one(
          a.name,
          a.k,
          a.lv,
          a.gear.w,
          a.gear.cur,
          readGear({ wp: [], bo: a.bo }).bo,
          false,
          readEq(a.eq),
        ),
      ),
  ];
}
function drawInfo() {
  const b = $("#info"),
    y = b.scrollTop;
  b.replaceChildren(...infoCards());
  b.scrollTop = y;
  b.classList.toggle("more", b.scrollTop + b.clientHeight < b.scrollHeight - 8);
}
addEventListener(
  "wheel",
  (e) => {
    if (!G.info) return;
    const b = $("#info");
    b.scrollTop += e.deltaY;
    b.classList.toggle(
      "more",
      b.scrollTop + b.clientHeight < b.scrollHeight - 8,
    );
  },
  { passive: true },
);
function needName(t) {
  if (key(opt.name)) return true;
  $(t).textContent =
    "Escribe antes tu nombre: sirve para guardar tu personaje.";
  if (t === "#nmsg") $("#nm").focus();
  else {
    const n = el("input");
    n.type = "text";
    n.maxLength = 16;
    n.placeholder = "Tu nombre";
    n.oninput = () => {
      opt.name = n.value.slice(0, 16);
      store.set("opt", opt);
    };
    $(t).append(" ", n);
    n.focus();
  }
  return false;
}
function drawCoop() {
  const r = store.get("runc"),
    b = $("#bback"),
    ok = r && r.me;
  b.hidden = !ok;
  $("#bhost").textContent = ok ? "Abrir partida nueva" : "Abrir sala";
  $("#bhost").classList.toggle("main", !ok);
  $("#psave").textContent = "";
  if (ok) {
    const l = Object.values(r.party || {})
      .filter((c) => c && key(c.n) !== key(r.me.n))
      .map(
        (c) =>
          String(c.n).slice(0, 16) +
          " (" +
          CLS[num(c.k, 0, CLS.length - 1) | 0].n +
          ", nivel " +
          (num(c.lv, 1, 999, 1) | 0) +
          ")",
      );
    b.textContent = r.hz
      ? "Retomar la horda, oleada " + r.hz
      : "Retomar en la planta " + r.floor;
    $("#psave").textContent =
      "Partida guardada: " +
      r.me.n +
      " (" +
      CLS[num(r.me.k, 0, CLS.length - 1) | 0].n +
      ", nivel " +
      r.me.lv +
      ")" +
      (l.length ? " con " + l.join(", ") : "") +
      ". Quien vuelva con el mismo nombre recupera su personaje. Una partida nueva la sustituye.";
  }
}
const seg = (id, l, cur, set, lock) =>
  $(id).replaceChildren(
    ...l.map((q, i) => {
      const locked = lock !== undefined && i > lock,
        e = el("button", locked ? "lock" : "", locked ? "\u{1F512} " + q.n : q.n);
      e.setAttribute("aria-pressed", i === cur);
      if (locked) {
        e.disabled = true;
        e.title = "Gana una partida en la dificultad anterior: " + l[i - 1].n;
        return e;
      }
      e.onclick = () => {
        set(i);
        store.set("opt", opt);
        drawTitle();
      };
      return e;
    }),
  );
function drawTitle() {
  const r = store.get("run"),
    c = $("#bcont");
  c.hidden = !r;
  if (r)
    c.textContent = r.hz
      ? "Continuar la horda, oleada " + r.hz
      : "Continuar, planta " + r.floor;
  $("#nm").value = opt.name;
  $("#best").textContent = meta.best
    ? "Lo más hondo que has llegado: planta " + meta.best
    : "Nueve plantas hasta el Rey. Después, ninguna es la última.";
  const difUI = () => {
    for (const id of ["#dif", "#dif2"])
      if ($(id))
        seg(
          id,
          DIFS,
          opt.dif,
          (i) => {
            opt.dif = i;
            difUI();
          },
          meta.dmax,
        );
    for (const id of ["#difd", "#difd2"]) if ($(id)) difShow($(id));
  };
  difUI();
  for (const id of ["#modo", "#modo2"])
    if ($(id))
      seg(id, MODOS, opt.modo || 0, (i) => {
        opt.modo = i;
      });
  for (const id of ["#modod", "#modod2"])
    if ($(id)) $(id).textContent = MODOS[opt.modo || 0].d;
  difShow($("#difd"));
  const pick = (i) => {
    opt.cls = i;
  };
  for (const id of ["#cls", "#cls2"])
    $(id).replaceChildren(
      ...CLS.map((q, i) => {
        const e = el("button", "cls");
        e.setAttribute("aria-pressed", i === opt.cls);
        e.append(icon("cl" + i, q.col), el("b", "", q.n));
        e.onclick = () => {
          pick(i);
          store.set("opt", opt);
          drawTitle();
        };
        return e;
      }),
    );
  const q = CLS[opt.cls],
    bar = (n, v, t, k) => {
      const d = el("div", "sb " + k),
        b = el("div", "bar"),
        f = el("i");
      f.style.width = v * 100 + "%";
      b.append(f);
      d.append(el("span", "", n), b, el("em", "", t));
      return d;
    };
  for (const [cs, cw] of [
    ["#cstat", "#cwep"],
    ["#cstat2", "#cwep2"],
  ]) {
    if (!$(cs)) continue;
    $(cs).replaceChildren(
      bar("Vida", q.hp / 140, q.hp, "v"),
      bar("Aguante", q.st / 130, q.st, "a"),
      ...(q.nomp ? [] : [bar("Maná", q.mp / 130, q.mp, "f")]),
      bar(
        "Velocidad",
        (q.sp - 5) / 1.8,
        q.sp.toFixed(1).replace(".", ","),
        "r",
      ),
    );
    $(cs).append(el("p", "cd", q.d));
    const ab = el("div", "cab");
    ab.append(
      icon("a" + opt.cls, q.col),
      el("b", "", q.ab.n),
      el("span", "", q.ab.d),
    );
    $(cw).replaceChildren(
      ab,
      ...Object.keys(WP)
        .filter((b) => WP[b].c === opt.cls)
        .sort(
          (a, b) =>
            (q.w.includes(a) ? q.w.indexOf(a) : 9) -
            (q.w.includes(b) ? q.w.indexOf(b) : 9),
        )
        .map((b) => {
          const d = el("div", q.w.includes(b) ? "own" : ""),
            h = WP[b].hand,
            k = q.w.indexOf(b);
          d.append(
            icon(
              "w_" + b,
              h
                ? "#" +
                    new THREE.Color(h)
                      .lerp(new THREE.Color(0xffffff), 0.2)
                      .getHexString()
                : "",
            ),
            WP[b].n +
              (k === 0 ? " (principal)" : k === 1 ? " (secundaria)" : ""),
          );
          d.append(
            el(
              "small",
              "",
              (WP[b].mana
                ? String(WP[b].mana).replace(".", ",") + " de maná. "
                : "") + (WP[b].e || ""),
            ),
          );
          d.title = WP[b].e;
          return d;
        }),
    );
    if (cw === "#cwep") {
      const dd = el("p");
      dd.id = "cwepd";
      const ws = [...$(cw).children].filter((d) => d.querySelector("small")),
        set = (d) => {
          dd.textContent = d.querySelector("small").textContent;
          ws.forEach((x) => x.classList.toggle("cur", x === d));
        };
      ws.forEach((d) => {
        d.tabIndex = 0;
        d.title = "";
        d.onmouseenter = d.onfocus = d.onclick = () => set(d);
      });
      $(cw).append(dd);
      if (ws[0]) set(ws[0]);
    }
  }
}
function drawKeys() {
  $("#klist").replaceChildren(
    ...Object.entries(ACTIONS).map(([k, a]) => {
      const r = el("div", "krow"),
        b = el(
          "button",
          G.bind === k ? "wait" : "",
          G.bind === k ? "Pulsa una tecla…" : keyName(B[k], true),
        );
      b.setAttribute("aria-label", "Cambiar " + a[0]);
      b.onclick = () => {
        G.bind = k;
        drawKeys();
      };
      r.append(el("span", "", a[0]), b);
      return r;
    }),
  );
}
function drawRel() {
  $("#bones").textContent =
    "Tienes " + meta.bones + " huesos. Se ganan al terminar cada partida.";
  $("#rels").replaceChildren(
    ...Object.entries(META).map(([k, [n, d, mx, c]]) => {
      const l = meta.up[k] || 0,
        p = c * (l + 1),
        e = el("button", "rel"),
        pp = el("div", "pips");
      for (let i = 0; i < mx; i++) pp.append(el("i", i < l ? "on" : ""));
      e.append(
        icon(META_IC[k] || "hueso"),
        el("b", "", n),
        el("span", "", d),
        pp,
        el("em", "", l >= mx ? "Completa" : p + " huesos"),
      );
      e.disabled = l >= mx || meta.bones < p;
      e.onclick = () => {
        meta.bones -= p;
        meta.up[k] = l + 1;
        store.set("meta", meta);
        sfx("altar");
        drawRel();
      };
      return e;
    }),
  );
}
function bindUI() {
  $("#bplay").onclick = () => show("select");
  $("#bnew").onclick = () => newRun();
  $("#bcont").onclick = () => contRun();
  $("#b2log").onclick = () => {
    drawLogros();
    show("logros");
  };
  $("#b2rel").onclick = () => {
    drawRel();
    show("relics");
  };
  $("#brel").onclick = () => {
    drawRel();
    show("relics");
  };
  $("#bopt").onclick = () => sub("Opciones", ["optbox", "keybox"]);
  for (const b of document.querySelectorAll("#pause nav [data-t]"))
    b.onclick = () => multiTab("#ptab", b.dataset.t.split(" "));
  $("#bhelp").onclick = () => sub("Ayuda", ["helpbox", "guiabox"]);
  $("#bguia").onclick = closeGuide;
  $("#veil").onclick = () => {
    G.paused = false;
    show(null);
    G.resAt = performance.now();
    lock(true);
  };
  $("#kreset").onclick = () => {
    for (const k in B) B[k] = ACTIONS[k][1];
    delete opt.keys;
    store.set("opt", opt);
    G.bind = null;
    drawKeys();
  };
  $("#bcoop").onclick = () => {
    drawCoop();
    $("#nmsg").textContent = "";
    show("coop");
    Net.ready();
  };
  for (const b of document.querySelectorAll(".back")) b.onclick = home;
  document.addEventListener("pointerover", (e) => {
    const b = e.target.closest && e.target.closest("button");
    if (b && b !== G.hov && !b.disabled && e.pointerType === "mouse")
      ui("hover");
    G.hov = b;
  });
  document.addEventListener("click", (e) => {
    const b = e.target.closest && e.target.closest("button");
    if (b && !b.closest("#touch"))
      ui(
        b.classList.contains("back")
          ? "back"
          : b.classList.contains("main")
            ? "ok"
            : "click",
      );
  });
  $("#nm").oninput = (e) => {
    opt.name = e.target.value.slice(0, 16);
    store.set("opt", opt);
  };
  const busy = async (b, f) => {
    const m = $("#nmsg");
    b.disabled = true;
    m.textContent = "Conectando…";
    try {
      await f();
      m.textContent = "";
    } catch (e) {
      m.textContent =
        e.message === "empty"
          ? "No hay nadie en esa sala. Revisa el código."
          : e.message === "name"
            ? "Ya hay alguien con ese nombre en la sala. Usa otro."
            : e.message === "code"
              ? "El código son cuatro letras."
              : netMsg(e);
    }
    b.disabled = false;
  };
  $("#bback").onclick = (e) => {
    if (!needName("#nmsg")) return;
    auInit();
    busy(e.target, async () => {
      const c = await hostGame();
      contRun("runc");
      msg("Partida recuperada. Código: " + c, "#ffd27a");
    });
  };
  $("#bhost").onclick = (e) => {
    if (!needName("#nmsg")) return;
    auInit();
    busy(e.target, async () => {
      const c = await hostGame();
      newRun(true);
      msg("Sala abierta. Código: " + c, "#ffd27a");
    });
  };
  $("#bjoin").onclick = (e) =>
    needName("#nmsg") && busy(e.target, () => joinGame($("#code").value));
  $("#code").onkeydown = (e) => {
    if (e.key === "Enter") $("#bjoin").click();
  };
  $("#bres").onclick = () => resume();
  $("#barm").onclick = () => {
    G.pauseAt = 0;
    resume();
    setTimeout(armory, 60);
  };
  $("#bquit").onclick = () => {
    save();
    toTitle();
  };
  $("#bopen").onclick = async (e) => {
    const b = e.target;
    b.disabled = true;
    $("#pcode").textContent = "Conectando…";
    try {
      if (!needName("#pcode")) {
        b.disabled = false;
        return;
      }
      await hostGame();
      if (!G.coop) {
        store.del("run");
        G.coop = true;
      }
      save();
      drawPause();
    } catch (x) {
      $("#pcode").textContent = netMsg(x);
    }
    b.disabled = false;
  };
  $("#bover").onclick = toTitle;
  $("#bgo").onclick = () => {
    show(null);
    msg("El pozo no tiene fondo", "#ffd27a");
    lock();
  };
  $("#bfin").onclick = () => endRun(true);
  const rg = (id, k, f) => {
    const e = $(id);
    e.value = opt[k];
    e.oninput = () => {
      opt[k] = +e.value;
      f && f();
      store.set("opt", opt);
    };
  };
  rg("#osens", "sens");
  rg("#ovol", "vol", () => auVol(opt.vol, opt.mus));
  rg("#omus", "mus", () => auVol(opt.vol, opt.mus));
  $("#oq").value = opt.q;
  $("#oq").onchange = (e) => {
    opt.q = e.target.value;
    store.set("opt", opt);
    setQ();
  };
  $("#ovhs").value = opt.vhs ? "1" : "0";
  $("#ovhs").onchange = (e) => {
    opt.vhs = e.target.value === "1";
    store.set("opt", opt);
    resize();
  };
  const press = (c) => {
    if (c === B.use && closeByUse()) return;
      if (
        G.info &&
        G.mode === "play" &&
        c !== B.info &&
        c !== B.pause &&
        c !== B.map
      )
        return;
      /* con las estadísticas abiertas, el juego no recibe nada */ keys[c] =
        true;
      if (c === B.fire) inp.fire = true;
      if (c === B.alt) inp.alt = true;
      if (c === B.jump) doJump();
      if (c === B.dash) doDash();
      if (c === B.swap) swapW();
      if (c === B.flask) doFlask();
      if (c === B.use) interact();
      if (c === B.hab) doAbility();
      if (c === B.reroll) reroll();
      if (c === B.cards && G.mode === "play") toggleCards();
      if (G.cards && G.cards.o.length > 3 && /^(Digit|Numpad)[4-6]$/.test(c))
        pickCard(+c.slice(-1) - 1);
      if (c === B.info) toggleInfo();
      if (c === B.map && G.mode === "play") toggleMap();
      if (c === B.c1) pickCard(0);
      if (c === B.c2) pickCard(1);
      if (c === B.c3) pickCard(2);
      if (c === B.pause) pause();
    },
    rel = (c) => {
      keys[c] = false;
      if (c === B.fire) inp.fire = false;
      if (c === B.alt) inp.alt = false;
    };
  const bind = (c) => {
    const a = G.bind;
    G.bind = null;
    if (c !== "Escape") {
      for (const k in B) if (B[k] === c && k !== a) B[k] = B[a];
      B[a] = c;
      opt.keys = { ...B };
      store.set("opt", opt);
    }
    drawKeys();
  };
  addEventListener(
    "keydown",
    (e) => {
      if (G.bind) {
        e.preventDefault();
        bind(e.code);
        return;
      }
      if (e.target.tagName === "INPUT") return;
      if (G.mode !== "play" || G.menu) {
        if (e.code === "Escape") {
          e.preventDefault();
          if (e.repeat) return;
          if (G.menu === "pause") resume(true);
          else if (["select", "coop", "relics", "sub"].includes(G.menu)) home();
        } else if (e.code === B.pause && G.menu === "pause" && !e.repeat)
          resume(true);
        return;
      }
      if (Object.values(B).includes(e.code)) e.preventDefault();
      if (e.repeat) return;
      if (e.code === "Escape") {
        if (performance.now() - (G.resAt || 0) > 250) pause();
      } else press(e.code);
    },
    true,
  );
  addEventListener("keyup", (e) => rel(e.code));
  addEventListener("blur", () => {
    for (const k in keys) keys[k] = false;
    inp.fire = inp.alt = false;
  });
  addEventListener(
    "mousedown",
    (e) => {
      if (G.bind) {
        e.preventDefault();
        e.stopPropagation();
        G.bindClick = e.button === 0;
        setTimeout(() => {
          G.bindClick = false;
        }, 400);
        bind("Mouse" + e.button);
      }
    },
    true,
  );
  addEventListener(
    "click",
    (e) => {
      if (G.bindClick) {
        G.bindClick = false;
        e.preventDefault();
        e.stopPropagation();
      }
    },
    true,
  );
  const gl = $("#gl");
  gl.addEventListener("mousedown", (e) => {
    if (G.mode !== "play" || G.menu) return;
    if (!document.pointerLockElement) {
      lock(true);
      if (!G.drag) return;
    }
    e.preventDefault();
    press("Mouse" + e.button);
  });
  addEventListener("mouseup", (e) => rel("Mouse" + e.button));
  addEventListener("contextmenu", (e) => {
    if (G.mode === "play" || G.menu === "pause" || G.menu === "sub")
      e.preventDefault();
  });
  addEventListener("mousemove", (e) => {
    G.cx = e.clientX / innerWidth;
    if (
      G.mode !== "play" ||
      G.menu ||
      G.info ||
      !(document.pointerLockElement || G.drag)
    )
      return;
    if (Math.abs(e.movementX) > 350 || Math.abs(e.movementY) > 350) return;
    inp.mx += e.movementX * 0.0021 * opt.sens;
    inp.my += e.movementY * 0.0021 * opt.sens;
  }); /* la rueda ya no cambia de arma: solo Q */
  document.addEventListener("pointerlockchange", () => {
    if (document.pointerLockElement) {
      if (G.menu || G.mode !== "play") {
        document.exitPointerLock();
        return;
      }
      G.drag = false;
      G.held = true;
      return;
    }
    const had = G.held;
    G.held = false;
    if (
      had &&
      !document.pointerLockElement &&
      G.mode === "play" &&
      !G.menu &&
      !G.drag &&
      !G.info &&
      performance.now() - (G.resAt || 0) > 600
    )
      pause();
  });
  document.addEventListener("pointerlockerror", lockFailed);
  // táctil
  /* táctil: movil.js */
  addEventListener("beforeunload", save);
}
let qLv = 0,
  ms = 16,
  qT = 0;
function setQ() {
  qLv = opt.q === "baja" ? 2 : 0;
  applyQ();
}
function applyQ() {
  GFX.scale = [1, 0.8, 0.62, 0.5][qLv];
  GFX.shadows = qLv < 2;
  resize();
}
let last = 0;
function frame(now) {
  requestAnimationFrame(frame);
  const raw = Math.min(0.25, (now - last) / 1000 || 0.016),
    dt = Math.min(0.05, raw),
    time = now / 1000;
  last = now;
  ms = lerp(ms, raw * 1000, 0.04);
  if (
    opt.q === "auto" &&
    G.mode === "play" &&
    !document.hidden &&
    !window.NOAUTOQ
  ) {
    qT += dt;
    if (qT > 3 && ms > 24 && qLv < 3) {
      qLv++;
      qT = 0;
      applyQ();
    }
  }
  step(dt, time);
}
let hero = null,
  heroName = "",
  camT = null;
const LOOK = {};
function titleCam(dt, time) {
  const r = G.F.rooms[0],
    y = G.F.start.yaw,
    f = [Math.sin(y), Math.cos(y)],
    s = [Math.cos(y), -Math.sin(y)],
    at = (a, b, h) =>
      new V3(r.x + f[0] * a + s[0] * b, h, r.z + f[1] * a + s[1] * b),
    sel = G.menu === "select" || G.menu === "coop",
    wide = innerWidth > innerHeight * 1.15;
  const n = "h" + opt.cls + "|" + lookKey(myLook());
  if (heroName !== n) {
    heroName = n;
    if (hero) freeModel(hero);
    hero = spawnModel("aliado" + opt.cls);
    applyLook(hero, myLook());
    dress(
      hero,
      CLS[opt.cls].w.map((b) => mkW(b, 0, 1)),
      0,
    );
    hero.show = 0;
    const p = at(3.2, 0, 0);
    hero.g.position.copy(p);
    hero.g.rotation.y = y + 0.25;
    scene.add(hero.g);
    burst(p.x, 0.4, p.z, 24, 0xffb060, 2.2, 0.14, 0.8, -1);
  }
  // al elegir clase hace su ataque una vez y luego espera
  const ac = ATKC[CLS[opt.cls].w[0]],
    T0 = clip(ac).T;
  if (sel) hero.show += dt;
  hero.skin.t += dt;
  const atk = hero.show > 0.5 && hero.show < 0.5 + T0;
  animate(
    hero.skin,
    atk ? ac : ATKC[CLS[opt.cls].w[0]] === "shoot" ? "aim" : "stand",
    atk ? hero.show - 0.5 : hero.skin.t,
    !atk,
    1 - Math.exp(-dt * 11),
  );
  hero.g.visible = sel;
  const sw = Math.sin(time * 0.09),
    p = sel
      ? at(wide ? 6.1 : 7.4, wide ? -1.35 : 0, 1.35)
      : at(6.6, -2.2 + sw * 1.3, 1.25),
    q = sel
      ? at(3.2, wide ? -1.2 : 0, wide ? 1.12 : 0.5)
      : at(0, wide ? -1.9 : 0, 2.5),
    k = camT ? 1 - Math.exp(-dt * 3.2) : 1;
  if (!camT) camT = { p, q };
  camT.p.lerp(p, k);
  camT.q.lerp(q, k);
  camera.position.copy(camT.p);
  camera.lookAt(camT.q);
  pLight.position.copy(sel ? at(5, 1.4, 2.4) : camT.p);
  pLight.intensity = sel ? 20 : 9;
  GFX.low = 0;
}
function step(dt, time) {
  if (G.mode === "play") {
    if ((!G.paused && !(G.info && !Net.on)) || Net.on) sim(dt);
  }
  /* solo: las estadísticas pausan el juego */ if (G.mode === "title")
    G.time += dt;
  if (!G.F) return;
  G.spec =
    G.mode === "play" && P.down && G.time - G.dead > 1.8 ? spectate() : null;
  VM.g.visible = !G.spec;
  if (G.mode === "play" && !G.spec) camPlay(dt, time);
  else if (G.mode === "title") titleCam(dt, time);
  else if (hero) hero.g.visible = false;
  if (hero && G.mode !== "title") hero.g.visible = false;
  visuals(dt, time);
  hud(dt, time);
  renderAll(time, G.mode === "play");
}
// segundo plano: el anfitrión sigue simulando aunque el navegador congele la animación
const bgTick = () => {
  if (document.hidden && Net.on && G.mode === "play") sim(0.05);
};
try {
  const w = new Worker(
    URL.createObjectURL(
      new Blob(["setInterval(()=>postMessage(0),50)"], {
        type: "text/javascript",
      }),
    ),
  );
  w.onmessage = bgTick;
  w.onerror = () => setInterval(bgTick, 50);
} catch (e) {
  setInterval(bgTick, 50);
}
function boot() {
  try {
    initGfx($("#gl"));
  } catch (e) {
    $("#load").textContent =
      "Tu navegador no tiene WebGL activado, y el juego lo necesita.";
    return;
  }
  initVM();
  AU.vol = opt.vol;
  AU.mvol = opt.mus;
  G.seed = 77;
  loadFloor(1);
  bindUI();
  drawTitle();
  setQ();
  show("title");
  $("#load").hidden = true;
  addEventListener(
    "pointerdown",
    () => {
      auInit();
    },
    { once: true },
  );
  requestAnimationFrame(frame);
}
// arrancar cuando TODOS los scripts estén cargados (antes, con un temporizador, a veces arrancaba sin los últimos y se quedaba en «Encendiendo las velas…»)
function bootSafe() {
  if (bootSafe.done) return;
  bootSafe.done = 1;
  try {
    boot();
  } catch (e) {
    console.error(e);
    const l = $("#load");
    l.hidden = false;
    l.innerHTML =
      'No se pudo encender el juego. <button onclick="location.reload()">Reintentar</button>';
  }
}
if (document.readyState === "complete") setTimeout(bootSafe, 0);
else addEventListener("load", () => setTimeout(bootSafe, 0));
setTimeout(() => {
  const l = $("#load");
  if (l && !l.hidden && !l.querySelector("button"))
    l.insertAdjacentHTML(
      "beforeend",
      ' <button onclick="location.reload()">Reintentar</button>',
    );
}, 20000);

// cuadro de la dificultad elegida: medidor, nombre, frase y qué cambia
function difShow(box) {
  const i = opt.dif | 0,
    D = DIFS[i],
    pc = (x) => Math.round(Math.abs(x - 1) * 100);
  const seg = box.parentNode.querySelector(".seg");
  if (seg)
    seg.querySelectorAll("button").forEach((b, k) => {
      b.dataset.d = k;
    });
  const m = el("span", "dm");
  for (let k = 0; k < DIFS.length; k++) {
    const t = el("i");
    if (k <= i) t.className = "on";
    m.append(t);
  }
  const top = el("div", "dt");
  top.append(m, el("b", "", D.n), el("span", "", D.d));
  const ch = el("div", "dc");
  ch.append(
    el(
      "span",
      "",
      D.lv ? "+" + D.lv + " niveles a los enemigos" : "Enemigos de tu nivel",
    ),
    el("span", "", (D.dm >= 1 ? "+" : "−") + pc(D.dm) + " % de daño enemigo"),
    D.r > 1 ? el("span", "", "+" + pc(D.r) + " % de ceniza y huesos") : el("span", "", "Recompensa normal"),
    el(
      "span",
      "",
      D.b > 1
        ? "+" + pc(D.b) + " % de enemigos"
        : "Cantidad normal de enemigos",
    ),
  );
  box.className = "difbox d" + i;
  box.replaceChildren(top, ch);
}
