// Logros. Se guardan en el navegador de cada jugador (meta.logros) y cada uno da huesos para las reliquias.
// Unos se comprueban solos cada segundo (t) y otros llegan por eventos del juego (logEv / logSum).
const LSUM = (k) => (meta.ls && meta.ls[k]) || 0,
  RS = (k) => (P && P.rs && P.rs[k]) || 0;
const LOGROS = [
  // Progreso
  {
    k: "sangre",
    g: "Progress",
    i: "s_kill",
    n: "First blood",
    d: "Kill your first enemy.",
    h: 5,
    t: () => P.kills >= 1,
  },
  {
    k: "carnicero",
    g: "Progress",
    i: "s_kill",
    n: "Butcher",
    d: "Kill 100 enemies in one run.",
    h: 15,
    t: () => P.kills >= 100,
    p: () => [P.kills, 100],
  },
  {
    k: "segador",
    g: "Progress",
    i: "n_siega",
    n: "Soul reaper",
    d: "Kill 400 enemies in one run.",
    h: 40,
    t: () => P.kills >= 400,
    p: () => [P.kills, 400],
  },
  {
    k: "p3",
    g: "Progress",
    i: "puerta",
    n: "Underground",
    d: "Reach floor 3.",
    h: 10,
    t: () => !G.hz && G.floor >= 3,
  },
  {
    k: "p6",
    g: "Progress",
    i: "puerta",
    n: "Deeper",
    d: "Reach floor 6.",
    h: 20,
    t: () => !G.hz && G.floor >= 6,
  },
  {
    k: "p9",
    g: "Progress",
    i: "puerta",
    n: "Before the throne",
    d: "Reach floor 9.",
    h: 30,
    t: () => !G.hz && G.floor >= 9,
  },
  {
    k: "p15",
    g: "Progress",
    i: "tumba",
    n: "The bottomless well",
    d: "Keep going down to floor 15.",
    h: 80,
    t: () => !G.hz && G.floor >= 15,
  },
  {
    k: "nivel10",
    g: "Progress",
    i: "vigor",
    n: "Hardened",
    d: "Reach level 10 in one run.",
    h: 15,
    t: () => P.lv >= 10,
    p: () => [P.lv, 10],
  },
  // Jefes
  {
    k: "j_sepulturero",
    g: "Bosses",
    i: "corona",
    n: "Skin for skin",
    d: "Defeat the Flayed One.",
    h: 15,
  },
  {
    k: "j_novia",
    g: "Bosses",
    i: "corona",
    n: "Rest, Mother",
    d: "Defeat the Pale Mother.",
    h: 20,
  },
  {
    k: "j_rey",
    g: "Bosses",
    i: "corona",
    n: "The King sleeps",
    d: "Defeat the Sleepless King.",
    h: 60,
  },
  {
    k: "j_arbol",
    g: "Bosses",
    i: "corona",
    n: "Wood of the fallen tree",
    d: "Defeat the Tree of Flesh, beyond floor 9.",
    h: 40,
  },
  // Retos
  {
    k: "legendaria",
    g: "Challenges",
    i: "w_mandoble",
    n: "Blade of legend",
    d: "Carry a legendary weapon.",
    h: 25,
    t: () => P.w.some((w) => w.r === 3),
  },
  {
    k: "templada",
    g: "Challenges",
    i: "t_filo",
    n: "Tempered a thousand times",
    d: "Temper a weapon up to +5.",
    h: 15,
    t: () => P.w.some((w) => w.lvl >= 6),
  },
  {
    k: "rico",
    g: "Challenges",
    i: "ceniza",
    n: "Mountain of ash",
    d: "Hold 1000 ash at once.",
    h: 15,
    t: () => P.ash >= 1000,
    p: () => [P.ash, 1000],
  },
  {
    k: "dones",
    g: "Challenges",
    i: "don",
    n: "Blessed",
    d: "Have 15 boons in one run.",
    h: 20,
    t: () => Object.values(P.boons).reduce((a, b) => a + b, 0) >= 15,
    p: () => [Object.values(P.boons).reduce((a, b) => a + b, 0), 15],
  },
  {
    k: "cofres",
    g: "Challenges",
    i: "baul",
    n: "Grave robber",
    d: "Open 10 chests in one run.",
    h: 10,
    t: () => RS("cofres") >= 10,
    p: () => [RS("cofres"), 10],
  },
  {
    k: "intacto",
    g: "Challenges",
    i: "egida",
    n: "No one touches me",
    d: "Reach floor 6 without falling once.",
    h: 30,
    t: () => !G.hz && G.floor >= 6 && !RS("caidas"),
  },
  {
    k: "clases",
    g: "Challenges",
    i: "cl0",
    n: "Many faces",
    d: "Reach floor 6 with three different classes.",
    h: 50,
    t: () => Object.values(meta.cf || {}).filter((f) => f >= 6).length >= 3,
    p: () => [Object.values(meta.cf || {}).filter((f) => f >= 6).length, 3],
  },
  {
    k: "cliente",
    g: "Challenges",
    i: "tienda",
    n: "Good customer",
    d: "Buy 10 things from the merchant.",
    h: 10,
    t: () => LSUM("compras") >= 10,
    p: () => [LSUM("compras"), 10],
  },
  // Grupo
  {
    k: "salvador",
    g: "Group",
    i: "cura",
    n: "You're not leaving yet",
    d: "Lift a fallen ally.",
    h: 10,
    t: () => LSUM("levantar") >= 1,
  },
  {
    k: "angel",
    g: "Group",
    i: "cura",
    n: "Guardian angel",
    d: "Lift allies 15 times.",
    h: 30,
    t: () => LSUM("levantar") >= 15,
    p: () => [LSUM("levantar"), 15],
  },
  {
    k: "curandero",
    g: "Group",
    i: "w_luz",
    n: "Holy hands",
    d: "Heal the equivalent of 10 of your allies' full health bars with light.",
    h: 25,
    t: () => LSUM("cura") >= 10,
    p: () => [Math.floor(LSUM("cura")), 10],
  },
  {
    k: "cuatro",
    g: "Group",
    i: "cl4",
    n: "The full company",
    d: "Play a game with 4 people.",
    h: 15,
    t: () => nPlayers() >= 4,
  },
  // Horda
  {
    k: "h10",
    g: "Horde",
    i: "n_tumba",
    n: "Hold out",
    d: "Survive 10 waves in Horde.",
    h: 20,
    t: () => G.hz && (G.hz.w > 10 || (G.hz.w === 10 && G.hz.s >= 2)),
  },
  {
    k: "horda",
    g: "Horde",
    i: "corona",
    n: "Scorched earth",
    d: "Beat the 20 waves of the Horde.",
    h: 60,
  },
];
const LGI = {};
LOGROS.forEach((l) => {
  LGI[l.k] = l;
});
// evento puntual: un jefe vencido, la Horda superada...
function logEv(k) {
  if (LGI[k]) logGot(LGI[k]);
}
// sumar a un contador: de la partida (run) o de siempre
function logSum(k, v = 1, run) {
  if (run) {
    if (!P) return;
    P.rs = P.rs || {};
    P.rs[k] = (P.rs[k] || 0) + v;
    return;
  }
  meta.ls = meta.ls || {};
  meta.ls[k] = (meta.ls[k] || 0) + v;
  G.lsDirty = 1;
}
function logGot(l) {
  meta.logros = meta.logros || {};
  if (meta.logros[l.k]) return;
  meta.logros[l.k] = Date.now();
  meta.bones += l.h;
  store.set("meta", meta);
  (G.toasts = G.toasts || []).push(l);
  sfx("altar");
}
function tickLogros(dt) {
  if (G.mode !== "play" || !P) return;
  if (G.toastOn && G.time > G.toastOn) {
    $("#logro").hidden = true;
    G.toastOn = 0;
    showToast();
  }
  G.lgT = (G.lgT || 0) - dt;
  if (G.lgT > 0) return;
  G.lgT = 1;
  if (!G.hz) {
    meta.cf = meta.cf || {};
    if ((meta.cf[P.cls] || 0) < G.floor) {
      meta.cf[P.cls] = G.floor;
      G.lsDirty = 1;
    }
  }
  for (const l of LOGROS)
    if (l.t && !(meta.logros && meta.logros[l.k])) {
      let ok = false;
      try {
        ok = l.t();
      } catch (e) {}
      if (ok) logGot(l);
    }
  if (G.lsDirty) {
    G.lsDirty = 0;
    store.set("meta", meta);
  }
  showToast();
}
// aviso arriba en el centro
function showToast() {
  const b = $("#logro");
  if (!b || !G.toasts || !G.toasts.length || G.toastOn > G.time) return;
  const l = G.toasts.shift();
  b.replaceChildren(
    icon(l.i, "#ffd27a"),
    el("small", "", "Achievement unlocked"),
    el("b", "", l.n),
    el("span", "", l.d + " +" + l.h + " bones"),
  );
  b.hidden = false;
  b.classList.remove("in");
  void b.offsetWidth;
  b.classList.add("in");
  G.toastOn = G.time + 4.2;
}
// pantalla del menú
function drawLogros() {
  const got = meta.logros || {},
    n = LOGROS.filter((l) => got[l.k]).length,
    hb = LOGROS.filter((l) => got[l.k]).reduce((a, l) => a + l.h, 0);
  $("#lgsum").textContent =
    n +
    " of " +
    LOGROS.length +
    " achievements. They gave you " +
    hb +
    " bones for the relics.";
  const box = $("#lgl");
  box.replaceChildren();
  for (const g of ["Progress", "Bosses", "Challenges", "Group", "Horde"]) {
    box.append(el("h3", "lgg", g));
    for (const l of LOGROS.filter((q) => q.g === g)) {
      const on = !!got[l.k],
        r = el("div", "lg" + (on ? " on" : ""));
      r.append(
        icon(l.i, on ? "#ffd27a" : "#6a5e4a"),
        el("b", "", l.n),
        el("span", "", l.d),
        el("em", "", on ? "Unlocked" : "+" + l.h + " bones"),
      );
      if (!on && l.p) {
        let v = null;
        try {
          v = P && G.mode === "play" ? l.p() : null;
        } catch (e) {}
        if (
          l.k === "clases" ||
          l.k === "cliente" ||
          l.k === "angel" ||
          l.k === "curandero"
        )
          v = l.p();
        if (v) {
          const bar = el("div", "lgp"),
            f = el("i");
          f.style.width = Math.min(100, (v[0] / v[1]) * 100) + "%";
          bar.append(f);
          r.append(bar);
        }
      }
      box.append(r);
    }
  }
}
