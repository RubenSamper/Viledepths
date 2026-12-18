// ---- aspecto del personaje: color de piel, pelo y ropa, elegidos libremente en la pantalla de clase
// Los modelos llevan el color pintado en cada vértice. Para cada clase se indica a mano qué grupos de color son piel, pelo y ropa
// (tono en 24 pasos / saturación en 5, y opcionalmente el hueso al que pertenece).
const LOOK_P = {
  templaria: { p: ["2/1@head"], r: ["gris"], rn: "Armadura" },
  cazador: {
    p: ["2/1@head", "2/2@head", "1/3@head"],
    r: ["8/3", "8/2"],
  } /* 1/2 en la cabeza es el flequillo: no es piel */,
  hereje: { p: ["2/3@head"], r: ["0/4"] },
  barbaro: {
    r: ["14/2@!head", "13/2@!head", "12/1@!head", "13/1@!head"],
    rn: "Armadura",
  } /* solo la armadura: piel y casco de oso se quedan como están */,
  nigromante: { p: ["3/1@head"], r: ["17/1", "17/4"] },
};
const LOOK_SW = {
  p: [
    "#f3d2b8",
    "#e0ac85",
    "#c68a5e",
    "#9a6440",
    "#6b4128",
    "#3f2618",
    "#b8c4a0",
    "#9fa6b4",
  ],
  h: [
    "#e8d6a0",
    "#c08a3a",
    "#8a4a20",
    "#3a2414",
    "#151215",
    "#b02818",
    "#d8d8d0",
    "#4a6a9a",
  ],
  r: [
    "#7a1a1a",
    "#2c4a7a",
    "#3a5a2a",
    "#4a2a6a",
    "#8a6a2a",
    "#1c1a1e",
    "#d8d0c0",
    "#7a7a80",
  ],
};
const LOOK_N = { p: "Piel", h: "Pelo", r: "Ropa" };
const LKI = {};
const hexOk = (v) =>
  typeof v === "string" && /^#[0-9a-f]{6}$/i.test(v) ? v.toLowerCase() : "";
function lookInfo(ch, geo) {
  if (LKI[ch]) return LKI[ch];
  const S = LOOK_P[ch] || {},
    c = geo.getAttribute("color"),
    si = geo.getAttribute("skinIndex"),
    sw = geo.getAttribute("skinWeight"),
    names = RIG.bones.map((b) => b[0]);
  const col = new THREE.Color(),
    t = {},
    V = [],
    parts = { p: [], h: [], r: [] };
  const hit = (k, b, L, list) =>
    list &&
    list.some((e) => {
      const [key, rest = ""] = e.split("@"),
        [bf, lf] = rest.split("#"),
        bn = names[b] || "";
      return (
        key === k &&
        (!bf ||
          (bf[0] === "!" ? !bn.includes(bf.slice(1)) : bn.includes(bf))) &&
        (!lf || lf === L)
      );
    });
  for (let i = 0; i < c.count; i++) {
    col.setRGB(c.getX(i), c.getY(i), c.getZ(i));
    col.getHSL(t);
    let b = si.getX(i),
      w = sw.getX(i);
    for (const [k, q] of [
      [si.getY(i), sw.getY(i)],
      [si.getZ(i), sw.getZ(i)],
      [si.getW(i), sw.getW(i)],
    ])
      if (q > w) {
        w = q;
        b = k;
      }
    const key =
        t.s < 0.08
          ? "gris"
          : (Math.round(t.h * 24) % 24) + "/" + Math.round(t.s * 5),
      L = t.l < 0.01 ? "osc" : t.l < 0.04 ? "med" : "cla";
    V.push(t.l);
    if (hit(key, b, L, S.p)) parts.p.push(i);
    else if (hit(key, b, L, S.h)) parts.h.push(i);
    else if (hit(key, b, L, S.r)) parts.r.push(i);
  }
  const mean = {};
  for (const k in parts)
    mean[k] = parts[k].length
      ? parts[k].reduce((a, i) => a + V[i], 0) / parts[k].length
      : 1;
  return (LKI[ch] = { V, parts, mean });
}
// aspecto guardado: [piel, pelo, ropa] en hexadecimal; '' = color original
const myLook = (cls = opt.cls) => {
  const l = (opt.look || {})[cls];
  return Array.isArray(l) ? [0, 1, 2].map((i) => hexOk(l[i])) : ["", "", ""];
};
const lookKey = (lk) =>
  Array.isArray(lk) ? lk.slice(0, 3).map(hexOk).join(",") : ",,";
// aplica el aspecto a un modelo de héroe ya creado (vista previa o compañero)
function applyLook(m, lk) {
  if (!m || !m.skin || !Array.isArray(lk)) return;
  const L = { p: hexOk(lk[0]), h: hexOk(lk[1]), r: hexOk(lk[2]) };
  if (!L.p && !L.h && !L.r) return;
  let mesh = null;
  m.g.traverse((o) => {
    if (!mesh && o.isSkinnedMesh && o.castShadow) mesh = o;
  });
  if (!mesh) return;
  const info = lookInfo(m.skin.K.ch, mesh.geometry),
    geo = mesh.geometry.clone(),
    c = geo.getAttribute("color");
  const G = { p: 0.5, h: 0.45, r: 0.45 };
  for (const k of ["p", "h", "r"]) {
    if (!L[k]) continue;
    const P = new THREE.Color(L[k]);
    for (const i of info.parts[k]) {
      const f = G[k] * clamp(info.V[i] / info.mean[k], 0.45, 1.7);
      c.setXYZ(i, P.r * f, P.g * f, P.b * f);
    }
  } /* el color elegido, conservando las sombras del modelo */
  c.needsUpdate = true;
  mesh.geometry = geo;
  mesh.userData.ownGeo = 1;
}
const CH_OF = ["templaria", "cazador", "hereje", "barbaro", "nigromante"];
function setLook(idx, v) {
  opt.look = opt.look || {};
  const l = myLook();
  l[idx] = hexOk(v);
  opt.look[opt.cls] = l;
  store.set("opt", opt);
}
// selector en la pantalla de clase y en Multijugador
function lookUI() {
  const S = LOOK_P[CH_OF[opt.cls]] || {},
    cur = myLook();
  for (const [sec, anchor] of [
    ["#select", "#cwep"],
    ["#coop", "#cwep2"],
  ]) {
    const a = $(anchor);
    if (!a) continue;
    let box = $(sec + " .look");
    if (!box) {
      box = el("div", "look");
      a.after(box);
    }
    box.innerHTML = "";
    ["p", "h", "r"].forEach((k, idx) => {
      if (!S[k]) return;
      const lab = k === "r" && S.rn ? S.rn : LOOK_N[k];
      const row = el("div", "lkrow");
      row.append(el("span", "lkl", lab));
      const g = el("div", "lksw");
      g.setAttribute("role", "group");
      g.setAttribute("aria-label", lab);
      const o = el("button", "lkorig" + (cur[idx] ? "" : " on"), "Original");
      o.type = "button";
      o.onclick = () => {
        setLook(idx, "");
        lookUI();
      };
      const pick = document.createElement("input");
      pick.type = "color";
      pick.className = "lkpick";
      pick.value = cur[idx] || LOOK_SW[k][2];
      pick.setAttribute("aria-label", lab + ": elegir cualquier color");
      pick.title = "Elegir cualquier color";
      if (cur[idx]) pick.classList.add("on");
      pick.oninput = () => {
        setLook(idx, pick.value);
        g.querySelectorAll(".on").forEach((x) => x.classList.remove("on"));
        pick.classList.add("on");
        o.classList.remove("on");
      };
      g.append(pick);
      g.append(o);
      row.append(g);
      box.append(row);
    });
  }
}
{
  const csK = charState;
  charState = function () {
    const o = csK(),
      l = myLook();
    if (l[0] || l[1] || l[2]) o.lk = l;
    return o;
  };
}
lookUI();
setInterval(() => {
  if (lookUI.c !== opt.cls) {
    lookUI.c = opt.cls;
    lookUI();
  }
}, 300);
// deslizadores: la parte rellena en dorado
{
  const fill = (r) =>
    r.style.setProperty(
      "--v",
      ((r.value - (r.min || 0)) / ((r.max || 100) - (r.min || 0))) * 100 + "%",
    );
  document.querySelectorAll("input[type=range]").forEach((r) => {
    fill(r);
    r.addEventListener("input", () => fill(r));
  });
  setInterval(
    () => document.querySelectorAll(".box input[type=range]").forEach(fill),
    1000,
  );
}
