// ---- Salas de evento: un trato a cambio de vida. Una por planta (a partir de la 2) con un 55 % de probabilidad.
// 0 Altar de sangre · 1 Fuente maldita · 2 Mercader oscuro. Cada jugador puede usarla una vez por planta.
// Todo es local de quien lo usa (vida, ceniza, dones): no hace falta sincronizar nada por red.
const EVT = {
  altar: ["Altar de sangre", "Una losa fría y un cuenco seco. Lo que viertas aquí no vuelve: la vida máxima que entregues se pierde hasta el final de la expedición."],
  fuente: ["Fuente maldita", "Un manantial negro bajo la roca. Cada agua da algo distinto, y todas te cobran un trago de sangre."],
  merc: ["Mercader oscuro", "No acepta ceniza. Vende dones que no se encuentran en ningún cofre, y se pagan con sangre."],
  hp: "Tienes {a} de {b} de vida",
  cuesta: "Cuesta {a} de vida",
  no: "No te queda vida para pagar esto",
  irte: ["Marcharte", "No tocar nada"],
  a1: ["Los tres dones", "Tres mejoras a elegir, cada una entre tres cartas"],
  a2: ["Arma de sangre", "Un arma legendaria con dos propiedades, forjada con lo que derramas"],
  a3: ["Pacto del filo", "+45 % de daño el resto de la expedición"],
  a4: ["Pacto de la sed", "Cada baja te cura un 5 % de tu vida máxima"],
  a5: "La piedra bebe. Tu vida máxima baja, y algo te responde.",
  a6: "Del altar de sangre. ",
  a7: ["No aceptarla", "Volver al altar"],
  cobra: "Entregas un {a} % de tu vida máxima ({b} → {c})",
  sellado: "Sellado",
  fa: ["Aguas vivas", "Hasta el final de la expedición: +40 % de aguante y de su recuperación"],
  fb: ["Aguas lunares", "Hasta el final de la expedición: +50 % de maná y de su recuperación, y las habilidades se recargan un 15 % antes"],
  fc: ["Aguas gélidas", "Hasta el final de la expedición: +12 % de velocidad y tus golpes congelan un 25 % más"],
  ma: ["Contrato de sombras", "Para siempre en esta expedición: +12 % de crítico y +0,5 de daño crítico"],
  mb: ["Piel de ceniza", "Para siempre en esta expedición: recibes un 15 % menos de daño y devuelves 15 de daño al golpeado"],
  mc: ["Frasco sin fondo", "Para siempre en esta expedición: +2 frascos máximos y robas un 4 % del daño como vida"],
  f4: "Bebes y algo cambia en ti.",
  m6: "El mercader sonríe. El trato está sellado.",
  f2: ["Lavarte las manos", "Recuperas un 20 % de tu vida sin riesgo"],
  f5: "Te refrescas un poco.",
  m1: ["Un arma maldita", "A cambio del {a} % de tu vida máxima"],
  m2: ["Dos frascos", "A cambio del 15 % de tu vida máxima"],
  m3: ["Un puñado de ceniza", "{a} de ceniza a cambio del 20 % de tu vida máxima"],
  m4: "Del mercader oscuro, a cambio de sangre. ",
  m5: ["No comprarla", "Volver con el mercader"],
  vendido: "Vendido",
  ac: "Rezar ante el altar de sangre",
  fu: "Acercarte a la fuente",
  me: "Hablar con el mercader oscuro",
};
// ---- aspecto de cada sala: se dibuja con las mismas piezas que el resto de decorados
function buildEvento(G, L, c, r, S1, S2, candle) {
  const ax = Math.cos(c.a),
    az = -Math.sin(c.a);
  if (c.ev === 0) {
    // altar de sangre: losa sobre dos columnas, cuenco con sangre y velas
    G.mx("p_losaP", c.x, 0.1, c.z, c.a, 0.9);
    for (const s of [-1, 1]) G.mx("p_columna", c.x + ax * s * 0.55, 0.05, c.z + az * s * 0.55, 0, 0.6);
    G.mx("p_losa", c.x, 0.88, c.z, c.a, 0.3);
    G.mx("p_cuenco", c.x, 0.93, c.z, 0, 1.3, 0xb01818);
    for (const s of [-1, 1]) candle(c.x + ax * s * 1.05, 0, c.z + az * s * 1.05, 0.3);
    candle(c.x + ax * 0.5, 0.93, c.z + az * 0.5, 0.2);
    candle(c.x - ax * 0.5, 0.93, c.z - az * 0.5, 0.14);
  } else if (c.ev === 1) {
    // fuente maldita: pozo cuadrado de barandas de piedra, agua verde y una columna con cuenco
    G.mx("p_losaP", c.x, 0.1, c.z, 0, 1.2);
    for (const [dx, dz, ry] of [[0, -1.2, 0], [0, 1.2, 0], [-1.2, 0, Math.PI / 2], [1.2, 0, Math.PI / 2]])
      G.mx("g_vallac", c.x + dx, 0, c.z + dz, ry, 0.6);
    G.mx("p_losaP", c.x, 0.5, c.z, 0, 1.05, 0x3fbf6a);
    G.mx("p_columna", c.x, 0.3, c.z, 0, 1);
    G.mx("p_cuenco", c.x, 1.7, c.z, 0, 1.5, 0x3fbf6a);
    L.torches.push({ x: c.x, y: 1.2, z: c.z, room: r.id, pw: 0.3 });
  } else {
    // mercader oscuro: mesa larga con sus cosas, un tonel y monedas
    G.mx("p_mesaL", c.x, 0, c.z, c.a + Math.PI / 2, 0.8);
    G.mx("p_cubaD", c.x + ax * 1.7, 0, c.z + az * 1.7, c.a, 0.8);
    G.mx("p_monedasM", c.x - ax * 1.3, 0, c.z - az * 1.3, 1, 0.9);
    G.lathe(ROBE(1.75, 0.42, 0.24), 9, 0x2a1a3a, c.x - Math.sin(c.a) * 1.1, 0, c.z - Math.cos(c.a) * 1.1, 0, 0, 0, 1, 1, 1, 0.05);
    G.sph(0.2, 0x1a1024, c.x - Math.sin(c.a) * 1.1, 1.82, c.z - Math.cos(c.a) * 1.1, 0, 0, 0, 1, 1.2, 1);
  }
}
// ---- dónde está la sala de evento de esta planta
const evRoom = () => G.F && G.F.rooms.find((r) => r.kind === "evento");
const evUsed = () => P.evF === G.floor;
const evCost = (f) => Math.max(1, Math.round(S.hp * f));
const evPay = (f) => P.hp > evCost(f) + 1;
const evTxt = (t, o) => t.replace(/\{(\w)\}/g, (m, k) => o[k]);
function evHurt(f) {
  P.hp = Math.max(1, P.hp - evCost(f));
  GFX.flash = 0.25;
}
function evEnd(txt, col) {
  P.evF = G.floor;
  closeCards();
  G.evOpen = false;
  if (txt) msg(txt, col || "#d9b45f");
  save();
}
function evCards(o) {
  G.evOpen = true;
  showCards(o);
}
const evLeave = () => ({ i: "tienda", n: EVT.irte[0], d: EVT.irte[1], f: () => { closeCards(); G.evOpen = false; } });
function evAltar() {
  const cut = P.hpCut || 0,
    after = (p) => Math.max(8, Math.round((S.hp * (1 - (cut + p) / 100)) / (1 - cut / 100))),
    ok = (p) => cut + p <= HPCUT_MAX,
    pay = (p) => {
      P.hpCut = (P.hpCut || 0) + p;
      recalc();
      GFX.flash = 0.3;
      sfx("altar");
    },
    row = (key, p, ico, ic, bitv, go) => {
      const have = bitv && (P.pact & bitv);
      return {
        i: ico,
        ic,
        n: EVT[key][0],
        d: EVT[key][1] + ". " + evTxt(EVT.cobra, { a: p, b: S.hp, c: after(p) }),
        v: have ? EVT.sellado : undefined,
        x: !!have || !ok(p),
        f: () => {
          if (have || !ok(p)) return sfx("no");
          go();
        },
      };
    },
    done = () => evEnd(EVT.a5, "#e05a5a");
  if (!G.evL || G.evL.f !== G.floor) {
    const w = rollW(true),
      ks = Object.keys(AFX).sort(() => Math.random() - 0.5);
    w.r = 3;
    w.lvl += 2;
    w.a = WP[w.b].heal ? [] : ks.slice(0, 2);
    G.evL = { f: G.floor, w };
  }
  const w = G.evL.w;
  evCards({
    title: EVT.altar[0],
    sub: EVT.altar[1] + " " + evTxt(EVT.hp, { a: Math.ceil(P.hp), b: S.hp }),
    col: "#e05a5a",
    o: [
      row("a1", 18, "cura", "#e05a5a", 0, () => {
        pay(18);
        P.lvQ += 3;
        done();
      }),
      {
        ...row("a2", 25, "w_" + w.b, RAR[w.r].c, 0, () =>
          swapPick(w, {
            note: EVT.a6,
            pay: () => {
              if (!ok(25)) return false;
              pay(25);
              return true;
            },
            done,
            back: { i: "tienda", n: EVT.a7[0], d: EVT.a7[1], f: () => evAltar() },
          }),
        ),
        n: wName(w),
        d: wShort(w) + ". " + evTxt(EVT.cobra, { a: 25, b: S.hp, c: after(25) }),
      },
      row("a3", 15, "t_filo", "#ff8a6a", 1, () => {
        pay(15);
        P.pact = (P.pact | 0) | 1;
        recalc();
        done();
      }),
      row("a4", 15, "frasco", "#ff5a7a", 2, () => {
        pay(15);
        P.pact = (P.pact | 0) | 2;
        recalc();
        done();
      }),
      evLeave(),
    ],
  });
}
function evPact(n, f, bit, ico, ic, done) {
  const have = P.pact & bit;
  return {
    i: ico,
    ic,
    n: n[0],
    d: n[1],
    v: have ? EVT.sellado : evTxt(EVT.cuesta, { a: evCost(f) }),
    x: !!have || !evPay(f),
    f: () => {
      if ((P.pact & bit) || !evPay(f)) return sfx("no");
      evHurt(f);
      P.pact = (P.pact | 0) | bit;
      recalc();
      sfx("altar");
      evEnd(done, "#8dffb0");
    },
  };
}
function evFuente() {
  evCards({
    title: EVT.fuente[0],
    sub: EVT.fuente[1] + " " + evTxt(EVT.hp, { a: Math.ceil(P.hp), b: S.hp }),
    col: "#5fd08a",
    o: [
      evPact(EVT.fa, 0.25, 4, "frasco", "#8dffb0", EVT.f4),
      evPact(EVT.fb, 0.25, 8, "cura", "#9ad0ff", EVT.f4),
      evPact(EVT.fc, 0.25, 16, "swap", "#bfeaff", EVT.f4),
      {
        i: "cura",
        ic: "#8dffb0",
        n: EVT.f2[0],
        d: EVT.f2[1],
        x: P.hp >= S.hp,
        f: () => {
          P.hp = Math.min(S.hp, P.hp + S.hp * 0.2);
          healFx(P.x, P.y, P.z);
          evEnd(EVT.f5, "#8dffb0");
        },
      },
      evLeave(),
    ],
  });
}
function evMerc() {
  if (!G.evW || G.evW.f !== G.floor) {
    const w = rollW(true);
    if (w.r < 1) {
      w.r = 1;
      w.a = WP[w.b].heal ? [] : [Object.keys(AFX)[(Math.random() * Object.keys(AFX).length) | 0]];
    }
    G.evW = { f: G.floor, w };
  }
  const w = G.evW.w,
    sold = (i) => bit(P.evB | 0, i),
    ash = 120 + 40 * G.floor,
    row = (i, f, ico, ic, t, d, go) => ({
      i: ico,
      ic,
      n: t,
      d,
      v: sold(i) ? EVT.vendido : evTxt(EVT.cuesta, { a: evCost(f) }),
      x: sold(i) || !evPay(f),
      f: () => {
        if (sold(i) || !evPay(f)) return sfx("no");
        go(() => {
          evHurt(f);
          P.evB = (P.evB | 0) + 2 ** i;
          sfx("coins");
          save();
        });
      },
    });
  evCards({
    title: EVT.merc[0],
    sub: EVT.merc[1] + " " + evTxt(EVT.hp, { a: Math.ceil(P.hp), b: S.hp }),
    col: "#b080e0",
    o: [
      row(0, 0.35, "w_" + w.b, RAR[w.r].c, wName(w), wShort(w), (pay) =>
        swapPick(w, {
          note: EVT.m4,
          pay: () => {
            if (!evPay(0.35)) return false;
            pay();
            return true;
          },
          done: () => evMerc(),
          back: { i: "tienda", n: EVT.m5[0], d: EVT.m5[1], f: () => evMerc() },
        }),
      ),
      evPact(EVT.ma, 0.3, 32, "t_filo", "#d98aff", EVT.m6),
      evPact(EVT.mb, 0.35, 64, "swap", "#b0b0c0", EVT.m6),
      evPact(EVT.mc, 0.3, 128, "frasco", "#ff7a8a", EVT.m6),
      evLeave(),
    ],
  });
}
// ---- enganche con el juego (sin tocar game.js)
{
  const f0 = findAct;
  findAct = function () {
    const r = evRoom();
    if (r && P && !P.down && !evUsed() && Math.hypot(P.x - r.x, P.z - r.z) < 3)
      return { k: "evento", t: [EVT.ac, EVT.fu, EVT.me][r.ev] };
    return f0.apply(this, arguments);
  };
  const i0 = interact;
  interact = function () {
    if (G.act && G.act.k === "evento") {
      const r = evRoom();
      sfx("altar");
      [evAltar, evFuente, evMerc][r.ev]();
      return;
    }
    return i0.apply(this, arguments);
  };
  const t0 = tickInteract;
  tickInteract = function () {
    const r = t0.apply(this, arguments);
    if (G.evOpen && (!G.cards || !G.act || G.act.k !== "evento")) {
      if (G.cards && !(G.act && G.act.k === "evento")) closeCards();
      G.evOpen = false;
    }
    return r;
  };
  // partículas suaves cerca del decorado
  const h0 = tickHazards;
  tickHazards = function (dt) {
    const r = h0.apply(this, arguments);
    const e = evRoom();
    if (e && typeof ambN === "function" && qLv < 2 && Math.hypot(e.x - P.x, e.z - P.z) < 16) {
      const col = [0xe05a5a, 0x5fd08a, 0xb080e0][e.ev];
      ambN(dt, 6, () => ambP("circle_05", e.x + ambR(-0.9, 0.9), ambR(0.9, 1.3), e.z + ambR(-0.9, 0.9), { c: col, a: 0.7, s: 0.07, life: 2.2, vy: ambR(0.2, 0.5) }));
    }
    return r;
  };
}
