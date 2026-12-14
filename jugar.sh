#!/bin/sh
# Linux: abre el juego en el navegador desde el código (sin instalar nada más que Node.js).
# Para jugar con amigos usa la app (el AppImage) o comparte tu enlace como en Windows.
cd "$(dirname "$0")"
if ! command -v node >/dev/null 2>&1; then
  echo "Falta Node.js. Instálalo con: sudo apt install nodejs"
  exit 1
fi
(sleep 1.5; xdg-open "http://localhost:8666" >/dev/null 2>&1) &
node server.js
