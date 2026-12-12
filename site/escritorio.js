// ---- solo en la app de escritorio: jugar por internet sin .bat, volver a tu juego y aviso de actualizaciones
(function () {
  const T = window.twv; if (!T) return;
  const $q = s => document.querySelector(s), box = $q('#desk'); if (!box) return;
  T.info().then(info => {
    const home = location.href.startsWith(info.home);
    box.hidden = false;
    box.innerHTML = home
      ? '<hr><p class="dk-t">Jugar por internet</p><p class="dk-d">Abre tu partida a amigos de fuera de casa, o entra en la de un amigo con el enlace que te pase.</p>' +
        '<div class="acts"><button id="dkOpen">Abrir a amigos</button><button id="dkJoinB">Unirse a un amigo</button></div>' +
        '<div id="dkLink" hidden><p class="dk-d">Pasa este enlace a tus amigos para que lo peguen en «Unirse a un amigo». Cambia cada vez que lo abres; ciérralo cuando acabéis.</p><div class="acts"><input id="dkUrl" readonly aria-label="Enlace para tus amigos"><button id="dkCopy">Copiar</button><button id="dkClose">Cerrar</button></div></div>' +
        '<div id="dkJoin" hidden><div class="acts"><input id="dkIn" placeholder="Pega aquí el enlace de tu amigo" aria-label="Enlace de tu amigo" autocomplete="off"><button id="dkGo">Entrar</button></div></div>' +
        '<p id="dkMsg" role="status"></p>'
      : '<hr><p class="dk-t">Estás en la partida de un amigo</p><p class="dk-d">Tu progreso se guarda en su PC con tu nombre, como siempre.</p><div class="acts"><button id="dkHome">Volver a mi juego</button></div>';
    const msg = (t, c) => { const m = $q('#dkMsg'); if (m) { m.textContent = t || ''; m.style.color = c || ''; } };
    if (!home) { $q('#dkHome').onclick = () => T.home(); return; }
    const showLink = u => { $q('#dkLink').hidden = false; $q('#dkUrl').value = u; $q('#dkOpen').textContent = 'Enlace abierto'; msg(''); };
    if (info.tunnel) showLink(info.tunnel);
    $q('#dkOpen').onclick = () => { msg('Preparando el enlace…'); T.openTunnel(); };
    $q('#dkCopy').onclick = () => { const i = $q('#dkUrl'); i.select(); try { navigator.clipboard.writeText(i.value); } catch (e) { document.execCommand('copy'); } msg('Enlace copiado', '#8dffb0'); };
    $q('#dkClose').onclick = () => { T.closeTunnel(); $q('#dkLink').hidden = true; $q('#dkOpen').textContent = 'Abrir a amigos'; msg('Enlace cerrado'); };
    $q('#dkJoinB').onclick = () => { const j = $q('#dkJoin'); j.hidden = !j.hidden; if (!j.hidden) $q('#dkIn').focus(); };
    const go = async () => { const v = $q('#dkIn').value.trim(); if (!v) return msg('Pega primero el enlace de tu amigo', '#ffb080'); msg('Entrando…'); if (!(await T.join(v))) msg('Ese enlace no vale: debe terminar en trycloudflare.com', '#ffb080'); };
    $q('#dkGo').onclick = go; $q('#dkIn').onkeydown = e => { if (e.key === 'Enter') go(); e.stopPropagation(); };
    T.onTunnel(o => {
      if (o.state === 'descargando') msg('Descargando el programa del enlace (solo la primera vez)… ' + (o.pct || 0) + ' %');
      else if (o.state === 'abriendo') msg('Abriendo el enlace…');
      else if (o.state === 'lento') msg('El enlace tarda más de lo normal. Espera un poco; si no sale, ciérralo y vuelve a abrirlo.', '#ffd27a');
      else if (o.state === 'listo') showLink(o.url);
      else if (o.state === 'cerrado') { $q('#dkLink').hidden = true; $q('#dkOpen').textContent = 'Abrir a amigos'; }
      else if (o.state === 'error') msg(o.msg, '#ffb080');
    });
  });
  // opción de pantalla completa (se recuerda y se aplica al abrir la app)
  const fs = $q('#ofull'), fl = document.querySelector('label[for="ofull"]');
  if (fs && T.getFull) { fs.hidden = false; if (fl) fl.hidden = false; T.getFull().then(v => { fs.value = v ? '1' : '0'; }); fs.onchange = () => T.setFull(fs.value === '1'); if (T.onFull) T.onFull(v => { fs.value = v ? '1' : '0'; }); }
  // versión y actualizaciones, en la pantalla de título
  const v = document.createElement('p'); v.id = 'dkVer'; const best = $q('#best'), t = $q('#title'); if (best) { const w = document.createElement('div'); w.id = 'dkFoot'; best.before(w); w.append(best, v); } else if (t) t.append(v); /* debajo del récord, no encima */
  // salir del juego: cierra la app
  if (T.quit) { const nav = $q('#title .menu'); if (nav && !$q('#bexit')) { const q = document.createElement('button'); q.id = 'bexit'; q.textContent = 'Salir del juego'; q.onclick = () => T.quit(); nav.append(q); }
    const pn = $q('#pause .menu'); if (pn && !$q('#bexit2')) { const q2 = document.createElement('button'); q2.id = 'bexit2'; q2.textContent = 'Salir del juego'; q2.onclick = () => { try { if (typeof save === 'function') save(); } catch (e) { } T.quit(); }; pn.append(q2); } }
  const draw = (ver, u) => { v.innerHTML = 'Versión ' + ver + (u && u.state === 'descargando' ? ' · descargando la ' + (u.v || 'nueva') + (u.pct ? ' (' + u.pct + ' %)' : '') + '…' : u && u.state === 'lista' ? ' · versión ' + u.v + ' lista <button id="dkRe">Reiniciar y actualizar</button>' : ''); const b = $q('#dkRe'); if (b) b.onclick = () => T.restart(); };
  T.info().then(i => { draw(i.version, i.update); T.onUpdate(u => draw(i.version, u)); });
})();
