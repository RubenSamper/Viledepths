// ---- Historia: de dónde venimos, cuál es la misión, cada planta y cada jefe
const LORE = {
  vigilia:
    "Bajo la abadía hay un pozo. Durante mil años, la Orden de la Vigilia mantuvo encendidos sus cirios en el borde para que lo de abajo no subiera. La noche en que el Rey juró no dormir jamás, el Dios Hambriento le tomó la palabra: la abadía ardió, los cirios se apagaron uno a uno y las campanas empezaron a tocar solas.",
  mision:
    "Eres de los últimos vigilantes. Bajas con tres cirios encendidos: mientras arda uno, vuelves al altar cada vez que caes. Purga cada sala, recoge la ceniza de los muertos para el altar y los huesos de los santos para las reliquias, y llega al fondo. Allí el Rey sigue despierto. Mientras él no cierre los ojos, nadie en el reino podrá descansar.",
  biomas: [
    [
      "Catacumbas",
      "Aquí enterraban a los monjes de la Vigilia. Los monjes ya no se quedan quietos.",
    ],
    [
      "Cisternas podridas",
      "El agua del pozo bajaba limpia. Algo se la bebió primero.",
    ],
    [
      "Abadía calcinada",
      "Ardió la noche del juramento. El fuego todavía reza.",
    ],
    [
      "Camposanto maldito",
      "El primer camposanto de la orden. Las lápidas tienen nombre; las tumbas, no.",
    ],
    [
      "Bosque de los colgados",
      "Los que huyeron del pueblo no llegaron lejos. Los árboles se los quedaron.",
    ],
    [
      "Páramo de escarcha negra",
      "Bajo tierra no debería nevar. Es ceniza de cirios apagados, helada.",
    ],
    [
      "Fortaleza del tormento",
      "La corte del Rey. Aquí se tortura para que nadie duerma.",
    ],
    [
      "Forja del abismo",
      "Aquí forjaron las cadenas del Rey. El metal sigue al rojo: no pises la lava.",
    ],
    [
      "Ciénaga del miasma",
      "El pozo se pudre por debajo. El aire pesa tanto que cuesta avanzar.",
    ],
  ],
  jefes: [
    [
      "El Desollado",
      "Era el sepulturero de la abadía. Cuando los muertos dejaron de quedarse en sus tumbas, bajó el primero a buscarlos. Volvió sin piel. Con ella encuadernaron el primer libro de los muertos.",
    ],
    [
      "La Madre Pálida",
      "Perdió a sus hijos con la peste del pozo y rezó para recuperarlos. El Dios Hambriento la escuchó. Todos los que has matado ahí abajo eran sus hijos.",
    ],
    [
      "El Rey sin Vigilia",
      "Juró no dormir jamás para no morir nunca. Arde por dentro desde entonces, y con él arde todo el reino.",
    ],
    [
      "El Árbol de Carne",
      "Nadie lo plantó. Creció con todo lo que caía por el pozo: animales, monjes, campanas. Sus raíces llegan a la planta más honda.",
    ],
  ],
};
// pestaña «Historia» en la ayuda (menú principal y pausa)
{
  const box = el("div");
  box.id = "histbox";
  const dl = el("dl");
  const add = (t, d) => dl.append(el("dt", "", t), el("dd", "", d));
  add("La Vigilia", LORE.vigilia);
  add("Tu misión", LORE.mision);
  for (const [n, d] of LORE.biomas) add(n, d);
  for (const [n, d] of LORE.jefes) add(n, d);
  box.append(dl);
  const st = $("#store") || document.body;
  st.append(box);
  if (st === document.body) box.hidden = true;
  TABN.histbox = "Historia";
  for (const b of document.querySelectorAll(
    '#pause [data-t="helpbox guiabox"]',
  ))
    b.dataset.t = "helpbox guiabox histbox";
  const dt0 = drawTitle;
  drawTitle = function () {
    const r = dt0.apply(this, arguments);
    const b = $("#bhelp");
    if (b) b.onclick = () => sub("Ayuda", ["helpbox", "guiabox", "histbox"]);
    return r;
  };
}
// la primera partida empieza con la historia; y cada planta nueva, con su línea
function showIntro() {
  meta.intro = 1;
  store.set("meta", meta);
  G.paused = true;
  try {
    document.exitPointerLock();
  } catch (e) {}
  loreCard("La Vigilia", [LORE.vigilia, LORE.mision], () => {
    G.paused = false;
    try {
      lock(true);
    } catch (e) {}
  });
}
{
  const cg0 = closeGuide;
  closeGuide = function () {
    const r = cg0.apply(this, arguments);
    if (G.loreAfter) {
      G.loreAfter = 0;
      setTimeout(showIntro, 200);
    }
    return r;
  };
}
function loreCard(title, text, then) {
  let c = $("#lorecard");
  if (!c) {
    c = el("div");
    c.id = "lorecard";
    document.body.append(c);
  }
  c.innerHTML = "";
  const b = el("div", "lcbox");
  b.append(el("h2", "", title), ...text.map((t) => el("p", "", t)));
  const go = el("button", "main", "Descender");
  go.onclick = () => {
    c.hidden = true;
    if (then) then();
  };
  b.append(go);
  c.append(b);
  c.hidden = false;
  go.focus();
}
function loreLine(t) {
  let l = $("#loreline");
  if (!l) {
    l = el("div");
    l.id = "loreline";
    document.body.append(l);
  }
  l.textContent = t;
  l.classList.remove("on");
  void l.offsetWidth;
  l.classList.add("on");
}
{
  const nr0 = newRun;
  newRun = function () {
    const r = nr0.apply(this, arguments);
    G.loreSeen = new Set();
    if (!meta.intro && !G.practice && !G.coop) {
      if (!meta.guia) G.loreAfter = 1;
      else showIntro();
    }
    /* si sale la guía de controles, la historia va después */ return r;
  };
  const fb0 = floorBanner;
  floorBanner = function () {
    const r = fb0.apply(this, arguments);
    if (!G.hz && G.F && LORE.biomas[G.F.biome]) {
      G.loreSeen = G.loreSeen || new Set();
      if (!G.loreSeen.has(G.F.biome)) {
        G.loreSeen.add(G.F.biome);
        setTimeout(() => {
          if (G.mode === "play") loreLine(LORE.biomas[G.F.biome][1]);
        }, 2600);
      }
    }
    return r;
  };
}
