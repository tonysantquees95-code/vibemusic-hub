'use strict';
const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('vmh', {
  init: () => ipcRenderer.invoke('init'),
  save: (p) => ipcRenderer.invoke('save', p),
  widevine: () => ipcRenderer.invoke('widevine'),
  showService: (id) => ipcRenderer.send('show-service', id),
  showShell: () => ipcRenderer.send('show-shell'),
  hibernate: (id) => ipcRenderer.send('hibernate', id),
  removeService: (id) => ipcRenderer.send('remove-service', id),
  clearSessions: (id) => ipcRenderer.invoke('clear-sessions', id),
  accountChanged: (id) => ipcRenderer.send('account-changed', id),
  media: (cmd) => ipcRenderer.send('media', cmd),
  sleep: (min) => ipcRenderer.send('sleep', min),
  openExternal: (url) => ipcRenderer.send('open-external', url),
  on: (ch, fn) => ipcRenderer.on(ch, (_e, d) => fn(d))
});
