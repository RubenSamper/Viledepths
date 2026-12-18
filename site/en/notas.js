// Notas del parche: al abrir el juego después de actualizar, sale una ventana con lo nuevo.
// Para cada actualización, añade una entrada nueva ARRIBA de la lista con un id distinto.
const NOTAS = [
  {
    id: "2026-12-17",
    f: "2026-12-17",
    t: "Weapons that match your progress",
    add: [
      "Weapons from the merchant and chests now have a level that matches your level and the weapons you carry.",
      "Weapons with properties now show their effects; the merchant can offer every existing passive.",
    ],
    cam: ["Merchant weapon prices now account for their level."],
  },
  {
    id: "2026-12-16d",
    f: "2026-12-16",
    t: "The invite link shows up right away",
    fix: [
      "The invite link appears as soon as it is created, without waiting to check it. Cloudflare is currently taking up to 15 minutes to activate links: the game warns you to take it easy.",
    ],
  },
  {
    id: "2026-12-16c",
    f: "2026-12-16",
    t: "Faster loading",
    add: [
      "Loading bar when you open the game: you can see how much is left and, if it takes too long, it tells you what to do.",
    ],
    fix: [
      "Joining a friend's game loads faster: the game downloads compressed and, the second time, barely downloads anything.",
    ],
  },
  {
    id: "2026-12-16b",
    f: "2026-12-16",
    t: "More reliable invite links",
    fix: [
      "If an invite link stops working, you'll be notified so the host can create a new one.",
    ],
  },
  {
    id: "2026-12-16",
    f: "2026-12-16",
    t: "Stone Core and clearer combo feedback",
    add: [
      "Stone Core projectiles now aim at the center of the crosshair.",
      "Stone Core's right-click ability now has a 15-second cooldown.",
      "The combo displays all three pips and resets after the third hit.",
    ],
  },
  {
    id: "2026-12-14b",
    f: "2026-12-14",
    t: "Boss cinematics, character panel and charged anchor",
    add: [
      "Character panel (C) with tabs: Character, Gear, Stats, Boons and Group. The mouse is released when it opens so you can click them.",
      "The Character tab shows your ability at the top, with its key and what it does, and below it your two weapons with what their right click does.",
      "Group tab: pick a friend and see their ability, weapons, gear and boons.",
      "The game now has its own cursor in menus.",
      'Boss cinematics: when you enter its room, the camera introduces the boss with its name; when you defeat it, slow motion and "Vanquished". Skip them with any key; after the first time they are shorter.',
      "Anchor and chain: the right click charges. Hold to pull the anchor back and release to throw it; the more you charge, the farther it goes (up to 20 m). If it hits an enemy, the chain pulls you to it.",
    ],
  },
  {
    id: "2026-12-14",
    t: "More aggressive enemies",
    add: [
      "Area attacks: enemies mark red zones on the ground that burst shortly after. Keep moving.",
      "Melee enemies sometimes strike the ground where you stand or sweep a fan-shaped slash.",
      "Ranged enemies sometimes rain blows where you are, where you are going to be and around you.",
      "The Slaughterer sends out a travelling shockwave, the Beast shakes the ground around it when it lands and the Bloated splatters when it bursts.",
      "The Mourner also attacks and its heal reaches every wounded enemy nearby; stun it while it channels to interrupt it.",
    ],
    cam: [
      "Enemies attack more often, move a bit faster and up to four surround you at once.",
    ],
  },
  {
    id: "2026-12-13",
    t: "Smarter enemies and the Mourner",
    add: [
      "The whole game in English: you pick the language the first time, and you can change it in Options.",
      "New enemy, the Mourner: it hides behind its allies, shoots souls and, every few seconds, channels a heal that restores a lot of health to every wounded enemy nearby. Hit it while it channels to interrupt it.",
      "Enemies surround you: each one looks for its own spot around you instead of all coming in a line.",
      "They wait their turn: if several are already hitting you, the rest wait nearby, moving sideways, until there is room.",
      "They move with inertia, without jittering, find their way better, and the fast ones head to where you are going to be.",
      "Twin axes: right click is now a Double strike with both axes, heavy damage and a stun.",
      'A "what\'s new" window, like this one, after every update.',
    ],
    cam: [
      "Templar: sword and shield blocks again as before; mace and shield gets Shield charge, taking no damage and finishing with a mace blow.",
      "War hammer: left click makes normal hits; the quake is only on right click.",
      "Greatsword: the old Spin is back on right click.",
      "Javelins: Tear has an 8 second cooldown and no longer resets on kills.",
      "Disc: right click throws a ricochet disc, plus one more per level of Double string.",
      "More compact new game screen and a new way to show difficulty.",
    ],
    fix: [
      "The swing trails of the mace, war hammer and bone club now follow the weapon.",
      "Javelins now have a throw animation.",
      "The new right-click abilities show their description instead of an internal name.",
    ],
  },
];
// una actualización por página; con las flechas (o los botones) se pasa a las anteriores
function notasShow() {
  if (!NOTAS.length || document.getElementById("notas")) return;
  let pg = 0;
  const d = document.createElement("div");
  d.id = "notas";
  d.setAttribute("role", "dialog");
  d.setAttribute("aria-modal", "true");
  d.innerHTML =
    '<div class="nbox"><p class="nver"></p><h2></h2><p class="nfecha"></p><div class="nlist"></div><div class="nnav"><button class="nant"></button><span class="npag"></span><button class="nsig"></button><button class="nok"></button></div></div>';
  document.body.appendChild(d);
  const $n = (q) => d.querySelector(q),
    sec = (tit, l) =>
      l && l.length
        ? "<h3>" +
          tit +
          "</h3><ul>" +
          l.map((x) => "<li>" + x + "</li>").join("") +
          "</ul>"
        : "";
  $n(".nant").textContent = "‹ " + "Previous";
  $n(".nsig").textContent = "Next" + " ›";
  $n(".nok").textContent = "Got it";
  const ver = $n(".nver");
  ver.textContent = "What's new";
  if (window.twv && window.twv.info)
    window.twv
      .info()
      .then((i) => {
        if (i && i.version)
          ver.textContent = "What's new · version " + i.version;
      })
      .catch(() => {});
  const draw = () => {
    const n = NOTAS[pg];
    $n("h2").textContent = n.t;
    $n(".nlist").innerHTML =
      sec("Added", n.add) + sec("Changed", n.cam) + sec("Fixed", n.fix);
    $n(".nlist").scrollTop = 0;
    let f = n.f || n.id;
    try {
      f = new Date((n.f || n.id) + "T12:00:00").toLocaleDateString(
        window.LANG === "en" ? "en-GB" : "es-ES",
        { day: "numeric", month: "long", year: "numeric" },
      );
    } catch (e) {}
    $n(".nfecha").textContent = (pg ? "" : "Latest update · ") + f;
    $n(".npag").textContent = pg + 1 + " / " + NOTAS.length;
    $n(".nant").disabled = pg >= NOTAS.length - 1;
    $n(".nsig").disabled =
      pg === 0; /* «Anterior» va a la actualización de antes */
  };
  const key = (e) => {
    if (e.key === "Escape") close();
    else if (e.key === "ArrowLeft") $n(".nant").click();
    else if (e.key === "ArrowRight") $n(".nsig").click();
    else return;
    e.preventDefault();
    e.stopPropagation();
  };
  const close = () => {
    removeEventListener("keydown", key, true);
    d.remove();
    opt.notas = NOTAS[0].id;
    store.set("opt", opt);
  };
  $n(".nant").onclick = () => {
    if (pg < NOTAS.length - 1) {
      pg++;
      draw();
    }
  };
  $n(".nsig").onclick = () => {
    if (pg > 0) {
      pg--;
      draw();
    }
  };
  $n(".nok").onclick = close;
  addEventListener("keydown", key, true);
  draw();
  $n(".nok").focus();
}
addEventListener("DOMContentLoaded", () => {
  const b = document.getElementById("bnotas");
  if (b)
    b.addEventListener("click", () => {
      if (typeof sfx === "function") sfx("clic");
      notasShow();
    });
});
// se enseña en la pantalla de título, después de elegir idioma, una sola vez por actualización
(function notasWait() {
  const n = NOTAS[0],
    ready =
      document.getElementById("load") &&
      document.getElementById("load").hidden &&
      !document.getElementById("langpick") &&
      G.mode === "title";
  if (!n || opt.notas === n.id) return;
  if (!ready) return setTimeout(notasWait, 600);
  const jugado =
    opt.name ||
    (meta &&
      (meta.bones || meta.best || Object.keys(meta.logros || {}).length));
  if (!jugado) {
    opt.notas = n.id;
    store.set("opt", opt);
    return;
  } /* quien juega por primera vez no necesita novedades */
  notasShow();
})();
