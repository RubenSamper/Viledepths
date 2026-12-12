// Cambia el nombre visible del juego a Viledepths en package.json (instalador, acceso directo y ventana).
// No toca la versión, ni el identificador de la app ni el repositorio, para que las actualizaciones sigan llegando.
// Uso (una sola vez): node renombrar.js   · después puedes borrar este archivo.
const fs = require('fs'), f = 'package.json';
let s = fs.readFileSync(f, 'utf8'); const antes = s;
s = s.split('"productName": "Twilight Vigil"').join('"productName": "Viledepths"')
     .split('"shortcutName": "Twilight Vigil"').join('"shortcutName": "Viledepths"')
     .split('"artifactName": "Twilight-Vigil-Setup-${version}.${ext}"').join('"artifactName": "Viledepths-Setup-${version}.${ext}"')
     .split('"description": "Twilight Vigil').join('"description": "Viledepths');
if (s === antes) console.log('No había nada que cambiar (¿ya estaba hecho?).');
else { JSON.parse(s); fs.writeFileSync(f, s); console.log('Listo: package.json ahora usa el nombre Viledepths.'); }
