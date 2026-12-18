// ---- efectos de las reliquias nuevas (las de siempre: vida, filo, frasco y cirio, están en game.js)
const upL = (k) => (meta && meta.up && meta.up[k]) || 0;
{
  const rc0 = recalc;
  recalc = function () {
    const r = rc0.apply(this, arguments);
    if (!P) return r;
    S.st += 10 * upL("aguante");
    if (!CLS[P.cls].nomp) S.mp += 10 * upL("tinta");
    S.crit += 0.02 * upL("ojo");
    S.sp *= 1 + 0.02 * upL("botas");
    if (S.abCd) S.abCd *= 1 - 0.05 * upL("rosario");
    if (S.dashCd) S.dashCd *= 1 - 0.06 * upL("pluma");
    S.thorns = (S.thorns || 0) + 4 * upL("espinas");
    S.ash *= 1 + 0.05 * upL("caliz");
    return r;
  };
  const bf0 = bonesFor;
  bonesFor = function () {
    return Math.round(bf0.apply(this, arguments) * (1 + 0.05 * upL("urna")));
  };
  const gx0 = gainXp;
  gainXp = function (x) {
    return gx0.call(this, x * (1 + 0.05 * upL("libro")));
  };
  const np0 = newPlayer;
  newPlayer = function (c) {
    const o = np0.call(this, c);
    o.ash = (o.ash || 0) + 20 * upL("diezmo");
    return o;
  };
  const df0 = doFlask;
  doFlask = function () {
    const f = P && P.flasks;
    const r = df0.apply(this, arguments);
    if (P && P.flasks < f && upL("pozo"))
      P.hp = Math.min(S.hp, P.hp + S.hp * 0.05 * upL("pozo"));
    return r;
  };
  const rr0 = rollRar;
  rollRar = function () {
    let r = rr0.apply(this, arguments);
    if (r < 3 && Math.random() < 0.03 * upL("liebre")) r++;
    return r;
  };
}
