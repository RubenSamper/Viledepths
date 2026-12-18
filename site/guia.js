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
      grp("Moverte", [
        row(["Palanca izquierda"], "Andar"),
        row(["Arrastrar a la derecha"], "Mirar y apuntar"),
        row(["Saltar"], "Botón de salto"),
        row(["Esquivar"], "No recibes daño mientras dura"),
      ]),
      grp("Luchar", [
        row(["Atacar"], "Golpe o hechizo"),
        row(["Escudo"], "Bloquear o golpe especial"),
        row(["Habilidad"], "La de tu clase"),
        row(["Frasco"], "Te cura"),
      ]),
      grp("Lo demás", [
        row(["Usar"], "Altar, cofres, mercader"),
        row(["Pausa"], "Opciones y salir"),
      ]),
    );
  else
    g.append(
      grp("Moverte", [
        row([k("fwd"), k("left"), k("back"), k("right")], "Andar"),
        row(["Ratón"], "Mirar y apuntar"),
        row([k("jump")], "Saltar"),
        row([k("dash")], "Esquivar: no recibes daño mientras dura"),
      ]),
      grp("Luchar", [
        row([k("fire")], "Atacar o lanzar el hechizo"),
        row([k("alt")], "Escudo, golpe especial o curarte"),
        row([k("hab")], "Habilidad de tu clase"),
        row([k("swap")], "Cambiar de arma"),
        row([k("flask")], "Beber un frasco: te cura"),
      ]),
      grp("Lo demás", [
        row([k("use")], "Usar el altar, los cofres o el mercader"),
        row([k("info")], "Ver tus estadísticas y tu equipo"),
        row([k("c1"), k("c2"), k("c3")], "Elegir una carta"),
        row([k("reroll")], "Cambiar las cartas"),
        row(["Esc", k("pause")], "Pausa. Para volver, haz clic en la partida"),
      ]),
    );
  const tip = el("div", "gtip");
  tip.append(
    el("h3", "", horda ? "Modo Horda" : "Modo Vigilia"),
    el(
      "p",
      "",
      horda
        ? "Aguanta veinte oleadas en campo abierto. Las almas de los muertos vuelven a ti al acabar cada oleada y con ellas subes de nivel y eliges dones. Entre oleadas puedes usar el altar del centro. Cuidado con las trampas: también hieren a los enemigos."
        : "Empiezas junto al altar. Cuando el grupo entra en una sala, se cierra y salen enemigos: mátalos a todos para abrirla. Limpia la planta y baja por el pozo. Cada vez que subes de nivel eliges un don.",
    ),
  );
  $(id).replaceChildren(
    g,
    tip,
    el("p", "gnote", touch ? "" : "Puedes cambiar las teclas en Controles."),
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
