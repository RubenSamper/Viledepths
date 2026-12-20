// ---- Salas de evento: un trato a cambio de vida. Una por planta (a partir de la 2) con un 55 % de probabilidad.
// 0 Altar de sangre · 1 Fuente maldita · 2 Mercader oscuro. Cada jugador puede usarla una vez por planta.
// Todo es local de quien lo usa (vida, ceniza, dones): no hace falta sincronizar nada por red.
const EVT = {
  altar: ["Blood altar", "A cold slab and a dry bowl. What you pour here does not come back: the max health you give is lost for the rest of the expedition."],
  fuente: ["Cursed fountain", "A black spring under the rock. Each water gives something different, and all of them take a sip of blood."],
  merc: ["Dark merchant", "He takes no ash. He sells gifts you will not find in any chest, paid for in blood."],
  hp: "You have {a} of {b} health",
  cuesta: "Costs {a} health",
  no: "You don't have enough health to pay this",
  irte: ["Walk away", "Touch nothing"],
  a1: ["The three boons", "Three upgrades to pick, each from three cards"],
  a2: ["Blood weapon", "A legendary weapon with two properties, forged from what you spill"],
  a3: ["Pact of the blade", "+45% damage for the rest of the expedition"],
  a4: ["Pact of thirst", "Every kill heals 5% of your max health"],
  a5: "The stone drinks. Your max health drops, and something answers.",
  a6: "From the blood altar. ",
  a7: ["Don't accept it", "Back to the altar"],
  cobra: "You give up {a}% of your max health ({b} → {c})",
  sellado: "Sealed",
  fa: ["Living waters", "For the rest of the expedition: +40% stamina and stamina recovery"],
  fb: ["Moon waters", "For the rest of the expedition: +50% mana and mana recovery, and abilities recharge 15% sooner"],
  fc: ["Frozen waters", "For the rest of the expedition: +12% speed and your hits freeze 25% more"],
  ma: ["Contract of shadows", "For the rest of the expedition: +12% crit chance and +0.5 crit damage"],
  mb: ["Ashen skin", "For the rest of the expedition: take 15% less damage and return 15 damage to whoever hits you"],
  mc: ["Bottomless flask", "For the rest of the expedition: +2 max flasks and you steal 4% of damage dealt as health"],
  f4: "You drink, and something changes in you.",
  m6: "The merchant smiles. The deal is sealed.",
  f2: ["Wash your hands", "Recover 20% of your health, no risk"],
  f5: "You feel a little refreshed.",
  m1: ["A cursed weapon", "In exchange for {a}% of your max health"],
  m2: ["Two flasks", "In exchange for 15% of your max health"],
  m3: ["A handful of ash", "{a} ash in exchange for 20% of your max health"],
  m4: "From the dark merchant, bought with blood. ",
  m5: ["Don't buy it", "Go back to the merchant"],
  vendido: "Sold",
  ac: "Pray at the blood altar",
  fu: "Approach the fountain",
  me: "Talk to the dark merchant",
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
