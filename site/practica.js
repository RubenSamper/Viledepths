// ---- modo de práctica: «Probar armas» desde el menú principal
// Eliges personaje y bajas a la primera planta con la armería abierta. No puedes morir y no se guarda nada:
// ni la partida (la tuya guardada sigue intacta), ni récords, ni huesos, ni logros.
G.practice = false;
let practMeta = null;
{
  const nav = $("#title .menu"),
    b = el("button", "", "Probar armas");
  b.id = "bpract";
  nav.insertBefore(b, $("#brel"));
  const bn = $("#bnew"),
    txt0 = bn.textContent;
  b.onclick = () => {
    G.practSel = 1;
    bn.textContent = "Probar armas";
    show("select");
  };
  $("#bplay").addEventListener("click", () => {
    G.practSel = 0;
    bn.textContent = txt0;
  });
  // el botón de empezar llama a newRun(): si venimos de «Probar armas», empieza la práctica
  const n0 = newRun;
  newRun = function (coop) {
    if (!G.practSel || coop === true) {
      G.practice = false;
      return n0.apply(this, arguments);
    }
    G.practSel = 0;
    bn.textContent = txt0;
    practMeta = JSON.stringify(meta);
    G.practice = true;
    const m0 = opt.modo;
    opt.modo = 0;
    n0.call(this);
    opt.modo = m0;
    msg("Práctica: no puedes morir y no se guarda nada", "#ffd27a");
    setTimeout(() => {
      if (G.practice && G.mode === "play") armory();
    }, 500);
  };
}
// nada de guardar ni de tocar el progreso mientras se practica
{
  const s0 = save;
  save = function () {
    if (G.practice) return;
    return s0.apply(this, arguments);
  };
}
{
  const st0 = store.set;
  store.set = function (k) {
    if (
      G.practice &&
      (k === "meta" || k === "run" || String(k).startsWith("run"))
    )
      return;
    return st0.apply(this, arguments);
  };
}
{
  const h0 = hurt;
  hurt = function () {
    if (G.practice) {
      if (P) P.hp = S.hp;
      return false;
    }
    return h0.apply(this, arguments);
  };
}
{
  const t0 = toTitle;
  toTitle = function () {
    if (G.practice) {
      G.practice = false;
      if (practMeta) {
        const m = JSON.parse(practMeta);
        for (const k of Object.keys(meta)) delete meta[k];
        Object.assign(meta, m);
        practMeta = null;
      }
    }
    return t0.apply(this, arguments);
  };
}
// pausa: el panel de opciones solo aparece al pulsar «Opciones» (o «Ayuda»); «Probar armas» ya no está aquí salvo en la práctica
{
  const pw = $("#pwrap"),
    ba = $("#barm"),
    bq = $("#bquit");
  for (const b of document.querySelectorAll("#pause nav [data-t]"))
    b.addEventListener("click", () => {
      pw.hidden = false;
    });
  const d0 = drawPause;
  drawPause = function () {
    d0.apply(this, arguments);
    pw.hidden = true;
    for (const b of document.querySelectorAll("#pause nav [data-t]"))
      b.removeAttribute("aria-current");
    ba.hidden = !G.practice;
    if (G.practice) $("#bopen").hidden = true;
    ba.textContent = "Elegir otra arma";
    bq.textContent = G.practice ? "Volver al menú" : "Guardar y salir";
  };
}
