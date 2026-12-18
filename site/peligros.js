// ---- Plantas nuevas: Forja del abismo (charcos de lava que queman) y Ciénaga del miasma (salas con gas: se ve menos y se anda más lento)
BIOMES.push(
  {
    ...BIOMES[2],
    name: "Forja del abismo",
    fog: 0x1c0704,
    dens: 0.038,
    amb: 0x8a4430,
    ground: 0x200a06,
    torch: 0xff4a10,
    key: 0xff9060,
    root: 39,
    stone: [74, 56, 50],
    moss: [96, 34, 12],
    lava: 1,
  },
  {
    ...BIOMES[1],
    name: "Ciénaga del miasma",
    fog: 0x16220e,
    dens: 0.045,
    amb: 0x60784a,
    ground: 0x161c0c,
    torch: 0xa8ff60,
    key: 0xc0e8a0,
    root: 34,
    stone: [74, 86, 62],
    moss: [62, 100, 32],
    gas: 1,
  },
);
FN1.push(
  ["Forja", "Crisol", "Fundición maldita", "Caldera", "Yunque negro"],
  ["Ciénaga", "Marisma podrida", "Fangal", "Charca del miasma", "Lodazal"],
);

// ---------- generación: dónde hay lava y qué salas tienen gas
{
  const gf0 = genFloor;
  genFloor = function (seed, f) {
    const F = gf0.apply(this, arguments),
      B = BIOMES[F.biome] || {};
    if (F.hz) return F;
    const R = rng(hash2(seed ^ 0x1a7a5, f));
    for (const r of F.rooms) {
      r.lava = [];
      r.gas = 0;
      if (B.gas && (r.kind === "combat" || r.kind === "elite") && R() < 0.65)
        r.gas = 1;
      if (
        !B.lava ||
        !(r.kind === "combat" || r.kind === "elite" || r.kind === "boss")
      )
        continue;
      const want = r.kind === "boss" ? 4 : R() < 0.5 ? 2 : 1;
      for (let t = 0; t < 40 && r.lava.length < want; t++) {
        const w = 2 + R() * 1.8,
          d = 2 + R() * 1.8,
          x = r.x0 * T + 1.5 + R() * ((r.x1 + 1 - r.x0) * T - 3),
          z = r.y0 * T + 1.5 + R() * ((r.y1 + 1 - r.y0) * T - 3);
        const box = [x - w / 2, z - d / 2, x + w / 2, z + d / 2],
          inR = (a, b) => F.cellAt(a, b) === r.id;
        if (!(
          inR(box[0], box[1]) &&
          inR(box[2], box[1]) &&
          inR(box[0], box[3]) &&
          inR(box[2], box[3])
        ))
          continue;
        if (Math.abs(x - r.x) < 2.6 + w / 2 && Math.abs(z - r.z) < 2.6 + d / 2)
          continue; /* el centro queda libre */
        const near = (px, pz, m) =>
          px > box[0] - m &&
          px < box[2] + m &&
          pz > box[1] - m &&
          pz < box[3] + m;
        if (
          (F.doors || []).some((o) => near(o.x, o.z, 3)) ||
          r.cols.some((c) => near(c.x, c.z, c.r + 0.5)) ||
          (r.traps || []).some((q) => near(q.x, q.z, 1.6)) ||
          (r.spikes || []).some((q) => near(q.x, q.z, 1.6)) ||
          r.lava.some((o) => near(o.x, o.z, Math.max(o.w, o.d) / 2 + 1.2))
        )
          continue;
        r.lava.push({ x, z, w, d });
      }
    }
    return F;
  };
}

// ---------- dibujo: lava brillante y movida
const LAVA_FS =
  "uniform float time;uniform vec2 sz;varying vec2 u;void main(){vec2 p=u*sz*1.4;float n=sin(p.x*2.1+time*.8)*sin(p.y*1.7-time*.6)+.5*sin((p.x+p.y)*1.3+time*1.1)+.3*sin(p.x*4.3-p.y*3.1+time*1.7);vec3 c=mix(vec3(.45,.03,0.),vec3(1.,.5,.05),smoothstep(-.7,1.1,n));c=mix(c,vec3(1.,.85,.4),smoothstep(1.,1.5,n));float e=min(min(u.x,1.-u.x)*sz.x,min(u.y,1.-u.y)*sz.y);c*=.25+.75*smoothstep(0.,.45,e);gl_FragColor=vec4(c*1.5,1.);}";
{
  const bl0 = buildLevel;
  buildLevel = function (F) {
    const L = bl0.apply(this, arguments);
    L.lava = [];
    for (const r of F.rooms)
      for (const o of r.lava || []) {
        const rim = new THREE.Mesh(
          new THREE.PlaneGeometry(o.w + 0.5, o.d + 0.5).rotateX(-Math.PI / 2),
          new THREE.MeshLambertMaterial({ color: 0x120604 }),
        );
        rim.position.set(o.x, 0.02, o.z);
        L.group.add(rim);
        const m = new THREE.Mesh(
          new THREE.PlaneGeometry(o.w, o.d).rotateX(-Math.PI / 2),
          new THREE.ShaderMaterial({
            uniforms: {
              time: { value: Math.random() * 9 },
              sz: { value: new THREE.Vector2(o.w, o.d) },
            },
            vertexShader:
              "varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
            fragmentShader: LAVA_FS,
          }),
        );
        m.position.set(o.x, 0.04, o.z);
        L.group.add(m);
        L.lava.push({ m, o, room: r.id });
      }
    G.fogBase = { d: scene.fog.density, c: scene.fog.color.clone() };
    G.gasK = 0;
    return L;
  };
}

// ---------- cada fotograma: quemaduras, chispas y el gas
function inLava(x, z, m = 0) {
  const r = G.F && G.F.rooms[roomOf(x, z)];
  if (!r || !r.lava) return null;
  for (const o of r.lava)
    if (Math.abs(x - o.x) < o.w / 2 - m && Math.abs(z - o.z) < o.d / 2 - m)
      return o;
  return null;
}
function tickHazards(dt) {
  if (!G.F || !level) return;
  if (level.lava)
    for (const q of level.lava) {
      q.m.material.uniforms.time.value += dt;
      const d = Math.hypot(P.x - q.o.x, P.z - q.o.z);
      if (d < 22 && Math.random() < dt * 3 * q.o.w)
        part(
          q.o.x + (Math.random() - 0.5) * q.o.w,
          0.1,
          q.o.z + (Math.random() - 0.5) * q.o.d,
          (Math.random() - 0.5) * 0.4,
          1.2 + Math.random() * 1.6,
          (Math.random() - 0.5) * 0.4,
          Math.random() < 0.5 ? 0xff5a10 : 0xffb040,
          0.07,
          1.2,
        );
    }
  // tú: si pisas lava, quema y te empuja fuera
  const o = !P.down && P.y <= 0.06 ? inLava(P.x, P.z, 0.15) : null;
  if (o) {
    const ax = P.x - o.x,
      az = P.z - o.z,
      al = Math.hypot(ax, az) || 1;
    slide(P, (ax / al) * dt * 4, (az / al) * dt * 4, 0.4, -1);
    /* te empuja hacia fuera */ P.lavaT = (P.lavaT || 0) - dt;
    if (P.lavaT <= 0) {
      P.lavaT = 0.5;
      hurt(trapDmg(11), { x: o.x, z: o.z });
      for (let k = 0; k < 6; k++)
        part(
          P.x + (Math.random() - 0.5) * 0.6,
          0.1,
          P.z + (Math.random() - 0.5) * 0.6,
          0,
          2 + Math.random() * 2,
          0,
          0xff6a20,
          0.16,
          0.5,
        );
      sfx("fire");
    }
  } else P.lavaT = 0;
  // enemigos en la lava (solo el anfitrión reparte el daño)
  if (isHost()) {
    G.lavaE = (G.lavaE || 0) - dt;
    if (G.lavaE <= 0) {
      G.lavaE = 0.5;
      for (const e of G.en.values())
        if (e.st !== ST_SPAWN && !e.gone && !ET[e.t].boss && inLava(e.x, e.z))
          hostHit(e.id, trapDmg(8), 0, 0, 1);
    }
  }
  // gas: niebla verde espesa y menos velocidad dentro de las salas con miasma
  const r = G.F.rooms[roomOf(P.x, P.z)],
    gas = !!(r && r.gas),
    b = G.fogBase;
  G.gasK = clamp((G.gasK || 0) + (gas ? dt * 0.8 : -dt * 1.2), 0, 1);
  if (b) {
    scene.fog.density = b.d + (0.13 - b.d) * G.gasK;
    scene.fog.color.copy(b.c).lerp(_gasC, G.gasK * 0.75);
  }
  if (gas) {
    if (Math.random() < dt * 7) {
      const a = Math.random() * TAU,
        q = 1.5 + Math.random() * 5;
      fx(
        "smoke_07",
        P.x + Math.cos(a) * q,
        0.6 + Math.random() * 1.6,
        P.z + Math.sin(a) * q,
        {
          add: false,
          c: 0x6a8a3a,
          a: 0.32,
          s: 2.2,
          s1: 3.8,
          life: 2.6,
          vy: 0.15,
        },
      );
    }
    if (!G.gasMsg || G.gasMsg !== r.id) {
      G.gasMsg = r.id;
      msg("Miasma: aquí ves menos y te mueves más lento", "#b8e890");
    }
  }
}
const _gasC = new THREE.Color(0x2c4014);
{
  const tp0 = tickPlayer;
  tickPlayer = function (dt) {
    const g = P && G.gasK > 0.5 ? 0.82 : 1;
    if (g < 1) S.sp *= g;
    try {
      return tp0.apply(this, arguments);
    } finally {
      if (g < 1) S.sp /= g;
    }
  };
  const tp1 = tickPlayer;
  tickPlayer = function (dt) {
    const r = tp1.apply(this, arguments);
    if (P && G.mode === "play") tickHazards(dt);
    return r;
  };
}
