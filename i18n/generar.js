// Genera la versión en inglés del juego: lee site/*.js, cambia los textos
// en español por los de i18n/es_en.json y escribe el resultado en site/en/.
// Uso: node i18n/generar.js
const fs = require("fs"),
  path = require("path");
const root = path.join(__dirname, ".."),
  site = path.join(root, "site"),
  out = path.join(site, "en");
const all = JSON.parse(
    fs.readFileSync(path.join(__dirname, "es_en.json"), "utf8"),
  ),
  dic = all.js;
// archivos grandes de recursos: no tienen textos y siempre se cargan desde site/
const SKIP = new Set([
  "three.min.js",
  "models.js",
  "arms.js",
  "rigs.js",
  "monsters.js",
  "icons.js",
  "fxtex.js",
  "sounds.js",
  "sounds2.js",
  "i18n.js",
]);
// arreglos que no son textos sueltos (colores de las cartas, decimales)
const PATCH = {
  "game.js": [
    ["(\\d+(?: × \\d+)? de daño)", "(\\d+(?: × \\d+)? damage)"],
    ["(\\d+ de aguante)", "(\\d+ stamina)"],
    ["(\\d+(?:[.,]\\d+)? de maná)", "(\\d+(?:[.,]\\d+)? mana)"],
    ["(\\+?\\d+ de ceniza)", "(\\+?\\d+ ash)"],
    ["(\\+\\d+ de experiencia)", "(\\+\\d+ experience|\\+\\d+ XP)"],
    [
      "\\b(común|raro|maldito|legendario)\\b",
      "\\b(common|rare|cursed|legendary)\\b",
    ],
    [
      "RAR.find(r => r.n === m)",
      "RAR.find(r => r.n.toLowerCase() === m.toLowerCase())",
    ],
    ["(daño \\d+ → \\d+)", "(damage \\d+ → \\d+)"],
    [
      "'Cambiar las cartas (te ' + (c.re > 1 ? 'quedan ' + c.re : 'queda 1') + ' en esta planta)'",
      "'Reroll the cards (' + c.re + ' left on this floor)'",
    ],
    [
      "parts.push('a ti te ' + (mine === 1 ? 'queda 1 cofre' : 'quedan ' + mine + ' cofres'))",
      "parts.push('you have ' + mine + (mine === 1 ? ' chest' : ' chests'))",
    ],
    [
      "const SLOT = ['principal', 'secundaria'];",
      "const SLOT = ['main', 'secondary'];",
    ],
    [
      "txt('Arma ' + SLOT[P.cur]",
      "txt(SLOT[P.cur][0].toUpperCase() + SLOT[P.cur].slice(1) + ' weapon'",
    ],
    [
      "'Elige un arma para probarla. Se pone en tu arma ' + SLOT[P.cur] + ', al mismo nivel que la que llevas.'",
      "'Pick a weapon to try it. It goes into your ' + SLOT[P.cur] + ' slot, at the same level as the one you carry.'",
    ],
    [
      "parts.push('a ' + a.name + ' ' + (a.oc === 1 ? '1' : a.oc))",
      "parts.push(a.name + ' has ' + a.oc)",
    ],
  ],
  "data.js": [
    ["const RAR = [{ n: 'común'", "const RAR = [{ n: 'common'"],
    ["{ n: 'raro', c:", "{ n: 'rare', c:"],
    ["{ n: 'maldito', c:", "{ n: 'cursed', c:"],
    ["{ n: 'legendario', c:", "{ n: 'legendary', c:"],
    [
      "fuego: { n: 'de ascuas', d: 'quema' }, hielo: { n: 'de escarcha', d: 'ralentiza' }, sangre: { n: 'sedienta de sangre'",
      "fuego: { n: 'of embers', d: 'burns' }, hielo: { n: 'of frost', d: 'slows' }, sangre: { n: 'of blood'",
    ],
    ["filo: { n: 'cruel',", "filo: { n: 'of cruelty',"],
    ["prisa: { n: 'veloz',", "prisa: { n: 'of haste',"],
  ],
};
const esc = (s, q) =>
  s
    .replace(/\\/g, "\\\\")
    .replace(new RegExp(q, "g"), "\\" + q)
    .replace(/\n/g, "\\n");
const lit = /'((?:[^'\\\n]|\\.)*)'/g;
fs.mkdirSync(out, { recursive: true });
let total = 0,
  files = [];
for (const f of fs
  .readdirSync(site)
  .filter((f) => f.endsWith(".js") && !SKIP.has(f))
  .sort()) {
  let s = fs.readFileSync(path.join(site, f), "utf8"),
    n = 0;
  for (const [a, b] of PATCH[f] || []) {
    if (!s.includes(a))
      console.warn("  aviso: no encuentro", JSON.stringify(a), "en", f);
    s = s.split(a).join(b);
  }
  s = s.replace(lit, (m, t) => {
    if (!Object.prototype.hasOwnProperty.call(dic, t)) return m;
    n++;
    return "'" + esc(dic[t], "'") + "'";
  });
  s = s.split(".replace('.', ',')").join("");
  if (!n && !PATCH[f]) continue;
  fs.writeFileSync(path.join(out, f), s);
  files.push(f);
  total += n;
}
// lista de archivos traducidos para el cargador de index.html
fs.writeFileSync(
  path.join(out, "lista.js"),
  "window.EN_FILES = " + JSON.stringify(files) + ";\n",
);
// textos de la página (index.html)
fs.writeFileSync(
  path.join(out, "html.js"),
  "window.EN_HTML = " + JSON.stringify(all.html) + ";\n",
);
console.log(
  "Hecho: " + total + " textos en " + files.length + " archivos → site/en/",
);
