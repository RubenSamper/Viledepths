// Viledepths (Rubén Samper): servidor sin dependencias. Uso: node server.js [puerto]
const http = require("http"),
  fs = require("fs"),
  path = require("path"),
  crypto = require("crypto"),
  os = require("os"),
  zlib = require("zlib");
const PORT = +process.argv[2] || 8666,
  ROOT = fs.existsSync(path.join(__dirname, "site"))
    ? path.join(__dirname, "site")
    : __dirname;
// sirve la página y sus recursos planos permitidos; no otras carpetas
const fileOf = (u) => {
  u = u.split("?")[0];
  if (u === "/" || u === "/index.html") return "index.html";
  const m =
    /^\/((?:en\/)?[\w-]+(?:\.[\w-]+)*\.(?:js|css|txt|png|json|obj))$/.exec(u);
  return m && m[1] !== "server.js" && fs.existsSync(path.join(ROOT, m[1]))
    ? m[1]
    : null;
};
// perfiles: el progreso permanente de cada jugador (huesos, reliquias, logros, opciones), guardado aquí por nombre,
// para que quien entra por un enlace que cambia cada vez (trycloudflare) no lo pierda
const PDIR = path.join(os.homedir(), "Vigilia Negra", "perfiles"),
  /* fuera de la carpeta del juego: no se borra al actualizar */ pfile = (
    n,
  ) => {
    n = String(n || "")
      .trim()
      .toLowerCase()
      .slice(0, 16);
    return n ? path.join(PDIR, Buffer.from(n).toString("hex") + ".json") : null;
  };
function perfil(q, r) {
  const n = new URL(q.url, "http://x").searchParams.get("n"),
    f = pfile(n),
    out = (c, o) => {
      r.writeHead(c, {
        "content-type": "application/json; charset=utf-8",
        "cache-control": "no-store",
      });
      r.end(JSON.stringify(o));
    };
  if (!f) return out(400, {});
  if (q.method === "GET") {
    try {
      return out(200, JSON.parse(fs.readFileSync(f, "utf8")));
    } catch (e) {
      return out(200, {});
    }
  }
  if (q.method !== "POST") return out(405, {});
  let b = "";
  q.on("data", (d) => {
    b += d;
    if (b.length > 200000) q.destroy();
  });
  q.on("end", () => {
    let o;
    try {
      o = JSON.parse(b);
    } catch (e) {
      return out(400, {});
    }
    if (!o || typeof o !== "object" || typeof o.meta !== "object")
      return out(400, {});
    try {
      fs.mkdirSync(PDIR, { recursive: true });
      fs.writeFileSync(
        f + ".tmp",
        JSON.stringify({
          n: String(n).slice(0, 16),
          meta: o.meta,
          opt: o.opt && typeof o.opt === "object" ? o.opt : {},
          t: Date.now(),
        }),
      );
      fs.renameSync(f + ".tmp", f);
      out(200, { ok: 1 });
    } catch (e) {
      out(500, {});
    }
  });
}
const CACHE = new Map();
const srv = http.createServer((q, r) => {
  if (q.url.startsWith("/perfil?")) return perfil(q, r);
  const f = fileOf(q.url);
  if (!f) {
    r.writeHead(404);
    return r.end();
  }
  const fp = path.join(ROOT, f),
    st = fs.statSync(fp),
    key = f + "|" + st.mtimeMs + "|" + st.size;
  let c = CACHE.get(f);
  if (!c || c.key !== key) {
    let b = fs.readFileSync(fp);
    if (f === "index.html")
      b = Buffer.from(
        b
          .toString()
          .replace("</head>", "<script>window.VIGILIA_WS=1</script></head>"),
      );
    c = {
      key,
      raw: b,
      gz: f.endsWith(".png") ? null : zlib.gzipSync(b, { level: 6 }),
      etag:
        '"' +
        crypto.createHash("md5").update(b).digest("hex").slice(0, 16) +
        '"',
    };
    CACHE.set(f, c);
  }
  if (q.headers["if-none-match"] === c.etag) {
    r.writeHead(304, { etag: c.etag, "cache-control": "no-cache" });
    return r.end();
  }
  const gz = c.gz && /\bgzip\b/.test(q.headers["accept-encoding"] || ""),
    h = {
      "content-type": f.endsWith(".js")
        ? "text/javascript; charset=utf-8"
        : f.endsWith(".css")
          ? "text/css"
          : f.endsWith(".txt") || f.endsWith(".obj")
            ? "text/plain; charset=utf-8"
            : f.endsWith(".png")
              ? "image/png"
              : f.endsWith(".json")
                ? "application/manifest+json"
                : "text/html; charset=utf-8",
      "cache-control": "no-cache",
      etag: c.etag,
      vary: "accept-encoding",
    };
  if (gz) h["content-encoding"] = "gzip";
  r.writeHead(200, h);
  r.end(
    gz ? c.gz : c.raw,
  ); /* comprimido y con ETag: quien entra por el enlace de un amigo descarga menos y, la segunda vez, casi nada */
});
const rooms = new Map();
function frame(s) {
  const d = Buffer.from(s),
    n = d.length;
  let h;
  if (n < 126) h = Buffer.from([0x81, n]);
  else if (n < 65536) {
    h = Buffer.alloc(4);
    h[0] = 0x81;
    h[1] = 126;
    h.writeUInt16BE(n, 2);
  } else {
    h = Buffer.alloc(10);
    h[0] = 0x81;
    h[1] = 127;
    h.writeBigUInt64BE(BigInt(n), 2);
  }
  return Buffer.concat([h, d]);
}
srv.on("upgrade", (q, s) => {
  const key = q.headers["sec-websocket-key"];
  if (q.url !== "/ws" || !key) return s.destroy();
  // solo se aceptan páginas servidas por este mismo servidor
  try {
    if (q.headers.origin && new URL(q.headers.origin).host !== q.headers.host)
      return s.destroy();
  } catch (e) {
    return s.destroy();
  }
  s.write(
    "HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: " +
      crypto
        .createHash("sha1")
        .update(key + "258EAFA5-E914-47DA-95CA-C5AB0DC85B11")
        .digest("base64") +
      "\r\n\r\n",
  );
  s.setNoDelay(true);
  const me = {
    id: crypto.randomBytes(6).toString("hex"),
    s,
    p: null,
    room: null,
  };
  let buf = Buffer.alloc(0);
  const send = (c, o) => {
    if (c.s.writable && c.s.writableLength < 262144)
      c.s.write(frame(typeof o === "string" ? o : JSON.stringify(o)));
  };
  const others = (fn) => {
    const R = rooms.get(me.room);
    if (R) for (const c of R.values()) if (c !== me) fn(c);
  };
  const leave = () => {
    const R = rooms.get(me.room);
    if (!R) return;
    others((c) => send(c, { x: me.id }));
    R.delete(me.id);
    if (!R.size) rooms.delete(me.room);
    me.room = null;
  };
  const onMsg = (t) => {
    let d;
    try {
      d = JSON.parse(t);
    } catch (e) {
      return;
    }
    if (!d || typeof d !== "object") return;
    if (typeof d.j === "string" && !me.room && /^[A-Z]{4}$/.test(d.j)) {
      let R = rooms.get(d.j);
      if (!R) rooms.set(d.j, (R = new Map()));
      if (R.size >= 8) return s.destroy();
      const all = {};
      for (const c of R.values()) if (c.p) all[c.id] = c.p;
      me.room = d.j;
      R.set(me.id, me);
      send(me, { me: me.id, all });
    } else if (d.p && me.room) {
      me.p = d.p;
      const o = JSON.stringify({ id: me.id, p: d.p });
      others((c) => send(c, o));
    }
  };
  s.on("data", (d) => {
    buf = Buffer.concat([buf, d]);
    if (buf.length > 131072) return s.destroy();
    while (buf.length >= 2) {
      const op = buf[0] & 15;
      let n = buf[1] & 127,
        o = 2;
      if (!(buf[1] & 128)) return s.destroy();
      if (n === 126) {
        if (buf.length < 4) return;
        n = buf.readUInt16BE(2);
        o = 4;
      } else if (n === 127) return s.destroy();
      if (buf.length < o + 4 + n) return;
      const k = buf.subarray(o, o + 4),
        b = Buffer.from(buf.subarray(o + 4, o + 4 + n));
      for (let i = 0; i < n; i++) b[i] ^= k[i & 3];
      buf = buf.subarray(o + 4 + n);
      if (op === 8) return s.end();
      if (op === 9) s.write(Buffer.concat([Buffer.from([0x8a, b.length]), b]));
      if (op === 1) onMsg(b.toString());
    }
  });
  s.on("close", leave);
  s.on("error", () => s.destroy());
});
srv.on("error", (e) => {
  console.log(
    e.code === "EADDRINUSE"
      ? "El puerto " +
          PORT +
          " ya está en uso: el juego probablemente ya está abierto en http://localhost:" +
          PORT
      : e.message,
  );
  process.exit(1);
});
srv.listen(PORT, () => {
  console.log("\n  VIGILIA NEGRA\n\n  Tú:            http://localhost:" + PORT);
  for (const l of Object.values(os.networkInterfaces()))
    for (const a of l)
      if (a.family === "IPv4" && !a.internal)
        console.log("  En tu red:     http://" + a.address + ":" + PORT);
  console.log("\n  Deja esta ventana abierta mientras jugáis.\n");
});
