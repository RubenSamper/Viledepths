// Guía de controles: sale sola la primera vez que se juega y se puede abrir desde el título y la pausa.
// Muestra las teclas que hay puestas ahora, también si el jugador las ha cambiado.
function drawGuide(id) {
  const k = (a) => keyName(B[a]),
    touch = document.body.classList.contains("touch"),
    horda = G.mode === "play" ? !!G.hz : opt.modo === 1;
  const row = (ks, t) => {
    const r = el("div", "gk"),
      s = el("span", "gks");
    for (const q of ks) s.append(el("kbd", "", q));
    r.append(s, el("span", "", t));
    return r;
  };
  const grp = (t, rows) => {
    const d = el("div", "gg");
    d.append(el("h3", "", t), ...rows);
    return d;
  };
  const g = el("div", "guia");
  if (touch)
    g.append(
      grp("Move", [
        row(["Left stick"], "Walk"),
        row(["Drag to the right"], "Look and aim"),
        row(["Jump"], "Jump button"),
        row(["Dodge"], "You take no damage while it lasts"),
      ]),
      grp("Fight", [
        row(["Attack"], "Hit or spell"),
        row(["Shield"], "Block or special attack"),
        row(["Ability"], "Your class one"),
        row(["Flask"], "Heals you"),
      ]),
      grp("Everything else", [
        row(["Use"], "Altar, chests, merchant"),
        row(["Pause"], "Options and quit"),
      ]),
    );
  else
    g.append(
      grp("Move", [
        row([k("fwd"), k("left"), k("back"), k("right")], "Walk"),
        row(["Mouse"], "Look and aim"),
        row([k("jump")], "Jump"),
        row([k("dash")], "Dodge: you take no damage while it lasts"),
      ]),
      grp("Fight", [
        row([k("fire")], "Attack or cast the spell"),
        row([k("alt")], "Shield, special attack or heal yourself"),
        row([k("hab")], "Your class ability"),
        row([k("swap")], "Swap weapon"),
        row([k("flask")], "Drink a flask: heals you"),
      ]),
      grp("Everything else", [
        row([k("use")], "Use the altar, chests or merchant"),
        row([k("info")], "See your stats and gear"),
        row([k("c1"), k("c2"), k("c3")], "Pick a card"),
        row([k("reroll")], "Reroll the cards"),
        row(["Esc", k("pause")], "Paused. To go back, click on the game"),
      ]),
    );
  const tip = el("div", "gtip");
  tip.append(
    el("h3", "", horda ? "Horde mode" : "Vigil mode"),
    el(
      "p",
      "",
      horda
        ? "Survive twenty waves in the open field. The souls of the dead come back to you at the end of each wave, and with them you level up and choose boons. Between waves you can use the altar in the middle. Watch out for traps: they hurt enemies too."
        : "You start by the altar. When the group enters a room, it locks and enemies come out: kill them all to open it. Clear the floor and go down the well. Every time you level up you choose a boon.",
    ),
  );
  $(id).replaceChildren(
    g,
    tip,
    el("p", "gnote", touch ? "" : "You can change the keys in Controls."),
  );
}
function firstGuide() {
  drawGuide("#guiac");
  G.paused = !Net.on;
  show("guia");
}
function closeGuide() {
  meta.guia = 1;
  store.set("meta", meta);
  G.paused = false;
  show(null);
  lock(true);
}
