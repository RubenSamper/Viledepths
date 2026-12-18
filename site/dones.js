// ---- dones para todas las clases: Suerte y Rebote
Object.assign(ICONS, {
  suerte:
    '<path fill="currentColor" d="M105.186 26.426c-38.314.06-62.13 26.334-31.37 72.994C6.192 97.785-9.36 188.75 62.29 218.39c54.838 22.684 82.008-6.012 142.985 15.008-64.015-7.88-119.143 21.696-153.814 66.6-38.507 49.87-24.104 120.148 40.41 100.332-9.024 67.12 62.385 100.137 103.907 47.166 35.793-45.66 15.51-103.756 41.842-182.885 7.1 61.706-5.617 108.762 11.573 166.478 21.393 71.83 103.075 75.605 118.537 6.34 55.84 51.31 95.82-9.41 75.754-76.643-17.993-60.285-90.76-98.2-167.65-118.703 72.808-3.032 108.846 44.51 167.78 30.084 72.446-17.734 64.365-108.426-10.823-128.922 45.767-54.918-19.446-110.047-87.18-93.117-57.113 14.275-90.85 71.977-101.928 143.33-5.55-65.618-28.823-120.138-81.03-150.316-19.64-11.353-40.05-16.74-57.466-16.714z"/>',
  rebotar:
    '<path fill="currentColor" d="M414.666 22.572L19.91 114.15l251.8 266.028-59.66 59.69 282.602 53.44-53.41-282.75-31.545 31.563 36.826 84.86-79.253-87.507-80.643-79.217 41.025 80.377-135.38-114.785L414.667 22.572zM232.484 215.77c11.482 0 20.787 9.308 20.787 20.79 0 2.462-.43 4.824-1.215 7.016l35.55 34.21 33.06-30.81 12.74 13.672-17.374 16.19 138.286 133.64L473.236 471l-60.515-17.447-140.55-135.84-18.096 16.86-12.74-13.67 32.578-30.358-35.418-34.082c-1.903.574-3.92.887-6.01.887-11.48 0-20.787-9.31-20.787-20.79 0-11.482 9.306-20.79 20.787-20.79zm68.883 75.617l-12.963 13.463L426.96 438.256l12.964-13.463-138.557-133.406z"/>',
});
BNEED.rebotar = Object.keys(WP).filter(
  (k) => (WP[k].t === "shot" && !WP[k].heal) || WP[k].t === "disco",
); /* solo si llevas un arma de proyectiles */
const luck = () => (P && P.boons.suerte) | 0;
{
  const rc2 = recalc;
  recalc = function () {
    rc2();
    const l = luck();
    S.crit += 0.02 * l;
    S.ash *= 1 + 0.1 * l;
    S.bnc = P.boons.rebotar | 0;
  };
  // rarezas: la suerte empuja las tiradas hacia arriba
  rollRar = function () {
    const x = Math.random() * (1 - 0.06 * luck()),
      f = G.floor || 1;
    return x < 0.03 + f * 0.01
      ? 3
      : x < 0.14 + f * 0.025
        ? 2
        : x < 0.45 + f * 0.02
          ? 1
          : 0;
  };
  const rw0 = rollW;
  rollW = function (best, rnd = Math.random) {
    let first = true;
    return rw0(best, () => {
      const v = rnd();
      if (first) {
        first = false;
        return v + 0.03 * luck();
      }
      return v;
    });
  };
  const td0 = throwDisc;
  throwDisc = function (W, wd, pw, rb, yo, alt) {
    return td0(W, wd, pw, (rb || 0) + (S.bnc || 0), yo, alt);
  };
}
// rebote: el proyectil busca al enemigo más cercano que aún no ha tocado y sigue con menos daño
function bounceP(p, e) {
  if (p.heal || p.splash) return false;
  if (p.bnc === undefined) p.bnc = S.bnc || 0;
  if (p.bnc <= 0) return false;
  let t = null,
    bd = 9;
  for (const o of G.en.values()) {
    if (o.st === ST_SPAWN || o.gone || p.hit.has(o.id)) continue;
    const d = Math.hypot(o.x - e.x, o.z - e.z);
    if (d < bd) {
      bd = d;
      t = o;
    }
  }
  if (!t) return false;
  const v = Math.max(10, Math.hypot(p.vx, p.vy, p.vz)),
    dx = t.x - p.x,
    dy = T_h(t) * 0.6 - p.y,
    dz = t.z - p.z,
    l = Math.hypot(dx, dy, dz) || 1;
  p.vx = (dx / l) * v;
  p.vy = (dy / l) * v;
  p.vz = (dz / l) * v;
  p.bnc--;
  p.dmg *= 0.75;
  p.pierce =
    p.hit.size +
    (p.pierce0 === undefined
      ? (p.pierce0 = p.pierce - p.hit.size + 1)
      : p.pierce0) -
    1;
  p.life = Math.max(p.life, 1.2);
  p.hom = 0;
  burst(p.x, p.y, p.z, 8, 0xb8f070, 2.5, 0.06, 0.3, 4);
  sfx("block", dist(p, P) + 4);
  Net.emit(
    "pj",
    p.k,
    ...[p.x, p.y, p.z, p.vx, p.vy, p.vz].map((q) => +q.toFixed(2)),
  );
  return true;
}

// ---- Filo largo y Desangrar (armas cuerpo a cuerpo)
BNEED.filo = BNEED.desangrar = Object.keys(WP).filter(
  (k) => WP[k].t === "melee",
);
const BLEED2 = ["dagas", "hoz"];
{
  const rc3 = recalc;
  recalc = function () {
    rc3();
    const f = P.boons.filo | 0;
    S.reach *= 1 + 0.12 * f;
    S.arcM = 1 + 0.15 * f;
    S.blood = 0.3 * (P.boons.desangrar | 0);
  };
  const st2 = strike;
  strike = function (e, dmg, W, kn, heavy, noproc) {
    const r = st2(e, dmg, W, kn, heavy, noproc);
    if (
      e &&
      !e.gone &&
      S.blood > 0 &&
      W &&
      W.b &&
      WP[W.b] &&
      WP[W.b].t === "melee" &&
      !noproc
    ) {
      const tot = dmg * S.blood * (BLEED2.includes(W.b) ? 2 : 1),
        dps = tot / 4;
      e.bl = {
        dps: Math.max(dps, e.bl && e.bl.t > G.time ? e.bl.dps : 0),
        t: G.time + 4,
        k: e.bl ? e.bl.k : 0.5,
      };
    }
    return r;
  };
  const tp3 = tickPlayer;
  tickPlayer = function (dt) {
    tp3(dt);
    for (const e of G.en.values()) {
      const b = e.bl;
      if (!b) continue;
      if (G.time > b.t || e.gone) {
        e.bl = null;
        continue;
      }
      if (Math.random() < dt * 10)
        part(
          e.x + (Math.random() - 0.5) * 0.5,
          T_h(e) * (0.4 + Math.random() * 0.5),
          e.z + (Math.random() - 0.5) * 0.5,
          0,
          -1.5,
          0,
          0x8a0a0a,
          0.07,
          0.5,
        ); /* gotas de sangre */
      b.k -= dt;
      if (b.k <= 0) {
        b.k = 0.5;
        const d = b.dps * 0.5;
        G.floats.push({
          x: e.x + (Math.random() - 0.5) * 0.4,
          y: T_h(e) * 0.7,
          z: e.z,
          t: 0,
          s: Math.max(1, Math.round(d * S.dmg)),
          c: "#ff4a4a",
        });
        if (G.floats.length > 40) G.floats.shift();
        hitTo(e, d, 0, 0, 0, true);
      }
    }
  };
}
// ---- opción de ambiente
{
  const a = $("#oamb");
  if (a) {
    a.value = String(opt.amb | 0);
    a.onchange = (e) => {
      opt.amb = +e.target.value;
      store.set("opt", opt);
    };
  }
}

// los clics derechos mágicos también cuestan un 30 % más de maná
for (const k in SALT) if (SALT[k].mp) SALT[k].mp = Math.round(SALT[k].mp * 1.3);
