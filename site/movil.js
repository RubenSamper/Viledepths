// ---- móvil y tablet: joystick, botones con icono y recarga, barra superior, pantalla completa
const TLBL = {
  fire: "Atacar",
  alt: "Secundario",
  hab: "Poder",
  dash: "Esquiva",
  jump: "Salto",
  swap: "Arma",
  flask: "Frasco",
  use: "Usar",
  info: "Equipo",
  map: "Mapa",
  cards: "Cartas",
  pause: "Menú",
};
const TSVG = {
  pause: '<path d="M80 120h352v48H80zm0 112h352v48H80zm0 112h352v48H80z"/>',
  map: '<path d="M32 96l144-48 160 64 144-48v352l-144 48-160-64-144 48zm160 8v304l128 52V156z"/>',
  use: '<path d="M208 64a24 24 0 0 1 48 0v152h16V40a24 24 0 0 1 48 0v176h16V72a24 24 0 0 1 48 0v160h16v-96a24 24 0 0 1 48 0v184c0 88-64 152-152 152h-24c-56 0-88-24-120-72l-72-108a24 24 0 0 1 40-28l56 64V96a24 24 0 0 1 48 0z"/>',
  cards:
    '<path d="M60 150l150-40 70 260-150 40zm170-50l120-30 100 250-120 40-40-150zm60 290l90-30 10 30-90 30z"/>',
};
const isTouch = () => document.body.classList.contains("touch");
(function initTouch() {
  if (
    matchMedia("(pointer:coarse)").matches ||
    (navigator.maxTouchPoints > 0 && matchMedia("(hover:none)").matches)
  )
    document.body.classList.add("touch");
  addEventListener(
    "pointerdown",
    (e) => {
      if (e.pointerType === "touch" && !isTouch()) {
        document.body.classList.add("touch");
        if (G.mode === "play") $("#touch").hidden = false;
      }
    },
    true,
  );
  const tz = $("#touch"),
    kn = $("#knob"),
    st = {},
    bt = {};
  // botones de acción: cada uno con su icono, el número (frascos, segundos) y la sombra de recarga
  for (const a of [
    "fire",
    "alt",
    "hab",
    "swap",
    "dash",
    "flask",
    "jump",
    "use",
  ]) {
    const b = el("button", "tb t_" + a);
    b.dataset.a = a;
    b.setAttribute("aria-label", TLBL[a]);
    b.append(
      el("span", "ico"),
      el("small", "", TLBL[a]),
      Object.assign(el("i", "n"), { hidden: true }),
    );
    tz.append(b);
    bt[a] = { b, i: "", k: -1, n: "", c: "" };
  }
  bt.jump.b.querySelector(".ico").replaceWith(icon("salto", "#e8dcc0"));
  bt.use.b.querySelector(".ico").replaceWith(
    Object.assign(el("span", "ico"), {
      innerHTML:
        '<svg viewBox="0 0 512 512" aria-hidden="true">' + TSVG.use + "</svg>",
    }),
  );
  bt.use.b.querySelector(".ico").style.color = "#ffd27a";
  // barra de arriba: menú, mapa, equipo y cartas; va aparte para quedar por encima del panel de equipo
  const bar = el("div", "");
  bar.id = "tbar";
  bar.hidden = true;
  document.body.append(bar);
  const top = {};
  for (const a of ["pause", "map", "info", "cards"]) {
    if (a === "use") continue;
    const b = el("button", "tt");
    b.dataset.a = a;
    b.setAttribute("aria-label", TLBL[a]);
    b.append(
      TSVG[a]
        ? Object.assign(el("span", "ico"), {
            innerHTML:
              '<svg viewBox="0 0 512 512" aria-hidden="true">' +
              TSVG[a] +
              "</svg>",
          })
        : icon("s_arm"),
      el("small", "", TLBL[a]),
    );
    bar.append(b);
    top[a] = b;
  }
  bar.addEventListener("pointerdown", (e) => {
    const b = e.target.closest("[data-a]");
    e.preventDefault();
    e.stopPropagation();
    if (!b || G.mode !== "play" || G.menu) return;
    const a = b.dataset.a;
    if (a === "pause") {
      if (G.info) toggleInfo();
      pause();
    }
    if (a === "map") toggleMap();
    if (a === "info") toggleInfo();
    if (a === "cards") toggleCards();
  });
  const press = (a) => {
    if (a === "fire") inp.fire = true;
    if (a === "alt") inp.alt = true;
    if (a === "dash") doDash();
    if (a === "jump") doJump();
    if (a === "flask") doFlask();
    if (a === "swap") swapW();
    if (a === "hab") doAbility();
    if (a === "use") {
      keys[B.use] = true;
      interact();
    }
  };
  tz.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    if (G.mode !== "play" || G.menu || G.info)
      return; /* con el equipo abierto el juego no recibe nada */
    const b = e.target.closest("[data-a]");
    try {
      tz.setPointerCapture(e.pointerId);
    } catch (x) {}
    if (b) {
      const a = b.dataset.a;
      press(a);
      b.classList.add("dn");
      st[e.pointerId] = { a, b, x: e.clientX, y: e.clientY };
    } else
      st[e.pointerId] = {
        mv: e.clientX < innerWidth * 0.42,
        x: e.clientX,
        y: e.clientY,
        ox: e.clientX,
        oy: e.clientY,
      };
  });
  tz.addEventListener("pointermove", (e) => {
    const s = st[e.pointerId];
    if (!s || G.info) return;
    const R = Math.min(70, Math.max(46, innerHeight * 0.13));
    if (s.mv) {
      const dx = e.clientX - s.ox,
        dy = e.clientY - s.oy,
        l = Math.max(1, Math.hypot(dx, dy) / R);
      inp.jx = dx / R / l;
      inp.jy = -dy / R / l;
      kn.style.cssText = `display:block;left:${s.ox}px;top:${s.oy}px;--x:${((dx / l) * 55) / R}px;--y:${((dy / l) * 55) / R}px`;
    } else if (!s.a || s.a === "fire" || s.a === "alt") {
      inp.mx += (e.clientX - s.x) * 0.0055 * opt.sens;
      inp.my += (e.clientY - s.y) * 0.0045 * opt.sens;
    } /* también se apunta arrastrando desde atacar */
    s.x = e.clientX;
    s.y = e.clientY;
  });
  const up = (e) => {
    const s = st[e.pointerId];
    if (!s) return;
    if (s.mv) {
      inp.jx = inp.jy = 0;
      kn.style.display = "none";
    }
    if (s.b) s.b.classList.remove("dn");
    if (s.a === "fire") inp.fire = false;
    if (s.a === "alt") inp.alt = false;
    if (s.a === "use") keys[B.use] = false;
    delete st[e.pointerId];
  };
  tz.addEventListener("pointerup", up);
  tz.addEventListener("pointercancel", up);
  tz.addEventListener("lostpointercapture", up);
  const drop = () => {
    for (const k in st) up({ pointerId: k });
    inp.jx = inp.jy = 0;
  };
  // pantalla completa y horizontal al empezar a jugar (el navegador solo lo permite tras un toque)
  const full = () => {
    if (!isTouch()) return;
    const d = document.documentElement,
      f = d.requestFullscreen || d.webkitRequestFullscreen;
    if (f && !document.fullscreenElement && !document.webkitFullscreenElement) {
      try {
        const p = f.call(d, { navigationUI: "hide" });
        if (p && p.then)
          p.then(() => {
            try {
              screen.orientation.lock("landscape").catch(() => {});
            } catch (x) {}
          }).catch(() => {});
      } catch (x) {}
    }
  };
  const b0 = begin;
  begin = function () {
    full();
    return b0.apply(this, arguments);
  };
  const r0 = resume;
  resume = function () {
    if (isTouch()) full();
    return r0.apply(this, arguments);
  };
  const rot = el("div", "", "Gira el móvil para jugar en horizontal");
  rot.id = "rot";
  rot.prepend(
    Object.assign(el("span", "ico"), {
      innerHTML:
        '<svg viewBox="0 0 512 512" aria-hidden="true"><path d="M160 32h192a32 32 0 0 1 32 32v384a32 32 0 0 1-32 32H160a32 32 0 0 1-32-32V64a32 32 0 0 1 32-32zm16 48v320h160V80z"/></svg>',
    }),
  );
  document.body.append(rot);
  // cada fotograma: iconos, recargas y qué botones tienen sentido ahora
  const set = (o, d) => {
    if (!d) {
      o.b.hidden = true;
      return;
    }
    o.b.hidden = false;
    const id = d.i + d.c;
    if (o.i !== id) {
      o.i = id;
      o.b.querySelector(".ico").replaceWith(icon(d.i, d.c));
    }
    const k = clamp(d.k || 0, 0, 1);
    if (Math.abs(o.k - k) > 0.01) {
      o.k = k;
      o.b.style.setProperty("--k", k.toFixed(3));
    }
    const n = d.n === undefined ? "" : String(d.n);
    if (o.n !== n) {
      o.n = n;
      o.b.querySelector(".n").textContent = n;
      o.b.querySelector(".n").hidden = !n;
    }
    o.b.classList.toggle("off", !!d.off);
    o.b.classList.toggle("on", !!d.on);
  };
  (function loop() {
    requestAnimationFrame(loop);
    const on = isTouch() && G.mode === "play" && !!P;
    bar.hidden = !on || !!G.menu;
    if (!on) return;
    if (G.menu || G.info) drop();
    const W = P.w[P.cur],
      W0 = WP[W.b],
      W2 = P.w[P.cur ^ 1],
      at = hotbar(W, W0, W2);
    set(bt.fire, at[0]);
    set(bt.alt, at[1]);
    set(bt.hab, at[2]);
    set(bt.swap, { ...at[3], off: 0 });
    set(bt.dash, at[4]);
    set(bt.flask, at[5]);
    bt.use.b.hidden = !G.act || P.down;
    bt.jump.b.classList.toggle("off", P.down);
    top.cards.hidden =
      !(G.cards || G.hidC) || !!(G.cards && (G.cards.altar || G.cards.shop));
    top.cards.classList.toggle("on", !!G.hidC);
    top.map.classList.toggle("on", !!G.bigMap);
    top.info.classList.toggle("on", !!G.info);
  })();
})();
