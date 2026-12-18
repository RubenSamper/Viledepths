// ---- solo en la app de escritorio: jugar por internet sin .bat, volver a tu juego y aviso de actualizaciones
(function () {
  const T = window.twv;
  if (!T) return;
  const $q = (s) =>
    document.querySelector(
      s,
    ); /* el panel de jugar por internet está ahora en sala.js, por pasos */
  // opción de pantalla completa (se recuerda y se aplica al abrir la app)
  const fs = $q("#ofull"),
    fl = document.querySelector('label[for="ofull"]');
  if (fs && T.getFull) {
    fs.hidden = false;
    if (fl) fl.hidden = false;
    T.getFull().then((v) => {
      fs.value = v ? "1" : "0";
    });
    fs.onchange = () => T.setFull(fs.value === "1");
    if (T.onFull)
      T.onFull((v) => {
        fs.value = v ? "1" : "0";
      });
  }
  // versión y actualizaciones, en la pantalla de título
  const v = document.createElement("p");
  v.id = "dkVer";
  const best = $q("#best"),
    t = $q("#title");
  if (best) {
    const w = document.createElement("div");
    w.id = "dkFoot";
    best.before(w);
    w.append(best, v);
  } else if (t) t.append(v); /* debajo del récord, no encima */
  // salir del juego: cierra la app
  if (T.quit) {
    const nav = $q("#title .menu");
    if (nav && !$q("#bexit")) {
      const q = document.createElement("button");
      q.id = "bexit";
      q.textContent = "Salir del juego";
      q.onclick = () => T.quit();
      nav.append(q);
    }
    const pn = $q("#pause .menu");
    if (pn && !$q("#bexit2")) {
      const q2 = document.createElement("button");
      q2.id = "bexit2";
      q2.textContent = "Salir del juego";
      q2.onclick = () => {
        try {
          if (typeof save === "function") save();
        } catch (e) {}
        T.quit();
      };
      pn.append(q2);
    }
  }
  const draw = (ver, u) => {
    v.innerHTML =
      "Versión " +
      ver +
      (u && u.state === "descargando"
        ? " · descargando la " +
          (u.v || "nueva") +
          (u.pct ? " (" + u.pct + " %)" : "") +
          "…"
        : u && u.state === "lista"
          ? " · versión " +
            u.v +
            ' lista <button id="dkRe">Reiniciar y actualizar</button>'
          : "");
    const b = $q("#dkRe");
    if (b) b.onclick = () => T.restart();
  };
  T.info().then((i) => {
    draw(i.version, i.update);
    T.onUpdate((u) => draw(i.version, u));
  });
})();
