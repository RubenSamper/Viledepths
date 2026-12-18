// Logros. Se guardan en el navegador de cada jugador (meta.logros) y cada uno da huesos para las reliquias.
// Unos se comprueban solos cada segundo (t) y otros llegan por eventos del juego (logEv / logSum).
const LSUM = (k) => (meta.ls && meta.ls[k]) || 0,
  RS = (k) => (P && P.rs && P.rs[k]) || 0;
const LOGROS = [
  // Progreso
  {
    k: "sangre",
    g: "Progreso",
    i: "s_kill",
    n: "Primera sangre",
    d: "Mata a tu primer enemigo.",
    h: 5,
    t: () => P.kills >= 1,
  },
  {
    k: "carnicero",
    g: "Progreso",
    i: "s_kill",
    n: "Carnicero",
    d: "Mata a 100 enemigos en una partida.",
    h: 15,
    t: () => P.kills >= 100,
    p: () => [P.kills, 100],
  },
  {
    k: "segador",
    g: "Progreso",
    i: "n_siega",
    n: "Segador de almas",
    d: "Mata a 400 enemigos en una partida.",
    h: 40,
    t: () => P.kills >= 400,
    p: () => [P.kills, 400],
  },
  {
    k: "p3",
    g: "Progreso",
    i: "puerta",
    n: "Bajo tierra",
    d: "Llega a la planta 3.",
    h: 10,
    t: () => !G.hz && G.floor >= 3,
  },
  {
    k: "p6",
    g: "Progreso",
    i: "puerta",
    n: "Más hondo",
    d: "Llega a la planta 6.",
    h: 20,
    t: () => !G.hz && G.floor >= 6,
  },
  {
    k: "p9",
    g: "Progreso",
    i: "puerta",
    n: "Ante el trono",
    d: "Llega a la planta 9.",
    h: 30,
    t: () => !G.hz && G.floor >= 9,
  },
  {
    k: "p15",
    g: "Progreso",
    i: "tumba",
    n: "El pozo sin fondo",
    d: "Sigue descendiendo hasta la planta 15.",
    h: 80,
    t: () => !G.hz && G.floor >= 15,
  },
  {
    k: "nivel10",
    g: "Progreso",
    i: "vigor",
    n: "Curtido",
    d: "Sube a nivel 10 en una partida.",
    h: 15,
    t: () => P.lv >= 10,
    p: () => [P.lv, 10],
  },
  // Jefes
  {
    k: "j_sepulturero",
    g: "Jefes",
    i: "corona",
    n: "Piel por piel",
    d: "Vence al Desollado.",
    h: 15,
  },
  {
    k: "j_novia",
    g: "Jefes",
    i: "corona",
    n: "Descanse la Madre",
    d: "Vence a la Madre Pálida.",
    h: 20,
  },
  {
    k: "j_rey",
    g: "Jefes",
    i: "corona",
    n: "El Rey duerme",
    d: "Vence al Rey sin Vigilia.",
    h: 60,
  },
  {
    k: "j_arbol",
    g: "Jefes",
    i: "corona",
    n: "Leña del árbol caído",
    d: "Vence al Árbol de Carne, más allá de la planta 9.",
    h: 40,
  },
  // Retos
  {
    k: "legendaria",
    g: "Retos",
    i: "w_mandoble",
    n: "Hoja de leyenda",
    d: "Lleva un arma legendaria.",
    h: 25,
    t: () => P.w.some((w) => w.r === 3),
  },
  {
    k: "templada",
    g: "Retos",
    i: "t_filo",
    n: "Mil veces templada",
    d: "Templa un arma hasta +5.",
    h: 15,
    t: () => P.w.some((w) => w.lvl >= 6),
  },
  {
    k: "rico",
    g: "Retos",
    i: "ceniza",
    n: "Montaña de ceniza",
    d: "Junta 1000 de ceniza a la vez.",
    h: 15,
    t: () => P.ash >= 1000,
    p: () => [P.ash, 1000],
  },
  {
    k: "dones",
    g: "Retos",
    i: "don",
    n: "Bendecido",
    d: "Ten 15 dones en una partida.",
    h: 20,
    t: () => Object.values(P.boons).reduce((a, b) => a + b, 0) >= 15,
    p: () => [Object.values(P.boons).reduce((a, b) => a + b, 0), 15],
  },
  {
    k: "cofres",
    g: "Retos",
    i: "baul",
    n: "Saqueador de tumbas",
    d: "Abre 10 cofres en una partida.",
    h: 10,
    t: () => RS("cofres") >= 10,
    p: () => [RS("cofres"), 10],
  },
  {
    k: "intacto",
    g: "Retos",
    i: "egida",
    n: "Nadie me toca",
    d: "Llega a la planta 6 sin caer ni una vez.",
    h: 30,
    t: () => !G.hz && G.floor >= 6 && !RS("caidas"),
  },
  {
    k: "clases",
    g: "Retos",
    i: "cl0",
    n: "Muchas caras",
    d: "Llega a la planta 6 con tres clases distintas.",
    h: 50,
    t: () => Object.values(meta.cf || {}).filter((f) => f >= 6).length >= 3,
    p: () => [Object.values(meta.cf || {}).filter((f) => f >= 6).length, 3],
  },
  {
    k: "cliente",
    g: "Retos",
    i: "tienda",
    n: "Buen cliente",
    d: "Compra 10 cosas al mercader.",
    h: 10,
    t: () => LSUM("compras") >= 10,
    p: () => [LSUM("compras"), 10],
  },
  // Grupo
  {
    k: "salvador",
    g: "Grupo",
    i: "cura",
    n: "No te vas todavía",
    d: "Levanta a un compañero caído.",
    h: 10,
    t: () => LSUM("levantar") >= 1,
  },
  {
    k: "angel",
    g: "Grupo",
    i: "cura",
    n: "Ángel de la guarda",
    d: "Levanta a compañeros 15 veces.",
    h: 30,
    t: () => LSUM("levantar") >= 15,
    p: () => [LSUM("levantar"), 15],
  },
  {
    k: "curandero",
    g: "Grupo",
    i: "w_luz",
    n: "Manos santas",
    d: "Cura con la luz el equivalente a 10 vidas enteras de tus compañeros.",
    h: 25,
    t: () => LSUM("cura") >= 10,
    p: () => [Math.floor(LSUM("cura")), 10],
  },
  {
    k: "cuatro",
    g: "Grupo",
    i: "cl4",
    n: "La compañía completa",
    d: "Juega una partida con 4 personas.",
    h: 15,
    t: () => nPlayers() >= 4,
  },
  // Horda
  {
    k: "h10",
    g: "Horda",
    i: "n_tumba",
    n: "Resiste",
    d: "Aguanta 10 oleadas en Horda.",
    h: 20,
    t: () => G.hz && (G.hz.w > 10 || (G.hz.w === 10 && G.hz.s >= 2)),
  },
  {
    k: "horda",
    g: "Horda",
    i: "corona",
    n: "Tierra arrasada",
    d: "Supera las 20 oleadas de la Horda.",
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
    el("small", "", "Logro desbloqueado"),
    el("b", "", l.n),
    el("span", "", l.d + " +" + l.h + " huesos"),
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
    " de " +
    LOGROS.length +
    " logros. Te han dado " +
    hb +
    " huesos para las reliquias.";
  const box = $("#lgl");
  box.replaceChildren();
  for (const g of ["Progreso", "Jefes", "Retos", "Grupo", "Horda"]) {
    box.append(el("h3", "lgg", g));
    for (const l of LOGROS.filter((q) => q.g === g)) {
      const on = !!got[l.k],
        r = el("div", "lg" + (on ? " on" : ""));
      r.append(
        icon(l.i, on ? "#ffd27a" : "#6a5e4a"),
        el("b", "", l.n),
        el("span", "", l.d),
        el("em", "", on ? "Conseguido" : "+" + l.h + " huesos"),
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
