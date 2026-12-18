// Idioma: traduce los textos de la página en inglés, pregunta el idioma
// la primera vez y conecta el selector de Opciones.
(function () {
  const KEY = "vigilia_opt";
  const read = () => {
    try {
      return JSON.parse(localStorage.getItem(KEY)) || {};
    } catch (e) {
      return {};
    }
  };
  const setLang = (l) => {
    const o = read();
    o.lang = l;
    try {
      if (typeof opt === "object" && opt) opt.lang = l;
    } catch (e) {}
    try {
      localStorage.setItem(KEY, JSON.stringify(o));
    } catch (e) {}
  };
  const L = window.LANG || "es";

  // textos de index.html
  if (L === "en" && window.EN_HTML) {
    const D = window.EN_HTML,
      norm = (s) => s.replace(/\s+/g, " ").trim();
    const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (w.nextNode()) nodes.push(w.currentNode);
    for (const n of nodes) {
      const p = n.parentNode && n.parentNode.nodeName;
      if (p === "SCRIPT" || p === "STYLE") continue;
      const k = norm(n.nodeValue);
      if (k && D[k] != null) {
        const m = n.nodeValue.match(/^\s*/)[0],
          e = n.nodeValue.match(/\s*$/)[0];
        n.nodeValue = m + D[k] + e;
      }
    }
    for (const a of ["placeholder", "aria-label", "title"])
      for (const el of document.querySelectorAll("[" + a + "]")) {
        const v = D[norm(el.getAttribute(a))];
        if (v != null) el.setAttribute(a, v);
      }
    document.documentElement.lang = "en";
  }

  // selector de Opciones
  const sel = document.getElementById("olang");
  if (sel) {
    sel.value = L;
    sel.addEventListener("change", () => {
      setLang(sel.value);
      location.reload();
    });
  }

  // primera vez: elegir idioma
  if (!read().lang) {
    const d = document.createElement("div");
    d.id = "langpick";
    d.innerHTML =
      "<div><h2>Viledepths</h2><p>Elige idioma · Choose your language</p>" +
      '<button data-l="es">Español</button><button data-l="en">English</button></div>';
    document.body.appendChild(d);
    d.addEventListener("click", (ev) => {
      const b = ev.target.closest("button");
      if (!b) return;
      const l = b.dataset.l;
      setLang(l);
      if (l !== L) location.reload();
      else d.remove();
    });
  }
})();
