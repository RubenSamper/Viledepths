// Contenido: enemigos, armas, dones, textos
// ai: melee, leap (salta), ranged, slam (golpe en área), pounce (cae desde arriba), bomb (estalla), support (cura), boss
const ET = [
  { k: 'esqueleto', md: 'osario', n: 'Ossuary', hp: 52, sp: 3.4, r: .45, dmg: 17, rng: 2, wind: .46, rec: .5, cd: .6, xp: 9, cost: 1, min: 1, ai: 'melee', arc: 1.1, bony: 1 },
  { k: 'reptante', md: 'sabueso', n: 'Crypt hound', hp: 32, sp: 5, r: .5, dmg: 14, rng: 5.4, wind: .4, rec: .45, cd: 1.1, xp: 8, cost: 1, min: 1, ai: 'leap', lsp: 13, lt: .42 },
  { k: 'penitente', md: 'penitente', n: 'Penitent', hp: 42, sp: 2.5, r: .45, dmg: 17, rng: 15, wind: .7, rec: .5, cd: 1.5, xp: 12, cost: 1.6, min: 1, ai: 'ranged', pk: 'orbe', ps: 10.5, multi: 1 },
  { k: 'ahorcada', md: 'anima', n: 'Soul', hp: 50, sp: 4.2, r: .45, dmg: 20, rng: 2, wind: .4, rec: .55, cd: .9, xp: 15, cost: 2, min: 2, ai: 'melee', arc: 1.3, blink: 1, ether: 1 },
  { k: 'verdugo', md: 'matarife', n: 'Slaughterer', hp: 165, sp: 2.4, r: .75, dmg: 36, rng: 2.9, wind: .85, rec: .8, cd: .9, xp: 26, cost: 3, min: 2, ai: 'slam', rad: 2.6, off: 1.8 },
  { k: 'hueco', md: 'caballero', n: 'Hollow knight', hp: 110, sp: 3, r: .5, dmg: 26, rng: 2.3, wind: .5, rec: .55, cd: .8, xp: 22, cost: 2.5, min: 3, ai: 'melee', arc: 1.2, shield: 1, charge: 1, lsp: 12, lt: .75, bony: 1 },
  { k: 'sepulturero', md: 'desollado', n: 'The Flayed One', hp: 660, sp: 3.1, r: 1, dmg: 27, rng: 4.4, wind: .85, rec: .6, cd: .8, xp: 160, boss: 1, sc: 1.85, ai: 'boss', rad: 3.3, off: 2.7, pat: [5, 7, 8, 6], lsp: 14, lt: .9, add: 0, bony: 1, lore: 'They bound the first book of the dead with his skin.' },
  { k: 'novia', md: 'madre', n: 'The Pale Mother', hp: 780, sp: 2.8, r: 1, dmg: 28, rng: 4, wind: .8, rec: .55, cd: .7, xp: 220, boss: 1, sc: 1.7, ai: 'boss', rad: 3.1, off: 2, pat: [6, 8, 7, 5], lsp: 15, lt: .7, add: 3, blink: 1, lore: 'She prays for her children. Everyone you have killed was one of them.' },
  { k: 'rey', md: 'coloso', n: 'The Sleepless King', hp: 1100, sp: 3.5, r: 1, dmg: 33, rng: 4.6, wind: .72, rec: .5, cd: .6, xp: 400, boss: 1, sc: 1.9, ai: 'boss', rad: 3.5, off: 2.9, pat: [5, 8, 6, 7, 5, 8], lsp: 16, lt: .9, add: 5, bony: 1, lore: 'He swore never to sleep. He has been burning inside ever since.' },
  { k: 'arquero', md: 'arquero', n: 'Bone archer', hp: 38, sp: 2.8, r: .45, dmg: 19, rng: 18, wind: .95, rec: .4, cd: 1.6, xp: 12, cost: 1.6, min: 1, ai: 'ranged', pk: 'flecha', ps: 24, bony: 1 },
  { k: 'craneo', n: 'Wandering skull', hp: 20, sp: 5.6, r: .4, dmg: 12, rng: 6, wind: .38, rec: .4, cd: .9, xp: 6, cost: .7, min: 1, ai: 'leap', lsp: 15, lt: .4, bony: 1 },
  { k: 'hinchado', md: 'podrido', n: 'Bloated', hp: 62, sp: 4.1, r: .6, dmg: 40, rng: 2.1, wind: .85, rec: .3, cd: .2, xp: 14, cost: 1.8, min: 2, ai: 'bomb', rad: 3.3, off: 0 },
  { k: 'campanera', md: 'sacerdotisa', n: 'Priestess', hp: 75, sp: 2.7, r: .5, dmg: 16, rng: 18, wind: 1.1, rec: .6, cd: 2.4, xp: 24, cost: 2.4, min: 3, ai: 'support', pk: 'orbe', ps: 9 },
  { k: 'sombra', md: 'sinrostro', n: 'Faceless', hp: 58, sp: 5, r: .45, dmg: 28, rng: 2, wind: .42, rec: .7, cd: 1.7, xp: 20, cost: 2.3, min: 4, ai: 'melee', arc: 1.2, stealth: 1, blink: 1 },
  { k: 'gargola', md: 'bestia', n: 'Beast', hp: 130, sp: 2.6, r: .7, dmg: 33, rng: 9, wind: .65, rec: .9, cd: 1.5, xp: 26, cost: 2.8, min: 3, ai: 'pounce', rad: 2.9, off: 0, lsp: 11, lt: .62, bony: 1 },
  { k: 'esbirro', md: 'enterrado', n: 'Buried', hp: 24, sp: 5.2, r: .38, dmg: 11, rng: 1.6, wind: .34, rec: .35, cd: .5, xp: 5, cost: .6, min: 1, ai: 'melee', arc: 1.2, bony: 1, sc0: .72 },
  { k: 'guerrero', md: 'saqueador', n: 'Looter', hp: 90, sp: 3.8, r: .5, dmg: 28, rng: 2.2, wind: .5, rec: .5, cd: .7, xp: 18, cost: 2.1, min: 2, ai: 'melee', arc: 1.3, charge: 1, lsp: 13, lt: .6, bony: 1, sc0: 1.15 },
  { k: 'nigromante', n: 'Necromancer', hp: 70, sp: 2.4, r: .45, dmg: 18, rng: 16, wind: .9, rec: .6, cd: 1.8, xp: 26, cost: 2.6, min: 2, ai: 'ranged', pk: 'alma', ps: 10, multi: 1, raise: 1, bony: 1 },
  { k: 'arbol', md: 'arbol', n: 'The Tree of Flesh', hp: 1060, sp: 0, r: 1.3, dmg: 30, rng: 5.2, wind: .9, rec: .5, cd: .7, xp: 450, boss: 1, sc: 1.9, ai: 'boss', rad: 5.4, off: 0, pat: [8, 6, 7, 8], lsp: 0, lt: .5, add: 13, lore: 'No one planted it. It grew from whatever came down the well.' },
  { k: 'planidera', n: 'Mourner', hp: 52, sp: 3.3, r: .45, dmg: 15, rng: 14, wind: .75, rec: .5, cd: 1.9, xp: 20, cost: 2, min: 2, ai: 'heal', pk: 'alma', ps: 10 },
  { k: 'murcielago', md: 'murcielago', n: 'Umbral Bat', hp: 38, sp: 4.5, r: .38, dmg: 18, rng: 6.5, wind: .52, rec: .5, cd: 1.5, xp: 11, cost: 1.4, min: 2, ai: 'pounce', rad: 1.35, off: 0, lsp: 14, lt: .58 },
];
const BOSSK = ['sepulturero', 'novia', 'rey', 'arbol'], bossOf = f => ET.findIndex(t => t.k === BOSSK[(Math.floor(f / 3) - 1) % 4]);
const ELITE = [null, { n: 'Swift', c: 0x0a2a30 }, { n: 'Armored', c: 0x2a2408 }, { n: 'Volatile', c: 0x3a1004 }, { n: 'Immortal', c: 0x2a0a30 }];
// c: clase que la usa. t: melee (cuerpo a cuerpo), shot (proyectil), ray (rayo que acierta al instante)
// st: aguante por golpe. mana: maná por disparo. slow: recarga larga, sin tanda. heavy: aturde
// sh: lleva escudo y bloquea con el botón secundario. alt: los demás hacen «giro» (vuelta completa que repele), «salto» (giro en el aire y golpe en el suelo) o «carga» (embestida).
// dual: una en cada mano. thr: estocada. wave: onda al golpear. hand: hechizo de mano y su color. col: color de la estela
const WP = {
  // Templaria
  espada: { n: 'Sword and shield', c: 0, t: 'melee', dmg: 25, rate: .5, rng: 2.9, arc: .95, kn: 4, hd: .14, st: 12, sh: 1, col: 0xffe2a0, e: 'Balanced. Right click: block with the shield; block just in time to strike back' },
  estandarte: { n: 'Banner of the Vigil', c: 0, t: 'melee', dmg: 30, rate: .72, rng: 4.3, arc: .32, kn: 5, hd: .18, st: 14, thr: 1, alt: 'plantar', altCd: 18, col: 0xffd27a, e: 'Long thrust in a straight line' },
  lanza: { n: 'Spear and shield', c: 0, t: 'melee', dmg: 31, rate: .64, rng: 4.5, arc: .3, kn: 5, hd: .16, st: 13, sh: 1, thr: 1, alt: 'egida', altCd: 5, col: 0xffd070, e: 'Reaches further, in a straight line. Right click: Aegis Spear, throw a spear of light that pierces and stuns' },
  mandoble: { n: 'Greatsword', c: 0, t: 'melee', dmg: 56, rate: .98, rng: 3.4, arc: 1.15, kn: 9, hd: .32, heavy: 1, st: 24, alt: 'giro', col: 0x9cc0ff, e: 'Slow, sweeps and stuns. Right click: Spin, a full turn with the greatsword that hits and pushes away everything around you' },
  maza: { n: 'Mace and shield', c: 0, t: 'melee', dmg: 38, rate: .76, rng: 2.8, arc: .8, kn: 16, hd: .24, heavy: 1, st: 18, sh: 1, alt: 'escudazo', altCd: 7, col: 0xffc850, e: 'Stuns and pushes hard. Right click: Shield charge, you rush forward behind your shield, taking no damage, and finish with a mace blow that stuns whatever is in front of you' },
  martillo: { n: 'War hammer', c: 0, t: 'melee', dmg: 54, rate: 1.12, rng: 3, arc: .9, kn: 12, hd: .4, heavy: 1, st: 26, alt: 'cataclismo', altCd: 9, col: 0xffd860, e: 'Slow, very heavy blows. Right click: Cataclysm, you strike the ground and three seismic waves knock down everything in their path' },
  // Cazador
  jabalinas: { n: 'Javelins', c: 1, t: 'shot', dmg: 22, rate: .5, sp: 30, pierce: 0, pr: .2, st: 10, kn: 2, snd: 'throw', lanzar: 1, alt: 'desgarrar', altCd: 8, e: 'They stick in the enemy and stack. Right click: Tear, rip them all out at once; the more there are, the more damage (8 s cooldown)' },
  ballesta: { n: 'Crossbow', c: 1, t: 'shot', dmg: 37, rate: .8, sp: 38, pierce: 1, pr: .12, st: 12, kn: 3, snd: 'shoot', alt: 'cargado', chgT: .9, chgM: 2.4, e: 'Balanced: fires at a good pace and the bolt pierces. Right click: hold to charge a devastating shot' },
  dagas: { n: 'Twin daggers', c: 1, t: 'melee', dmg: 13, rate: .23, rng: 2.4, arc: .85, kn: 1, hd: .07, crit: .12, st: 6, dual: 1, alt: 'carga', snd: 'knife', col: 0x8affb0, e: 'The fastest, with lots of crits' },
  hoz: { n: 'Sickle', c: 1, t: 'melee', dmg: 21, rate: .38, rng: 2.7, arc: 1.15, kn: 2, hd: .11, crit: .06, st: 9, bleed: .3, alt: 'giro', snd: 'knife', col: 0xa0ffc0, e: 'Cuts in a fan and causes bleeding' },
  disco: { n: 'Reaper disc', c: 1, t: 'disco', dmg: 24, rate: .3, st: 9, pr: .3, kn: 3, snd: 'throw', alt: 'rebote', altCd: 5, col: 0xc8e8ff, e: 'Flies out and back to your hand. Right click: Ricochet disc, bounces between 3 enemies and returns; with Double string you throw one more disc per level' },
  cuchillos: { n: 'Throwing knives', c: 1, t: 'shot', dmg: 22, rate: .42, sp: 31, pierce: 0, pr: .12, st: 9, snd: 'throw', alt: 'abanico', fanN: 2, fanS: .07, fanD: 1, fanCd: 1.2, e: 'One fast after another' },
  // Hereje: la magia sale de las manos
  vacio: { n: 'Void orb', c: 2, t: 'vacio', dmg: 40, rate: 1.1, mana: 12, hand: 0x9a40ff, snd: 'dark', e: 'Pulls enemies in and implodes' },
  fuego: { n: 'Fire', c: 2, t: 'shot', dmg: 25, rate: .58, sp: 22, splash: 1.9, mana: 7, pr: .28, hand: 0xff2206, bleed: .35, snd: 'fire', e: 'Fireball that explodes on impact and damages everyone around. Sometimes leaves them burning for a few seconds. Right click: Flare, a cone of fire that burns (26 mana)' },
  hielo: { n: 'Frost', c: 2, t: 'shot', dmg: 19, rate: .46, sp: 24, pierce: 2, mana: 5, pr: .3, ice: 1, hand: 0x9fe8ff, kn: 1, snd: 'ice', e: 'Fast icicle that pierces up to 3 enemies in a row and slows them for a while. Right click: Blizzard, freezes and stuns around you (28 mana)' },
  geoda: { n: 'Stone Core', c: 2, t: 'shot', dmg: 24, rate: .62, fastMax: 1.6, sp: 18, mana: 6, pr: .28, kn: 14, snd: 'rock', lanzar: true, alt: 'canalroca', altCd: 15, e: 'Fires compact rocks that strike and knock enemies back. Right click: surrounds you with rocks for 1.2 s and regenerates mana; then protects you for 10 s as the stones fade away. At the end of the channel, a shockwave damages and pushes nearby enemies away. Cooldown: 15 s (22 mana).' },
  rayo: { n: 'Lightning', c: 2, t: 'ray', dmg: 17, rate: .44, rng: 17, mana: 6, chain: 2, hand: 0x2f7bff, snd: 'zap', e: 'Instant lightning: if you aim close, it always hits. Then it jumps to 2 nearby enemies with less damage. Right click: Storm, a bolt that jumps between 5 enemies (30 mana)' },
  luz: { n: 'Healing light', c: 2, t: 'shot', dmg: 0, rate: .42, sp: 15, pr: .35, mana: 4.7, heal: 1, hand: 0x3dff6a, snd: 'heal', e: 'Throws orbs of light that seek the ally you aim at and heal them 5 % health each. They turn slowly: if you aim badly or they move fast, they miss. They deal no damage. With the secondary button you heal yourself a quarter of your health' },
  baculo: { n: 'Arcane staff', c: 2, t: 'shot', dmg: 46, rate: 1.05, sp: 18, splash: 2.9, mana: 13, pr: .34, slow: 1, snd: 'arcane', e: 'Slow orb with a huge explosion. The best against groups, but it costs a lot of mana. Right click: Blink, you teleport forward and explode on arrival (22 mana)' },
  // Bárbaro
  hachas: { n: 'Twin axes', c: 3, t: 'melee', dmg: 20, rate: .36, rng: 2.6, arc: 1, kn: 3, hd: .11, st: 9, dual: 1, alt: 'doble', altCd: 6, col: 0xffc080, e: 'One in each hand, nonstop. Right click: Double strike, you bring both axes down at once on whatever is in front of you, dealing heavy damage and stunning it' },
  ancla: { n: 'Chained anchor', c: 3, t: 'melee', dmg: 58, rate: 1.15, rng: 3.5, arc: 1.2, kn: 12, hd: .38, heavy: 1, st: 24, alt: 'garfio', altCd: 5, col: 0x9fb8d8, e: 'Heavy sweep that pushes. Right click: hold to charge the anchor and release to throw it; the longer you charge, the farther it goes (up to 20 m). If it hits an enemy, the chain pulls you to it and you land with a stunning blow' },
  hachon: { n: 'Two-handed axe', c: 3, t: 'melee', dmg: 63, rate: 1.06, rng: 3.4, arc: 1.35, kn: 10, hd: .35, heavy: 1, st: 25, alt: 'diezmar', altCd: 7, col: 0xffa070, e: 'Sweeps everything in front of it. Right click: Decimate, a wide spin: the outer edge deals much more damage, bleeds and heals you' },
  alfanje: { n: 'Broadsword', c: 3, t: 'melee', dmg: 27, rate: .47, rng: 2.9, arc: 1.15, kn: 4, hd: .14, st: 11, bleed: .2, alt: 'torbellino', altCd: 6, col: 0xffd0a0, e: 'Wide slashes that cause bleeding. Right click: Spinning slash, you go through enemies spinning and they bleed' },
  garrote: { n: 'Bone club', c: 3, t: 'melee', dmg: 46, rate: .86, rng: 2.9, arc: .85, kn: 17, hd: .29, heavy: 1, st: 19, alt: 'batazo', altCd: 6, col: 0xfff0c8, e: 'Stuns and sends flying' },
  arrojadiza: { n: 'Throwing axes', c: 3, t: 'shot', dmg: 34, rate: .76, sp: 26, pierce: 1, pr: .26, st: 14, kn: 6, snd: 'throw', alt: 'abanico', fanN: 2, fanS: .12, fanD: 1, fanCd: 2.2, lanzar: 1, e: 'They spin and pierce' },
  // Nigromante
  guadana: { n: 'Scythe', c: 4, t: 'melee', dmg: 36, rate: .8, rng: 3.4, arc: 1.5, kn: 3, hd: .36, st: 16, leech: .035, alt: 'salto', col: 0x9a8fb0, e: 'Reaps in a circle and steals life' },
  grimorio: { n: 'Grimoire', c: 4, t: 'shot', dmg: 12, rate: 1, sp: 26, n5: 6, mana: 11, spread: .13, pr: .12, slow: 1, snd: 'bone', e: 'Six bone splinters in a fan, like a shotgun. Very strong up close and weak from afar. Right click: Bone aegis, you take 40 % less damage for 4 s (30 mana)' },
  calaveras: { n: 'Skulls', c: 4, t: 'shot', dmg: 30, rate: .64, sp: 14, mana: 8, pr: .3, hom: 1, hand: 0x7dff5a, snd: 'dark', e: 'Slow skulls that turn on their own toward the nearest enemy. They almost never miss. Right click: Swarm, 8 skulls in every direction (30 mana)' },
  drenar: { n: 'Drain life', c: 4, t: 'ray', dmg: 6.6, rate: .2, rng: 10, mana: 2.6, drain: .13, cont: 1, slow: 1, hand: 0xb03cff, snd: 'drain', e: 'Hold: short-range continuous beam that damages and gives part of it back as health. Right click: Siphon, a strong drain that heals you half (24 mana)' },
  colonia: { n: 'Staff of bats', c: 4, t: 'summon', dmg: 7, rate: 1.1, mana: 20, slow: 1, snd: 'bone', e: 'Up to 2 clouds of bats that bite for you for 12 s' },
  hueso: { n: 'Grave staff', c: 4, t: 'tumba', dmg: 34, rate: .62, rng: 16, mana: 9, alt: 'muro', altCd: 8, snd: 'bone', e: 'Wasteland: you mark a spot on the ground and, after a moment, the earth explodes; if it only catches one enemy, it deals almost double. Right click: Bone wall, slows the enemies that cross it and leaves them exposed (26 mana)' },
};
// armas de versiones anteriores que cambiaron de nombre o de clase
const oldW = (b, c) => b === 'cetro' ? 'hielo' : c === 2 && b === 'grimorio' ? 'rayo' : b;
const CURSE_HP = .82, CURSE_DM = .87; // por cada resurrección, hasta 3
const ALT_CD = 3.2, ALT_ST = 36, COMBO_PAUSE = .6, DASH_CD = 2.4;
const AFX = { fuego: { n: 'of embers', d: 'burns' }, hielo: { n: 'of frost', d: 'slows' }, sangre: { n: 'of blood', d: 'steals 4 % health' }, filo: { n: 'of cruelty', d: '+12 % crit chance' }, prisa: { n: 'of haste', d: '+15 % attack speed' } };
// el hereje y el nigromante gastan más maná por hechizo
for (const b in WP) if (WP[b].mana && (WP[b].c === 2 || WP[b].c === 4)) WP[b].mana = Math.round(WP[b].mana * 1.5 * 10) / 10;
// todo cuesta algo más: ataques un 35 % más de maná y de aguante
for (const b in WP) { if (WP[b].mana) WP[b].mana = Math.round(WP[b].mana * 1.35 * 10) / 10; if (WP[b].st) WP[b].st = Math.round(WP[b].st * 1.35); }
const RAR = [{ n: 'common', c: '#cfc6b2', m: 1 }, { n: 'rare', c: '#7fb3d9', m: 1.2 }, { n: 'cursed', c: '#c98adf', m: 1.45 }, { n: 'legendary', c: '#f0b04a', m: 1.8 }];
const CLS = [
  { n: 'Templar', d: 'Melee. Charges, stuns and protects herself with light.', hp: 125, st: 110, mp: 50, nomp: 1, sp: 6, w: ['espada', 'mandoble'], col: '#f0c860', ab: { n: 'Judgment', cd: 16, c: 0xffe08a, d: 'A blow of light that stuns around you. Heals you 10 % and protects you for 5 seconds.' } },
  { n: 'Hunter', d: 'Fast and critical, from afar or with daggers. Fragile.', hp: 98, st: 125, mp: 60, nomp: 1, sp: 6.7, w: ['ballesta', 'dagas'], col: '#7fd88a', ab: { n: 'Shadow', cd: 16, c: 0x6affa0, d: 'For 4 seconds enemies lose track of you, you run much faster and all your hits are crits.' } },
  { n: 'Heretic', d: 'Fire, frost, lightning and healing light, with bare hands.', hp: 92, st: 95, mp: 110, sp: 6.1, w: ['fuego', 'luz'], col: '#ff7a6a', ab: { n: 'Meteor', cd: 15, c: 0xff5a1a, d: 'Fire falls from the sky where you aim.' } },
  { n: 'Barbarian', d: 'Fury and blood: every hit gives him fury (more speed and life steal). The more it hurts, the harder he hits.', hp: 138, st: 120, mp: 40, nomp: 1, sp: 6.3, w: ['hachas', 'arrojadiza'], col: '#ffa050', ab: { n: 'Roar', cd: 18, c: 0xff7a30, d: 'Stuns around you. For 7 seconds you hit harder and faster, take less damage and spend half the stamina.' } },
  { n: 'Necromancer', d: 'Skulls, bone and life stolen from the enemy.', hp: 92, st: 100, mp: 105, sp: 6.1, w: ['calaveras', 'guadana'], col: '#c08aff', ab: { n: 'Soul harvest', cd: 16, c: 0xa050ff, d: 'Rips the soul out of nearby enemies. Heals you for each one.' } },
];
// Dones. c: clase (-1 = todas). g: grupo. mx: veces que se puede coger. v(n): valor con n niveles, para enseñar «ahora → después»
const pc = (k, s = '+') => n => s + Math.round(k * n * 100) + ' %';
const BOONS = {
  suerte: { c: -1, g: 'Luck', n: 'Luck', d: 'Better rarities in chests, merchant and gear, more crits, more ash and more candles from bosses.', mx: 5, v: n => '+' + 2 * n + '% crit chance, +' + 10 * n + '% ash and better rarities' },
  rebotar: { c: -1, g: 'Shot', n: 'Bounce', d: 'Your projectiles, on hit, jump to the nearest enemy with 75 % of the damage.', mx: 3, v: n => n + (n > 1 ? ' bounces' : ' bounce') },
  filo: { c: -1, g: 'Attack', n: 'Long blade', d: 'Your melee hits reach further and sweep wider.', mx: 3, v: n => '+' + 12 * n + '% reach and +' + 15 * n + '% width' },
  desangrar: { c: -1, g: 'Attack', n: 'Bleed', d: 'Your melee hits cause bleeding: the enemy slowly loses health for 4 seconds. With daggers and sickle, double.', mx: 3, v: n => 'Bleeds ' + 30 * n + '% of the hit' },
  vigor: { c: -1, g: 'Defense', n: 'Health', d: 'More max health. Heals you when you take it.', mx: 8, v: n => '+' + 20 * n },
  egida: { c: -1, g: 'Defense', n: 'Armor', d: 'You take less damage from everything.', mx: 5, v: n => '−' + Math.round((1 - .93 ** n) * 100) + ' %' },
  ritmo: { c: -1, g: 'Rhythm', n: 'Fury', d: 'You attack faster and rest less between combos.', mx: 5, v: n => '+' + 8 * n + '% speed, ' + (COMBO_PAUSE * .78 ** n).toFixed(2) + ' s of pause' },
  tanda: { c: -1, g: 'Rhythm', n: 'Long combo', d: 'You land more hits in a row before the pause. The last one still hits harder.', mx: 3, v: n => 3 + n + ' hits' },
  doble: { c: -1, g: 'Rhythm', n: 'Double dodge', d: 'You store more dodges to use them in a row.', mx: 2, v: n => 1 + n + (n ? ' dodges' : ' dodge') },
  alma: { c: -1, g: 'Defense', n: 'Last candle', d: 'Once per floor, a lethal blow leaves you at 40 % health.', mx: 1, v: n => n ? 'Active' : 'You don\'t have it' },
  // Templaria
  t_filo: { c: 0, g: 'Attack', n: 'Blessed steel', d: 'More damage with all your weapons.', mx: 8, v: pc(.12) },
  t_remate: { c: 0, g: 'Attack', n: 'Final blow', d: 'The last hit of the combo deals more damage.', mx: 4, v: pc(.35) },
  t_onda: { c: 0, g: 'Attack', n: 'Steel wave', d: 'The last hit of the combo launches a wave that pierces enemies. Wave damage:', mx: 3, v: n => Math.round(40 * n) + '% of the weapon' },
  t_parry: { c: 0, g: 'Guard', n: 'Counterattack', d: 'Blocking with the shield right on time returns more damage and restores 6 health per level.', mx: 3, v: pc(.6) },
  t_muro: { c: 0, g: 'Guard', n: 'Wall of faith', d: 'Blocking costs less stamina.', mx: 3, v: n => '−' + 25 * n + ' %' },
  t_puas: { c: 0, g: 'Guard', n: 'Spiked armor', d: 'Whoever hits you takes damage.', mx: 4, v: n => 25 * n + ' damage' },
  t_aire: { c: 0, g: 'Resources', n: 'Iron lungs', d: 'More max stamina, to hit and block more.', mx: 4, v: n => '+' + 22 * n },
  t_sed: { c: 0, g: 'Resources', n: 'Blood for blood', d: 'You recover health based on the damage you deal.', mx: 3, v: pc(.02, '') },
  t_ancha: { c: 0, g: 'Attack', n: 'Long arm', d: 'Your weapons reach further.', mx: 3, v: pc(.1) },
  t_voto: { c: 0, g: 'Resources', n: 'Vow fulfilled', d: 'You recover stamina every time an enemy dies.', mx: 3, v: n => 12 * n + ' stamina' },
  t_juicio: { c: 0, g: 'Ability', n: 'Final judgment', d: 'Your Judgment ability hits harder and comes back sooner.', mx: 3, v: n => '+' + 30 * n + '% power, −' + Math.round((1 - .88 ** n) * 100) + '% cooldown' },
  // Cazador
  c_filo: { c: 1, g: 'Attack', n: 'Sharp points', d: 'More damage with all your weapons.', mx: 8, v: pc(.12) },
  c_ojo: { c: 1, g: 'Crits', n: 'Hunter\'s eye', d: 'More crit chance (double damage).', mx: 5, v: pc(.07) },
  c_letal: { c: 1, g: 'Crits', n: 'Lethal wound', d: 'Your crits deal even more damage.', mx: 4, v: pc(.3) },
  c_salva: { c: 1, g: 'Shot', n: 'Double string', d: 'You throw more projectiles at once with crossbows, knives and javelins, and more discs with the disc right click.', mx: 2, v: n => '+' + n },
  c_perf: { c: 1, g: 'Shot', n: 'Pierce', d: 'Your projectiles pierce more enemies.', mx: 2, v: n => '+' + n },
  c_veneno: { c: 1, g: 'Attack', n: 'Poisoned tip', d: 'Chance to poison: the enemy loses health for 3 seconds.', mx: 3, v: pc(.2, '') },
  c_pies: { c: -1, g: 'Rhythm', n: 'Cat feet', d: 'Dodge recharges sooner.', mx: 4, v: n => (DASH_CD * .85 ** n).toFixed(1) + ' s' },
  c_aire: { c: 1, g: 'Resources', n: 'Wolf breath', d: 'More max stamina, and it recovers 12 % faster per level.', mx: 4, v: n => '+' + 20 * n },
  c_emb: { c: 1, g: 'Dodge', n: 'Ambush', d: 'Your first attack after dodging deals more damage.', mx: 3, v: pc(.4) },
  c_vel: { c: 1, g: 'Dodge', n: 'Stride', d: 'You run faster.', mx: 5, v: pc(.06) },
  c_caza: { c: 1, g: 'Attack', n: 'Wounded prey', d: 'More damage to enemies under 40 % health.', mx: 3, v: pc(.22) },
  c_sombra: { c: 1, g: 'Ability', n: 'Child of the night', d: 'Your Shadow ability lasts longer and comes back sooner.', mx: 3, v: n => '+' + n + ' s duration, −' + Math.round((1 - .88 ** n) * 100) + '% cooldown' },
  // Hereje
  h_filo: { c: 2, g: 'Attack', n: 'Unholy power', d: 'More damage with all your spells.', mx: 8, v: pc(.12) },
  h_radio: { c: 2, g: 'Fire', n: 'Big blast', d: 'Fire and staff explosions reach further.', mx: 3, v: pc(.25) },
  h_ascua: { c: 2, g: 'Fire', n: 'Living ember', d: 'Chance to burn: the enemy loses health for 3 seconds.', mx: 4, v: pc(.2, '') },
  h_frio: { c: 2, g: 'Ice', n: 'Grave chill', d: 'Chance to leave the enemy at half speed.', mx: 4, v: pc(.18, '') },
  h_nova: { c: 2, g: 'Ice', n: 'Frost wave', d: 'Your secondary spell deals more damage and costs 3 less mana per level.', mx: 3, v: pc(.5) },
  h_doble: { c: 2, g: 'Attack', n: 'Double spell', d: 'Fire, frost and staff launch more projectiles at once.', mx: 2, v: n => '+' + n },
  h_fe: { c: 2, g: 'Resources', n: 'Mana well', d: 'More max mana, and it recovers 15 % faster per level.', mx: 5, v: n => '+' + 20 * n },
  h_cosecha: { c: 2, g: 'Resources', n: 'Harvest', d: 'You recover mana every time an enemy dies.', mx: 3, v: n => 5 * n + ' mana' },
  h_cadena: { c: 2, g: 'Lightning', n: 'Storm', d: 'Lightning jumps to more enemies.', mx: 3, v: n => 2 + n + ' jumps' },
  h_luz: { c: 2, g: 'Light', n: 'Healing hands', d: 'Your light heals more, you and your allies.', mx: 3, v: pc(.35) },
  h_meteoro: { c: 2, g: 'Ability', n: 'Sky on fire', d: 'Your Meteor ability hits harder and comes back sooner.', mx: 3, v: n => '+' + 30 * n + '% power, −' + Math.round((1 - .88 ** n) * 100) + '% cooldown' },
  // Bárbaro
  b_filo: { c: 3, g: 'Attack', n: 'Brute force', d: 'More damage with all your weapons.', mx: 8, v: pc(.12) },
  b_brutal: { c: 3, g: 'Attack', n: 'Brutal blow', d: 'The last hit of the combo deals more damage.', mx: 4, v: pc(.35) },
  b_rabia: { c: 3, g: 'Fury', n: 'Rage', d: 'The less health you have, the more damage you deal. Maximum:', mx: 4, v: pc(.22) },
  b_giro: { c: 3, g: 'Attack', n: 'Whirlwind', d: 'The last hit of the combo also damages everything around you.', mx: 3, v: n => Math.round(40 * n) + '% of the weapon' },
  b_sed: { c: 3, g: 'Fury', n: 'Feast of blood', d: 'You recover health every time an enemy dies.', mx: 4, v: n => 3 * n + ' health' },
  b_piel: { c: 3, g: 'Guard', n: 'Tanned hide', d: 'You take less damage.', mx: 4, v: n => '−' + Math.round((1 - .94 ** n) * 100) + ' %' },
  b_aire: { c: 3, g: 'Resources', n: 'Bear chest', d: 'More max stamina.', mx: 4, v: n => '+' + 22 * n },
  b_crit: { c: 3, g: 'Crits', n: 'Skullsplitter', d: 'More crit chance (double damage).', mx: 4, v: pc(.06) },
  b_salva: { c: 3, g: 'Shot', n: 'More iron', d: 'You throw more axes at once.', mx: 2, v: n => '+' + n },
  b_aturde: { c: 3, g: 'Attack', n: 'Heavy hand', d: 'Chance to stun with any hit.', mx: 3, v: pc(.1, '') },
  b_grito: { c: 3, g: 'Ability', n: 'War cry', d: 'Your Roar ability lasts longer and comes back sooner.', mx: 3, v: n => '+' + 1.5 * n + ' s duration, −' + Math.round((1 - .88 ** n) * 100) + '% cooldown' },
  // Nigromante
  n_filo: { c: 4, g: 'Attack', n: 'Forbidden knowledge', d: 'More damage with all your weapons and spells.', mx: 8, v: pc(.12) },
  n_alma: { c: 4, g: 'Attack', n: 'Choir of skulls', d: 'You throw more skulls, splinters and bone spears at once, and you can have one more cloud of bats at a time.', mx: 2, v: n => '+' + n },
  n_drena: { c: 4, g: 'Health', n: 'Hunger', d: 'Drain life and the scythe heal you more.', mx: 4, v: pc(.35) },
  n_plaga: { c: 4, g: 'Curses', n: 'Plague', d: 'Chance to rot: the enemy loses health for 3 seconds.', mx: 4, v: pc(.2, '') },
  n_tumba: { c: 4, g: 'Curses', n: 'Grave touch', d: 'Chance to leave the enemy at half speed.', mx: 4, v: pc(.18, '') },
  n_perf: { c: 4, g: 'Attack', n: 'Sharpened bone', d: 'Your projectiles pierce more enemies.', mx: 2, v: n => '+' + n },
  n_estalla: { c: 4, g: 'Curses', n: 'Unstable corpse', d: 'Chance for a nearby corpse to explode and damage the others.', mx: 3, v: pc(.2, '') },
  n_cosecha: { c: 4, g: 'Resources', n: 'Soul harvest', d: 'You recover mana every time an enemy dies.', mx: 3, v: n => 5 * n + ' mana' },
  n_fe: { c: 4, g: 'Resources', n: 'Dark pact', d: 'More max mana, and it recovers 15 % faster per level.', mx: 5, v: n => '+' + 20 * n },
  n_ojo: { c: 4, g: 'Crits', n: 'Evil eye', d: 'More crit chance (double damage).', mx: 4, v: pc(.06) },
  n_siega: { c: 4, g: 'Ability', n: 'Reaper', d: 'Your Soul harvest ability hits harder and comes back sooner.', mx: 3, v: n => '+' + 30 * n + '% power, −' + Math.round((1 - .88 ** n) * 100) + '% cooldown' },
};
const META = { vida: ['Saint\'s bone', '+10 starting health', 5, 20], filo: ['Rusty nail', '+5 % damage', 5, 25], frasco: ['Phial', '+1 flask', 2, 50], cirio: ['Paschal candle', '+1 candle at the start', 1, 120],
  urna: ['Urn of bone dust', '+5 % bones at the end of every run (up to +25 %)', 5, 150], aguante: ['Penitent\'s strap', '+10 starting stamina', 5, 20], tinta: ['Soot inkwell', '+10 starting mana (heretic and necromancer)', 5, 20],
  ojo: ['Raven\'s eye', '+2 % crit chance', 5, 30], botas: ['Pilgrim\'s sandals', '+2 % walking speed', 5, 25], diezmo: ['Tithe pouch', '+20 ash at the start of every run', 5, 30],
  caliz: ['Cracked chalice', '+5 % ash from enemies', 5, 35], libro: ['Book of hours', '+5 % experience', 5, 30], pozo: ['Water from the holy well', 'Flasks heal 5 % more of your health', 4, 30],
  rosario: ['Ash rosary', '−5 % cooldown on your ability (R)', 4, 40], pluma: ['Owl feather', '−6 % dodge cooldown', 3, 40], espinas: ['Crown of thorns', 'You deal 4 damage back every time you are hit', 5, 30],
  liebre: ['Rabbit\'s foot', '+3 % chance for loot to go up a rarity', 5, 45], vela: ['Candle of the dead', 'In a group, you lift an ally 15 % faster', 3, 30] };
const META_IC = { vida: 'hueso', filo: 'r_filo', frasco: 'frasco', cirio: 'cirio', urna: 'tumba', aguante: 's_st', tinta: 's_mp', ojo: 'c_ojo', botas: 's_vel', diezmo: 'ceniza', caliz: 'fundir', libro: 'don', pozo: 'cura', rosario: 'a0', pluma: 'dash', espinas: 't_puas', liebre: 'dado', vela: 'r_vida' };
// Controles: acción → [nombre, tecla por defecto]
const ACTIONS = { fwd: ['Forward', 'KeyW'], back: ['Back', 'KeyS'], left: ['Left', 'KeyA'], right: ['Right', 'KeyD'], fire: ['Attack', 'Mouse0'], alt: ['Shield / secondary attack', 'Mouse2'], hab: ['Ability', 'KeyR'], dash: ['Dodge', 'ShiftLeft'], jump: ['Jump', 'Space'], swap: ['Swap weapon', 'KeyQ'], flask: ['Drink flask', 'KeyF'], use: ['Use', 'KeyE'], info: ['Stats and gear', 'KeyC'], map: ['Map', 'KeyM'], c1: ['Pick card 1', 'Digit1'], c2: ['Pick card 2', 'Digit2'], c3: ['Pick card 3', 'Digit3'], reroll: ['Reroll the cards', 'KeyT'], cards: ['Hide / show the cards', 'KeyV'], pause: ['Pause', 'KeyP'] };
const ST_SPAWN = 0, ST_MOVE = 1, ST_WIND = 2, ST_REC = 3, ST_STAG = 4, ST_RUSH = 5, ST_CAST = 6, ST_SUM = 7, ST_RAIN = 8;
// La fuerza de un enemigo depende de SU nivel, que va siempre por encima del vuestro
const hpMul = l => (1 + .12 * (l - 1) + .0065 * (l - 1) ** 2) * 1.04 ** Math.max(0, l - 20), dmMul = l => (1 + .08 * (l - 1)) * 1.035 ** Math.max(0, l - 20);
const floorLv = f => 1 + Math.round((f - 1) * 1.7);
const ENDTXT = ['The King falls to his knees and, for the first time in a thousand years, closes his eyes.', 'Up above, in the abbey, the bells stop ringing on their own.', 'But the well is still open. There is always something further down.'];

// coste de aguante: el bárbaro con el Rugido activo gasta la mitad
const stC = x => x * (typeof P !== 'undefined' && P && P.cls === 3 && P.furia > 0 ? .5 : 1);
