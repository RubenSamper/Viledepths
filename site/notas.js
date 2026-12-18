// Notas del parche: al abrir el juego después de actualizar, sale una ventana con lo nuevo.
// Para cada actualización, añade una entrada nueva ARRIBA de la lista con un id distinto.
const NOTAS = [
  {
    id: "2026-12-17",
    f: "2026-12-17",
    t: "Armas a la altura de tu progreso",
    add: [
      "Las armas del mercader y los cofres ahora salen con un nivel acorde a tu nivel y a las armas que llevas.",
      "Las armas con propiedades muestran sus efectos; el mercader puede ofrecer todas las pasivas existentes.",
    ],
    cam: ["El precio de las armas del mercader tiene en cuenta su nivel."],
  },
  {
    id: "2026-12-16d",
    f: "2026-12-16",
    t: "El enlace de invitación sale al momento",
    fix: [
      "El enlace de invitación vuelve a aparecer en cuanto se crea, sin esperar a comprobarlo. Hoy Cloudflare tarda hasta 15 minutos en activarlos: el juego te avisa de que lo pases con calma.",
    ],
  },
  {
    id: "2026-12-16c",
    f: "2026-12-16",
    t: "Carga más rápida",
    add: [
      "Barra de carga al abrir el juego: ves cuánto falta y, si tarda de más, te dice qué hacer.",
    ],
    fix: [
      "Entrar en la partida de un amigo carga más rápido: el juego se descarga comprimido y, la segunda vez, casi no descarga nada.",
    ],
  },
  {
    id: "2026-12-16b",
    f: "2026-12-16",
    t: "Enlaces de invitación más fiables",
    fix: [
      "Si el enlace de invitación deja de funcionar, se te avisa para que el anfitrión genere uno nuevo.",
    ],
  },
  {
    id: "2026-12-16",
    f: "2026-12-16",
    t: "Núcleo pétreo y combos más claros",
    add: [
      "Los proyectiles del Núcleo pétreo apuntan al centro de la mira.",
      "La habilidad de clic derecho del Núcleo pétreo tiene 15 s de recarga.",
      "El combo muestra sus tres puntos y se reinicia tras el tercer golpe.",
    ],
  },
  {
    id: "2026-12-14b",
    f: "2026-12-14",
    t: "Cinemáticas de jefes, panel de personaje y ancla cargable",
    add: [
      "Panel de personaje (C) con pestañas: Personaje, Equipo, Estadísticas, Dones y Grupo. Al abrirlo se suelta el ratón para poder pulsarlas.",
      "En la pestaña Personaje sale arriba tu habilidad, con su tecla y lo que hace, y debajo tus dos armas con lo que hace su clic derecho.",
      "Pestaña Grupo: eliges a un amigo y ves su habilidad, armas, equipo y dones.",
      "Cursor propio del juego en los menús.",
      "Cinemáticas de los jefes: al entrar en su sala, la cámara lo presenta con su nombre; al vencerlo, cámara lenta y «Vencido». Se saltan con cualquier tecla y, tras la primera vez, son más cortas.",
      "Ancla con cadena: el clic derecho se carga. Mantén para echar el ancla atrás y suelta para lanzarla; cuanto más cargada, más lejos llega (hasta 20 m). Si da a un enemigo, la cadena te lleva hasta él.",
    ],
  },
  {
    id: "2026-12-14",
    t: "Enemigos más agresivos",
    add: [
      "Ataques en área: los enemigos marcan zonas rojas en el suelo que estallan al poco. Muévete.",
      "Los de cuerpo a cuerpo a veces golpean el suelo donde estás o lanzan un tajo en abanico.",
      "Los de distancia a veces hacen llover golpes donde estás, donde vas a estar y alrededor.",
      "El Matarife suelta una onda que avanza, la Bestia sacude el suelo alrededor al caer y el Hinchado salpica al reventar.",
      "La Plañidera también ataca y su curación llega a todos los heridos de alrededor; si la aturdes mientras canaliza, la interrumpes.",
    ],
    cam: [
      "Los enemigos atacan más a menudo, se mueven algo más rápido y te rodean hasta cuatro a la vez.",
    ],
  },
  {
    id: "2026-12-13",
    t: "Enemigos más listos y la Plañidera",
    add: [
      "Juego completo en inglés: la primera vez se elige el idioma, y se puede cambiar en Opciones.",
      "Enemigo nuevo, la Plañidera: se esconde detrás de los suyos, dispara almas y, cada pocos segundos, canaliza una curación que devuelve mucha vida a todos los heridos de alrededor. Si la golpeas mientras canaliza, la interrumpes.",
      "Los enemigos te rodean: cada uno busca un hueco a tu alrededor en vez de ir todos en fila.",
      "Esperan su turno: si ya te están pegando varios, los demás aguardan cerca, moviéndose de lado, hasta que hay hueco.",
      "Se mueven con inercia, sin temblar, buscan mejor el camino y los rápidos van a donde vas a estar.",
      "Hachas gemelas: el clic derecho es ahora un Golpe doble con las dos hachas, mucho daño y aturde.",
      "Ventana de novedades, como esta, después de cada actualización.",
    ],
    cam: [
      "Templaria: la espada y escudo vuelve a bloquear como antes; la maza y escudo tiene Carga con escudo, sin recibir daño y rematando con un mazazo.",
      "Martillo de guerra: el clic izquierdo da golpes normales; el temblor queda solo en el clic derecho.",
      "Mandoble: vuelve el Giro de antes en el clic derecho.",
      "Jabalinas: Desgarrar tiene 8 segundos de recarga y ya no se recarga al matar.",
      "Disco: el clic derecho lanza un disco rebotador, y uno más por cada nivel de Doble cuerda.",
      "Pantalla de nueva partida más compacta y nueva forma de mostrar la dificultad.",
    ],
    fix: [
      "Las estelas de la maza, el martillo de guerra y el garrote de hueso siguen ahora al arma.",
      "Las jabalinas tienen animación al lanzarlas.",
      "Los clics derechos nuevos muestran su descripción en vez de un nombre interno.",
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
  $n(".nant").textContent = "‹ " + "Anterior";
  $n(".nsig").textContent = "Siguiente" + " ›";
  $n(".nok").textContent = "Entendido";
  const ver = $n(".nver");
  ver.textContent = "Novedades";
  if (window.twv && window.twv.info)
    window.twv
      .info()
      .then((i) => {
        if (i && i.version)
          ver.textContent = "Novedades · versión " + i.version;
      })
      .catch(() => {});
  const draw = () => {
    const n = NOTAS[pg];
    $n("h2").textContent = n.t;
    $n(".nlist").innerHTML =
      sec("Añadido", n.add) + sec("Cambiado", n.cam) + sec("Corregido", n.fix);
    $n(".nlist").scrollTop = 0;
    let f = n.f || n.id;
    try {
      f = new Date((n.f || n.id) + "T12:00:00").toLocaleDateString(
        window.LANG === "en" ? "en-GB" : "es-ES",
        { day: "numeric", month: "long", year: "numeric" },
      );
    } catch (e) {}
    $n(".nfecha").textContent = (pg ? "" : "Última actualización · ") + f;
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
