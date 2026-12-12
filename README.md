<div align="center">

# Viledepths

**Roguelite de mazmorras en primera persona, de fantasía oscura, para jugar solo o con hasta 3 amigos desde el navegador.**

Desciende planta a planta por un camposanto maldito, elige dones entre combates, saquea cofres y derrota a los cuatro señores de la noche antes de que se apague la última vela.

![Pantalla de título](docs/titulo.png)

</div>

---

## Índice

- [Cómo se juega](#cómo-se-juega)
- [Características](#características)
- [Clases](#clases)
- [Controles](#controles)
- [Descargar la app](#descargar-la-app)
- [Instalación y arranque](#instalación-y-arranque)
- [Multijugador](#multijugador)
- [Estructura del proyecto](#estructura-del-proyecto)
- [Publicar una versión nueva](#publicar-una-versión-nueva)
- [Créditos y licencias](#créditos-y-licencias)
- [Autor](#autor)

---

## Cómo se juega

Cada partida es distinta: las mazmorras se generan al azar. Entras en una sala, caen las rejas y no se abren hasta que acabas con todos los enemigos. Al subir de nivel eliges uno de tres **dones** que cambian tu forma de jugar. Por el camino abres cofres con armas, equipo y frascos, compras en el mercader y templas tus armas en el altar.

Hay **nueve plantas** hasta el Rey sin Vigilia. Después, ninguna es la última.

Si mueres, conservas los **huesos** que hayas ganado para desbloquear **reliquias** permanentes en el menú principal.

## Características

- **Dos modos de juego**
  - **Mazmorra:** nueve plantas generadas al azar, con salas cerradas, trampas, cofres, mercader, altar y un jefe cada pocas plantas.
  - **Horda:** un mapa abierto con río, puentes y ruinas, 20 oleadas, y un jefe cada cinco.
- **5 clases y 30 armas,** cada arma con su clic derecho propio: estocadas, discos que vuelven a la mano, orbes que atraen enemigos, nubes de murciélagos aliados, cadenas que te arrastran hasta el enemigo…
- **66 dones** para combinar: críticos, fuego, hielo, rayo, rebote de proyectiles, sangrado, suerte y muchos más.
- **Equipo con rarezas:** anillos, amuleto, armadura, guanteletes, botas, yelmo, capa y cinturón, en rareza común, rara, maldita o legendaria. Hay legendarias únicas con efectos propios.
- **19 tipos de enemigo** con modificadores, y **4 jefes** con tres fases cada uno.
- **Cooperativo de 1 a 4 jugadores:**
  - la dificultad se ajusta al tamaño del grupo;
  - puedes levantar a un compañero caído;
  - hay armas de apoyo, como el estandarte que cura al grupo;
  - el progreso de cada jugador se guarda en el servidor.
- **Juega en móvil y tablet:** joystick, botones táctiles con su tiempo de recarga y pantalla completa.
- **26 logros**, mapa completo (M), panel de estadísticas (C) y armería de pruebas en solitario.
- **Ambientación opcional:** efecto retro VHS / PS1 y filtros de grano de película, penumbra, cine antiguo, pesadilla o niebla.
- **App de escritorio para Windows que se actualiza sola,** o directamente en el navegador.

## Clases

| Clase | Estilo | Habilidad (R) | Armas |
|---|---|---|---|
| **Templaria** | Cuerpo a cuerpo. Aguanta, bloquea y devuelve golpes. | **Juicio:** golpe de luz que aturde alrededor, te cura y te protege. | Espada y escudo · Estandarte de la Vigilia · Lanza y escudo · Mandoble · Maza y escudo · Martillo de guerra |
| **Cazador** | Rápido y crítico, de lejos o con dagas. Frágil. | **Sombra:** los enemigos te pierden de vista y todos tus golpes son críticos. | Ballesta ligera · Ballesta pesada · Dagas dobles · Hoz · Disco segador · Cuchillos arrojadizos |
| **Hereje** | Fuego, escarcha, rayos y luz que cura, con las manos. | **Meteoro:** cae fuego del cielo donde apuntas. | Orbe del vacío · Fuego · Escarcha · Electricidad · Luz sanadora · Báculo arcano |
| **Bárbaro** | Daño bruto. Cuanto más le duele, más pega. | **Rugido:** aturde alrededor y te hace más fuerte y más rápido. | Hachas gemelas · Ancla con cadena · Hacha de dos manos · Espada ancha · Garrote de hueso · Hachas arrojadizas |
| **Nigromante** | Calaveras, hueso y vida robada al enemigo. | **Siega de almas:** arranca el alma a los enemigos cercanos y te cura. | Guadaña · Grimorio · Calaveras · Drenar vida · Bastón de murciélagos · Cayado de tumba |

## Controles

Todas las teclas se pueden cambiar en **Opciones → Controles**.

| Acción | Teclado y ratón |
|---|---|
| Moverse / mirar | `W` `A` `S` `D` / ratón |
| Atacar / clic derecho del arma | Clic izquierdo / clic derecho |
| Habilidad de clase | `R` |
| Cambiar de arma | `Q` |
| Esquivar | `Mayús izq.` |
| Saltar | `Espacio` |
| Usar / abrir / levantar a un compañero | `E` |
| Beber frasco | `F` |
| Estadísticas y equipo | `C` |
| Mapa | `M` |
| Ocultar o mostrar las cartas | `V` |
| Cambiar las cartas de dones | `T` |
| Pausa | `P` o `Esc` |

En **móvil y tablet**, la mitad izquierda de la pantalla es un joystick y deslizando a la derecha giras la cámara. Los botones de acción tienen icono y muestran la recarga.

## Descargar la app

La forma más fácil de jugar en Windows:

1. Entra en **[Releases](https://github.com/RubenSamper/Viledepths/releases/latest)** y descarga `Viledepths-Setup-x.y.z.exe`.
2. Ábrelo. Se instala solo, sin pedir permisos de administrador, y crea un acceso directo en el escritorio.
3. **Se actualiza sola:** cada vez que sale una versión nueva, la app la descarga y la instala al reiniciar.

> Windows puede mostrar «Windows protegió su PC» la primera vez, porque el instalador no está firmado. Pulsa **Más información → Ejecutar de todas formas**.

**Jugar con amigos desde la app:** en **Multijugador → Jugar por internet**, el anfitrión pulsa **Abrir a amigos** y comparte el enlace. Los demás pulsan **Unirse a un amigo** y lo pegan. El progreso de cada jugador (huesos, reliquias y logros) se guarda por nombre en el PC del anfitrión, así que conviene usar siempre el mismo nombre.

## Instalación y arranque

Si prefieres jugar en el navegador o desde el código:

### Windows

1. Descarga el repositorio (**Code → Download ZIP**) y descomprímelo.
2. Haz doble clic en **`Jugar.bat`**.
   - Sin Node.js se abre el juego para un jugador.
   - Con [Node.js](https://nodejs.org) instalado arranca el servidor local y funciona también el cooperativo.

### Cualquier sistema (Windows, macOS, Linux)

```bash
git clone https://github.com/RubenSamper/Viledepths.git
cd Viledepths
node server.js
```

Después abre **http://localhost:8666** en el navegador. El servidor no tiene dependencias: no hace falta `npm install`.

## Multijugador

**En la misma red**
1. Arranca el servidor con `Jugar.bat` o `node server.js` y deja la ventana abierta.
2. La ventana muestra una dirección «En tu red». Tus amigos la abren en su navegador.
3. Tú: **Multijugador → Abrir sala**. Ellos escriben el código de cuatro letras.

**Por internet (Windows)**
1. Abre **`Jugar con amigos.bat`**. La primera vez descarga `cloudflared`, de la página oficial de Cloudflare en GitHub.
2. Juega en la página que se abre sola (`http://localhost:8666`).
3. Manda a tus amigos la dirección que termina en `trycloudflare.com`. Cambia en cada sesión.

**Para no perder el progreso:** cada jugador debe entrar siempre con el **mismo nombre**. El servidor guarda los huesos, las reliquias, los logros y las opciones de cada uno en `~/Vigilia Negra/perfiles`, fuera de la carpeta del juego, para que no se borren al actualizar.

## Estructura del proyecto

```
Viledepths/
├── package.json              # app de escritorio (Electron) e instalador
├── electron/                 # ventana de la app, enlace para amigos y actualizaciones
├── .github/workflows/        # GitHub fabrica y publica el instalador
├── Jugar.bat                 # arranque en Windows
├── Jugar con amigos.bat      # cooperativo por internet (túnel de Cloudflare)
├── server.js                 # servidor sin dependencias: web, multijugador y perfiles
└── site/
    ├── index.html            # interfaz, menús y orden de carga
    ├── data.js               # clases, armas, dones, enemigos y dificultad
    ├── game.js               # reglas, IA, combate e interfaz
    ├── gen.js                # generador de mazmorras y ambientes
    ├── gfx.js                # render, texturas, modelos e iluminación (three.js)
    ├── magia.js              # hechizos, clics derechos, tienda y cambio de cartas
    ├── manos.js              # manos y armas en primera persona
    ├── equipo.js             # equipo, rarezas y legendarias únicas
    ├── armas_nuevas.js       # estandarte, disco, orbe del vacío y ancla
    ├── murcielagos.js        # bastón de murciélagos y nubes aliadas
    ├── dones.js              # suerte, rebote, filo largo y desangrar
    ├── net.js                # multijugador (WebSocket, anfitrión con autoridad)
    ├── movil.js              # controles táctiles y pantalla completa
    ├── horda.js / fases.js   # modo Horda y fases de los jefes
    └── LICENCIAS.txt         # licencias de todos los recursos de terceros
```

## Publicar una versión nueva

Las actualizaciones automáticas funcionan con las **Releases** de GitHub. Requisitos: [Node.js](https://nodejs.org) y haber hecho `npm install` una vez.

```bash
git add .
git commit -m "Lo que hayas cambiado"
npm run publicar
```

`npm run publicar` sube el número de versión (por ejemplo, de 1.0.3 a 1.0.4), crea la etiqueta y la sube a GitHub. Entonces GitHub Actions fabrica el instalador de Windows en unos minutos y lo publica como Release. Puedes seguir el proceso en la pestaña **Actions** del repositorio. Las apps instaladas encuentran la versión nueva al abrirse y se actualizan solas.

Para probar la app en tu PC sin publicar nada: `npm start`.

## Créditos y licencias

**Código, diseño y dirección:** Rubén Samper. © 2026.

**Todos los derechos reservados.** Puedes jugar gratis, pero no copiar, modificar ni volver a publicar el juego ni su código sin permiso. Detalles en [`LICENSE`](LICENSE).

El juego usa recursos libres de otros autores, cada uno con su licencia:

| Recurso | Autor | Licencia |
|---|---|---|
| Monstruos y sonidos | [LibreQuake](https://github.com/lavenderdotpet/LibreQuake) | BSD-3-Clause |
| Decorados, héroes y esqueletos | Kay Lousberg ([KayKit](https://www.kaylousberg.com)) | CC0 |
| Armas, plantas, trampas y accesorios | Quaternius, Kenney, Daniel74, HippoDevelopment, iPoly3D, Fertile Soil, 3TD Studios | CC0 / dominio público |
| Sonidos de magia, acero y ambiente | Varios autores de OpenGameArt | CC0 |
| Iconos | [game-icons.net](https://game-icons.net): Lorc, Delapouite y colaboradores | [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/) |
| Sonidos de interfaz y partículas | [Kenney](https://www.kenney.nl) | CC0 |
| Motor 3D | [three.js](https://threejs.org) | MIT |
| Tipografías Grenze y Grenze Gotisch | Omnibus-Type | SIL Open Font License 1.1 |

Los textos completos de las licencias están en [`site/LICENCIAS.txt`](site/LICENCIAS.txt). Si compartes o modificas el juego, conserva ese archivo.

## Autor

**Rubén Samper**: [github.com/RubenSamper](https://github.com/RubenSamper)

Si te gusta el juego, deja una ⭐ en el repositorio.
