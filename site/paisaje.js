// Paisaje y ambiente: montañas al fondo, ruinas, niebla baja, pájaros y plantas
function buildLand(L, F, B, sky, fog) {
  if (!F.out || !B.mt) return;
  const R = rng((F.seed % 9973) + F.f * 31),
    g = new THREE.Group(),
    near = new THREE.Color(B.mt[1]),
    far = new THREE.Color(B.mt[0]),
    hz = sky.clone().lerp(fog, 0.45);
  const mat = new THREE.ShaderMaterial({
    depthWrite: false,
    depthTest: false,
    fog: false,
    uniforms: {
      hz: { value: hz },
      key: { value: new THREE.Color(B.key).multiplyScalar(0.36) },
    },
    vertexShader:
      "attribute vec3 color;varying vec3 c;varying float h;varying vec3 n;attribute vec4 tn;varying vec4 t;void main(){c=color;t=tn;vec4 w=modelMatrix*instanceMatrix*vec4(position,1.);h=(w.y-cameraPosition.y)/24.;n=normalize(mat3(instanceMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*w;}",
    fragmentShader: `varying vec3 c;varying float h;varying vec3 n;varying vec4 t;uniform vec3 hz,key;void main(){vec3 m=normalize(n);float l=max(0.,dot(m,normalize(vec3(.62,.45,-.64))));vec3 k=t.rgb*(.5+.5*m.y)+key*pow(l,1.4)*.34;k+=key*smoothstep(.5,.9,h)*(.12+.3*l);k=mix(hz,k,clamp(h*2.2+.25,0.,1.)*t.a);gl_FragColor=vec4(k,1.);}`,
  });
  // tres cordilleras, de lejos a cerca: cuanto más lejos, más se funden con el cielo
  [
    [72, 22, 22, 36, 0.62],
    [66, 24, 13, 22, 0.82],
    [58, 22, 6, 12, 1],
  ].forEach(([r, n, h0, h1, al], q) => {
    const by = {};
    for (let i = 0; i < n; i++) {
      const a = ((i + R() * 0.8) / n) * TAU,
        h = R.r(h0, h1) * (q === 0 && R() < 0.25 ? 1.35 : 1),
        k = B.snowm && q < 2 ? "m_nieve" : "m_pico" + R.i(0, 3);
      (by[k] = by[k] || []).push([
        a,
        r + R.r(-3, 3),
        h,
        R() * TAU,
        R.r(0.75, 1.25),
      ]);
    }
    for (const k in by) {
      const geo = new Geo().mx(k).build(),
        m = new THREE.InstancedMesh(geo, mat, by[k].length),
        tn = new Float32Array(by[k].length * 4);
      by[k].forEach((p, i) => {
        _m.compose(
          _p.set(Math.cos(p[0]) * p[1], -2.5, Math.sin(p[0]) * p[1]),
          _q.setFromEuler(_e.set(0, p[3], 0)),
          _s.set(p[2] * p[4], p[2], p[2] * p[4]),
        );
        m.setMatrixAt(i, _m);
        _c.copy(far).lerp(near, q / 2);
        tn.set([_c.r, _c.g, _c.b, al], i * 4);
      });
      geo.setAttribute("tn", new THREE.InstancedBufferAttribute(tn, 4));
      m.frustumCulled = false;
      m.renderOrder = -0.9 + q * 0.1;
      g.add(m);
    }
  });
  if (B.ruin || R() < 0.6) {
    const a = R() * TAU,
      geo = new Geo().mx("m_cat").build(),
      m = new THREE.InstancedMesh(geo, mat, 1),
      s = 25;
    _m.compose(
      _p.set(Math.cos(a) * 62, 4, Math.sin(a) * 62),
      _q.setFromEuler(_e.set(0, -a + R.r(-0.5, 0.5), 0)),
      _s.setScalar(s),
    );
    m.setMatrixAt(0, _m);
    _c.copy(near).multiplyScalar(0.75);
    geo.setAttribute(
      "tn",
      new THREE.InstancedBufferAttribute(
        new Float32Array([_c.r, _c.g, _c.b, 1]),
        4,
      ),
    );
    m.frustumCulled = false;
    m.renderOrder = -0.75;
    g.add(m);
    const w = [];
    for (let i = 0; i < 7; i++)
      w.push(
        Math.cos(a) * 58 + R.r(-5, 5),
        7 + R.r(0, 9),
        Math.sin(a) * 58 + R.r(-5, 5),
      );
    const pg = new THREE.BufferGeometry().setAttribute(
        "position",
        new THREE.Float32BufferAttribute(w, 3),
      ),
      pt = new THREE.Points(
        pg,
        new THREE.PointsMaterial({
          color: new THREE.Color(0xffa040).multiplyScalar(2),
          size: 2.2,
          sizeAttenuation: false,
          fog: false,
          depthTest: false,
          depthWrite: false,
        }),
      );
    pt.renderOrder = -0.7;
    pt.frustumCulled = false;
    g.add(pt);
  }
  // pájaros en círculo
  const bg = new THREE.BufferGeometry().setAttribute(
    "position",
    new THREE.Float32BufferAttribute(
      [
        0, 0, 0.18, 0, 0, -0.2, 1, 0, -0.05, 0, 0, 0.18, -1, 0, -0.05, 0, 0,
        -0.2,
      ],
      3,
    ),
  );
  L.birds = [];
  for (let i = 0; i < 9; i++) {
    const m = new THREE.Mesh(
      bg.clone(),
      new THREE.MeshBasicMaterial({
        color: 0x05070a,
        side: THREE.DoubleSide,
        fog: false,
      }),
    );
    m.scale.setScalar(R.r(0.5, 0.85));
    m.userData = {
      a: R() * TAU,
      r: R.r(12, 30),
      h: R.r(13, 22),
      v: R.r(0.12, 0.24) * (R() < 0.5 ? 1 : -1),
      p: R() * 6,
    };
    m.frustumCulled = false;
    g.add(m);
    L.birds.push(m);
  }
  // niebla a ras de suelo, en capas
  const fc = fog.clone().lerp(sky, 0.5).multiplyScalar(1.35);
  L.mist = new THREE.Group();
  for (let i = 0; i < 4; i++) {
    const m = new THREE.Mesh(
      new THREE.CircleGeometry(30, 40).rotateX(-Math.PI / 2),
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        uniforms: {
          time: { value: 0 },
          c: { value: fc },
          o: { value: new THREE.Vector2() },
          s: { value: i * 17.3 },
        },
        vertexShader:
          "varying vec2 p;varying vec3 q;uniform vec2 o;void main(){p=position.xz+o;q=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
        fragmentShader: `varying vec2 p;varying vec3 q;uniform float time,s;uniform vec3 c;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+vec2(1.,1.)),f.x),f.y);}void main(){vec2 u=p*.17+vec2(time*.05,time*.023)+s;float k=n(u)*.6+n(u*2.3+time*.03)*.4;float r=length(q.xz);k=smoothstep(.42,.85,k)*smoothstep(30.,14.,r)*smoothstep(.6,3.5,r);gl_FragColor=vec4(c,k*.3);}`,
      }),
    );
    m.position.y = 0.22 + i * 0.3;
    m.renderOrder = 3 + i;
    m.frustumCulled = false;
    L.mist.add(m);
  }
  L.land = g;
  L.group.add(g, L.mist);
}
function tickLand(dt, time) {
  const L = level;
  if (!L.land) return;
  const c = camera.position;
  L.land.position.set(c.x, 0, c.z);
  L.mist.position.set(c.x, 0, c.z);
  for (const m of L.mist.children) {
    m.material.uniforms.time.value = time;
    m.material.uniforms.o.value.set(c.x, c.z);
  }
  for (const b of L.birds) {
    const u = b.userData,
      a = u.a + time * u.v,
      f =
        Math.sin(time * 7 + u.p) *
        0.5 *
        (Math.sin(time * 0.6 + u.p) > -0.2 ? 1 : 0.15),
      p = b.geometry.attributes.position;
    b.position.set(
      Math.cos(a) * u.r,
      u.h + Math.sin(time * 0.5 + u.p),
      Math.sin(a) * u.r,
    );
    b.rotation.y = -a + (u.v > 0 ? 0 : Math.PI);
    p.setY(2, f);
    p.setY(4, f);
    p.needsUpdate = true;
  }
  if (G.F.biome === 4 && Math.random() < dt * 7) {
    const a = Math.random() * TAU,
      r = 3 + Math.random() * 12;
    part(
      c.x + Math.cos(a) * r,
      0.4 + Math.random() * 1.6,
      c.z + Math.sin(a) * r,
      (Math.random() - 0.5) * 0.5,
      (Math.random() - 0.3) * 0.25,
      (Math.random() - 0.5) * 0.5,
      0xb8ff5a,
      0.09,
      3.5,
    );
  }
  G.crowT = (G.crowT === undefined ? 9 : G.crowT) - dt;
  if (G.crowT < 0) {
    G.crowT = 14 + Math.random() * 26;
    if (G.mode === "play") {
      if (G.F.biome !== 5 || Math.random() < 0.3)
        sfx("cuervo", 6 + Math.random() * 8);
      else sfx("lobo", 14);
      if (G.F.biome !== 3 && Math.random() < 0.35) sfx("lobo", 18);
    }
  }
}
// plantas por el suelo, más densas junto a los bordes
function flora(F, B, put, sol) {
  if (!B.flora) return;
  const D4 = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ];
  for (let j = 0; j < F.H; j++)
    for (let i = 0; i < F.W; i++) {
      const id = F.at(i, j);
      if (id === -1 || F.pits.has(j * F.W + i)) continue;
      const R = rng(hash2(i * 613 + 77, j * 389 + F.f * 5)),
        edge = D4.some(([a, b]) => sol(i + a, j + b)),
        cols = id < 1000 ? F.rooms[id].cols : [],
        dens = F.out ? (edge ? 1.6 : 0.75) : edge ? 1 : 0.12;
      if (!F.out && id >= 1000 && !edge) continue;
      for (const [m, p] of B.flora) {
        let n = p * dens;
        while (n > 0) {
          if (R() < n) {
            const w = D4.filter(([a, b]) => sol(i + a, j + b)),
              e = w.length && R() < (F.out ? 0.6 : 1) ? R.pick(w) : null,
              x =
                (i +
                  0.5 +
                  (e && e[0] ? e[0] * R.r(0.25, 0.46) : R.r(-0.48, 0.48))) *
                T,
              z =
                (j +
                  0.5 +
                  (e && e[1] ? e[1] * R.r(0.25, 0.46) : R.r(-0.48, 0.48))) *
                T;
            if (
              !cols.some(
                (c) => c.t !== "mx" && Math.hypot(c.x - x, c.z - z) < c.r + 0.2,
              ) &&
              !(
                id < 1000 &&
                F.rooms[id].spikes.some(
                  (s) => Math.abs(s.x - x) < 1.5 && Math.abs(s.z - z) < 1.5,
                )
              ) &&
              !F.traps.some((t) => Math.hypot(t.x - x, t.z - z) < 1.3)
            )
              put(m, x, z, R() * TAU, R.r(0.75, 1.35));
          }
          n--;
        }
      }
    }
}
// telarañas y musgo colgante en interiores
function hangings(F, B, G) {
  if (F.out) return;
  for (const r of F.rooms) {
    const R = rng(r.id * 71 + F.f * 13);
    for (let j = r.y0; j <= r.y1; j++)
      for (let i = r.x0; i <= r.x1; i++) {
        if (F.at(i, j) !== r.id) continue;
        for (const [a, b] of [
          [1, 1],
          [-1, 1],
          [1, -1],
          [-1, -1],
        ])
          if (
            B.webs &&
            F.at(i + a, j) === -1 &&
            F.at(i, j + b) === -1 &&
            R() < 0.75
          )
            G.mx(
              R() < 0.5 ? "x_tela" : "x_tela2",
              (i + 0.5 + a * 0.36) * T,
              R() < 0.5 ? R.r(2.6, 3.4) : r.h - 0.5,
              (j + 0.5 + b * 0.36) * T,
              Math.atan2(a, b) + Math.PI / 2,
              R.r(1.2, 1.9),
            );
        if (B.moss)
          for (const [a, b] of [
            [1, 0],
            [-1, 0],
            [0, 1],
            [0, -1],
          ])
            if (F.at(i + a, j + b) === -1 && R() < 0.45)
              G.mx(
                "n_musgo",
                (i + 0.5 + a * 0.44 + (a ? 0 : R.r(-0.4, 0.4))) * T,
                R.r(2.2, r.h - 2),
                (j + 0.5 + b * 0.44 + (b ? 0 : R.r(-0.4, 0.4))) * T,
                a ? Math.PI / 2 : 0,
                R.r(0.8, 1.4),
              );
      }
  }
}
