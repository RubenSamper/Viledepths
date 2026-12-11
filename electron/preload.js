// Puente entre el juego y la app: solo estas funciones, nada más del sistema.
const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('twv', {
  info: () => ipcRenderer.invoke('info'),
  openTunnel: () => ipcRenderer.send('tunnel-open'),
  closeTunnel: () => ipcRenderer.send('tunnel-close'),
  join: url => ipcRenderer.invoke('join', url),
  home: () => ipcRenderer.send('home'),
  restart: () => ipcRenderer.send('restart'),
  onTunnel: f => ipcRenderer.on('tunnel', (e, o) => f(o)),
  onUpdate: f => ipcRenderer.on('update', (e, o) => f(o))
});
