// ---- jugar con amigos, por pasos
// Crear: eliges personaje → «Crear partida» → enlace + código → «Empezar».
// Unirse: pegas el enlace (en la app de escritorio) → eliges personaje → escribes el código.
(function () {
  const T = window.twv,
    $q = (s) => document.querySelector(s);
  let step = "0",
    info = null,
    home = true,
    link = "";
  const steps = { 0: "#mp0", C: "#mpC", L: "#mpL", J1: "#mpJ1", J2: "#mpJ2" };
  const say = (t, c) => {
    const m = $q("#nmsg");
    m.textContent = t || "";
    m.style.color = c || "";
  };
  function go(s) {
    step = s;
    for (const k in steps) $q(steps[k]).hidden = k !== s;
    $q("#mpBack").hidden = s === "0";
    // un solo botón de salida: «Atrás» dentro del asistente, «Volver» en el primer paso
    $q("#mpBack").parentElement.querySelector(".back").hidden = s !== "0";
    say("");
    const ch = $q("#mpChar");
    if (s === "J2") $q("#mpChar2").append(ch);
    else if (s === "C") $q("#mpC").insertBefore(ch, $q("#mpC .who"));
    if (s === "J2") {
      const c = $q("#code");
      if (!c.value) c.focus();
    }
  }
  const back = () =>
    go(step === "L" ? "C" : step === "J2" && T && home ? "J1" : "0");
  async function busyRun(b, f) {
    b.disabled = true;
    say("Conectando…");
    try {
      await f();
      say("");
    } catch (e) {
      say(
        e.message === "empty"
          ? "No hay nadie en esa partida. Revisa el código, o pide a tu amigo que pulse Empezar."
          : e.message === "name"
            ? "Ya hay alguien con ese nombre. Usa otro."
            : e.message === "code"
              ? "El código son cuatro letras."
              : netMsg(e),
        "#ffb080",
      );
    }
    b.disabled = false;
  }
  const setLink = (u, ok) => {
    const i = $q("#mpUrl");
    i.value = u;
    $q("#mpCopy").disabled = !ok;
    if (ok) link = u;
  };
  function prepLink() {
    const code = G.preCode;
    $q("#mpCode").textContent = code;
    if (T && home) {
      if (info && info.tunnel)
        return setLink(
          info.tunnel.replace(/\/?$/, "/") + "#sala-" + code,
          true,
        );
      setLink("Creando el enlace…", false);
      T.openTunnel();
    } else if (
      /^https?:\/\/(localhost|127\.|192\.168\.|10\.|172\.)/.test(
        location.href,
      ) ||
      location.protocol === "http:"
    )
      setLink(location.origin + "/#sala-" + code, true);
    else {
      $q("#mpLi1").innerHTML =
        "<b>Pide a tus amigos que abran esta misma página</b> y entren en «Jugar con amigos → Unirse».";
    }
  }
  // botones
  $q("#mpCreate").onclick = () => {
    if (!needName("#nmsg")) return;
    go("C");
  };
  $q("#mpJoin").onclick = () => {
    if (!needName("#nmsg")) return;
    go(T && home ? "J1" : "J2");
  };
  $q("#mpBack").onclick = back;
  $q("#mpCopy").onclick = () => {
    const i = $q("#mpUrl");
    i.select();
    try {
      navigator.clipboard.writeText(i.value);
    } catch (e) {
      document.execCommand("copy");
    }
    say("Enlace copiado. Pégaselo a tus amigos.", "#8dffb0");
  };
  $q("#mpStart").onclick = (e) =>
    busyRun(e.target, async () => {
      auInit();
      await G.mpStart();
    });
  const goJoin = async () => {
    const v = $q("#mpIn").value.trim();
    if (!v) return say("Pega primero el enlace de tu amigo", "#ffb080");
    say("Entrando en el juego de tu amigo…");
    if (!(await T.join(v)))
      say(
        "Ese enlace no vale: tiene que acabar en trycloudflare.com",
        "#ffb080",
      );
  };
  $q("#mpGo").onclick = goJoin;
  $q("#mpIn").onkeydown = (e) => {
    if (e.key === "Enter") goJoin();
    e.stopPropagation();
  };
  if ($q("#mpHome")) $q("#mpHome").onclick = () => T && T.home();
  // el menú principal reasigna los botones de crear y retomar cada vez que se dibuja: aquí pasan a ir al paso 2
  const hostStep = (start) => () => {
    if (!needName("#nmsg")) return;
    auInit();
    G.preCode = newCode();
    G.mpStart = () => start(G.preCode);
    go("L");
    prepLink();
  };
  const dt0 = drawTitle;
  drawTitle = function () {
    const r = dt0.apply(this, arguments);
    const bh = $q("#bhost"),
      bb = $q("#bback");
    if (bh) {
      bh.textContent = "Crear partida";
      bh.onclick = hostStep(async (c) => {
        await hostGame(c);
        newRun(true);
        msg("Partida creada. Código: " + c, "#ffd27a");
      });
    }
    if (bb)
      bb.onclick = hostStep(async (c) => {
        await hostGame(c);
        contRun("runc");
        msg("Partida recuperada. Código: " + c, "#ffd27a");
      });
    for (const id of ["#modod", "#modod2"]) {
      const m = $q(id);
      if (m) m.classList.toggle("alpha", opt.modo === 1);
    } /* aviso de Horda en alpha */
    const bc = $q("#bcoop");
    if (bc && !bc._mp) {
      bc._mp = 1;
      bc.addEventListener("click", () => go(home ? "0" : "J2"));
    }
    return r;
  };
  const dc0 = drawCoop;
  drawCoop = function () {
    const r = dc0.apply(this, arguments);
    const s = store.get("runc"),
      ok = s && s.me;
    $q("#bhost").textContent = ok ? "Crear partida nueva" : "Crear partida";
    return r;
  };
  // en la app: estado del enlace
  if (T)
    T.onTunnel((o) => {
      if (step !== "L") return;
      if (o.state === "descargando")
        setLink(
          "Preparando (solo la primera vez)… " + (o.pct || 0) + " %",
          false,
        );
      else if (o.state === "abriendo") setLink("Creando el enlace…", false);
      else if (o.state === "lento") {
        setLink("Esperando a que Cloudflare active el enlace…", false);
        if (o.msg) say(o.msg, "#ffb080");
      } else if (o.state === "listo") {
        if (info) info.tunnel = o.url;
        setLink(o.url.replace(/\/?$/, "/") + "#sala-" + G.preCode, true);
        if (o.nota)
          say(
            "Cloudflare puede tardar hasta 15 minutos en activar el enlace. Si a quien lo recibe no le abre, que espere un rato y lo pruebe otra vez.",
            "#ffb080",
          );
      } else if (o.state === "error") {
        setLink("No se pudo crear el enlace", false);
        say(o.msg, "#ffb080");
      } else if (o.state === "cerrado") {
        if (info) info.tunnel = "";
        setLink("Enlace desconectado", false);
        say(
          "El enlace se ha cerrado. Vuelve a crear la partida para generar uno nuevo.",
          "#ffb080",
        );
      }
    });
  // al llegar con un enlace de sala (o al estar en el juego de un amigo): directo al paso de elegir personaje y código
  function arrive() {
    const m = /#sala-([A-Z]{4})/i.exec(location.hash);
    if (!home) $q("#mpGuest").hidden = false;
    if (m || !home) {
      if (m) $q("#code").value = m[1].toUpperCase();
      if (typeof drawCoop === "function") drawCoop();
      show("coop");
      go("J2");
      if (Net.ready) Net.ready();
    }
  }
  const start = () => setTimeout(arrive, 400);
  if (T)
    T.info().then((i) => {
      info = i;
      home = location.href.startsWith(i.home);
      if (document.readyState === "complete") start();
      else addEventListener("load", start);
    });
  else if (document.readyState === "complete") start();
  else addEventListener("load", start);
  // en la pausa, si abres la partida a otros desde la app, también se crea el enlace y se copia
  const bo = $q("#bopen");
  if (bo && T)
    bo.addEventListener("click", () => {
      if (!home) return;
      const done = (u) => {
        const l = u.replace(/\/?$/, "/") + "#sala-" + (Net.code || "");
        try {
          navigator.clipboard.writeText(l);
        } catch (e) {}
        const p = $q("#pcode");
        if (p)
          p.textContent =
            "Código " +
            (Net.code || "") +
            " · enlace copiado: pégaselo a tus amigos";
      };
      if (info && info.tunnel) setTimeout(() => done(info.tunnel), 1500);
      else {
        T.openTunnel();
        const off = T.onTunnel((o) => {
          if (o.state === "listo") {
            if (info) info.tunnel = o.url;
            setTimeout(() => done(o.url), 300);
          }
        });
      }
    });
})();
