// Utilidades y generador de mazmorras (determinista: misma semilla => misma mazmorra en todos los jugadores)
const T = 3,
  PITCH = 12;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const lerp = (a, b, t) => a + (b - a) * t;
const TAU = Math.PI * 2;
const angDiff = (a, b) => {
  let d = (a - b) % TAU;
  if (d > Math.PI) d -= TAU;
  if (d < -Math.PI) d += TAU;
  return d;
};
function rng(seed) {
  let a = seed >>> 0;
  const f = () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  f.i = (lo, hi) => lo + Math.floor(f() * (hi - lo + 1));
  f.r = (lo, hi) => lo + f() * (hi - lo);
  f.pick = (a) => a[Math.floor(f() * a.length)];
  return f;
}
const hash2 = (a, b) => {
  let h =
    Math.imul(a ^ 0x9e3779b9, 0x85ebca6b) ^
    Math.imul(b + 0x7f4a7c15, 0xc2b2ae35);
  h ^= h >>> 15;
  h = Math.imul(h, 0x27d4eb2f);
  return (h ^ (h >>> 13)) >>> 0;
};

// furn: [modelo, radio]. out: zona al aire libre. ring: árboles que cierran el camino. edge: qué marca el borde
const BIOMES = [
  {
    name: "Catacumbas",
    fog: 0x0a0d0c,
    dens: 0.04,
    amb: 0x56645e,
    ground: 0x1a1712,
    torch: 0xff8a3a,
    key: 0xa9c4c0,
    root: 38,
    stone: [104, 102, 92],
    moss: [58, 74, 44],
    furn: [["p_cajasP", 0.8], ["p_tronco", 0.65], ["ataud", 1.4],
      ["escombro", 1.3],
      ["costillas", 0.6],
      ["tumbaB", 0.7],
      ["d_doncella", 0.6],
      ["d_cepo2", 0.6],
    ],
    flora: [
      ["n_seta2", 0.05],
      ["n_seta", 0.04],
    ],
    webs: 1,
  },
  {
    name: "Cisternas podridas",
    fog: 0x05100f,
    dens: 0.045,
    amb: 0x3f6a6c,
    ground: 0x0c1a1a,
    torch: 0x7fe0b0,
    key: 0x8fd6d0,
    root: 36,
    stone: [78, 92, 92],
    moss: [34, 78, 62],
    furn: [["p_barrilP", 0.6], ["p_tronco", 0.65], ["p_cajasP", 0.8], ["barriles", 0.9],
      ["cajas", 1.2],
      ["escombro", 1.3],
      ["barril", 0.7],
      ["d_jaula", 0.75],
      ["d_potro", 1.2],
    ],
    flora: [
      ["n_helecho", 0.1],
      ["n_hoja", 0.08],
      ["n_seta2", 0.06],
    ],
    moss: 1,
  },
  {
    name: "Abadía calcinada",
    fog: 0x140605,
    dens: 0.042,
    amb: 0x6e4038,
    ground: 0x24100a,
    torch: 0xff5522,
    key: 0xff9a78,
    root: 41,
    stone: [88, 72, 68],
    moss: [70, 26, 18],
    furn: [["p_mesam", 0.9], ["p_mesas", 0.6], ["p_taburete", 0.4], ["p_silla", 0.4], ["p_troncoM", 0.5], ["mesaR", 1.4],
      ["mesa", 0.8],
      ["tonel", 0.8],
      ["banco", 1.3],
      ["baul", 0.8],
      ["escombro", 1.3],
      ["d_silla2", 0.75],
      ["d_cepo", 0.75],
    ],
    flora: [["n_seca", 0.04]],
    webs: 1,
  },
  {
    name: "Camposanto maldito",
    out: 1,
    fog: 0x1c2838,
    dens: 0.024,
    amb: 0x7088a8,
    ground: 0x1c1e1a,
    torch: 0xff9a4a,
    key: 0xb8ccf0,
    sky: 0x2a3a54,
    root: 38,
    stone: [96, 100, 104],
    moss: [40, 50, 34],
    soil: [74, 66, 52],
    mt: [0x3a4a66, 0x2a3852],
    ruin: 1,
    flora: [
      ["n_hierba", 0.95],
      ["n_hierba2", 0.7],
      ["n_matojo", 0.8],
      ["n_flor", 0.1],
      ["n_seca", 0.1],
      ["n_arbusto", 0.05],
      ["n_seta2", 0.04],
    ],
    ring: [
      "arbolG",
      "n_sauce",
      "cruzA",
      "arbolG",
      "tumbaA",
      "n_arbol",
      "lapida",
      "n_bayas",
    ],
    far: ["arbolG", "n_arbol", "arbolM", "cripta", "n_sauce2"],
    edge: "valla",
    furn: [
      ["lapida", 0.6],
      ["tumbaA", 0.7],
      ["tumbaB", 0.7],
      ["cruzA", 0.4],
      ["cruzB", 0.4],
      ["ermita", 0.85],
      ["lapida", 0.6],
      ["ataud", 1.4],
      ["cripta", 2.1],
      ["d_horca", 1.7],
      ["d_jaula", 0.75],
    ],
  },
  {
    name: "Bosque de los colgados",
    out: 1,
    fog: 0x16261e,
    dens: 0.029,
    amb: 0x5c8068,
    ground: 0x141a10,
    torch: 0x8fe06a,
    key: 0xa8d8b0,
    sky: 0x1c3428,
    root: 35,
    stone: [84, 90, 78],
    moss: [44, 66, 34],
    soil: [58, 62, 38],
    mt: [0x2c4a3c, 0x1e362c],
    flora: [
      ["n_hierba", 1],
      ["n_hierba2", 0.9],
      ["n_matojo", 0.8],
      ["n_helecho", 0.4],
      ["n_hoja", 0.3],
      ["n_seta", 0.14],
      ["n_seta2", 0.12],
      ["n_arbusto", 0.12],
      ["n_flor", 0.08],
    ],
    ring: ["pinoG", "pinoM", "n_abedul", "pinoG", "n_sauce", "n_bayas"],
    far: ["pinoG", "pinoG", "pinoM", "n_abedul"],
    edge: "roca",
    thorns: 1,
    furn: [
      ["arbolP", 0.4],
      ["roca", 1],
      ["ermita", 0.85],
      ["costillas", 0.6],
      ["postecr", 0.4],
      ["pinoP", 0.6],
      ["n_rocaM", 0.9],
      ["n_tronco", 1.2],
      ["n_tocon", 0.8],
      ["d_horca", 1.7],
    ],
  },
  {
    name: "Páramo de escarcha negra",
    out: 1,
    snow: 1,
    fog: 0x32404f,
    dens: 0.033,
    amb: 0x90a8c4,
    ground: 0x3a4450,
    torch: 0x6ab8ff,
    key: 0xd0e4ff,
    sky: 0x46586e,
    root: 40,
    stone: [120, 130, 142],
    moss: [150, 160, 172],
    soil: [150, 162, 176],
    mt: [0x7c90a8, 0x5c7088],
    snowm: 1,
    flora: [
      ["n_seca", 0.18],
      ["n_nieveM", 0.06],
      ["n_matojo", 0.12],
    ],
    ring: ["nieveG", "nieveM", "n_abedul", "nieveG", "n_nieveM"],
    far: ["nieveG", "nieveM", "nieveG"],
    edge: "roca",
    thorns: 1,
    furn: [
      ["roca", 1],
      ["cruzB", 0.4],
      ["costillas", 0.6],
      ["arbolM", 0.5],
      ["ataud", 1.4],
      ["n_rocaN", 0.95],
    ],
  },
  {
    name: "Fortaleza del tormento",
    kit: 1,
    fog: 0x0c0a10,
    dens: 0.03,
    amb: 0x8c86a0,
    ground: 0x3a3028,
    torch: 0xff9440,
    key: 0xc8c0e0,
    root: 37,
    stone: [92, 88, 96],
    moss: [60, 56, 50],
    furn: [["p_barrilD", 0.6], ["p_barrilP", 0.6], ["p_mesam", 0.9], ["p_taburete", 0.4], ["p_silla", 0.4], ["p_tronco", 0.65], ["p_cajasP", 0.8], ["barril", 0.7],
      ["barriles", 0.9],
      ["cajas", 1.2],
      ["mesaL", 1.5],
      ["mesa", 0.8],
      ["tonel", 0.8],
      ["baul", 0.8],
      ["trofeo", 0.9],
      ["monedas", 0.5],
      ["escombro", 1.3],
      ["d_silla", 0.7],
      ["d_cepo", 0.75],
      ["d_jaula", 0.75],
      ["d_potro", 1.2],
    ],
    webs: 1,
  },
];
// 1 Camposanto, 2 Bosque, 3 Catacumbas (el Desollado), 4 Cisternas, 5 Páramo, 6 Abadía (la Madre Pálida), 7 Camposanto y 8 Bosque con otro tono, 9 Fortaleza (el Rey sin Vigilia)
const BSEQ = [3, 4, 0, 1, 5, 2, 8, 7, 6],
  biomeOf = (f) =>
    f <= 9
      ? BSEQ[f - 1]
      : (f * 5 + ((f / 4) | 0)) %
        BIOMES.length; /* 7 y 8: forja y ciénaga (peligros.js) */
const DIFS = [
  { n: "Cruel", d: "Ya duele", lv: 0, dm: 0.95, b: 1, r: 1 },
  { n: "Pesadilla", d: "Más enemigos, más fuertes", lv: 2, dm: 1.24, b: 1.24, r: 1.25 },
  { n: "Infierno", d: "Para quien busca sufrir", lv: 5, dm: 1.57, b: 1.49, r: 1.6 },
  {
    n: "Tormento",
    d: "Para grupos que ya lo dominan",
    lv: 8,
    dm: 1.95,
    b: 1.7, r: 2,
  },
  { n: "Abismo", d: "Nadie sale entero", lv: 12, dm: 2.4, b: 1.9, r: 2.5 },
];
// a partir de la planta 9, cada planta pega más fuerte en cualquier dificultad
const deepHp = () => 1.1 ** Math.max(0, (G.floor || 1) - 9),
  deepDm = () => 1.06 ** Math.max(0, (G.floor || 1) - 9);
const FINAL_FLOOR = 9;
const MUTS = [
  null,
  { id: "prisa", n: "Luna de sangre", d: "Los muertos corren más" },
  { id: "niebla", n: "Aliento de tumba", d: "La niebla lo cubre todo" },
  { id: "volatil", n: "Carne volátil", d: "Los muertos estallan al caer" },
  { id: "horda", n: "Fosa común", d: "Vienen muchos más" },
];
const ROMAN = (n) => {
  let s = "";
  for (const [v, r] of [
    [1000, "M"],
    [900, "CM"],
    [500, "D"],
    [400, "CD"],
    [100, "C"],
    [90, "XC"],
    [50, "L"],
    [40, "XL"],
    [10, "X"],
    [9, "IX"],
    [5, "V"],
    [4, "IV"],
    [1, "I"],
  ])
    while (n >= v) {
      s += r;
      n -= v;
    }
  return s;
};
const FN1 = [
  ["Osario", "Cripta sellada", "Fosa común", "Galería de huesos", "Pudridero"],
  ["Cisterna ahogada", "Aljibe podrido", "Cloaca", "Sima", "Pozo negro"],
  [
    "Claustro calcinado",
    "Coro mudo",
    "Sala capitular",
    "Campanario roto",
    "Altar profanado",
  ],
  ["Camposanto", "Necrópolis", "Fosa", "Tumbal", "Huerto de cruces"],
  [
    "Bosque",
    "Arboleda de horcas",
    "Espesura",
    "Claro de los cuervos",
    "Raíz negra",
  ],
  [
    "Páramo",
    "Ventisquero",
    "Paso helado",
    "Collado de los congelados",
    "Llanura blanca",
  ],
  ["Fortaleza", "Bastión", "Mazmorra", "Cámara de tormento", "Patíbulo"],
];
const FN2 = [
  "de los Mudos",
  "de la Última Misa",
  "de las Madres Ahorcadas",
  "del Verdugo",
  "sin Nombre",
  "de los Ahogados",
  "de la Cera Negra",
  "de los Ciegos",
  "de los Mil Dientes",
  "del Juramento Roto",
  "de los que Esperan",
  "de los Niños Perdidos",
  "de la Carne Viva",
  "del Obispo Podrido",
  "de los Enterrados Vivos",
  "de la Lengua Cortada",
  "de las Uñas",
  "del Dios Hambriento",
  "de la Misa Negra",
  "donde Nadie Reza",
  "de los Sin Ojos",
  "de la Última Plegaria",
];

// formas de sala. Las que más se repiten aquí salen más
// altura aproximada de los objetos bajos (el salto llega a unos 1,3 m): se pueden saltar
const LOWH = {
  p_mesam: 0.8,
  p_mesas: 0.8,
  p_taburete: 0.5,
  p_silla: 0.5,
  p_barrilD: 1.4,
  p_barrilP: 1.05,
  p_cajasP: 1.1,
  p_tronco: 0.7,
  p_troncoM: 0.6,
  costillas: 0.5,
  tumbaA: 0.8,
  tumbaB: 0.7,
  lapida: 0.9,
  barril: 1,
  barriles: 1.05,
  cajas: 1,
  baul: 0.6,
  monedas: 0.3,
  banco: 0.6,
  mesa: 0.95,
  mesaR: 0.95,
  mesaL: 0.95,
  tonel: 1.1,
  escombro: 0.7,
  d_silla: 0.95,
  d_silla2: 0.95,
  n_tocon: 0.5,
  n_tronco: 0.6,
  roca: 0.9,
  n_rocaM: 0.8,
  n_rocaN: 0.9,
  ataud: 0.7,
  bones: 0.5,
  sarc: 1,
  d_cepo: 0.8,
  d_cepo2: 0.8,
  trofeo: 1.1,
};
const SHAPES = [
  "recta",
  "recta",
  "corte",
  "nave",
  "salon",
  "celda",
  "octogono",
  "redonda",
  "rombo",
  "cruz",
  "cruz",
  "ele",
  "ele",
  "te",
  "ese",
  "pilares",
  "claustro",
];
function genFloor(seed, f) {
  const BM = BIOMES[biomeOf(f)],
    R = rng(hash2(seed, f)),
    boss = f % 3 === 0,
    n = 7 + Math.min(4, (f / 3) | 0);
  const rooms = [{ id: 0, mx: 0, my: 0, links: [] }],
    used = new Map([["0,0", 0]]);
  const D = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ];
  let guard = 0;
  while (rooms.length < n && guard++ < 4000) {
    const base = R() < 0.62 ? rooms[rooms.length - 1] : R.pick(rooms);
    if (base.links.length >= (base.id ? 3 : 2)) continue;
    const [dx, dy] = R.pick(D),
      x = base.mx + dx,
      y = base.my + dy;
    if (used.has(x + "," + y)) continue;
    const r = { id: rooms.length, mx: x, my: y, links: [base.id] };
    base.links.push(r.id);
    used.set(x + "," + y, r.id);
    rooms.push(r);
  }
  rooms[0].dist = 0;
  const q = [0];
  while (q.length) {
    const a = rooms[q.shift()];
    for (const b of a.links)
      if (rooms[b].dist === undefined) {
        rooms[b].dist = a.dist + 1;
        q.push(b);
      }
  }
  let exit = rooms.reduce((a, b) => (b.dist > a.dist ? b : a)),
    stR = null;
  // sala de la estatua: la sala final se aleja una casilla y en su sitio queda una sala pequeña solo con la estatua
  if (exit.links.length === 1 && exit.id > 1) {
    const E = exit,
      Pr = rooms[E.links[0]],
      fw = [Math.sign(E.mx - Pr.mx), Math.sign(E.my - Pr.my)],
      fr = [fw, ...D]
        .map(([dx, dy]) => [E.mx + dx, E.my + dy])
        .filter(([x, y]) => !used.has(x + "," + y));
    if (fr.length) {
      const [x, y] = fr[0],
        N = { id: rooms.length, mx: x, my: y, links: [E.id], dist: E.dist + 1 };
      E.links.push(N.id);
      used.set(x + "," + y, N.id);
      rooms.push(N);
      stR = E;
      exit = N;
    }
  }
  for (const r of rooms) r.kind = "combat";
  rooms[0].kind = "altar";
  exit.kind = boss ? "boss" : "exit";
  if (stR) stR.kind = "estatua";
  const leaves = rooms.filter(
    (r) => r.links.length === 1 && r.kind === "combat",
  );
  if (leaves.length) leaves[0].kind = "chest";
  const cand = rooms.filter((r) => r.kind === "combat" && r.dist > 1);
  if (f >= 2 && cand.length) R.pick(cand).kind = "elite";
  // tienda: en dos de cada tres plantas, en una sala cualquiera. Azar aparte, para no cambiar el resto
  const RS = rng(hash2(seed ^ 0x51097, f * 7 + 3)),
    sc = rooms.filter((r) => r.kind === "combat");
  if (sc.length > 2 && (RS() < 0.66 || f === 2))
    RS.pick(
      sc.filter((r) => r.links.length === 1).length && RS() < 0.6
        ? sc.filter((r) => r.links.length === 1)
        : sc,
    ).kind = "shop";
  // qué vendedor atiende cada tienda: el mercader encapuchado o el huesero. Azar aparte, para no cambiar el resto
  const RV = rng(hash2(seed ^ 0x77b31, f * 13 + 7));
  for (const r of rooms) if (r.kind === "shop") r.vend = RV() < 0.5 ? 1 : 0;
  // sala de evento: un trato a cambio de vida (a partir de la planta 2). Azar aparte, para no cambiar el resto
  const RE = rng(hash2(seed ^ 0x3e7a1, f * 11 + 5)),
    ec = rooms.filter((r) => r.kind === "combat");
  if (f >= 2 && ec.length > 2 && RE() < 0.55) {
    const er = RE.pick(ec);
    er.kind = "evento";
    er.ev = RE.i(0, 2);
  }
  const mnx = Math.min(...rooms.map((r) => r.mx)),
    mny = Math.min(...rooms.map((r) => r.my));
  const W = (Math.max(...rooms.map((r) => r.mx)) - mnx) * PITCH + 13,
    H = (Math.max(...rooms.map((r) => r.my)) - mny) * PITCH + 13;
  const grid = new Int16Array(W * H).fill(-1),
    hgt = new Float32Array(W * H);
  const at = (i, j) =>
    i < 0 || j < 0 || i >= W || j >= H ? -1 : grid[j * W + i];
  for (const r of rooms) {
    r.ci = (r.mx - mnx) * PITCH + 6;
    r.cj = (r.my - mny) * PITCH + 6;
    const big = r.kind === "boss",
      fix =
        r.kind === "altar" ||
        r.kind === "shop" ||
        r.kind === "evento" ||
        r.kind === "estatua",
      sh = big
        ? R.pick(["corte", "octogono", "redonda"])
        : fix
          ? R.pick(["recta", "corte"])
          : R.pick(SHAPES);
    // medidas a cada lado del centro (izquierda, derecha, arriba, abajo), según la forma
    let [a, b, c, d] = {
      recta: [R.i(2, 4), R.i(2, 5), R.i(2, 4), R.i(2, 5)],
      corte: [R.i(3, 4), R.i(3, 5), R.i(3, 4), R.i(3, 5)],
      nave: R() < 0.5 ? [4, 5, 1, 1] : [1, 1, 4, 5],
      salon: R() < 0.5 ? [4, 5, 2, 2] : [2, 2, 4, 5],
      celda: [1, 2, 2, 1],
      octogono: [4, 4, 4, 4],
      redonda: [4, 4, 4, 4],
      rombo: [4, 4, 4, 4],
      cruz: [R.i(3, 4), R.i(3, 5), R.i(3, 4), R.i(3, 5)],
      ele: [4, 5, 4, 5],
      te: [4, 5, 4, 5],
      ese: [4, 5, 4, 5],
      pilares: [4, 4, 4, 4],
      claustro: [4, 4, 4, 4],
    }[sh];
    if (fix) a = b = c = d = r.kind === "altar" && sh === "corte" ? 3 : 2;
    if (big) a = b = c = d = 4;
    if (r.kind === "exit" || r.kind === "elite") {
      a = Math.max(2, a);
      b = Math.max(2, b);
      c = Math.max(2, c);
      d = Math.max(2, d);
    }
    r.shape = sh;
    r.x0 = r.ci - a;
    r.x1 = r.ci + b;
    r.y0 = r.cj - c;
    r.y1 = r.cj + d;
    r.h = big
      ? 10
      : fix
        ? 7.5
        : R.pick(a + b + c + d < 8 ? [4.6, 5.5] : [5.5, 6.5, 7.5, 9]);
    if (BM.kit) r.h = big ? 9 : 6;
    r.x = (r.ci + 0.5) * T;
    r.z = (r.cj + 0.5) * T;
    const q1 = R() < 0.5 ? 1 : -1,
      q2 = R() < 0.5 ? 1 : -1,
      W1 = R.i(1, 2),
      tr = R() < 0.5;
    for (let j = r.y0; j <= r.y1; j++)
      for (let i = r.x0; i <= r.x1; i++) {
        const x = i - r.ci,
          y = j - r.cj,
          X = Math.abs(x),
          Y = Math.abs(y),
          core = X <= 1 && Y <= 1;
        let ok = true;
        if (sh === "corte")
          ok = !((i === r.x0 || i === r.x1) && (j === r.y0 || j === r.y1));
        else if (sh === "octogono") ok = X + Y <= 6;
        else if (sh === "redonda") ok = X * X + Y * Y <= 18.5;
        else if (sh === "rombo") ok = X + Y <= 5;
        else if (sh === "cruz") ok = X <= 1 || Y <= W1;
        else if (sh === "ele") ok = !(x * q1 > 1 && y * q2 > 1);
        else if (sh === "te")
          ok = tr ? !(y * q1 > 1 && X > 1) : !(x * q1 > 1 && Y > 1);
        else if (sh === "ese")
          ok = !(x * q1 > 1 && y * q2 > 1) && !(x * q1 < -1 && y * q2 < -1);
        else if (sh === "pilares")
          ok = !((X === 2 || (X === 3 && tr)) && Y === 2);
        else if (sh === "claustro")
          ok = !(X >= 2 && X <= 3 && Y >= 2 && Y <= 3);
        if (!ok && !core && x && y) continue; // las filas del centro siempre quedan abiertas: por ahí pasan las puertas
        grid[j * W + i] = r.id;
        hgt[j * W + i] = r.h;
      }
    r.doors = [];
    r.cols = [];
    r.bones = R() < 0.08;
  }
  const doors = [],
    corr = [];
  for (const a of rooms)
    for (const bi of a.links)
      if (bi > a.id) {
        const b = rooms[bi],
          dx = Math.sign(b.mx - a.mx),
          dy = Math.sign(b.my - a.my);
        let i = a.ci,
          j = a.cj;
        while (at(i, j) === a.id) {
          i += dx;
          j += dy;
        }
        const add = (r, i, j, dx, dy) => {
          const d = {
            room: r.id,
            x: (i + 0.5) * T - (dx * T) / 2,
            z: (j + 0.5) * T - (dy * T) / 2,
            dx,
            dy,
          };
          doors.push(d);
          r.doors.push(d);
        };
        add(a, i, j, dx, dy);
        doors[doors.length - 1].to = b.id; /* a qué sala lleva cada puerta */
        const cells = [];
        while (at(i, j) !== b.id) {
          grid[j * W + i] = 1000 + corr.length;
          hgt[j * W + i] = 3.6;
          cells.push([i, j]);
          i += dx;
          j += dy;
        }
        add(b, i - dx, j - dy, -dx, -dy);
        doors[doors.length - 1].to = a.id;
        corr.push({ cells, dx, dy, a: a.id, b: b.id });
      }
  // columnas y muebles con colisión
  const props = [],
    torches = [];
  for (const r of rooms) {
    const free = (x, z, rad) =>
      Math.abs(x - r.x) > 1.9 + rad * 0.3 &&
      Math.abs(z - r.z) > 1.9 + rad * 0.3 &&
      !r.cols.some((c) => Math.hypot(c.x - x, c.z - z) < c.r + rad + 1.1);
    if (r.kind === "boss")
      for (const [a, b] of [
        [-1, -1],
        [1, -1],
        [1, 1],
        [-1, 1],
      ])
        r.cols.push({
          x: r.x + a * 7.5,
          z: r.z + b * 7.5,
          r: 0.8,
          t: "col",
          h: r.h,
        });
    else if (
      r.kind !== "altar" &&
      r.kind !== "shop" &&
      r.kind !== "evento" &&
      r.kind !== "estatua" &&
      R() <
        (r.shape === "recta" || r.shape === "corte" || r.shape === "salon"
          ? 0.75
          : 0.3)
    )
      for (const [a, b] of [
        [-1, -1],
        [1, -1],
        [1, 1],
        [-1, 1],
      ]) {
        const x = r.x + a * 4.5,
          z = r.z + b * 4.5;
        if (
          [
            [1, 1],
            [-1, 1],
            [1, -1],
            [-1, -1],
          ].every(
            (q) =>
              at(Math.floor((x + q[0]) / T), Math.floor((z + q[1]) / T)) ===
              r.id,
          )
        )
          r.cols.push({ x, z, r: 0.65, t: "col", h: r.h });
      }
    if (r.kind === "altar") r.cols.push({ x: r.x, z: r.z, r: 1.6, t: "altar" });
    if (r.kind === "shop") {
      const d = r.doors[0],
        a = Math.atan2(d.dx, d.dy);
      r.face = a;
      r.cols.push({ x: r.x, z: r.z, r: 0.95, t: "shop", a });
      // colisiones de todo lo que se ve en la tienda: círculos sobre cada objeto (coordenadas locales de la tienda)
      const bl = (x, z, rad) =>
          r.cols.push({
            x: r.x + Math.cos(a) * x + Math.sin(a) * z,
            z: r.z - Math.sin(a) * x + Math.cos(a) * z,
            r: rad,
            t: "no",
          }),
        // varios círculos a lo largo de un eje (ángulo t en el plano local), para mostradores, sarcófagos y estantes
        bar = (x, z, t, half, rad, n) => {
          for (let i = 0; i < n; i++) {
            const k = n > 1 ? (i / (n - 1)) * 2 - 1 : 0;
            bl(x + Math.cos(t) * half * k, z + Math.sin(t) * half * k, rad);
          }
        };
      if (r.vend) {
        // el huesero: mostrador largo, sarcófago, estantes de fondo, costillar, lápidas, atril y toneles
        bar(0, 0.95, 0, 1.2, 0.5, 3);
        bar(0, -1.6, 0, 1.0, 0.55, 3);
        bar(-3.9, -1, Math.PI / 2 + 0.5, 0.8, 0.75, 3);
        bl(-4.3, 1.4, 0.55);
        bl(4.2, 1.2, 0.55);
        bar(3.8, -1.2, -0.2, 0.45, 0.45, 2);
        bl(3, -0.3, 0.4);
        bl(-3.2, 0.9, 0.4);
        bl(4.5, -2.6, 0.7);
        bl(-3.4, -3.2, 0.9);
      } else {
        // el mercader: dos puestos, armero, baúl, estante, barril, caldero, jaula y cajas
        bar(-1.85, 0.1, 0, 1.0, 0.7, 3);
        bar(1.85, 0.1, 0, 1.0, 0.7, 3);
        bar(-3.9, -1.3, -0.7, 0.4, 0.6, 2);
        bar(3.8, -1, 0.6, 0.35, 0.45, 2);
        bar(3.4, -2.6, 0.2, 0.45, 0.4, 2);
        bl(4.5, 0.4, 0.65);
        bl(-4.4, 1.5, 0.55);
        bl(4.3, -2.2, 0.45);
        bl(1.4, -3.2, 0.95);
      }
      for (const s of [-1, 1]) bl(s * 3.3, 0.9, 0.5); // candelabros
    }
    if (r.kind === "evento") {
      const d = r.doors[0];
      r.cols.push({ x: r.x, z: r.z, r: 1.3, t: "evento", ev: r.ev, a: Math.atan2(d.dx, d.dy) });
    }
    if (r.kind === "chest") r.cols.push({ x: r.x, z: r.z, r: 0.8, t: "chest" });
    const k =
      r.kind === "boss" ||
      r.kind === "shop" ||
      r.kind === "evento" ||
      r.kind === "estatua"
        ? 0
        : BM.out
          ? R.i(4, 7)
          : R.i(2, 4);
    for (
      let t = 0;
      t < k * 6 && r.cols.filter((c) => c.t !== "col").length < k + 1;
      t++
    ) {
      const x = R.r(r.x0 * T + 1.7, (r.x1 + 1) * T - 1.7),
        z = R.r(r.y0 * T + 1.7, (r.y1 + 1) * T - 1.7);
      const own = R() < (BM.out ? 0.85 : 0.6),
        q = own ? R.pick(BM.furn) : null,
        rad = q ? q[1] : 1;
      if (
        rad > 0.75 &&
        ["claustro", "nave", "celda", "pilares"].includes(r.shape)
      )
        continue;
      if (
        ![
          [0, 0],
          [rad, rad],
          [-rad, rad],
          [rad, -rad],
          [-rad, -rad],
        ].every(
          ([a, b]) =>
            at(Math.floor((x + a) / T), Math.floor((z + b) / T)) === r.id,
        ) ||
        !free(x, z, rad) ||
        Math.abs(x - r.x) < 1.5 + rad ||
        Math.abs(z - r.z) < 1.5 + rad
      )
        continue;
      {
        const o = q
          ? { x, z, r: rad, t: "mx", m: q[0], a: R() * TAU }
          : {
              x,
              z,
              r: 1,
              t: R.pick(
                BM.out
                  ? ["statue", "bones", "stakes"]
                  : ["sarc", "statue", "bones", "bones", "stakes"],
              ),
              a: (R.i(0, 3) * Math.PI) / 2,
            };
        const hh = LOWH[q ? q[0] : o.t];
        if (hh) o.h = hh;
        r.cols.push(o);
      } /* h: altura, para poder saltar lo bajo */
    }
    for (let j = r.y0; j <= r.y1; j++)
      for (let i = r.x0; i <= r.x1; i++) {
        if (at(i, j) !== r.id) continue;
        for (const [dx, dy] of D) {
          if (at(i + dx, j + dy) !== -1) continue;
          const along = dx ? j - r.cj : i - r.ci;
          if (Math.abs(along) === 2 || Math.abs(along) === 4)
            torches.push({
              x: (i + 0.5) * T + dx * (T / 2 - 0.28),
              y: r.kind === "boss" ? 3.1 : 2.5,
              z: (j + 0.5) * T + dy * (T / 2 - 0.28),
              dx,
              dy,
              room: r.id,
            });
          else if (!BM.out && along !== 0 && R() < 0.3)
            props.push({
              t: R() < 0.5 ? "banner" : "cage",
              x: (i + 0.5) * T + dx * (T / 2 - 0.08),
              z: (j + 0.5) * T + dy * (T / 2 - 0.08),
              dx,
              dy,
              h: r.h,
            });
        }
      }
    // trampas de pinchos
    r.spikes = [];
    if (f > 1 && (r.kind === "combat" || r.kind === "elite") && R() < 0.5)
      for (let t = 0; t < 3; t++) {
        const i = R.i(r.x0, r.x1),
          j = R.i(r.y0, r.y1);
        if (
          at(i, j) === r.id &&
          !r.cols.some(
            (c) =>
              Math.hypot(c.x - (i + 0.5) * T, c.z - (j + 0.5) * T) < c.r + 1.6,
          )
        )
          r.spikes.push({ x: (i + 0.5) * T, z: (j + 0.5) * T, ph: R.r(0, 4) });
      }
  }
  // trampas: azar aparte. Los fosos quitan suelo; nunca tapan el centro, el camino de las puertas ni parten la sala
  const RT = rng(hash2(seed ^ 0x2b9d1, f * 13 + 7)),
    pits = new Set(),
    traps = [];
  for (const r of rooms) {
    // segunda planta: una galería pegada a una pared, con una escalera a su lado (azar aparte, igual en todos los clientes)
    if (
      false && // galerías desactivadas: no convencían (el código sigue por si se recupera)
      r.kind === "combat" &&
      !BM.out &&
      r.h >= 5.5 &&
      !["celda", "rombo"].includes(r.shape) &&
      rng(hash2(seed ^ 0x7a41a, f * 17 + r.id))() < (f === 1 ? 0.3 : 0.45)
    ) {
      const RU = rng(hash2(seed ^ 0x6b21f, f * 19 + r.id)),
        X0 = r.x0 * T,
        X1 = (r.x1 + 1) * T,
        Z0 = r.y0 * T,
        Z1 = (r.y1 + 1) * T,
        M = 1.5,
        SL = 4, // tramo de la escalera de madera (8 escalones de 0,5 m)
        H = 2.7,
        okc = (b) => {
          for (let x = b[0] + 0.3; x <= b[2] - 0.3 + 0.01; x += 1.2)
            for (let z = b[1] + 0.3; z <= b[3] - 0.3 + 0.01; z += 1.2)
              if (at(Math.floor(x / T), Math.floor(z / T)) !== r.id) return false;
          return true;
        },
        nodoor = (b) => !r.doors.some((d) => d.x > b[0] - 2 && d.x < b[2] + 2 && d.z > b[1] - 2 && d.z < b[3] + 2);
      for (let t = 0; t < 10 && !r.up; t++) {
        const side = RU.i(0, 3), // 0 pared norte, 1 sur, 2 este, 3 oeste
          flip = RU() < 0.5,
          len = side < 2 ? X1 - X0 : Z1 - Z0,
          LP = len - 2 * M - SL >= 9 ? 9 : 4.5; // una o dos losas de 4,5 m
        if (len - 2 * M - SL < 4.5) continue;
        const u0 = RU() * (len - 2 * M - SL - LP), // se desliza un poco a lo largo de la pared
          pt = (u, v) =>
            side === 0
              ? [X0 + u, Z0 + v]
              : side === 1
                ? [X0 + u, Z1 - v]
                : side === 2
                  ? [X1 - v, Z0 + u]
                  : [X0 + v, Z0 + u],
          rect = (a0, a1, v0, v1) => {
            const a = pt(a0, v0),
              b = pt(a1, v1);
            return [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[0], b[0]), Math.max(a[1], b[1])];
          },
          m0 = M + u0,
          pu = flip ? [m0, m0 + LP] : [m0 + SL, m0 + SL + LP],
          su = flip ? [m0 + LP, m0 + LP + SL] : [m0, m0 + SL],
          P1 = rect(pu[0], pu[1], 0, 4.5),
          S1 = rect(su[0], su[1], 0, 2.2),
          ax = side < 2 ? [1, 0] : [0, 1], // eje del muro en el mundo
          lo = flip ? pt(su[1], 0) : pt(su[0], 0), // extremo bajo de la escalera
          dirU = flip ? -1 : 1, // «u» crece con +x (norte y sur) o +z (este y oeste); la escalera sube hacia la galería
          k = [ax[0] * dirU, ax[1] * dirU];
        if (okc(P1) && okc(S1) && nodoor(P1) && nodoor(S1)) r.up = { h: H, n: 8, len: SL, p: P1, s: S1, k, lo, side };
      }
    }
    r.traps = [];
    if (r.kind !== "combat" && r.kind !== "elite") continue;
    const cells = [];
    for (let j = r.y0; j <= r.y1; j++)
      for (let i = r.x0; i <= r.x1; i++)
        if (
          at(i, j) === r.id &&
          i !== r.ci &&
          j !== r.cj &&
          (Math.abs(i - r.ci) > 1 || Math.abs(j - r.cj) > 1)
        )
          cells.push([i, j]);
    const clear = (x, z, m) =>
      !r.cols.some((c) => Math.hypot(c.x - x, c.z - z) < c.r + m) &&
      !r.spikes.some(
        (s) => Math.abs(s.x - x) < 2.8 && Math.abs(s.z - z) < 2.8,
      ) &&
      !r.traps.some((t) => Math.hypot(t.x - x, t.z - z) < 3.2);
    const joined = () => {
      const seen = new Set([r.ci + "," + r.cj]),
        q = [[r.ci, r.cj]];
      while (q.length) {
        const [i, j] = q.pop();
        for (const [a, b] of D) {
          const k = i + a + "," + (j + b);
          if (
            at(i + a, j + b) === r.id &&
            !pits.has((j + b) * W + i + a) &&
            !seen.has(k)
          ) {
            seen.add(k);
            q.push([i + a, j + b]);
          }
        }
      }
      let n = 0;
      for (let j = r.y0; j <= r.y1; j++)
        for (let i = r.x0; i <= r.x1; i++)
          if (at(i, j) === r.id && !pits.has(j * W + i)) n++;
      return n === seen.size;
    };
    const want =
        RT() < (f === 1 ? 0.55 : 0.85)
          ? RT.i(1, Math.min(4, 1 + Math.floor(f / 2)))
          : 0,
      kinds = [
        "foso",
        "foso",
        "losa",
        "losa",
        "pendulo",
        "fuego",
        "fuego",
      ].filter(
        (k) =>
          !(k === "foso" && biomeOf(f) === 1) &&
          !(k === "pendulo" && BM.out && RT() < 0.4),
      );
    for (let n = 0, g = 0; n < want && g < 24 && cells.length; g++) {
      const k = RT.pick(kinds),
        [i, j] = RT.pick(cells),
        x = (i + 0.5) * T,
        z = (j + 0.5) * T;
      if (!clear(x, z, k === "foso" ? 1.9 : 1.2) || pits.has(j * W + i))
        continue;
      if (k === "foso") {
        const l = [[i, j]];
        if (RT() < 0.5) {
          const [a, b] = RT.pick(D),
            X = i + a,
            Y = j + b;
          if (
            cells.some((c) => c[0] === X && c[1] === Y) &&
            clear((X + 0.5) * T, (Y + 0.5) * T, 1.9)
          )
            l.push([X, Y]);
        }
        for (const c of l) pits.add(c[1] * W + c[0]);
        if (!joined()) {
          for (const c of l) pits.delete(c[1] * W + c[0]);
          continue;
        }
        for (const c of l)
          r.traps.push({
            k,
            x: (c[0] + 0.5) * T,
            z: (c[1] + 0.5) * T,
            i: c[0],
            j: c[1],
          });
        n++;
        continue;
      }
      if (k === "losa") {
        const s = D.map(([a, b]) => {
          let q = 1;
          while (at(i + a * q, j + b * q) === r.id && q < 9) q++;
          return [a, b, q];
        }).filter(
          (q) => q[2] >= 2 && at(i + q[0] * q[2], j + q[1] * q[2]) === -1,
        );
        if (!s.length) continue;
        const [a, b, q] = RT.pick(s);
        r.traps.push({ k, x, z, a, b, d: q * T - T / 2 - 0.1, cd: 0 });
        n++;
        continue;
      }
      if (k === "pendulo") {
        const h = RT() < 0.5,
          ok = [-1, 1].every(
            (s) => at(i + (h ? s : 0), j + (h ? 0 : s)) === r.id,
          );
        if (!ok) continue;
        r.traps.push({
          k,
          x,
          z,
          h,
          ph: RT.r(0, 6),
          v: RT.r(1.5, 2.1),
          top: BM.out ? 4.6 : Math.min(r.h - 0.3, 5.4),
        });
        n++;
        continue;
      }
      r.traps.push({ k, x, z, ph: RT.r(0, 5) });
      n++;
    }
    for (const t of r.traps) {
      t.room = r.id;
      t.n = traps.length;
      traps.push(t);
    }
  }
  for (const c of corr)
    if (c.cells.length > 2 && RT() < (f === 1 ? 0.16 : 0.34)) {
      const [i, j] = c.cells[RT.i(1, c.cells.length - 2)],
        t = {
          k: "guillotina",
          x: (i + 0.5) * T,
          z: (j + 0.5) * T,
          dx: c.dx,
          dy: c.dy,
          ph: RT.r(0, 4),
          room: -1,
          n: traps.length,
        };
      traps.push(t);
      c.trap = t;
    }
  for (const c of corr) {
    const [i, j] = c.cells[c.cells.length >> 1],
      s = R() < 0.5 ? 1 : -1,
      dx = c.dx ? 0 : s,
      dy = c.dx ? s : 0;
    torches.push({
      x: (i + 0.5) * T + dx * (T / 2 - 0.28),
      y: 2.1,
      z: (j + 0.5) * T + dy * (T / 2 - 0.28),
      dx,
      dy,
      room: -1,
    });
  }
  const s = rooms[0],
    l = rooms[s.links[0]],
    sx = Math.sign(s.mx - l.mx),
    sz = Math.sign(s.my - l.my);
  return {
    f,
    seed,
    W,
    H,
    grid,
    hgt,
    at,
    rooms,
    doors,
    corr,
    props,
    torches,
    boss,
    biome: biomeOf(f),
    exit: exit.id,
    start: { x: s.x + sx * 4.6, z: s.z + sz * 4.6, yaw: Math.atan2(sx, sz) },
    name: R.pick(FN1[biomeOf(f)]) + " " + R.pick(FN2),
    out: !!BM.out,
    mut: f >= 4 && !(boss && f <= 9) ? R.pick(MUTS) : null,
    traps,
    pits,
    pitAt: (x, z) => pits.has(Math.floor(z / T) * W + Math.floor(x / T)),
    cellAt: (x, z) => at(Math.floor(x / T), Math.floor(z / T)),
  };
}
