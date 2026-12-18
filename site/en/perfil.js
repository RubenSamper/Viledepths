// Perfil en el servidor de quien hace de anfitrión: el progreso permanente (huesos, reliquias, logros, opciones y teclas)
// se guarda por nombre en su ordenador. Así no se pierde aunque el enlace de trycloudflare cambie en cada sesión.
// Gana siempre la copia más reciente (meta.sv). Solo funciona cuando el juego lo sirve server.js.
const PROF = {
  on: !!window.VIGILIA_WS && location.protocol.startsWith("http"),
  name: "",
  t: 0,
  busy: false,
};
const profKey = (n) =>
  String(n || "")
    .trim()
    .toLowerCase()
    .slice(0, 16);
// en la app, jugando en el ordenador de un amigo: el progreso también se lee y se guarda en el tuyo (así no pierdes reliquias)
const PROF_GUEST =
  !!(window.twv && window.twv.profPut) &&
  !/^(localhost|127\.0\.0\.1)$/.test(location.hostname);
async function profLoad(n) {
  if (!PROF.on || !profKey(n) || PROF.name === profKey(n)) return;
  PROF.name = profKey(n);
  try {
    const r = await fetch("/perfil?n=" + encodeURIComponent(PROF.name), {
      cache: "no-store",
    });
    let d = r.ok ? await r.json() : null;
    if (PROF_GUEST) {
      try {
        const h = await window.twv.profGet(PROF.name);
        if (h && h.meta && (h.meta.sv || 0) > ((d && d.meta && d.meta.sv) || 0))
          d = h;
      } catch (e) {}
    } /* la copia más reciente: la de tu PC o la del anfitrión */
    if (d && d.meta && (d.meta.sv || 0) > (meta.sv || 0)) {
      for (const k of Object.keys(meta)) delete meta[k];
      Object.assign(meta, { bones: 0, up: {}, best: 0, wins: 0 }, d.meta);
      store.set("meta", meta, true);
      if (d.opt) {
        const nm = opt.name;
        Object.assign(opt, d.opt, { name: nm });
        if (opt.keys) Object.assign(B, opt.keys);
        store.set("opt", opt, true);
      }
      const nl = Object.keys(meta.logros || {}).length,
        msgP =
          "Progress recovered: " +
          meta.bones +
          " bones, " +
          Object.values(meta.up || {}).reduce((a, b) => a + b, 0) +
          " relics and " +
          nl +
          " achievements.";
      for (const id of ["#nmsg", "#psave"]) {
        const e = $(id);
        if (e) {
          e.textContent = msgP;
          break;
        }
      }
      if (typeof drawTitle === "function") drawTitle();
    }
  } catch (e) {}
}
function profPush(now) {
  if (!PROF.on || !profKey(opt.name)) return;
  clearTimeout(PROF.t);
  PROF.t = setTimeout(
    () => {
      const o = { ...opt };
      delete o.name;
      if (PROF_GUEST)
        window.twv.profPut(profKey(opt.name), { meta, opt: o }).catch(() => {});
      fetch("/perfil?n=" + encodeURIComponent(profKey(opt.name)), {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ meta, opt: o }),
      }).catch(() => {});
    },
    now ? 50 : 1500,
  );
}
// cada vez que cambia el progreso o las opciones, se marca la hora y se manda al servidor
{
  const set0 = store.set.bind(store);
  store.set = (k, v, quiet) => {
    if (k === "meta" && !quiet) v.sv = Date.now();
    set0(k, v);
    if (
      !quiet &&
      (k === "meta" || k === "opt") &&
      profKey(opt.name) === PROF.name
    )
      profPush();
  };
}
if (opt.name) setTimeout(() => profLoad(opt.name), 500);
// el nombre se da por bueno al terminar de escribirlo o al abrir / entrar en una sala (no letra a letra)
addEventListener("DOMContentLoaded", () => {
  const nm = $("#nm");
  if (nm) nm.addEventListener("change", () => profLoad(nm.value));
  for (const id of ["#bhost", "#bjoin", "#bback"]) {
    const b = $(id);
    if (b) b.addEventListener("click", () => profLoad(opt.name), true);
  }
});
