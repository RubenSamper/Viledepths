// Notas del parche: al abrir el juego después de actualizar, sale una ventana con lo nuevo.
// Para cada actualización, añade una entrada nueva ARRIBA de la lista con un id distinto.
const NOTAS = [
  { id: '2026-12-13', t: 'Enemigos más listos y la Plañidera',
    add: [
      'Juego completo en inglés: la primera vez se elige el idioma, y se puede cambiar en Opciones.',
      'Enemigo nuevo, la Plañidera: no ataca, se esconde detrás de los suyos y los cura con un haz verde. Mátala primero.',
      'Los enemigos te rodean: cada uno busca un hueco a tu alrededor en vez de ir todos en fila.',
      'Esperan su turno: si ya te están pegando varios, los demás aguardan cerca, moviéndose de lado, hasta que hay hueco.',
      'Se mueven con inercia, sin temblar, buscan mejor el camino y los rápidos van a donde vas a estar.',
      'Hachas gemelas: el clic derecho es ahora un Golpe doble con las dos hachas, mucho daño y aturde.',
      'Ventana de novedades, como esta, después de cada actualización.',
    ],
    cam: [
      'Templaria: la espada y escudo vuelve a bloquear como antes; la maza y escudo tiene Carga con escudo, sin recibir daño y rematando con un mazazo.',
      'Martillo de guerra: el clic izquierdo da golpes normales; el temblor queda solo en el clic derecho.',
      'Mandoble: vuelve el Giro de antes en el clic derecho.',
      'Jabalinas: Desgarrar tiene 8 segundos de recarga y ya no se recarga al matar.',
      'Disco: el clic derecho lanza un disco rebotador, y uno más por cada nivel de Doble cuerda.',
      'Pantalla de nueva partida más compacta y nueva forma de mostrar la dificultad.',
    ],
    fix: [
      'Las estelas de la maza, el martillo de guerra y el garrote de hueso siguen ahora al arma.',
      'Las jabalinas tienen animación al lanzarlas.',
      'Los clics derechos nuevos muestran su descripción en vez de un nombre interno.',
    ] },
];
function notasShow(force) {
  const n = NOTAS[0]; if (!n || document.getElementById('notas')) return;
  const d = document.createElement('div'); d.id = 'notas'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true');
  const sec = (tit, l) => l && l.length ? '<h3>' + tit + '</h3><ul>' + l.map(x => '<li>' + x + '</li>').join('') + '</ul>' : '';
  d.innerHTML = '<div class="nbox"><p class="nver"></p><h2>' + n.t + '</h2><div class="nlist">' + sec('Añadido', n.add) + sec('Cambiado', n.cam) + sec('Corregido', n.fix) + '</div><button>' + 'Entendido' + '</button></div>';
  document.body.appendChild(d);
  const ver = d.querySelector('.nver'); ver.textContent = 'Novedades'; if (window.twv && window.twv.info) window.twv.info().then(i => { if (i && i.version) ver.textContent = 'Novedades · versión ' + i.version; }).catch(() => { });
  const close = () => { d.remove(); opt.notas = n.id; store.set('opt', opt); };
  d.querySelector('button').onclick = close; d.addEventListener('keydown', e => { if (e.key === 'Escape') close(); }); d.querySelector('button').focus();
}
// se enseña en la pantalla de título, después de elegir idioma, una sola vez por actualización
(function notasWait() {
  const n = NOTAS[0], ready = document.getElementById('load') && document.getElementById('load').hidden && !document.getElementById('langpick') && G.mode === 'title';
  if (!n || opt.notas === n.id) return; if (!ready) return setTimeout(notasWait, 600);
  const jugado = opt.name || (meta && (meta.bones || meta.best || Object.keys(meta.logros || {}).length));
  if (!jugado) { opt.notas = n.id; store.set('opt', opt); return; } /* quien juega por primera vez no necesita novedades */
  notasShow();
})();
