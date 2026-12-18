// ---- Historia: de dónde venimos, cuál es la misión, cada planta y cada jefe
const LORE = {
  vigilia:
    "Beneath the abbey there is a well. For a thousand years, the Order of the Vigil kept its candles lit at the edge so that what lies below would not come up. On the night the King swore never to sleep again, the Hungry God took him at his word: the abbey burned, the candles went out one by one and the bells began to ring on their own.",
  mision:
    "You are one of the last watchers. You go down with three lit candles: while one still burns, you return to the altar every time you fall. Purge every room, gather the ash of the dead for the altar and the bones of the saints for the relics, and reach the bottom. There the King is still awake. Until he closes his eyes, no one in the kingdom can rest.",
  biomas: [
    [
      "Catacombs",
      "This is where the monks of the Vigil were buried. The monks no longer keep still.",
    ],
    [
      "Rotten cisterns",
      "The water of the well used to run clean. Something drank it first.",
    ],
    [
      "Burnt abbey",
      "It burned on the night of the oath. The fire is still praying.",
    ],
    [
      "Cursed graveyard",
      "The order's first graveyard. The headstones have names; the graves don't.",
    ],
    [
      "Forest of the hanged",
      "Those who fled the village didn't get far. The trees kept them.",
    ],
    [
      "Moor of black frost",
      "It shouldn't snow underground. This is ash from snuffed candles, frozen.",
    ],
    [
      "Fortress of torment",
      "The King's court. Here they torture so that no one sleeps.",
    ],
    [
      "Forge of the abyss",
      "The King's chains were forged here. The metal is still red hot: don't step on the lava.",
    ],
    [
      "Miasma swamp",
      "The well rots from below. The air is so heavy it is hard to move forward.",
    ],
  ],
  jefes: [
    [
      "The Flayed One",
      "He was the gravedigger of the abbey. When the dead stopped staying in their graves, he was the first to go down looking for them. He came back without his skin. They bound the first book of the dead with it.",
    ],
    [
      "The Pale Mother",
      "She lost her children to the plague of the well and prayed to get them back. The Hungry God heard her. Everyone you have killed down there was her child.",
    ],
    [
      "The Sleepless King",
      "He swore never to sleep so he would never die. He has been burning inside ever since, and the whole kingdom burns with him.",
    ],
    [
      "The Tree of Flesh",
      "No one planted it. It grew from everything that fell down the well: animals, monks, bells. Its roots reach the deepest floor.",
    ],
  ],
};
// pestaña «Historia» en la ayuda (menú principal y pausa)
{
  const box = el("div");
  box.id = "histbox";
  const dl = el("dl");
  const add = (t, d) => dl.append(el("dt", "", t), el("dd", "", d));
  add("The Vigil", LORE.vigilia);
  add("Your mission", LORE.mision);
  for (const [n, d] of LORE.biomas) add(n, d);
  for (const [n, d] of LORE.jefes) add(n, d);
  box.append(dl);
  const st = $("#store") || document.body;
  st.append(box);
  if (st === document.body) box.hidden = true;
  TABN.histbox = "Story";
  for (const b of document.querySelectorAll(
    '#pause [data-t="helpbox guiabox"]',
  ))
    b.dataset.t = "helpbox guiabox histbox";
  const dt0 = drawTitle;
  drawTitle = function () {
    const r = dt0.apply(this, arguments);
    const b = $("#bhelp");
    if (b) b.onclick = () => sub("Help", ["helpbox", "guiabox", "histbox"]);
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
  loreCard("The Vigil", [LORE.vigilia, LORE.mision], () => {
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
  const go = el("button", "main", "Descend");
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
