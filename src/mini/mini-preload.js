'use strict';
const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('mini', {
  cmd: (c) => ipcRenderer.send('mini-cmd', c),
  on: (fn) => ipcRenderer.on('mini-estado', (_e, d) => fn(d))
});
