// Cambia el nombre del juego a Viledepths en package.json: instalador, acceso directo, ventana y repositorio de GitHub.
// No toca la versión ni el identificador de la app, para que las actualizaciones sigan llegando a quien ya lo tiene.
// Uso: node renombrar.js   (se puede ejecutar más de una vez sin problema)
const fs = require('fs'), f = 'package.json';
let s = fs.readFileSync(f, 'utf8'); const antes = s;
const cambia = (a, b) => { s = s.split(a).join(b); };
cambia('"productName": "Twilight Vigil"', '"productName": "Viledepths"');
cambia('"shortcutName": "Twilight Vigil"', '"shortcutName": "Viledepths"');
cambia('"artifactName": "Twilight-Vigil-Setup-${version}.${ext}"', '"artifactName": "Viledepths-Setup-${version}.${ext}"');
cambia('"description": "Twilight Vigil', '"description": "Viledepths');
cambia('https://github.com/RubenSamper/Twilight-Vigil', 'https://github.com/RubenSamper/Viledepths');
cambia('"repo": "Twilight-Vigil"', '"repo": "Viledepths"');
if (s === antes) console.log('No había nada que cambiar (ya estaba hecho).');
else { JSON.parse(s); fs.writeFileSync(f, s); console.log('Listo: package.json usa el nombre Viledepths y el repositorio nuevo.'); }
