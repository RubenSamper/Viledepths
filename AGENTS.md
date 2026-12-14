# AGENTS.md — Viledepths

Juego 3D en primera persona (three.js r160), JavaScript sin compilar, app de escritorio con Electron. Textos y comentarios del código en español.

## Reglas antes de tocar nada
- **No leas archivos enteros.** `site/game.js` pesa 160 KB y algunas líneas tienen miles de caracteres. Busca la función con `grep -n "^function nombre(" site/game.js` y lee solo esa línea o ese tramo.
- **No abras nunca** `site/three.min.js`, `models.js`, `arms.js`, `rigs.js`, `monsters.js`, `icons.js`, `fxtex.js`, `sounds.js` ni `sounds2.js`. Son datos empaquetados (modelos, iconos, sonidos), no lógica.
- Todos los scripts son globales y se cargan en orden desde `site/index.html`, en la lista `var F="..."` del cargador. Un archivo nuevo hay que añadirlo ahí.
- **Para cambiar una función sin editar su archivo**, se envuelve:
  `{ const f0 = fn; fn = function (...a) { const r = f0.apply(this, a); /* extra */ return r; }; }`
  Solo vale para `function`. Las `const` (ET, WP, BIOMES, biomeOf…) no se pueden reasignar: edita el archivo original.
- **No toques** `package.json` ni `package-lock.json`.
- Publicar: `git add .`, `git commit -m "..."`, `npm run publicar`.
- **Idioma:** después de cambiar textos en español, ejecuta `node i18n/generar.js`. Ver «Español e inglés».

## Mapa del proyecto

### Armas
- **Estadísticas y textos:** `site/data.js` → `const WP`. Campos: `t` (melee/shot/spell), `dmg`, `st` (aguante), `mana`, `alt` (clic derecho), `altCd`, `e` (descripción).
  - Rarezas: `const RAR`. Afijos: `const AFX`.
  - Daño final: `wDmg()` en `game.js`.
- **Clic izquierdo:**
  - `site/game.js` → `attack()`; cuerpo a cuerpo y disparos dentro de `tickPlayer()`; `shoot()`.
  - Hechizos: `site/magia.js` → `rayAtk()`, `site/hechizos.js`.
- **Clic derecho:**
  - Reparto en `site/magia.js` → `altAtk()`, y en `site/clases.js` → `const ALTS`.
  - Funciones `*Alt`: `site/clases.js` (embAlt, cargaAlt, egidaAlt, cataAlt, dobleAlt, desgAlt, muroAlt…) y `site/armas_nuevas.js` (discAlt, hookAlt, quakeAlt, batAlt).
  - Ancla cargable: `site/ancla.js`. Ballesta cargada: `tickAim()` en `magia.js`.
  - Textos de ayuda del clic derecho: `const ALTD` en `game.js` y `Object.assign(ALTD, …)` en `clases.js` y `armas_nuevas.js`.
- **Animaciones (manos en primera persona):** `site/manos.js`.
  - `HOLD` (pose y animaciones por arma) y generadores `chop`, `cuts`, `thrust`, `toss`.
  - `initVM()` monta las manos; `poseVM()` las mueve cada fotograma. `RAWM` dice qué modelo usa cada arma.
- **Efectos:**
  - Estelas de golpe: `VM.sl` en `poseVM()`; estelas que siguen al arma en `site/estelas.js`.
  - Impactos: `weaponHitFx` en `clases.js`. Partículas: `site/efectos.js` (`fx`, `fxSlam`, `fxHit`) y `part`/`burst` en `site/gfx.js`.
- **Modelo 3D en el mundo:** `site/gfx.js` → `WMODEL`, `weaponGeo()`.

### Clases y habilidades
- **Datos:** `site/data.js` → `const CLS`. Cada clase tiene `ab` (habilidad: `n`, `d`, `cd`), armas iniciales y `nomp` (sin maná).
- **Lanzar la habilidad (tecla R):** `site/magia.js` → `doAbility()`.
- **Pasivas y mecánicas de clase:** `site/clases.js` (furia del bárbaro `rageGain`, jabalinas, muros de hueso).
- **Dones:** `const BOONS` en `data.js`; `boonPool()` y `BNEED` en `game.js` (qué dones salen según el arma); `site/dones.js`.
- **Reliquias:** `META` en `data.js`; efectos en `site/reliquias.js`.
- **Aspecto (piel y ropa):** `site/aspecto.js`.

### Enemigos
- **Datos:** `site/data.js` → `const ET`. Campos: `hp`, `sp`, `dmg`, `rng`, `wind`, `cd`, `ai`, `boss`, `min` (planta mínima), `cost`. Élites: `const ELITE`.
- **Creación y estados (en `game.js`):**
  - `mkEnemy()` los crea; `setSt()` y `onSt()` cambian su estado (ST_SPAWN, ST_MOVE, ST_WIND, ST_REC…).
  - `tickEnemy()` los anima en todas las pantallas; `onDead()` y `kill()` gestionan la muerte.
- **IA (solo la ejecuta el anfitrión):**
  - `game.js` → `ai()` decide atacar y moverse; `navTo()` y `seeLine()` buscan camino.
  - `site/ia.js`: `iaPrep()` reparte huecos para rodear y turnos; `healAI()` es la Plañidera.
  - `site/caos.js`: agresividad (`AGR`) y ataques en área (`caosAt`, `areaNet`).
- **Jefes:**
  - Fases y ataques especiales: `site/fases.js`.
  - Cinemáticas: `site/cine.js`.
- **Modelos y animación:** `site/gfx.js` → `MONS`, `spawnMon()`, `poseMdl()`.
- **Qué enemigos salen:** `composeRoom()` y `spawnWave()` en `game.js`; murciélagos en `site/murcielagos.js`.

### Combate y daño
- **Golpear a enemigos:** `strike()` llega al anfitrión con `hostHit()`. Fórmula del jugador en `recalc()`, multiplicadores en `S.*`.
- **Recibir daño:** `hurt()` (bloqueo, esquiva, `P.inv`). Daño enemigo: `eDmg()`. Golpe en área de enemigo: `slamAt()`.
- **Zonas rojas en el suelo:** `addArea()` y `tickAreas()`, con aviso `tele()`.
- **Caer, revivir y bajar de planta:** `site/caida.js`.
- **Trampas:** `site/trampas.js`. Lava y gas: `site/peligros.js`.

### Proyectiles
- **Del jugador:** `addProj()` y `tickProjs()` en `game.js`; forma y aspecto en `PK`.
- **De enemigos:** `foeShot()` y `foeProj()`.
- **Especiales:**
  - Discos, vacío y estandarte: `armas_nuevas.js` (`throwDisc`, `tickDiscs`…).
  - Hachas voladoras: `tickAxes` en `clases.js`. Ancla: `ancla.js` (`tickAnc`).
  - Rayos: `beam()` en `gfx.js`.

### Multijugador
- **`server.js`:**
  - Sirve `site/` en el puerto 8666 (y `site/en/`).
  - Hace de WebSocket entre jugadores (`rooms`).
  - Guarda perfiles en `/perfil?n=…` (carpeta `~/Vigilia Negra/perfiles`).
- **`site/net.js`:** objeto `Net`, con `Net.emit(tipo, …)`, `Net.onEv` y `Net.hostId()`. `isHost()` está en `game.js`.
- **En `game.js`:**
  - `netSend()` envía el estado; `applyWorld()` lo aplica en los invitados.
  - `charState()` y `tickAllies()` llevan los compañeros; `netMsg()` gestiona entrar y salir.
- **El anfitrión manda:** IA, daño a enemigos y zonas. Los invitados solo dibujan y calculan su propio daño recibido.
- **Asistente de sala** (crear, unirse, enlaces `#sala-CÓDIGO`): `site/sala.js`. Panel de escritorio: `site/escritorio.js`.
- **Progreso de invitados:** `site/perfil.js`.
- **Electron:**
  - `electron/main.js`: ventana, túnel de cloudflared, IPC de perfiles y actualizaciones.
  - `electron/preload.js`: expone `window.twv`.

### Menús e interfaz
- **HTML y todo el CSS:** `site/index.html`. Pantallas: `#title`, `#select`, `#coop`, `#sub`, `#pause`, `#info`, `#cards`…
- **En `game.js`:**
  - `show()` cambia de pantalla; `bindUI()` conecta los botones; `drawTitle()` y `drawPause()` dibujan el título y la pausa.
  - `hud()` pinta el HUD en el canvas `#hud`.
  - Cartas de cofre, altar, dones y mercader: `showCards()`, `lootCards()`, `altarCards()`, `boonCards()`.
  - Opciones y teclas: `drawKeys()`, objeto `opt`, `ACTIONS` y `B` (teclas actuales), `keyName()`.
  - Dificultad: `difShow()`.
- **Panel de personaje (C):** `site/panel.js`. Base: `statBox()` en `game.js`; `eqBox()` en `site/equipo.js`.
- **Otras pantallas:**
  - Mapa: `site/mapa.js`. Logros: `site/logros.js`.
  - Historia: `site/historia.js`. Guía inicial: `site/guia.js`.
  - Novedades: `site/notas.js`; para cada actualización, añade una entrada **arriba** de `NOTAS`.
- **Guardado:** `store` en `game.js`, que escribe en `localStorage['vigilia_'+clave]`. Claves: `opt`, `meta`, `run`.

### Generación de mazmorras
- **Plano de la planta:** `site/gen.js` → `genFloor(seed, f)`.
  - Biomas en `BIOMES` y orden en `BSEQ`; dificultades en `DIFS`; nombres en `FN1`/`FN2`.
- **Construcción 3D:** `site/gfx.js` → `buildLevel()` (salas, puertas, cofres `addChest`, estatua `placeStatue`, tienda `buildShop`).
- **Exterior:** `site/paisaje.js`.
- **Carga y entrada a una planta:** `loadFloor()` y `enterFloor()` en `game.js`.
- **Horda:** `site/horda.js`, que tiene su propio mapa abierto (`genHorde`, `hzTick`).

### Sonidos
- **`site/audio.js`:**
  - `sfx(nombre, dist)` y su tabla `SFX`.
  - Voces de enemigos `VOX` y `vox()`; música generada (`PROG`, `mel`); ambiente `AMBS`.
- **`site/sonido.js`:** pasos y sonidos extra (`STEP`, `stepSnd`).
- **Datos de audio:** `sounds.js` y `sounds2.js`. No se tocan.

### Español e inglés
- **El código fuente está en español:** `site/*.js` y `site/index.html`.
- **El inglés se genera, no se edita a mano:**
  1. Traducción en `i18n/es_en.json`: `js` para los textos sueltos (`'texto en español': 'English'`) y `html` para los de `index.html`.
  2. `node i18n/generar.js` escribe `site/en/*.js`, `site/en/html.js` y `site/en/lista.js`.
  3. Los arreglos de frases que no son texto suelto están en `PATCH` dentro de `generar.js`.
- **Al arrancar:** el cargador de `index.html` lee `opt.lang` y carga `site/en/<archivo>.js` si existe. `site/i18n.js` traduce el HTML, pregunta el idioma la primera vez y conecta el selector de Opciones.
- **Si añades un texto nuevo** en español, añade su traducción a `es_en.json` y vuelve a generar. Si no, saldrá en español en la versión inglesa.
