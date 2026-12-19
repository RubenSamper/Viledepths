// ---- mando (Xbox / PlayStation / genérico con mapa estándar)
// Jugando: palanca izquierda mueve, derecha mira. En menús: palanca izquierda mueve un cursor, A hace clic, B vuelve.
// No tiene textos: reutiliza las teclas de acción (B.*) con eventos sintéticos, así que respeta el estado del juego.
const PAD = { on: false, cx: 0, cy: 0, drag: null };
// nombre del botón del mando para cada acción (se enseña en lugar de la tecla mientras se juega con mando)
const PADL = {
  fire: "RT",
  alt: "LT",
  jump: "A",
  dash: "B",
  use: "X",
  swap: "Y",
  flask: "LB",
  hab: "RB",
  map: "Select",
  pause: "Start",
  info: window.LANG === "en" ? "D-pad ↑" : "Cruceta ↑",
  cards: window.LANG === "en" ? "D-pad ↓" : "Cruceta ↓",
  reroll: "X",
  c1: "A",
  c2: "A",
  c3: "A",
};
(function initPad() {
  if (!navigator.getGamepads) return;
  const DEAD = 0.18,
    LOOK = 3.2, // radianes por segundo con la palanca a fondo
    CUR = 900; // píxeles por segundo del cursor en menús
  let prev = [],
    last = performance.now(),
    cur = null,
    wasMenu = false,
    held = {};
  const key = (type, code) => {
    if (!code || /^Mouse/.test(code)) return;
    dispatchEvent(new KeyboardEvent(type, { code, bubbles: true, cancelable: true }));
  };
  const tap = (code) => {
    key("keydown", code);
    key("keyup", code);
  };
  // zona muerta radial y curva suave
  const stick = (x, y) => {
    const l = Math.hypot(x, y);
    if (l < DEAD) return [0, 0];
    const k = Math.min(1, (l - DEAD) / (1 - DEAD)) / l;
    return [x * k, y * k];
  };
  const cursor = () => {
    if (cur) return cur;
    cur = document.createElement("div");
    cur.style.cssText =
      "position:fixed;left:0;top:0;width:22px;height:22px;margin:-11px 0 0 -11px;border:2px solid #ffe3a8;border-radius:50%;background:rgba(255,200,90,.25);box-shadow:0 0 8px #000;pointer-events:none;z-index:99999;display:none";
    document.body.append(cur);
    PAD.cx = innerWidth / 2;
    PAD.cy = innerHeight / 2;
    return cur;
  };
  const fire = (t, type, x, y, extra) => {
    const o = Object.assign(
      { bubbles: true, cancelable: true, clientX: x, clientY: y, button: 0, buttons: type.endsWith("down") ? 1 : 0, view: window },
      extra || {},
    );
    let e;
    try {
      e = type.startsWith("pointer") ? new PointerEvent(type, Object.assign({ pointerId: 1, pointerType: "mouse", isPrimary: true }, o)) : new MouseEvent(type, o);
    } catch (x2) {
      e = new MouseEvent(type.replace("pointer", "mouse"), o);
    }
    t.dispatchEvent(e);
  };
  const setRange = (r, x) => {
    const b = r.getBoundingClientRect(),
      mn = +r.min || 0,
      mx = r.max === "" ? 100 : +r.max,
      st = +r.step || 1;
    let v = mn + Math.min(1, Math.max(0, (x - b.left) / b.width)) * (mx - mn);
    v = Math.round(v / st) * st;
    if (+r.value === v) return;
    r.value = v;
    r.dispatchEvent(new Event("input", { bubbles: true }));
    r.dispatchEvent(new Event("change", { bubbles: true }));
  };
  const click = () => {
    const t = document.elementFromPoint(PAD.cx, PAD.cy);
    if (!t) return;
    if (t.tagName === "INPUT" && t.type === "range") {
      PAD.drag = t;
      setRange(t, PAD.cx);
      return;
    }
    fire(t, "pointerdown", PAD.cx, PAD.cy);
    fire(t, "mousedown", PAD.cx, PAD.cy);
    fire(t, "pointerup", PAD.cx, PAD.cy);
    fire(t, "mouseup", PAD.cx, PAD.cy);
    fire(t, "click", PAD.cx, PAD.cy);
  };
  const scroller = (el) => {
    for (; el && el !== document.body; el = el.parentElement) {
      const o = getComputedStyle(el).overflowY;
      if ((o === "auto" || o === "scroll") && el.scrollHeight > el.clientHeight + 2) return el;
    }
    return null;
  };
  // hover del cursor: el CSS :hover no se puede simular, así que cada regla :hover se copia con la clase .ph
  let hovInit = false;
  const hovCss = () => {
    if (hovInit) return;
    hovInit = true;
    const walk = (list) => {
      for (let i = list.length - 1; i >= 0; i--) {
        const r = list[i];
        if (r.cssRules && !r.selectorText) walk(r.cssRules);
        else if (r.selectorText && r.selectorText.includes(":hover")) {
          try {
            const sel = r.selectorText.replace(/:hover/g, ".ph");
            (r.parentRule || r.parentStyleSheet).insertRule(sel + "{" + r.style.cssText + "}", i + 1);
          } catch (x) {}
        }
      }
    };
    for (const sh of document.styleSheets) {
      try {
        walk(sh.cssRules);
      } catch (x) {}
    }
  };
  let hov = null,
    hovChain = [];
  const setHover = (t) => {
    if (t === hov) return;
    const old = hov;
    for (const e of hovChain) e.classList.remove("ph");
    hov = t;
    hovChain = [];
    for (let e = t; e && e.classList; e = e.parentElement) {
      e.classList.add("ph");
      hovChain.push(e);
    }
    const nb = { bubbles: false };
    if (old) {
      fire(old, "pointerout", PAD.cx, PAD.cy);
      fire(old, "mouseout", PAD.cx, PAD.cy);
      fire(old, "mouseleave", PAD.cx, PAD.cy, nb);
    }
    if (t) {
      fire(t, "pointerover", PAD.cx, PAD.cy);
      fire(t, "mouseover", PAD.cx, PAD.cy);
      fire(t, "pointerenter", PAD.cx, PAD.cy, nb);
      fire(t, "mouseenter", PAD.cx, PAD.cy, nb);
    }
  };
  const menuMode = () => G.mode !== "play" || !!G.menu || !!G.cards || !!G.info;
  // lo que hace B en cada pantalla
  const back = () => {
    if (G.info) return tap(B.info);
    if (G.cards) {
      if (G.cards.altar || G.cards.shop) closeCards();
      else toggleCards();
      return;
    }
    if (G.mode === "play" && G.menu === "pause") return tap("Escape");
    if (G.menu === "veil") return;
    tap("Escape");
  };
  const releaseAll = () => {
    inp.jx = inp.jy = 0;
    inp.fire = inp.alt = false;
    for (const k in held) {
      key("keyup", held[k]);
      delete held[k];
    }
  };
  const BTN = { 0: "jump", 1: "dash", 2: "use", 3: "swap", 4: "flask", 5: "hab", 8: "map", 12: "info", 13: "cards" };
  const frame = () => {
    requestAnimationFrame(frame);
    const now = performance.now(),
      dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    let gp = null;
    for (const g of navigator.getGamepads() || []) if (g && g.connected) { gp = g; break; }
    if (!gp) {
      if (PAD.on) {
        PAD.on = false;
        releaseAll();
        setHover(null);
        if (cur) cur.style.display = "none";
      }
      prev = [];
      return;
    }
    const b = gp.buttons.map((x) => (typeof x === "object" ? x.pressed || x.value > 0.5 : x === 1)),
      down = (i) => b[i] && !prev[i],
      lx = gp.axes[0] || 0, ly = gp.axes[1] || 0, rx = gp.axes[2] || 0, ry = gp.axes[3] || 0,
      L = stick(lx, ly), R = stick(rx, ry),
      lt = gp.buttons[6] ? gp.buttons[6].value > 0.4 || gp.buttons[6].pressed : false,
      rt = gp.buttons[7] ? gp.buttons[7].value > 0.4 || gp.buttons[7].pressed : false;
    b[6] = lt;
    b[7] = rt;
    if (!PAD.on && (b.some(Boolean) || L[0] || L[1] || R[0] || R[1])) PAD.on = true;
    if (!PAD.on) {
      prev = b;
      return;
    }
    const menu = menuMode();
    if (menu !== wasMenu) {
      releaseAll();
      wasMenu = menu;
    }
    if (menu) {
      const c = cursor();
      c.style.display = "block";
      if (L[0] || L[1]) {
        PAD.cx = Math.min(innerWidth - 1, Math.max(0, PAD.cx + L[0] * CUR * dt));
        PAD.cy = Math.min(innerHeight - 1, Math.max(0, PAD.cy + L[1] * CUR * dt));
      }
      // cruceta: arriba cierra el equipo y abajo oculta las cartas (como las teclas); si no, mueve el cursor a saltos
      const hideCards = G.cards && !G.menu && !G.cards.altar && !G.cards.shop;
      if (down(14)) PAD.cx = Math.max(0, PAD.cx - 90);
      if (down(15)) PAD.cx = Math.min(innerWidth - 1, PAD.cx + 90);
      if (down(12)) {
        if (G.info) tap(B.info);
        else PAD.cy = Math.max(0, PAD.cy - 90);
      }
      if (down(13)) {
        if (hideCards) tap(B.cards);
        else PAD.cy = Math.min(innerHeight - 1, PAD.cy + 90);
      }
      c.style.left = PAD.cx + "px";
      c.style.top = PAD.cy + "px";
      hovCss();
      setHover(document.elementFromPoint(PAD.cx, PAD.cy));
      if (PAD.drag) {
        if (b[0]) setRange(PAD.drag, PAD.cx);
        else PAD.drag = null;
      }
      if (R[1]) {
        const s = scroller(document.elementFromPoint(PAD.cx, PAD.cy));
        if (s) s.scrollTop += R[1] * 900 * dt;
      }
      if (down(0)) click();
      if (down(2) && G.cards && !G.menu) tap(B.reroll);
      if (down(1)) back();
      if (down(9)) {
        if (G.info) tap(B.info);
        else if (G.menu === "pause") tap("Escape");
        else if (G.menu === "veil") click();
        else if (!G.menu && G.mode === "play") back();
      }
      if (down(8) && G.info) tap(B.info);
      prev = b;
      return;
    }
    if (cur) cur.style.display = "none";
    setHover(null);
    PAD.drag = null;
    // jugando
    inp.jx = L[0];
    inp.jy = -L[1];
    const sens = (typeof opt === "object" && opt.sens) || 1,
      cv = (v) => Math.sign(v) * Math.abs(v) ** 1.6;
    inp.mx += cv(R[0]) * LOOK * dt * sens;
    inp.my += cv(R[1]) * LOOK * dt * sens;
    if (G.spec && (down(4) || down(5))) specCycle(down(5) ? 1 : -1);
    else if (G.bigMap && down(1)) tap(B.map);
    else
      for (const i in BTN) {
        const a = BTN[i];
        if (i == 2) {
          // Usar: se mantiene (bajar de planta, levantar a un amigo)
          if (down(2)) {
            held.use = B.use;
            key("keydown", B.use);
          } else if (!b[2] && held.use) {
            key("keyup", held.use);
            delete held.use;
          }
        } else if (down(i)) tap(B[a]);
      }
    if (down(9)) tap("Escape");
    // atacar y secundario: se mantienen como el ratón
    if (!G.info) {
      if (rt !== !!prev[7]) inp.fire = rt;
      if (lt && !prev[6]) inp.alt = true;
      else if (!lt && prev[6]) inp.alt = false;
    }
    prev = b;
  };
  // al usar teclado o ratón de verdad, el mando deja de tapar la pantalla
  const off = (e) => {
    if (!e.isTrusted || !PAD.on) return;
    PAD.on = false;
    releaseAll();
    setHover(null);
    if (cur) cur.style.display = "none";
  };
  addEventListener("keydown", off, true);
  addEventListener("mousedown", off, true);
  addEventListener("touchstart", off, true);
  requestAnimationFrame(frame);
})();
