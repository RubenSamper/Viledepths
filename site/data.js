// Contenido: enemigos, armas, dones, textos
// ai: melee, leap (salta), ranged, slam (golpe en área), pounce (cae desde arriba), bomb (estalla), support (cura), boss
const ET = [
  { k: 'esqueleto', md: 'osario', n: 'Osario', hp: 52, sp: 3.4, r: .45, dmg: 17, rng: 2, wind: .46, rec: .5, cd: .6, xp: 9, cost: 1, min: 1, ai: 'melee', arc: 1.1, bony: 1 },
  { k: 'reptante', md: 'sabueso', n: 'Sabueso de cripta', hp: 32, sp: 5, r: .5, dmg: 14, rng: 5.4, wind: .4, rec: .45, cd: 1.1, xp: 8, cost: 1, min: 1, ai: 'leap', lsp: 13, lt: .42 },
  { k: 'penitente', md: 'penitente', n: 'Penitente', hp: 42, sp: 2.5, r: .45, dmg: 17, rng: 15, wind: .7, rec: .5, cd: 1.5, xp: 12, cost: 1.6, min: 1, ai: 'ranged', pk: 'orbe', ps: 10.5, multi: 1 },
  { k: 'ahorcada', md: 'anima', n: 'Ánima', hp: 50, sp: 4.2, r: .45, dmg: 20, rng: 2, wind: .4, rec: .55, cd: .9, xp: 15, cost: 2, min: 2, ai: 'melee', arc: 1.3, blink: 1, ether: 1 },
  { k: 'verdugo', md: 'matarife', n: 'Matarife', hp: 165, sp: 2.4, r: .75, dmg: 36, rng: 2.9, wind: .85, rec: .8, cd: .9, xp: 26, cost: 3, min: 2, ai: 'slam', rad: 2.6, off: 1.8 },
  { k: 'hueco', md: 'caballero', n: 'Caballero hueco', hp: 110, sp: 3, r: .5, dmg: 26, rng: 2.3, wind: .5, rec: .55, cd: .8, xp: 22, cost: 2.5, min: 3, ai: 'melee', arc: 1.2, shield: 1, charge: 1, lsp: 12, lt: .75, bony: 1 },
  { k: 'sepulturero', md: 'desollado', n: 'El Desollado', hp: 660, sp: 3.1, r: 1, dmg: 27, rng: 4.4, wind: .85, rec: .6, cd: .8, xp: 160, boss: 1, sc: 1.85, ai: 'boss', rad: 3.3, off: 2.7, pat: [5, 7, 8, 6], lsp: 14, lt: .9, add: 0, bony: 1, lore: 'Con su piel encuadernaron el primer libro de los muertos.' },
  { k: 'novia', md: 'madre', n: 'La Madre Pálida', hp: 780, sp: 2.8, r: 1, dmg: 28, rng: 4, wind: .8, rec: .55, cd: .7, xp: 220, boss: 1, sc: 1.7, ai: 'boss', rad: 3.1, off: 2, pat: [6, 8, 7, 5], lsp: 15, lt: .7, add: 3, blink: 1, lore: 'Reza por sus hijos. Todos los que has matado lo eran.' },
  { k: 'rey', md: 'coloso', n: 'El Rey sin Vigilia', hp: 1100, sp: 3.5, r: 1, dmg: 33, rng: 4.6, wind: .72, rec: .5, cd: .6, xp: 400, boss: 1, sc: 1.9, ai: 'boss', rad: 3.5, off: 2.9, pat: [5, 8, 6, 7, 5, 8], lsp: 16, lt: .9, add: 5, bony: 1, lore: 'Juró no dormir. Arde por dentro desde entonces.' },
  { k: 'arquero', md: 'arquero', n: 'Arquero óseo', hp: 38, sp: 2.8, r: .45, dmg: 19, rng: 18, wind: .95, rec: .4, cd: 1.6, xp: 12, cost: 1.6, min: 1, ai: 'ranged', pk: 'flecha', ps: 24, bony: 1 },
  { k: 'craneo', n: 'Cráneo errante', hp: 20, sp: 5.6, r: .4, dmg: 12, rng: 6, wind: .38, rec: .4, cd: .9, xp: 6, cost: .7, min: 1, ai: 'leap', lsp: 15, lt: .4, bony: 1 },
  { k: 'hinchado', md: 'podrido', n: 'Hinchado', hp: 62, sp: 4.1, r: .6, dmg: 40, rng: 2.1, wind: .85, rec: .3, cd: .2, xp: 14, cost: 1.8, min: 2, ai: 'bomb', rad: 3.3, off: 0 },
  { k: 'campanera', md: 'sacerdotisa', n: 'Sacerdotisa', hp: 75, sp: 2.7, r: .5, dmg: 16, rng: 18, wind: 1.1, rec: .6, cd: 2.4, xp: 24, cost: 2.4, min: 3, ai: 'support', pk: 'orbe', ps: 9 },
  { k: 'sombra', md: 'sinrostro', n: 'Sin Rostro', hp: 58, sp: 5, r: .45, dmg: 28, rng: 2, wind: .42, rec: .7, cd: 1.7, xp: 20, cost: 2.3, min: 4, ai: 'melee', arc: 1.2, stealth: 1, blink: 1 },
  { k: 'gargola', md: 'bestia', n: 'Bestia', hp: 130, sp: 2.6, r: .7, dmg: 33, rng: 9, wind: .65, rec: .9, cd: 1.5, xp: 26, cost: 2.8, min: 3, ai: 'pounce', rad: 2.9, off: 0, lsp: 11, lt: .62, bony: 1 },
  { k: 'esbirro', md: 'enterrado', n: 'Enterrado', hp: 24, sp: 5.2, r: .38, dmg: 11, rng: 1.6, wind: .34, rec: .35, cd: .5, xp: 5, cost: .6, min: 1, ai: 'melee', arc: 1.2, bony: 1, sc0: .72 },
  { k: 'guerrero', md: 'saqueador', n: 'Saqueador', hp: 90, sp: 3.8, r: .5, dmg: 28, rng: 2.2, wind: .5, rec: .5, cd: .7, xp: 18, cost: 2.1, min: 2, ai: 'melee', arc: 1.3, charge: 1, lsp: 13, lt: .6, bony: 1, sc0: 1.15 },
  { k: 'nigromante', n: 'Nigromante', hp: 70, sp: 2.4, r: .45, dmg: 18, rng: 16, wind: .9, rec: .6, cd: 1.8, xp: 26, cost: 2.6, min: 2, ai: 'ranged', pk: 'alma', ps: 10, multi: 1, raise: 1, bony: 1 },
  { k: 'arbol', md: 'arbol', n: 'El Árbol de Carne', hp: 1060, sp: 0, r: 1.3, dmg: 30, rng: 5.2, wind: .9, rec: .5, cd: .7, xp: 450, boss: 1, sc: 1.9, ai: 'boss', rad: 5.4, off: 0, pat: [8, 6, 7, 8], lsp: 0, lt: .5, add: 13, lore: 'Nadie lo plantó. Creció con lo que bajaba por el pozo.' },
  { k: 'planidera', n: 'Plañidera', hp: 52, sp: 3.3, r: .45, dmg: 15, rng: 14, wind: .75, rec: .5, cd: 1.9, xp: 20, cost: 2, min: 2, ai: 'heal', pk: 'alma', ps: 10 },
  { k: 'murcielago', md: 'murcielago', n: 'Murciélago umbrío', hp: 38, sp: 4.5, r: .38, dmg: 18, rng: 6.5, wind: .52, rec: .5, cd: 1.5, xp: 11, cost: 1.4, min: 2, ai: 'pounce', rad: 1.35, off: 0, lsp: 14, lt: .58 },
];
const BOSSK = ['sepulturero', 'novia', 'rey', 'arbol'], bossOf = f => ET.findIndex(t => t.k === BOSSK[(Math.floor(f / 3) - 1) % 4]);
const ELITE = [null, { n: 'Veloz', c: 0x0a2a30 }, { n: 'Acorazado', c: 0x2a2408 }, { n: 'Volátil', c: 0x3a1004 }, { n: 'Inmortal', c: 0x2a0a30 }];
// c: clase que la usa. t: melee (cuerpo a cuerpo), shot (proyectil), ray (rayo que acierta al instante)
// st: aguante por golpe. mana: maná por disparo. slow: recarga larga, sin tanda. heavy: aturde
// sh: lleva escudo y bloquea con el botón secundario. alt: los demás hacen «giro» (vuelta completa que repele), «salto» (giro en el aire y golpe en el suelo) o «carga» (embestida).
// dual: una en cada mano. thr: estocada. wave: onda al golpear. hand: hechizo de mano y su color. col: color de la estela
const WP = {
  // Templaria
  espada: { n: 'Espada y escudo', c: 0, t: 'melee', dmg: 25, rate: .5, rng: 2.9, arc: .95, kn: 4, hd: .14, st: 12, sh: 1, col: 0xffe2a0, e: 'Equilibrada. Clic derecho: bloqueas con el escudo; si bloqueas justo a tiempo, devuelves el golpe' },
  estandarte: { n: 'Estandarte de la Vigilia', c: 0, t: 'melee', dmg: 30, rate: .72, rng: 4.3, arc: .32, kn: 5, hd: .18, st: 14, thr: 1, alt: 'plantar', altCd: 18, col: 0xffd27a, e: 'Estocada larga en línea recta' },
  lanza: { n: 'Lanza y escudo', c: 0, t: 'melee', dmg: 31, rate: .64, rng: 4.5, arc: .3, kn: 5, hd: .16, st: 13, sh: 1, thr: 1, alt: 'egida', altCd: 5, col: 0xffd070, e: 'Alcanza más lejos, en línea recta. Clic derecho: Lanza de Égida, arrojas una lanza de luz que atraviesa y aturde' },
  mandoble: { n: 'Mandoble', c: 0, t: 'melee', dmg: 56, rate: .98, rng: 3.4, arc: 1.15, kn: 9, hd: .32, heavy: 1, st: 24, alt: 'giro', col: 0x9cc0ff, e: 'Lento, barre y aturde. Clic derecho: Giro, das una vuelta completa con el mandoble que golpea y aparta a todo lo que te rodea' },
  maza: { n: 'Maza y escudo', c: 0, t: 'melee', dmg: 38, rate: .76, rng: 2.8, arc: .8, kn: 16, hd: .24, heavy: 1, st: 18, sh: 1, alt: 'escudazo', altCd: 7, col: 0xffc850, e: 'Aturde y empuja con fuerza. Clic derecho: Carga con escudo, embistes hacia delante cubierto, sin recibir daño, y al final golpeas con la maza y aturdes a lo que tengas delante' },
  martillo: { n: 'Martillo de guerra', c: 0, t: 'melee', dmg: 54, rate: 1.12, rng: 3, arc: .9, kn: 12, hd: .4, heavy: 1, st: 26, alt: 'cataclismo', altCd: 9, col: 0xffd860, e: 'Golpes lentos y muy fuertes. Clic derecho: Cataclismo, golpeas el suelo y salen tres ondas sísmicas que derriban todo a su paso' },
  // Cazador
  jabalinas: { n: 'Jabalinas', c: 1, t: 'shot', dmg: 22, rate: .5, sp: 30, pierce: 0, pr: .2, st: 10, kn: 2, snd: 'throw', lanzar: 1, alt: 'desgarrar', altCd: 8, e: 'Se clavan en el enemigo y se acumulan. Clic derecho: Desgarrar, las arrancas todas de golpe; cuantas más, más daño (8 s de recarga)' },
  ballesta: { n: 'Ballesta', c: 1, t: 'shot', dmg: 37, rate: .8, sp: 38, pierce: 1, pr: .12, st: 12, kn: 3, snd: 'shoot', alt: 'cargado', chgT: .9, chgM: 2.4, e: 'Equilibrada: dispara a buen ritmo y el virote atraviesa. Clic derecho: mantén para cargar un disparo demoledor' },
  dagas: { n: 'Dagas dobles', c: 1, t: 'melee', dmg: 13, rate: .23, rng: 2.4, arc: .85, kn: 1, hd: .07, crit: .12, st: 6, dual: 1, alt: 'carga', snd: 'knife', col: 0x8affb0, e: 'Las más rápidas, con muchos críticos' },
  hoz: { n: 'Hoz', c: 1, t: 'melee', dmg: 21, rate: .38, rng: 2.7, arc: 1.15, kn: 2, hd: .11, crit: .06, st: 9, bleed: .3, alt: 'giro', snd: 'knife', col: 0xa0ffc0, e: 'Corta en abanico y hace sangrar' },
  disco: { n: 'Disco segador', c: 1, t: 'disco', dmg: 24, rate: .3, st: 9, pr: .3, kn: 3, snd: 'throw', alt: 'rebote', altCd: 5, col: 0xc8e8ff, e: 'Va y vuelve a tu mano. Clic derecho: Disco rebotador, rebota entre 3 enemigos y vuelve; con Doble cuerda lanzas un disco más por nivel' },
  cuchillos: { n: 'Cuchillos arrojadizos', c: 1, t: 'shot', dmg: 22, rate: .42, sp: 31, pierce: 0, pr: .12, st: 9, snd: 'throw', alt: 'abanico', fanN: 2, fanS: .07, fanD: 1, fanCd: 1.2, e: 'Uno rápido tras otro' },
  // Hereje: la magia sale de las manos
  vacio: { n: 'Orbe del vacío', c: 2, t: 'vacio', dmg: 40, rate: 1.1, mana: 12, hand: 0x9a40ff, snd: 'dark', e: 'Atrae a los enemigos e implosiona' },
  fuego: { n: 'Fuego', c: 2, t: 'shot', dmg: 25, rate: .58, sp: 22, splash: 1.9, mana: 7, pr: .28, hand: 0xff2206, bleed: .35, snd: 'fire', e: 'Bola de fuego que estalla al chocar y daña a todos los que pilla alrededor. A veces los deja ardiendo unos segundos. Clic derecho: Llamarada, un cono de fuego que quema (26 de maná)' },
  hielo: { n: 'Escarcha', c: 2, t: 'shot', dmg: 19, rate: .46, sp: 24, pierce: 2, mana: 5, pr: .3, ice: 1, hand: 0x9fe8ff, kn: 1, snd: 'ice', e: 'Carámbano rápido que atraviesa hasta 3 enemigos en fila y los deja más lentos un rato. Clic derecho: Ventisca, congela y aturde a tu alrededor (28 de maná)' },
  geoda: { n: 'Núcleo pétreo', c: 2, t: 'shot', dmg: 24, rate: .62, fastMax: 1.6, sp: 18, mana: 6, pr: .28, kn: 14, snd: 'rock', lanzar: true, alt: 'canalroca', altCd: 15, e: 'Lanza rocas compactas que golpean y empujan a los enemigos. Clic derecho: te envuelve en rocas durante 1,2 s y regenera maná; después te protege durante 10 s mientras las piedras se desvanecen. Al terminar la canalización, una onda daña y aparta a los enemigos cercanos. Recarga: 15 s (22 de maná)' },
  rayo: { n: 'Electricidad', c: 2, t: 'ray', dmg: 17, rate: .44, rng: 17, mana: 6, chain: 2, hand: 0x2f7bff, snd: 'zap', e: 'Rayo instantáneo: si apuntas cerca, acierta seguro. Después salta a 2 enemigos cercanos con menos daño. Clic derecho: Tormenta, un rayo que salta entre 5 enemigos (30 de maná)' },
  luz: { n: 'Luz sanadora', c: 2, t: 'shot', dmg: 0, rate: .42, sp: 15, pr: .35, mana: 4.7, heal: 1, hand: 0x3dff6a, snd: 'heal', e: 'Lanza orbes de luz que buscan al compañero al que apuntas y le curan un 5 % de vida cada uno. Giran despacio: si apuntas mal o se mueve rápido, fallan. No hacen daño. Con el botón secundario te curas tú un cuarto de la vida' },
  baculo: { n: 'Báculo arcano', c: 2, t: 'shot', dmg: 46, rate: 1.05, sp: 18, splash: 2.9, mana: 13, pr: .34, slow: 1, snd: 'arcane', e: 'Orbe lento con una explosión enorme. El mejor contra grupos, pero gasta mucho maná. Clic derecho: Parpadeo, te teletransportas hacia delante y estallas al llegar (22 de maná)' },
  // Bárbaro
  hachas: { n: 'Hachas gemelas', c: 3, t: 'melee', dmg: 20, rate: .36, rng: 2.6, arc: 1, kn: 3, hd: .11, st: 9, dual: 1, alt: 'doble', altCd: 6, col: 0xffc080, e: 'Una en cada mano, sin descanso. Clic derecho: Golpe doble, descargas las dos hachas a la vez sobre lo que tienes delante, con mucho daño, y lo aturdes' },
  ancla: { n: 'Ancla con cadena', c: 3, t: 'melee', dmg: 58, rate: 1.15, rng: 3.5, arc: 1.2, kn: 12, hd: .38, heavy: 1, st: 24, alt: 'garfio', altCd: 5, col: 0x9fb8d8, e: 'Barrido pesado que empuja. Clic derecho: mantén para cargar el ancla y suelta para lanzarla; cuanto más la cargues, más lejos llega (hasta 20 m). Si da a un enemigo, la cadena te lleva hasta él y caes con un golpe que aturde' },
  hachon: { n: 'Hacha de dos manos', c: 3, t: 'melee', dmg: 63, rate: 1.06, rng: 3.4, arc: 1.35, kn: 10, hd: .35, heavy: 1, st: 25, alt: 'diezmar', altCd: 7, col: 0xffa070, e: 'Barre todo lo que tiene delante. Clic derecho: Diezmar, giro amplio: el filo de fuera hace mucho más daño, sangra y te cura' },
  alfanje: { n: 'Espada ancha', c: 3, t: 'melee', dmg: 27, rate: .47, rng: 2.9, arc: 1.15, kn: 4, hd: .14, st: 11, bleed: .2, alt: 'torbellino', altCd: 6, col: 0xffd0a0, e: 'Tajos amplios que hacen sangrar. Clic derecho: Tajo giratorio, atraviesas a los enemigos girando y sangran' },
  garrote: { n: 'Garrote de hueso', c: 3, t: 'melee', dmg: 46, rate: .86, rng: 2.9, arc: .85, kn: 17, hd: .29, heavy: 1, st: 19, alt: 'batazo', altCd: 6, col: 0xfff0c8, e: 'Aturde y manda a volar' },
  arrojadiza: { n: 'Hachas arrojadizas', c: 3, t: 'shot', dmg: 34, rate: .76, sp: 26, pierce: 1, pr: .26, st: 14, kn: 6, snd: 'throw', alt: 'abanico', fanN: 2, fanS: .12, fanD: 1, fanCd: 2.2, lanzar: 1, e: 'Giran y atraviesan' },
  // Nigromante
  guadana: { n: 'Guadaña', c: 4, t: 'melee', dmg: 36, rate: .8, rng: 3.4, arc: 1.5, kn: 3, hd: .36, st: 16, leech: .035, alt: 'salto', col: 0x9a8fb0, e: 'Siega en círculo y roba vida' },
  grimorio: { n: 'Grimorio', c: 4, t: 'shot', dmg: 12, rate: 1, sp: 26, n5: 6, mana: 11, spread: .13, pr: .12, slow: 1, snd: 'bone', e: 'Seis astillas de hueso en abanico, como una escopeta. Muy fuerte de cerca y flojo de lejos. Clic derecho: Égida de huesos, recibes un 40 % menos de daño 4 s (30 de maná)' },
  calaveras: { n: 'Calaveras', c: 4, t: 'shot', dmg: 30, rate: .64, sp: 14, mana: 8, pr: .3, hom: 1, hand: 0x7dff5a, snd: 'dark', e: 'Calaveras lentas que giran solas hacia el enemigo más cercano. Casi no fallan. Clic derecho: Enjambre, 8 calaveras en todas direcciones (30 de maná)' },
  drenar: { n: 'Drenar vida', c: 4, t: 'ray', dmg: 6.6, rate: .2, rng: 10, mana: 2.6, drain: .13, cont: 1, slow: 1, hand: 0xb03cff, snd: 'drain', e: 'Mantén pulsado: haz continuo de corto alcance que daña y te devuelve parte en vida. Clic derecho: Sifón, un drenaje fuerte que te cura la mitad (24 de maná)' },
  colonia: { n: 'Bastón de murciélagos', c: 4, t: 'summon', dmg: 7, rate: 1.1, mana: 20, slow: 1, snd: 'bone', e: 'Hasta 2 nubes de murciélagos que muerden por ti 12 s' },
  hueso: { n: 'Cayado de tumba', c: 4, t: 'tumba', dmg: 34, rate: .62, rng: 16, mana: 9, alt: 'muro', altCd: 8, snd: 'bone', e: 'Tierra baldía: marcas un punto del suelo y, tras un instante, la tierra estalla; si solo pilla a un enemigo, hace casi el doble. Clic derecho: Muro de huesos, frena a los enemigos que lo cruzan y los deja expuestos (26 de maná)' },
};
// armas de versiones anteriores que cambiaron de nombre o de clase
const oldW = (b, c) => b === 'cetro' ? 'hielo' : c === 2 && b === 'grimorio' ? 'rayo' : b;
const CURSE_HP = .82, CURSE_DM = .87; // por cada resurrección, hasta 3
const ALT_CD = 3.2, ALT_ST = 36, COMBO_PAUSE = .6, DASH_CD = 2.4;
const AFX = { fuego: { n: 'de ascuas', d: 'quema' }, hielo: { n: 'de escarcha', d: 'ralentiza' }, sangre: { n: 'sedienta de sangre', d: 'roba un 4 % de vida' }, filo: { n: 'cruel', d: '+12 % de crítico' }, prisa: { n: 'veloz', d: '+15 % de velocidad de ataque' } };
// el hereje y el nigromante gastan más maná por hechizo
for (const b in WP) if (WP[b].mana && (WP[b].c === 2 || WP[b].c === 4)) WP[b].mana = Math.round(WP[b].mana * 1.5 * 10) / 10;
// todo cuesta algo más: ataques un 35 % más de maná y de aguante
for (const b in WP) { if (WP[b].mana) WP[b].mana = Math.round(WP[b].mana * 1.35 * 10) / 10; if (WP[b].st) WP[b].st = Math.round(WP[b].st * 1.35); }
const RAR = [{ n: 'común', c: '#cfc6b2', m: 1 }, { n: 'raro', c: '#7fb3d9', m: 1.2 }, { n: 'maldito', c: '#c98adf', m: 1.45 }, { n: 'legendario', c: '#f0b04a', m: 1.8 }];
const CLS = [
  { n: 'Templaria', d: 'Cuerpo a cuerpo. Embiste, aturde y se protege con la luz.', hp: 125, st: 110, mp: 50, nomp: 1, sp: 6, w: ['espada', 'mandoble'], col: '#f0c860', ab: { n: 'Juicio', cd: 16, c: 0xffe08a, d: 'Golpe de luz que aturde alrededor. Te cura un 10 % y te protege 5 segundos.' } },
  { n: 'Cazador', d: 'Rápido y crítico, de lejos o con dagas. Frágil.', hp: 98, st: 125, mp: 60, nomp: 1, sp: 6.7, w: ['ballesta', 'dagas'], col: '#7fd88a', ab: { n: 'Sombra', cd: 16, c: 0x6affa0, d: 'Durante 4 segundos los enemigos te pierden de vista, corres mucho más y todos tus golpes son críticos.' } },
  { n: 'Hereje', d: 'Fuego, escarcha, rayos y luz que cura, con las manos.', hp: 92, st: 95, mp: 110, sp: 6.1, w: ['fuego', 'luz'], col: '#ff7a6a', ab: { n: 'Meteoro', cd: 15, c: 0xff5a1a, d: 'Cae fuego del cielo donde apuntas.' } },
  { n: 'Bárbaro', d: 'Furia y sangre: cada golpe le da furia (más velocidad y robo de vida). Cuanto más le duele, más pega.', hp: 138, st: 120, mp: 40, nomp: 1, sp: 6.3, w: ['hachas', 'arrojadiza'], col: '#ffa050', ab: { n: 'Rugido', cd: 18, c: 0xff7a30, d: 'Aturde alrededor. Durante 7 segundos pegas más fuerte y más rápido, te duele menos y gastas la mitad de aguante.' } },
  { n: 'Nigromante', d: 'Calaveras, hueso y vida robada al enemigo.', hp: 92, st: 100, mp: 105, sp: 6.1, w: ['calaveras', 'guadana'], col: '#c08aff', ab: { n: 'Siega de almas', cd: 16, c: 0xa050ff, d: 'Arranca el alma a los enemigos cercanos. Te cura por cada uno.' } },
];
// Dones. c: clase (-1 = todas). g: grupo. mx: veces que se puede coger. v(n): valor con n niveles, para enseñar «ahora → después»
const pc = (k, s = '+') => n => s + Math.round(k * n * 100) + ' %';
const BOONS = {
  suerte: { c: -1, g: 'Suerte', n: 'Suerte', d: 'Mejores rarezas en cofres, mercader y equipo, más crítico, más ceniza y más cirios de los jefes.', mx: 5, v: n => '+' + 2 * n + ' % de crítico, +' + 10 * n + ' % de ceniza y mejores rarezas' },
  rebotar: { c: -1, g: 'Disparo', n: 'Rebote', d: 'Tus proyectiles, al golpear, saltan al enemigo más cercano con un 75 % del daño.', mx: 3, v: n => n + (n > 1 ? ' rebotes' : ' rebote') },
  filo: { c: -1, g: 'Ataque', n: 'Filo largo', d: 'Tus golpes cuerpo a cuerpo llegan más lejos y barren más ancho.', mx: 3, v: n => '+' + 12 * n + ' % de alcance y +' + 15 * n + ' % de amplitud' },
  desangrar: { c: -1, g: 'Ataque', n: 'Desangrar', d: 'Tus golpes cuerpo a cuerpo hacen sangrar: el enemigo pierde vida poco a poco durante 4 segundos. Con dagas y hoz, el doble.', mx: 3, v: n => 'Sangra un ' + 30 * n + ' % del golpe' },
  vigor: { c: -1, g: 'Defensa', n: 'Vida', d: 'Más vida máxima. Te cura al cogerlo.', mx: 8, v: n => '+' + 20 * n },
  egida: { c: -1, g: 'Defensa', n: 'Armadura', d: 'Recibes menos daño de todo.', mx: 5, v: n => '−' + Math.round((1 - .93 ** n) * 100) + ' %' },
  ritmo: { c: -1, g: 'Ritmo', n: 'Furia', d: 'Atacas más rápido y descansas menos entre tandas.', mx: 5, v: n => '+' + 8 * n + ' % de velocidad, ' + (COMBO_PAUSE * .78 ** n).toFixed(2).replace('.', ',') + ' s de pausa' },
  tanda: { c: -1, g: 'Ritmo', n: 'Tanda larga', d: 'Das más golpes seguidos antes de la pausa. El último sigue pegando más.', mx: 3, v: n => 3 + n + ' golpes' },
  doble: { c: -1, g: 'Ritmo', n: 'Esquiva doble', d: 'Guardas más esquivas para usarlas seguidas.', mx: 2, v: n => 1 + n + (n ? ' esquivas' : ' esquiva') },
  alma: { c: -1, g: 'Defensa', n: 'Última vela', d: 'Una vez por planta, un golpe mortal te deja con el 40 % de vida.', mx: 1, v: n => n ? 'Activa' : 'No la tienes' },
  // Templaria
  t_filo: { c: 0, g: 'Ataque', n: 'Acero bendito', d: 'Más daño con todas tus armas.', mx: 8, v: pc(.12) },
  t_remate: { c: 0, g: 'Ataque', n: 'Golpe final', d: 'El último golpe de la tanda hace más daño.', mx: 4, v: pc(.35) },
  t_onda: { c: 0, g: 'Ataque', n: 'Onda de acero', d: 'El último golpe de la tanda lanza una onda que atraviesa enemigos. Daño de la onda:', mx: 3, v: n => Math.round(40 * n) + ' % del arma' },
  t_parry: { c: 0, g: 'Guardia', n: 'Contragolpe', d: 'Al bloquear con el escudo justo a tiempo, devuelves más daño y recuperas 6 de vida por nivel.', mx: 3, v: pc(.6) },
  t_muro: { c: 0, g: 'Guardia', n: 'Muro de fe', d: 'Bloquear gasta menos aguante.', mx: 3, v: n => '−' + 25 * n + ' %' },
  t_puas: { c: 0, g: 'Guardia', n: 'Armadura de púas', d: 'Quien te golpea recibe daño.', mx: 4, v: n => 25 * n + ' de daño' },
  t_aire: { c: 0, g: 'Recursos', n: 'Pulmones de hierro', d: 'Más aguante máximo, para golpear y bloquear más.', mx: 4, v: n => '+' + 22 * n },
  t_sed: { c: 0, g: 'Recursos', n: 'Sangre por sangre', d: 'Recuperas vida según el daño que haces.', mx: 3, v: pc(.02, '') },
  t_ancha: { c: 0, g: 'Ataque', n: 'Brazo largo', d: 'Tus armas llegan más lejos.', mx: 3, v: pc(.1) },
  t_voto: { c: 0, g: 'Recursos', n: 'Voto cumplido', d: 'Recuperas aguante cada vez que muere un enemigo.', mx: 3, v: n => 12 * n + ' de aguante' },
  t_juicio: { c: 0, g: 'Habilidad', n: 'Juicio final', d: 'Tu habilidad Juicio pega más y vuelve antes.', mx: 3, v: n => '+' + 30 * n + ' % de potencia, −' + Math.round((1 - .88 ** n) * 100) + ' % de recarga' },
  // Cazador
  c_filo: { c: 1, g: 'Ataque', n: 'Puntas afiladas', d: 'Más daño con todas tus armas.', mx: 8, v: pc(.12) },
  c_ojo: { c: 1, g: 'Críticos', n: 'Ojo de cazador', d: 'Más probabilidad de crítico (daño doble).', mx: 5, v: pc(.07) },
  c_letal: { c: 1, g: 'Críticos', n: 'Herida letal', d: 'Tus críticos hacen todavía más daño.', mx: 4, v: pc(.3) },
  c_salva: { c: 1, g: 'Disparo', n: 'Doble cuerda', d: 'Lanzas más proyectiles a la vez con ballestas, cuchillos y jabalinas, y más discos con el clic derecho del disco.', mx: 2, v: n => '+' + n },
  c_perf: { c: 1, g: 'Disparo', n: 'Atravesar', d: 'Tus proyectiles atraviesan a más enemigos.', mx: 2, v: n => '+' + n },
  c_veneno: { c: 1, g: 'Ataque', n: 'Punta envenenada', d: 'Probabilidad de envenenar: el enemigo pierde vida 3 segundos.', mx: 3, v: pc(.2, '') },
  c_pies: { c: -1, g: 'Ritmo', n: 'Pies de gato', d: 'La esquiva se recarga antes.', mx: 4, v: n => (DASH_CD * .85 ** n).toFixed(1).replace('.', ',') + ' s' },
  c_aire: { c: 1, g: 'Recursos', n: 'Aliento de lobo', d: 'Más aguante máximo, y se recupera un 12 % más rápido por nivel.', mx: 4, v: n => '+' + 20 * n },
  c_emb: { c: 1, g: 'Esquiva', n: 'Emboscada', d: 'Tu primer ataque tras esquivar hace más daño.', mx: 3, v: pc(.4) },
  c_vel: { c: 1, g: 'Esquiva', n: 'Zancada', d: 'Corres más rápido.', mx: 5, v: pc(.06) },
  c_caza: { c: 1, g: 'Ataque', n: 'Presa herida', d: 'Más daño a enemigos con menos del 40 % de vida.', mx: 3, v: pc(.22) },
  c_sombra: { c: 1, g: 'Habilidad', n: 'Hijo de la noche', d: 'Tu habilidad Sombra dura más y vuelve antes.', mx: 3, v: n => '+' + n + ' s de duración, −' + Math.round((1 - .88 ** n) * 100) + ' % de recarga' },
  // Hereje
  h_filo: { c: 2, g: 'Ataque', n: 'Poder profano', d: 'Más daño con todos tus hechizos.', mx: 8, v: pc(.12) },
  h_radio: { c: 2, g: 'Fuego', n: 'Gran estallido', d: 'Las explosiones del fuego y del báculo alcanzan más lejos.', mx: 3, v: pc(.25) },
  h_ascua: { c: 2, g: 'Fuego', n: 'Ascua viva', d: 'Probabilidad de quemar: el enemigo pierde vida 3 segundos.', mx: 4, v: pc(.2, '') },
  h_frio: { c: 2, g: 'Hielo', n: 'Frío de tumba', d: 'Probabilidad de dejar al enemigo a media velocidad.', mx: 4, v: pc(.18, '') },
  h_nova: { c: 2, g: 'Hielo', n: 'Onda de escarcha', d: 'Tu hechizo secundario hace más daño y cuesta 3 de maná menos por nivel.', mx: 3, v: pc(.5) },
  h_doble: { c: 2, g: 'Ataque', n: 'Conjuro doble', d: 'Fuego, escarcha y báculo lanzan más proyectiles a la vez.', mx: 2, v: n => '+' + n },
  h_fe: { c: 2, g: 'Recursos', n: 'Pozo de maná', d: 'Más maná máximo, y se recupera un 15 % más rápido por nivel.', mx: 5, v: n => '+' + 20 * n },
  h_cosecha: { c: 2, g: 'Recursos', n: 'Cosecha', d: 'Recuperas maná cada vez que muere un enemigo.', mx: 3, v: n => 5 * n + ' de maná' },
  h_cadena: { c: 2, g: 'Rayo', n: 'Tormenta', d: 'La electricidad salta a más enemigos.', mx: 3, v: n => 2 + n + ' saltos' },
  h_luz: { c: 2, g: 'Luz', n: 'Manos sanadoras', d: 'Tu luz cura más, a ti y a tus compañeros.', mx: 3, v: pc(.35) },
  h_meteoro: { c: 2, g: 'Habilidad', n: 'Cielo en llamas', d: 'Tu habilidad Meteoro pega más y vuelve antes.', mx: 3, v: n => '+' + 30 * n + ' % de potencia, −' + Math.round((1 - .88 ** n) * 100) + ' % de recarga' },
  // Bárbaro
  b_filo: { c: 3, g: 'Ataque', n: 'Fuerza bruta', d: 'Más daño con todas tus armas.', mx: 8, v: pc(.12) },
  b_brutal: { c: 3, g: 'Ataque', n: 'Golpe brutal', d: 'El último golpe de la tanda hace más daño.', mx: 4, v: pc(.35) },
  b_rabia: { c: 3, g: 'Furia', n: 'Rabia', d: 'Cuanta menos vida tienes, más daño haces. Máximo:', mx: 4, v: pc(.22) },
  b_giro: { c: 3, g: 'Ataque', n: 'Torbellino', d: 'El último golpe de la tanda también daña a todo lo que te rodea.', mx: 3, v: n => Math.round(40 * n) + ' % del arma' },
  b_sed: { c: 3, g: 'Furia', n: 'Festín de sangre', d: 'Recuperas vida cada vez que muere un enemigo.', mx: 4, v: n => 3 * n + ' de vida' },
  b_piel: { c: 3, g: 'Guardia', n: 'Piel curtida', d: 'Recibes menos daño.', mx: 4, v: n => '−' + Math.round((1 - .94 ** n) * 100) + ' %' },
  b_aire: { c: 3, g: 'Recursos', n: 'Pecho de oso', d: 'Más aguante máximo.', mx: 4, v: n => '+' + 22 * n },
  b_crit: { c: 3, g: 'Críticos', n: 'Partecráneos', d: 'Más probabilidad de crítico (daño doble).', mx: 4, v: pc(.06) },
  b_salva: { c: 3, g: 'Disparo', n: 'Más hierro', d: 'Lanzas más hachas arrojadizas a la vez.', mx: 2, v: n => '+' + n },
  b_aturde: { c: 3, g: 'Ataque', n: 'Mano pesada', d: 'Probabilidad de aturdir con cualquier golpe.', mx: 3, v: pc(.1, '') },
  b_grito: { c: 3, g: 'Habilidad', n: 'Grito de guerra', d: 'Tu habilidad Rugido dura más y vuelve antes.', mx: 3, v: n => '+' + 1.5 * n + ' s de duración, −' + Math.round((1 - .88 ** n) * 100) + ' % de recarga' },
  // Nigromante
  n_filo: { c: 4, g: 'Ataque', n: 'Saber prohibido', d: 'Más daño con todas tus armas y hechizos.', mx: 8, v: pc(.12) },
  n_alma: { c: 4, g: 'Ataque', n: 'Coro de calaveras', d: 'Lanzas más calaveras, astillas y lanzas de hueso a la vez, y puedes tener una nube de murciélagos más a la vez.', mx: 2, v: n => '+' + n },
  n_drena: { c: 4, g: 'Vida', n: 'Hambre', d: 'Drenar vida y la guadaña te curan más.', mx: 4, v: pc(.35) },
  n_plaga: { c: 4, g: 'Maldiciones', n: 'Plaga', d: 'Probabilidad de pudrir: el enemigo pierde vida 3 segundos.', mx: 4, v: pc(.2, '') },
  n_tumba: { c: 4, g: 'Maldiciones', n: 'Toque de tumba', d: 'Probabilidad de dejar al enemigo a media velocidad.', mx: 4, v: pc(.18, '') },
  n_perf: { c: 4, g: 'Ataque', n: 'Hueso afilado', d: 'Tus proyectiles atraviesan a más enemigos.', mx: 2, v: n => '+' + n },
  n_estalla: { c: 4, g: 'Maldiciones', n: 'Cadáver inestable', d: 'Probabilidad de que un muerto cercano estalle y dañe a los demás.', mx: 3, v: pc(.2, '') },
  n_cosecha: { c: 4, g: 'Recursos', n: 'Cosecha de almas', d: 'Recuperas maná cada vez que muere un enemigo.', mx: 3, v: n => 5 * n + ' de maná' },
  n_fe: { c: 4, g: 'Recursos', n: 'Pacto oscuro', d: 'Más maná máximo, y se recupera un 15 % más rápido por nivel.', mx: 5, v: n => '+' + 20 * n },
  n_ojo: { c: 4, g: 'Críticos', n: 'Mal de ojo', d: 'Más probabilidad de crítico (daño doble).', mx: 4, v: pc(.06) },
  n_siega: { c: 4, g: 'Habilidad', n: 'Segador', d: 'Tu habilidad Siega de almas pega más y vuelve antes.', mx: 3, v: n => '+' + 30 * n + ' % de potencia, −' + Math.round((1 - .88 ** n) * 100) + ' % de recarga' },
};
const META = { vida: ['Hueso de santa', '+10 de vida inicial', 5, 20], filo: ['Clavo oxidado', '+5 % de daño', 5, 25], frasco: ['Ampolla', '+1 frasco', 2, 50], cirio: ['Cirio pascual', '+1 cirio al empezar', 1, 120],
  urna: ['Urna de polvo de hueso', '+5 % de huesos al acabar cada partida (hasta +25 %)', 5, 150], aguante: ['Correa del penitente', '+10 de aguante inicial', 5, 20], tinta: ['Tintero de hollín', '+10 de maná inicial (hereje y nigromante)', 5, 20],
  ojo: ['Ojo de cuervo', '+2 % de probabilidad de crítico', 5, 30], botas: ['Sandalias del peregrino', '+2 % de velocidad al andar', 5, 25], diezmo: ['Bolsa del diezmo', '+20 de ceniza al empezar cada partida', 5, 30],
  caliz: ['Cáliz agrietado', '+5 % de ceniza de los enemigos', 5, 35], libro: ['Libro de horas', '+5 % de experiencia', 5, 30], pozo: ['Agua del pozo santo', 'Los frascos curan un 5 % más de tu vida', 4, 30],
  rosario: ['Rosario de ceniza', '−5 % de recarga de tu habilidad (R)', 4, 40], pluma: ['Pluma de lechuza', '−6 % de recarga de la esquiva', 3, 40], espinas: ['Corona de espinas', 'Devuelves 4 de daño cada vez que te golpean', 5, 30],
  liebre: ['Pata de liebre', '+3 % de que el botín suba de rareza', 5, 45], vela: ['Vela de difuntos', 'En grupo, levantas a un compañero un 15 % más rápido', 3, 30] };
const META_IC = { vida: 'hueso', filo: 'r_filo', frasco: 'frasco', cirio: 'cirio', urna: 'tumba', aguante: 's_st', tinta: 's_mp', ojo: 'c_ojo', botas: 's_vel', diezmo: 'ceniza', caliz: 'fundir', libro: 'don', pozo: 'cura', rosario: 'a0', pluma: 'dash', espinas: 't_puas', liebre: 'dado', vela: 'r_vida' };
// Controles: acción → [nombre, tecla por defecto]
const ACTIONS = { fwd: ['Avanzar', 'KeyW'], back: ['Retroceder', 'KeyS'], left: ['Izquierda', 'KeyA'], right: ['Derecha', 'KeyD'], fire: ['Atacar', 'Mouse0'], alt: ['Escudo / ataque secundario', 'Mouse2'], hab: ['Habilidad', 'KeyR'], dash: ['Esquivar', 'ShiftLeft'], jump: ['Saltar', 'Space'], swap: ['Cambiar de arma', 'KeyQ'], flask: ['Beber frasco', 'KeyF'], use: ['Usar', 'KeyE'], info: ['Estadísticas y equipo', 'KeyC'], map: ['Mapa', 'KeyM'], c1: ['Elegir carta 1', 'Digit1'], c2: ['Elegir carta 2', 'Digit2'], c3: ['Elegir carta 3', 'Digit3'], reroll: ['Cambiar las cartas', 'KeyT'], cards: ['Ocultar / ver las cartas', 'KeyV'], pause: ['Pausa', 'KeyP'] };
const ST_SPAWN = 0, ST_MOVE = 1, ST_WIND = 2, ST_REC = 3, ST_STAG = 4, ST_RUSH = 5, ST_CAST = 6, ST_SUM = 7, ST_RAIN = 8;
// La fuerza de un enemigo depende de SU nivel, que va siempre por encima del vuestro
const hpMul = l => (1 + .12 * (l - 1) + .0065 * (l - 1) ** 2) * 1.04 ** Math.max(0, l - 20), dmMul = l => (1 + .08 * (l - 1)) * 1.035 ** Math.max(0, l - 20);
const floorLv = f => 1 + Math.round((f - 1) * 1.7);
const ENDTXT = ['El Rey cae de rodillas y, por primera vez en mil años, cierra los ojos.', 'Arriba, en la abadía, las campanas dejan de tocar solas.', 'Pero el pozo sigue abierto. Siempre hay algo más abajo.'];

// coste de aguante: el bárbaro con el Rugido activo gasta la mitad
const stC = x => x * (typeof P !== 'undefined' && P && P.cls === 3 && P.furia > 0 ? .5 : 1);
