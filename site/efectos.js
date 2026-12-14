// Efectos con texturas del Particle Pack de Kenney (CC0): giros, golpes, muertes, impactos y habilidades.
// Todo se dibuja en dos tandas (brillo que suma y humo/polvo normal), así cuesta muy poco.
const FX = { on: [], max: 700, mesh: [] }, FXI = n => FXN.indexOf(n);
function initFx() {
  const tex = new THREE.TextureLoader().load(FXTEX); tex.colorSpace = THREE.NoColorSpace;
  for (const add of [true, false]) {
    const g = new THREE.InstancedBufferGeometry().copy(new THREE.PlaneGeometry(1, 1)); g.instanceCount = 0;
    const uv = new THREE.InstancedBufferAttribute(new Float32Array(FX.max * 2), 2), col = new THREE.InstancedBufferAttribute(new Float32Array(FX.max * 4), 4); uv.setUsage(THREE.DynamicDrawUsage); col.setUsage(THREE.DynamicDrawUsage); g.setAttribute('cell', uv); g.setAttribute('tint', col);
    const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending, side: THREE.DoubleSide, uniforms: { map: { value: tex } },
      vertexShader: 'attribute vec2 cell;attribute vec4 tint;varying vec2 u;varying vec4 c;void main(){u=(cell+vec2(.016)+uv*.968)*vec2(.125,.25);c=tint;gl_Position=projectionMatrix*viewMatrix*instanceMatrix*vec4(position,1.);}',
      fragmentShader: add ? 'uniform sampler2D map;varying vec2 u;varying vec4 c;void main(){float l=texture2D(map,u).r;gl_FragColor=vec4(c.rgb*l*c.a,1.);}' : 'uniform sampler2D map;varying vec2 u;varying vec4 c;void main(){float l=texture2D(map,u).r;gl_FragColor=vec4(c.rgb,l*c.a);}' }));
    const im = new THREE.InstancedMesh(g, m.material, FX.max); im.geometry = g; im.frustumCulled = false; im.renderOrder = add ? 6 : 5; scene.add(im); FX.mesh.push(im);
  }
}
// fx('twirl_02', x, y, z, { s, s1, life, c, a, rot, vr, vx, vy, vz, g, flat, add, sx, follow, yaw })
function fx(n, x, y, z, o = {}) { if (!FX.mesh.length) initFx(); if (FX.on.length >= FX.max * 1.8) FX.on.shift(); const k = FXI(n); if (k < 0) return null; const q = { k, x, y, z, t: 0, life: o.life || .5, s: o.s || 1, s1: o.s1 ?? o.s ?? 1, c: new THREE.Color(o.c ?? 0xffffff), a: o.a ?? 1, rot: o.rot ?? Math.random() * TAU, vr: o.vr || 0, vx: o.vx || 0, vy: o.vy || 0, vz: o.vz || 0, g: o.g || 0, flat: !!o.flat, add: o.add !== false, sx: o.sx || 1, follow: o.follow, fy: o.fy || 0, yaw: o.yaw, fin: o.fin ?? .55, tilt: o.tilt || 0 }; if (q.add) q.c.multiplyScalar(o.glow ?? 1.6); FX.on.push(q); return q; }
const _fq = new THREE.Quaternion(), _fq2 = new THREE.Quaternion(), _fe = new THREE.Euler(), _fm = new THREE.Matrix4(), _fp = new THREE.Vector3(), _fs = new THREE.Vector3(), _fz = new THREE.Vector3(0, 0, 1);
function tickFx(dt) {
  if (!FX.mesh.length) return; const n = [0, 0];
  for (let i = FX.on.length - 1; i >= 0; i--) { const q = FX.on[i]; q.t += dt; if (q.t >= q.life) { FX.on.splice(i, 1); continue; }
    q.vy -= q.g * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; q.rot += q.vr * dt; if (q.follow) { q.x = q.follow.x; q.z = q.follow.z; q.y = (q.follow.y || 0) + q.fy; }
    const f = q.t / q.life, s = lerp(q.s, q.s1, 1 - (1 - f) * (1 - f)), a = q.a * Math.min(1, f * 12) * (f < q.fin ? 1 : 1 - (f - q.fin) / (1 - q.fin)), b = q.add ? 0 : 1, im = FX.mesh[b], j = n[b]++; if (j >= FX.max) continue;
    if (q.flat) _fq.setFromEuler(_fe.set(-Math.PI / 2 + q.tilt, q.yaw ?? 0, 0, 'YXZ')).multiply(_fq2.setFromAxisAngle(_fz, q.rot)); else _fq.copy(camera.quaternion).multiply(_fq2.setFromAxisAngle(_fz, q.rot));
    _fm.compose(_fp.set(q.x, q.y, q.z), _fq, _fs.set(s * q.sx, s, 1)); im.setMatrixAt(j, _fm); im.geometry.attributes.cell.setXY(j, q.k % 8, 3 - (q.k >> 3)); im.geometry.attributes.tint.setXYZW(j, q.c.r, q.c.g, q.c.b, a);
  }
  for (let b = 0; b < 2; b++) { const im = FX.mesh[b], c = Math.min(n[b], FX.max); im.count = c; im.geometry.instanceCount = c; im.instanceMatrix.needsUpdate = true; im.geometry.attributes.cell.needsUpdate = true; im.geometry.attributes.tint.needsUpdate = true; }
}
function clearFx() { FX.on.length = 0; }

// ---- recetas
const rnd = (a, b) => a + Math.random() * (b - a);
// giro completo: dos remolinos tumbados a la altura de la cintura que siguen al que gira, chispas y un anillo final
function fxSpin(x, y, z, R, c, T, who) { const f = who || null, d = 1; for (const [n, s, v] of [['twirl_02', 2.2, 1], ['twirl_03', 2.0, 1.25], ['twirl_01', 1.7, .8]]) fx(n, x, y, z, { flat: true, s: R * s * .7, s1: R * s, life: T + .12, c, a: n === 'twirl_01' ? .5 : .32, vr: -TAU / T * v * d, follow: f, fy: y - (f ? f.y || 0 : 0) - (f === P ? .3 : 0), fin: .6, glow: 1.2 });
  for (let i = 0; i < 6; i++) setTimeout(() => { const p = f || { x, z }, a = Math.random() * TAU; fx('star_04', p.x + Math.sin(a) * R * .85, y + rnd(-.2, .2), p.z + Math.cos(a) * R * .85, { s: .5, s1: .1, life: .25, c: 0xffffff }); }, i * T * 160);
  setTimeout(() => { const p = f || { x, z }; fx('circle_03', p.x, .08, p.z, { flat: true, s: R * .6, s1: R * 2.4, life: .35, c, fin: .2 }); fx('smoke_10', p.x, .12, p.z, { flat: true, s: R * .8, s1: R * 2.2, life: .7, c: 0x8a8070, add: false, a: .45 }); }, T * 1000 * .85); }
// salto con la guadaña: destello, onda, grieta quemada, tierra y humo
function fxSlam(x, z, R, c) { fx('star_09', x, .35, z, { s: 1, s1: 2.4, life: .16, c, a: .55 }); fx('circle_02', x, .1, z, { flat: true, s: 1, s1: R * 2.6, life: .45, c, fin: .3 }); fx('magic_02', x, .09, z, { flat: true, s: R * 1.6, s1: R * 2, life: .9, c, vr: 1.5, a: .8 }); fx('scorch_02', x, .06, z, { flat: true, s: R * 1.3, life: 6, c: 0x0c0806, add: false, a: .75, fin: .7 });
  for (let i = 0; i < 3; i++) { const a = rnd(0, TAU); fx('spark_05', x + Math.sin(a) * R * .6, 1, z + Math.cos(a) * R * .6, { s: 1.8, sx: .45, life: .2, c, a: .6, rot: rnd(-.3, .3) }); }
  for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; fx('smoke_07', x + Math.sin(a) * R * .5, .5, z + Math.cos(a) * R * .5, { s: 1.4, s1: 3, life: 1.3, c: 0x7a6e5e, add: false, a: .5, vx: Math.sin(a) * 2.5, vz: Math.cos(a) * 2.5, vy: .6, vr: rnd(-1, 1) }); }
  for (let i = 0; i < 6; i++) fx('dirt_02', x + rnd(-1, 1), .4, z + rnd(-1, 1), { s: rnd(.6, 1.1), life: .9, c: 0x5a4a38, add: false, vy: rnd(4, 7), vx: rnd(-3, 3), vz: rnd(-3, 3), g: 16, vr: rnd(-6, 6) }); }
// embestida: estela de humo y polvo detrás
function fxCharge(x, z, yaw, c) { fx('smoke_04', x + rnd(-.3, .3), .35, z + rnd(-.3, .3), { s: .8, s1: 2, life: .7, c: 0x8a7e6a, add: false, a: .45, vy: .5 }); if (Math.random() < .6) fx('trace_03', x - Math.sin(yaw) * .6, 1.1 + rnd(-.3, .3), z - Math.cos(yaw) * .6, { s: 1.6, sx: .35, life: .18, c, rot: Math.PI / 2 }); }
// golpe que entra: tajo y chispa
function fxHit(x, y, z, c = 0xfff0d0, big) { fx(Math.random() < .5 ? 'slash_02' : 'slash_04', x, y, z, { s: big ? 1.6 : 1.1, s1: big ? 2 : 1.4, life: .16, c, rot: rnd(-1.2, 1.2) }); fx('star_04', x, y, z, { s: big ? 1 : .6, s1: .1, life: .12, c: 0xffffff }); }
// muerte de un enemigo: fogonazo, humo, alma que sube y mancha en el suelo
const DEATHC = { bony: 0xd8d0b8, def: 0x8a1810 };
function fxDeath(x, z, h, big, bony, col) { const sc = big ? 2.2 : 1, sh = col || (bony ? 0xcfe8ff : 0xff6a4a);
  fx('star_08', x, h * .6, z, { s: 1.4 * sc, s1: .2, life: .2, c: sh }); fx('circle_05', x, h * .55, z, { s: 1.6 * sc, s1: 2.8 * sc, life: .3, c: sh, a: .6 });
  fx('smoke_10', x, .1, z, { flat: true, s: .8 * sc, s1: 3 * sc, life: 1, c: bony ? 0xb0a890 : 0x4a3a32, add: false, a: .55, fin: .4 });
  for (let i = 0; i < (big ? 12 : 5); i++) fx(i % 2 ? 'smoke_04' : 'smoke_08', x + rnd(-.4, .4) * sc, rnd(.3, h * .8), z + rnd(-.4, .4) * sc, { s: rnd(.7, 1.2) * sc, s1: rnd(1.6, 2.4) * sc, life: rnd(.9, 1.5), c: bony ? 0xa8a090 : 0x3a302c, add: false, a: .36, vy: rnd(.4, 1.2), vx: rnd(-.6, .6), vz: rnd(-.6, .6), vr: rnd(-1, 1) });
  for (let i = 0; i < (big ? 6 : 1); i++) { const q = fx('light_02', x + rnd(-.3, .3) * sc, h * .7, z + rnd(-.3, .3) * sc, { s: .7, s1: .2, life: rnd(1.3, 1.9), c: 0x9fe0ff, vy: rnd(1.3, 2), vx: rnd(-.3, .3), vz: rnd(-.3, .3), fin: .35 }); if (q) fx('flare_01', q.x, q.y, q.z, { s: 1.2, s1: .3, life: q.life, c: 0xbff0ff, vy: q.vy, vx: q.vx, vz: q.vz, fin: .35 }); }
  for (let i = 0; i < (big ? 8 : 3); i++) fx('dirt_02', x, h * .5, z, { s: rnd(.3, .6) * sc, life: .8, c: bony ? 0xd8ccb0 : 0x5a0c08, add: false, vy: rnd(3, 6), vx: rnd(-3, 3), vz: rnd(-3, 3), g: 15, vr: rnd(-8, 8) });
  fx('dirt_03', x + rnd(-.3, .3), .05, z + rnd(-.3, .3), { flat: true, s: 1.6 * sc, life: 9, c: bony ? 0x9a9078 : 0x3a0606, add: false, a: .6, fin: .75 });
  if (big) { fx('circle_03', x, .1, z, { flat: true, s: 1, s1: 14, life: .7, c: 0xffd27a, fin: .3 }); fx('magic_03', x, 2.5, z, { s: 3, s1: 9, life: .6, c: 0xffd27a }); } }
// impacto de un proyectil o hechizo
function fxBoom(x, y, z, c, big) { fx('star_09', x, y, z, { s: big ? 2 : .9, s1: big ? 3.5 : 1.4, life: big ? .25 : .14, c }); if (big) { fx('scorch_02', x, y, z, { s: 2.2, s1: 3.4, life: .3, c, a: .8 }); for (let i = 0; i < 4; i++) fx('smoke_04', x, y, z, { s: 1, s1: 2.4, life: 1, c: 0x2a2420, add: false, a: .45, vy: rnd(.5, 1.2), vx: rnd(-1, 1), vz: rnd(-1, 1) }); } }
// anillos (habilidades, golpes de suelo de los enemigos): aro brillante y runa en el suelo
function fxRing(x, z, max, c, dmg) { fx('circle_03', x, .1, z, { flat: true, s: .8, s1: max * 2.1, life: Math.min(1.2, max / 13 + .25), c, fin: .35, a: .9 }); if (!dmg) fx('magic_02', x, .09, z, { flat: true, s: max * .9, s1: max * 1.4, life: .7, c, vr: 2, a: .7 }); else fx('smoke_10', x, .1, z, { flat: true, s: 1, s1: max * 1.8, life: .9, c: 0x6a5a48, add: false, a: .4 }); }
function fxTele(x, z, R, d) {
  const life = Math.max(.4, d);
  fx('scorch_02', x, .035, z, { flat: true, s: R * 1.25, s1: R * 1.45, life, c: 0x260907, add: false, a: .55, fin: .9 });
  fx('circle_02', x, .055, z, { flat: true, s: R * 1.65, s1: R * 2.05, life, c: 0xd12618, a: .5, fin: .9 });
  fx('magic_02', x, .075, z, { flat: true, s: R * .8, s1: R * 1.2, life, c: 0xff4a20, a: .65, vr: 1.8, fin: .85 });
  for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; fx('star_04', x + Math.sin(a) * R * .78, .12, z + Math.cos(a) * R * .78, { s: .3, s1: .12, life, c: 0xff6a30, a: .75, vr: i % 2 ? 2 : -2, fin: .85 }); }
}
function fxAreaHit(x, z, R, c = 0xff4a24) {
  fx('star_09', x, .3, z, { s: 1.1, s1: 2.6, life: .2, c });
  fx('circle_03', x, .07, z, { flat: true, s: R * .8, s1: R * 2.3, life: .55, c, a: .85, fin: .25 });
  fx('scorch_02', x, .035, z, { flat: true, s: R * 1.2, s1: R * 1.5, life: 2.4, c: 0x210806, add: false, a: .6, fin: .72 });
  fx('smoke_10', x, .09, z, { flat: true, s: R * .65, s1: R * 1.35, life: .8, c: 0x3a2925, add: false, a: .5, vr: .7, fin: .65 });
  for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; fx('dirt_02', x + Math.sin(a) * R * .35, .18, z + Math.cos(a) * R * .35, { s: rnd(.35, .6), s1: .1, life: .7, c: 0x5a2a1c, add: false, vx: Math.sin(a) * rnd(2, 4), vz: Math.cos(a) * rnd(2, 4), vy: rnd(2, 4), g: 8, vr: rnd(-5, 5) }); }
}
// subir de nivel y curarse
function fxLevel(x, y, z) { fx('magic_03', x, y, z, { s: 1, s1: 4, life: .6, c: 0xffd27a }); for (let i = 0; i < 6; i++) fx('star_04', x + rnd(-.8, .8), y - .8, z + rnd(-.8, .8), { s: .5, life: 1.2, c: 0xffe0a0, vy: rnd(1, 2.2) }); }
function fxHeal(x, y, z) { for (let i = 0; i < 5; i++) fx('light_02', x + rnd(-.6, .6), y + rnd(-.4, .2), z + rnd(-.6, .6), { s: .6, s1: .2, life: 1.1, c: 0x7dff9a, vy: rnd(1, 1.8) }); fx('circle_05', x, y, z, { s: 1, s1: 2.6, life: .4, c: 0x7dff9a, a: .5 }); }
