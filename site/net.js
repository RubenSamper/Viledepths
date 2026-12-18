// Red. Todo viaja como "presencia" (estado absoluto + anillo de sucesos numerados), así un mensaje perdido no rompe nada.
// Transporte: salas en vivo de claude.ai, o el servidor incluido (server.js) si el juego se sirve desde él.
const Net = {
  on: false,
  code: "",
  me: "yo",
  room: null,
  ws: null,
  pres: {},
  peers: new Map(),
  ev: [],
  sq: 0,
  seen: {},
  j: 0,
  t: 0,
  onEv: null,
  claudeRoom: undefined,
  err: "",
  async ready() {
    if (window.VIGILIA_WS) return "ws";
    if (this.claudeRoom === undefined) {
      try {
        this.claudeRoom =
          window.claude && claude.use ? await claude.use("room") : null;
      } catch (e) {
        this.claudeRoom = null;
      }
    }
    return this.claudeRoom ? "room" : null;
  },
  async open(code) {
    const k = await this.ready();
    if (!k) throw new Error("nored");
    this.close();
    this.code = code;
    this.peers.clear();
    this.seen = {};
    this.ev = [];
    this.j = 0;
    this.pres = {};
    if (k === "room") {
      const r = (this.room = await this.claudeRoom.join(
        "vigilia-" + code.toLowerCase(),
      ));
      r.onPeers(
        (c) => {
          const ids = new Set();
          for (const p of c.peers) {
            if (p.kind !== "viewer") continue;
            if (p.sameTab) {
              this.me = p.peer;
              continue;
            }
            ids.add(p.peer);
            this.put(p.peer, p.presence);
          }
          for (const id of [...this.peers.keys()])
            if (!ids.has(id)) this.drop(id);
        },
        () => {
          this.err = "Se ha perdido la conexión";
          this.on = false;
          this.peers.clear();
        },
      );
    } else
      await new Promise((ok, no) => {
        const w = (this.ws = new WebSocket(
          (location.protocol === "https:" ? "wss://" : "ws://") +
            location.host +
            "/ws",
        ));
        const to = setTimeout(() => no(new Error("timeout")), 8000);
        w.onopen = () => w.send(JSON.stringify({ j: code }));
        w.onerror = () => no(new Error("ws"));
        w.onmessage = (m) => {
          let d;
          try {
            d = JSON.parse(m.data);
          } catch (e) {
            return;
          }
          if (d.me) {
            this.me = d.me;
            for (const k in d.all) this.put(k, d.all[k]);
            clearTimeout(to);
            ok();
          } else if (d.x) this.drop(d.x);
          else if (d.id) this.put(d.id, d.p);
        };
        w.onclose = () => {
          if (this.ws === w) {
            this.on = false;
            this.peers.clear();
            this.err = "Se ha perdido la conexión";
          }
        };
      });
    this.on = true;
    this.err = "";
  },
  close() {
    if (this.room) {
      try {
        this.room.leave();
      } catch (e) {}
    }
    if (this.ws) {
      const w = this.ws;
      this.ws = null;
      w.close();
    }
    this.room = null;
    this.on = false;
    this.peers.clear();
  },
  put(id, p) {
    if (!p || typeof p !== "object") return;
    let q = this.peers.get(id);
    if (!q) {
      if (this.peers.size >= 7) return;
      q = { id, p: {}, at: 0 };
      this.peers.set(id, q);
    }
    q.p = p;
    q.at = performance.now();
    const ev = Array.isArray(p.ev) ? p.ev : [];
    let s = this.seen[id];
    if (s === undefined) {
      this.seen[id] = ev.reduce((a, e) => Math.max(a, +e[0] || 0), 0);
      return;
    }
    for (const e of ev)
      if (Array.isArray(e) && +e[0] > s) {
        s = +e[0];
        try {
          this.onEv && this.onEv(id, e[1], e.slice(2));
        } catch (x) {
          console.warn(x);
        }
      }
    this.seen[id] = s;
  },
  drop(id) {
    this.peers.delete(id);
    delete this.seen[id];
  },
  emit(type, ...a) {
    if (!this.on) return;
    this.ev.push([++this.sq, type, ...a]);
    this.ev[this.ev.length - 1].t = performance.now();
  },
  // el anfitrión es quien lleva más tiempo en la sala; si se va, hereda el siguiente
  hostId() {
    if (!this.on || !this.j)
      return this.on && this.peers.size ? this.order()[0] : this.me;
    return this.order()[0];
  },
  order() {
    const l = [...this.peers.values()]
      .filter((q) => +q.p.j > 0)
      .map((q) => [+q.p.j, q.id]);
    if (this.j) l.push([this.j, this.me]);
    l.sort((a, b) => a[0] - b[0] || (a[1] < b[1] ? -1 : 1));
    return l.map((a) => a[1]);
  },
  takeSeat() {
    this.j =
      Math.max(0, ...[...this.peers.values()].map((q) => +q.p.j || 0)) + 1;
  },
  send(state) {
    const now = performance.now();
    this.ev = this.ev.filter((e) => now - e.t < 1800).slice(-45);
    state.j = this.j;
    state.ev = this.ev;
    if (this.room) {
      const old = this.pres;
      for (const k in old) if (!(k in state)) state[k] = null;
      let s = JSON.stringify(state);
      while (s.length > 3900 && this.ev.length) {
        this.ev.shift();
        state.ev = this.ev;
        s = JSON.stringify(state);
      }
      this.pres = state;
      this.room.presence(JSON.parse(s)).catch(() => {});
    } else if (this.ws && this.ws.readyState === 1)
      this.ws.send(JSON.stringify({ p: state }));
  },
};
const num = (v, lo, hi, d = 0) => {
  v = +v;
  return Number.isFinite(v) ? clamp(v, lo, hi) : d;
};
