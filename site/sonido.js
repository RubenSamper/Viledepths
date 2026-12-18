// Segunda tanda de sonidos (sounds2.js, CC0): pasos según el suelo y el equipo, más variedad de golpes,
// voces de monstruos, magia, puertas, cofres y ambiente de mazmorra. Se cargan un poco después que los primeros.
function loadSnd2() {
  if (window._snd2 || !AU.ctx) return;
  window._snd2 = 1;
  window.snd2Ready = async () => {
    for (const k in SND2) {
      try {
        const b = Uint8Array.from(atob(SND2[k]), (c) => c.charCodeAt(0));
        SMP[k] = await AU.ctx.decodeAudioData(b.buffer);
      } catch (e) {}
      SND2[k] = null;
    }
    ambience(AU.amb);
  };
  const e = document.createElement("script");
  e.src = "sounds2.js";
  document.body.append(e);
}
{
  const ls = loadSnd;
  loadSnd = function () {
    ls();
    setTimeout(loadSnd2, 1200);
  };
}
const sRng = (p, n) => Array.from({ length: n }, (_, i) => p + i);
// suelo de cada zona: 0 Catacumbas, 1 Cisternas, 2 Abadía, 3 Camposanto, 4 Bosque, 5 Páramo, 6 Fortaleza
const STEP = {
  0: sRng("s_st", 7),
  1: sRng("s_st", 7),
  2: [...sRng("s_st", 7), ...sRng("s_wd", 3)],
  3: sRng("s_sa", 6),
  4: [...sRng("s_lv", 3), ...sRng("s_sa", 3)],
  5: ["s_gr0", ...sRng("s_sa", 6)],
  6: sRng("s_st", 7),
};
// lo que lleva puesto cada clase: Templaria armadura, Cazador cuero, Hereje tela, Bárbaro cuero, Nigromante tela
const GEAR = [
  sRng("s_mt", 4),
  sRng("s_lt", 3),
  sRng("s_cl", 3),
  sRng("s_lt", 3),
  sRng("s_cl", 3),
];
function stepSnd() {
  const b = G.F ? G.F.biome : 0,
    wet = G.F && typeof G.F.wet === "function" && G.F.wet(P.x, P.z);
  if (!play(any(STEP[b] || STEP[0]), { v: 0.5, j: 0.1, rev: 0.06 })) {
    sfx("step");
    return;
  }
  const g = GEAR[P.cls];
  if (g) play(any(g), { v: P.cls === 0 ? 0.32 : 0.2, j: 0.08, rev: 0.04 });
  if (b === 1 || wet) sfx("splash");
}
// más variantes para cada suceso (se suman a las que ya había)
const addS = (k, l) => {
  if (SMAP[k]) SMAP[k][0] = [...SMAP[k][0], ...l];
};
addS("hit", sRng("h_fl", 7));
addS("block", sRng("h_sh", 10));
addS("crit", [...sRng("h_mh", 3), "h_met"]);
addS("heavy", ["h_stn", "h_wd"]);
addS("fire", ["m_fire"]);
addS("arcane", ["m_cast"]);
addS("dark", ["m_cast"]);
addS("holy", ["m_holy"]);
addS("slam", ["m_earth", "h_stn"]);
addS("meteor", ["m_earth"]);
addS("boom", ["m_earth"]);
SMAP.chest = [["d_chest"], 0.85, 1];
addS("gate", ["d_creak"]);
SMAP.summon = [["m_sum"], 0.8, 1];
SMAP.sting = [["d_sting"], 0.75, 1];
SMAP.unlock = [["d_unlock", "d_lock"], 0.7, 1];
// voces: cada hueco admite varias muestras, y se elige una al azar
const vAdd = (k, i, l) => {
  const q = VOX[k];
  if (!q) return;
  const s = q[0][i];
  q[0][i] = [...(Array.isArray(s) ? s : s ? [s] : []), ...l];
};
const BONES = ["h_bn1", "h_bn2", "h_bn3", "h_bn5", "h_bn8", "h_bn9"],
  RATTLE = sRng("h_rt", 10);
for (const k of ["esqueleto", "arquero", "hueco"]) {
  vAdd(k, 2, RATTLE);
  vAdd(k, 3, BONES);
  vAdd(k, 4, RATTLE);
}
vAdd("craneo", 1, ["v_mo1", "v_mo5"]);
vAdd("craneo", 2, ["v_mo2", ...RATTLE]);
vAdd("craneo", 3, BONES);
vAdd("esbirro", 0, ["v_zy1", "v_zy3"]);
vAdd("esbirro", 1, ["v_zy5", "v_zy9"]);
vAdd("esbirro", 2, ["v_zy6", "v_zy8"]);
vAdd("esbirro", 3, ["v_zd1", "v_zd2", "v_zd3", "v_zd4"]);
vAdd("esbirro", 4, ["v_zy8", "v_breath"]);
vAdd("reptante", 0, ["v_gr3", "v_gr5"]);
vAdd("reptante", 1, ["v_monster_03", "v_gr7"]);
vAdd("reptante", 2, ["v_hurt_01", "v_hurt_03"]);
vAdd("reptante", 3, ["v_scream_01"]);
vAdd("ahorcada", 0, ["v_ghost"]);
vAdd("ahorcada", 4, ["v_breath", "v_ghost"]);
vAdd("verdugo", 0, ["v_roar_01", "v_troll_01"]);
vAdd("verdugo", 1, ["v_grunt_05", "v_grunt_03"]);
vAdd("verdugo", 2, ["v_hurt_05"]);
vAdd("verdugo", 3, ["v_roar_03"]);
vAdd("guerrero", 0, ["v_troll_01", "v_grunt_01"]);
vAdd("guerrero", 1, ["v_grunt_01", "v_grunt_03"]);
vAdd("guerrero", 2, ["v_hurt_05", "v_grunt_05"]);
vAdd("gargola", 0, ["v_roar_02", "v_gr1"]);
vAdd("gargola", 1, ["v_gr12", "v_gr9"]);
vAdd("gargola", 2, ["v_gr6", "v_mo7"]);
vAdd("gargola", 3, ["v_howl"]);
vAdd("sombra", 1, ["v_mo4", "v_mo9"]);
vAdd("sombra", 3, ["v_scream_02"]);
vAdd("hinchado", 0, ["v_gr10", "v_monster_07"]);
vAdd("nigromante", 1, ["m_cast"]);
vAdd("penitente", 4, ["v_breath"]);
vAdd("sepulturero", 0, ["v_roar_01"]);
vAdd("sepulturero", 2, ["v_gr14"]);
vAdd("novia", 0, ["v_ghost"]);
vAdd("novia", 2, ["v_scream_02"]);
vAdd("rey", 0, ["v_roar_03"]);
vAdd("rey", 2, ["v_gr2"]);
vAdd("arbol", 0, ["v_monster_05"]);
vAdd("arbol", 1, ["v_gr14", "v_monster_07"]);
vAdd("arbol", 2, ["v_gr12"]);
// ambiente: el rumor de mazmorra bajo tierra y entre muros
for (const b of [0, 1, 2, 6])
  (AMBS[b] = AMBS[b] || []).push(["a_dungeon", 0.55]);
