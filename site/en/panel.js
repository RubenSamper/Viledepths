// Panel de personaje (tecla C) con pestañas. Al abrirlo se suelta el ratón para poder pulsar las pestañas;
// al cerrarlo (C, Esc, el botón o fuera del panel) se vuelve a capturar.
const PANEL = { tab: "pj" };
function pTabs() {
  const allies = [...G.allies.values()].filter((a) => a.gear);
  return [
    ["pj", "Character"],
    ["eq", "Gear"],
    ["st", "Stats"],
    ["do", "Boons"],
  ].concat(allies.length ? [["gr", "Group"]] : []);
}
{
  const drawTitle0 = drawTitle;
  drawTitle = function (...a) {
    const r = drawTitle0.apply(this, a),
      cw = $("#cwep2");
    if (!cw) return r;
    const ws = [...cw.children].filter((d) => d.querySelector("small")),
      dd = el("p");
    dd.id = "cwepd2";
    const set = (d) => {
      dd.textContent = d.querySelector("small").textContent;
      ws.forEach((x) => x.classList.toggle("cur", x === d));
    };
    ws.forEach((d) => {
      d.tabIndex = 0;
      d.title = "";
      d.onmouseenter = d.onfocus = d.onclick = () => set(d);
    });
    cw.append(dd);
    if (ws[0]) set(ws[0]);
    return r;
  };
}
function pWeaponLeft(w) {
  const d = WP[w.b],
    e = (d.e || "")
      .replace(
        /\s*(?:Clic derecho:|Right click:|Right-click:|Con el botón secundario\b|With the secondary button\b|With right click\b).*$/i,
        "",
      )
      .trim();
  return (
    e ||
    (d.heal
      ? "Fires orbs that heal an aimed-at ally."
      : d.t === "melee"
        ? "Melee attack."
        : d.t === "summon"
          ? "Summons creatures that attack enemies."
          : "Fires a projectile where you aim.")
  );
}
function pWeaponAlt(w) {
  const d = WP[w.b],
    m = (d.e || "").match(/(?:Clic derecho|Right click|Right-click):\s*(.*)$/i);
  return m ? m[1] : altDescW(w.b);
}
function pWeaponPowers(w) {
  const d = WP[w.b],
    p = [],
    pct = (n) => (Math.round(n * 1000) / 10).toString() + " %";
  if (d.leech) p.push("Base life steal: " + pct(d.leech) + " of damage dealt.");
  if (d.drain)
    p.push("Drain: returns up to " + pct(d.drain) + " of damage as health.");
  if (d.crit) p.push("Innate critical chance: +" + pct(d.crit));
  if (d.bleed)
    p.push(
      {
        0: "Can burn on hit.",
        1: "Can poison on hit.",
        2: "Can burn on hit.",
        3: "Can cause bleeding on hit.",
        4: "Can inflict rot on hit.",
      }[d.c],
    );
  if (d.ice) p.push("Slows enemies on hit.");
  if (d.chain) p.push("Lightning jumps to " + d.chain + " additional targets.");
  if (d.hom) p.push("Projectiles home in on nearby enemies.");
  if (d.pierce) p.push("Its projectiles pierce enemies.");
  if (d.splash) p.push("Explodes in an area on impact.");
  if (Array.isArray(w.a))
    p.push(...w.a.map((a) => AFX[a] && AFX[a].d).filter(Boolean));
  return p.filter(Boolean).join(" · ");
}
// Un personaje (tú o un amigo): cada arma muestra por separado sus dos ataques.
function pChar(o) {
  const box = el("div", "ppj"),
    C = CLS[o.cls],
    A = C.ab,
    col = "#" + new THREE.Color(A.c).getHexString();
  const ab = el("div", "pab"),
    t = el("div", "pabt");
  ab.style.setProperty("--ac", col);
  t.append(
    el("b", "", A.n),
    el("span", "", A.d),
    el(
      "small",
      "",
      "Cooldown " + String(o.me ? Math.round(S.abCd * 10) / 10 : A.cd) + " s",
    ),
  );
  ab.append(icon("a" + o.cls, col), t);
  if (o.me) ab.append(el("kbd", "", keyName(B.hab)));
  box.append(
    el("h4", "", o.me ? "Your ability" : "Ability"),
    ab,
    el("h4", "", o.me ? "Your weapons" : "Weapons"),
  );
  const ws = el("div", "pws");
  o.w.forEach((q, i) => {
    const dw = WP[q.b];
    if (!dw) return;
    const r = el("div", "pw" + (i === o.cur ? " cur" : "")),
      n = el("b", "", wName(q));
    n.style.color = RAR[q.r].c;
    const st =
      (dw.heal ? "Heals, no damage" : Math.round(wDmg(q)) + " damage") +
      " · " +
      (dw.mana ? String(dw.mana) + " mana" : dw.st + " stamina");
    const attack = (label, key, text) => {
      const d = el("div", "pmove"),
        h = el("div", "pmoveh"),
        k = keyName(key);
      h.append(el("b", "", label));
      if (o.me && !/^(?:clic\s|left click\b|right click\b)/i.test(k))
        h.append(el("kbd", "", k));
      d.append(h, el("span", "", text));
      return d;
    };
    const attacks = el("div", "pattacks");
    attacks.append(
      attack("Left click", keyName(B.fire), pWeaponLeft(q)),
      attack("Right click", keyName(B.alt), pWeaponAlt(q)),
    );
    const h = el("div", "pwh");
    h.append(
      icon("w_" + q.b, RAR[q.r].c),
      n,
      el(
        "em",
        "",
        i === o.cur
          ? "In hand"
          : "On your back" + (o.me ? " · " + keyName(B.swap) : ""),
      ),
    );
    r.append(h, el("p", "pwq", RAR[q.r].n + " · " + st), attacks);
    const powers = pWeaponPowers(q);
    if (powers) r.append(el("p", "pwextra", "Poder adicional · " + powers));
    ws.append(r);
  });
  box.append(ws);
  if (o.me)
    box.append(
      el(
        "p",
        "phint",
        "Attack: " +
          keyName(B.fire) +
          " · Dodge: " +
          keyName(B.dash) +
          " · Flask: " +
          keyName(B.flask) +
          " · Use: " +
          keyName(B.use) +
          " · Map: " +
          keyName(B.map),
      ),
    );
  return box;
}
function pDones(bo) {
  const e = Object.entries(bo || {});
  if (!e.length)
    return el(
      "p",
      "pvac",
      "No boons yet. You get them by levelling up, from chests and at the altar.",
    );
  const b = el("div", "pdon");
  for (const [k, n] of e) {
    if (!BOONS[k]) continue;
    const r = el("div", "pd1"),
      h = el("div", "pdh");
    h.append(icon(k), el("b", "", BOONS[k].n), el("em", "", BOONS[k].v(n)));
    r.append(h, el("p", "", BOONS[k].d));
    b.append(r);
  }
  return b;
}
const pMe = () => ({
  me: true,
  name: opt.name || "You",
  cls: P.cls,
  lv: P.lv,
  w: P.w,
  cur: P.cur,
  bo: P.boons,
  eq: P.eq,
});
const pAllies = () =>
  [...G.allies.values()]
    .filter((a) => a.gear)
    .map((a) => ({
      me: false,
      name: a.name,
      cls: a.k,
      lv: a.lv,
      w: a.gear.w,
      cur: a.gear.cur,
      bo: readGear({ wp: [], bo: a.bo }).bo,
      eq: readEq(a.eq),
    }));
// pestaña Grupo: un botón por amigo y, debajo, su ficha completa en dos columnas
function pGrupo() {
  const L = pAllies(),
    d = el("div", "pgr");
  if (!L.length) return el("p", "pvac", "Nobody else is in the game.");
  PANEL.ally = Math.min(PANEL.ally || 0, L.length - 1);
  const o = L[PANEL.ally];
  const row = el("div", "pchips");
  L.forEach((a, i) => {
    const c = el("button", i === PANEL.ally ? "on" : ""),
      dot = el("i");
    dot.style.background = CLS[a.cls].col;
    c.append(dot, a.name + " · " + CLS[a.cls].n + " " + a.lv);
    c.onclick = (ev) => {
      ev.stopPropagation();
      PANEL.ally = i;
      sfx("clic");
      drawInfo();
    };
    row.append(c);
  });
  const cols = el("div", "pcols"),
    l = el("div"),
    r = el("div");
  l.append(pChar(o));
  r.append(
    el("h4", "", "Gear"),
    eqBox(o.eq),
    el("h4", "", "Boons"),
    pDones(o.bo),
  );
  cols.append(l, r);
  d.append(row, cols);
  return d;
}
function pBody(tab) {
  if (tab === "eq") return eqBox(P.eq);
  if (tab === "st") {
    const d = el("div");
    d.append(
      el("h4", "", "With " + WP[P.w[P.cur].b].n.toLowerCase() + " in hand"),
      statBox(),
    );
    return d;
  }
  if (tab === "do") return pDones(P.boons);
  if (tab === "gr") return pGrupo();
  return pChar(pMe());
}
drawInfo = function () {
  const b = $("#info"),
    tabs = pTabs();
  if (!tabs.some((t) => t[0] === PANEL.tab)) PANEL.tab = "pj";
  const head = el("div", "phead"),
    who = el("div", "pwho"),
    nm = el("h3", "", opt.name || "You");
  nm.style.color = CLS[P.cls].col;
  who.append(nm, el("span", "", CLS[P.cls].n + " · level " + P.lv));
  const tl = el("div", "ptabs");
  tl.setAttribute("role", "tablist");
  for (const [k, n] of tabs) {
    const t = el("button", k === PANEL.tab ? "on" : "", n);
    t.setAttribute("role", "tab");
    t.setAttribute("aria-selected", k === PANEL.tab);
    t.onclick = (ev) => {
      ev.stopPropagation();
      PANEL.tab = k;
      sfx("clic");
      drawInfo();
    };
    tl.append(t);
  }
  const x = el("button", "pclose", "Close · " + keyName(B.info));
  x.onclick = (ev) => {
    ev.stopPropagation();
    toggleInfo();
  };
  head.append(who, tl, x);
  const pane = el("div", "ipane"),
    y =
      b.querySelector(".ipane") && b.dataset.tab === PANEL.tab
        ? b.querySelector(".ipane").scrollTop
        : 0;
  pane.append(pBody(PANEL.tab));
  b.dataset.tab = PANEL.tab;
  b.replaceChildren(head, pane);
  pane.scrollTop = y;
  b.classList.remove("more");
};
toggleInfo = function () {
  G.info = !G.info;
  if (G.info) {
    for (const k in keys) keys[k] = false;
    inp.fire = inp.alt = false;
    inp.mx = inp.my = 0;
  }
  $("#info").hidden = !G.info;
  $("#infobg").hidden = !G.info;
  document.body.classList.toggle("infoopen", G.info);
  G.infoT = 0.5;
  if (G.info) {
    drawInfo();
    if (document.pointerLockElement) document.exitPointerLock();
  } else if (G.mode === "play" && !G.menu) {
    G.resAt = performance.now();
    lock(true);
  }
};
addEventListener("DOMContentLoaded", () => {
  const bg = document.createElement("div");
  bg.id = "infobg";
  bg.hidden = true;
  document.body.insertBefore(bg, $("#info"));
  bg.addEventListener("mousedown", (e) => {
    e.stopPropagation();
    if (G.info) toggleInfo();
  });
  $("#info").addEventListener("mousedown", (e) => e.stopPropagation());
  // Esc cierra el panel antes de abrir la pausa
  addEventListener(
    "keydown",
    (e) => {
      if (G.info && e.code === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        toggleInfo();
      }
    },
    true,
  );
});
