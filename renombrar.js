// Ajusta package.json: nombre Viledepths, repositorio de GitHub y versión para Linux (AppImage).
// No toca la versión ni el identificador de la app, para que las actualizaciones sigan llegando a quien ya lo tiene.
// Uso: node renombrar.js   (se puede ejecutar más de una vez sin problema)
const fs = require("fs"),
  f = "package.json";
let s = fs.readFileSync(f, "utf8");
const antes = s;
const cambia = (a, b) => {
  s = s.split(a).join(b);
};
cambia('"productName": "Twilight Vigil"', '"productName": "Viledepths"');
cambia('"shortcutName": "Twilight Vigil"', '"shortcutName": "Viledepths"');
cambia(
  '"artifactName": "Twilight-Vigil-Setup-${version}.${ext}"',
  '"artifactName": "Viledepths-Setup-${version}.${ext}"',
);
cambia('"description": "Twilight Vigil', '"description": "Viledepths');
cambia(
  "https://github.com/RubenSamper/Twilight-Vigil",
  "https://github.com/RubenSamper/Viledepths",
);
cambia('"repo": "Twilight-Vigil"', '"repo": "Viledepths"');
// versión para Linux: un AppImage que se abre con doble clic y se actualiza solo, como el de Windows
{
  const j = JSON.parse(s),
    b = (j.build = j.build || {});
  if (!b.linux)
    b.linux = {
      target: [{ target: "AppImage", arch: ["x64"] }],
      icon: "build/icon.png",
      category: "Game",
      synopsis: "Roguelite de mazmorras en primera persona",
      artifactName: "Viledepths-${version}.${ext}",
    };
  if (!j.desktopName) j.desktopName = "viledepths.desktop";
  if (b.linux.syncDesktopName === undefined) b.linux.syncDesktopName = true;
  if (!b.linux.executableName)
    b.linux.executableName =
      "viledepths"; /* que el escritorio asocie la ventana a su icono */
  j.scripts = j.scripts || {};
  if (!j.scripts["instalador-linux"])
    j.scripts["instalador-linux"] = "electron-builder --linux --publish never";
  const t = JSON.stringify(j, null, 2) + "\n";
  if (JSON.stringify(JSON.parse(t)) !== JSON.stringify(JSON.parse(s))) s = t;
}
if (s === antes) console.log("No había nada que cambiar (ya estaba hecho).");
else {
  JSON.parse(s);
  fs.writeFileSync(f, s);
  console.log(
    "Listo: package.json actualizado (nombre Viledepths, repositorio y versión para Linux).",
  );
}
