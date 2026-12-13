// Notas del parche: al abrir el juego después de actualizar, sale una ventana con lo nuevo.
// Para cada actualización, añade una entrada nueva ARRIBA de la lista con un id distinto.
const NOTAS = [
  { id: '2026-12-13', t: 'Smarter enemies and the Mourner',
    add: [
      'The whole game in English: you pick the language the first time, and you can change it in Options.',
      'New enemy, the Mourner: it does not attack, hides behind its allies and heals them with a green beam. Kill it first.',
      'Enemies surround you: each one looks for its own spot around you instead of all coming in a line.',
      'They wait their turn: if several are already hitting you, the rest wait nearby, moving sideways, until there is room.',
      'They move with inertia, without jittering, find their way better, and the fast ones head to where you are going to be.',
      'Twin axes: right click is now a Double strike with both axes, heavy damage and a stun.',
      'A "what\'s new" window, like this one, after every update.',
    ],
    cam: [
      'Templar: sword and shield blocks again as before; mace and shield gets Shield charge, taking no damage and finishing with a mace blow.',
      'War hammer: left click makes normal hits; the quake is only on right click.',
      'Greatsword: the old Spin is back on right click.',
      'Javelins: Tear has an 8 second cooldown and no longer resets on kills.',
      'Disc: right click throws a ricochet disc, plus one more per level of Double string.',
      'More compact new game screen and a new way to show difficulty.',
    ],
    fix: [
      'The swing trails of the mace, war hammer and bone club now follow the weapon.',
      'Javelins now have a throw animation.',
      'The new right-click abilities show their description instead of an internal name.',
    ] },
];
function notasShow(force) {
  const n = NOTAS[0]; if (!n || document.getElementById('notas')) return;
  const d = document.createElement('div'); d.id = 'notas'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true');
  const sec = (tit, l) => l && l.length ? '<h3>' + tit + '</h3><ul>' + l.map(x => '<li>' + x + '</li>').join('') + '</ul>' : '';
  d.innerHTML = '<div class="nbox"><p class="nver"></p><h2>' + n.t + '</h2><div class="nlist">' + sec('Added', n.add) + sec('Changed', n.cam) + sec('Fixed', n.fix) + '</div><button>' + 'Got it' + '</button></div>';
  document.body.appendChild(d);
  const ver = d.querySelector('.nver'); ver.textContent = 'What\'s new'; if (window.twv && window.twv.info) window.twv.info().then(i => { if (i && i.version) ver.textContent = 'What\'s new · version ' + i.version; }).catch(() => { });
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
