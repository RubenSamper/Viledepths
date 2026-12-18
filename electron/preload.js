// Puente entre el juego y la app: solo estas funciones, nada más del sistema.
const { contextBridge, ipcRenderer } = require("electron");
contextBridge.exposeInMainWorld("twv", {
  info: () => ipcRenderer.invoke("info"),
  openTunnel: () => ipcRenderer.send("tunnel-open"),
  closeTunnel: () => ipcRenderer.send("tunnel-close"),
  join: (url) => ipcRenderer.invoke("join", url),
  home: () => ipcRenderer.send("home"),
  getFull: () => ipcRenderer.invoke("get-full"),
  setFull: (v) => ipcRenderer.send("set-full", !!v),
  onFull: (f) => ipcRenderer.on("full", (e, v) => f(v)),
  restart: () => ipcRenderer.send("restart"),
  quit: () => ipcRenderer.send("quit"),
  profGet: (n) => ipcRenderer.invoke("prof-get", n),
  profPut: (n, d) => ipcRenderer.invoke("prof-put", n, d),
  onTunnel: (f) => ipcRenderer.on("tunnel", (e, o) => f(o)),
  onUpdate: (f) => ipcRenderer.on("update", (e, o) => f(o)),
});
