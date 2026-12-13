'use strict';
const { contextBridge, ipcRenderer, webUtils } = require('electron');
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
  notify: (t) => ipcRenderer.send('notify', t),
  localPick: (mode) => ipcRenderer.invoke('local-pick', mode),
  localAddPaths: (paths) => ipcRenderer.invoke('local-add-paths', paths),
  localUrl: (path) => ipcRenderer.invoke('local-url', path),
  localSubtitle: (path) => ipcRenderer.invoke('local-subtitle', path),
  localRefresh: (paths) => ipcRenderer.invoke('local-refresh', paths),
  pathForFile: (file) => { try { return webUtils.getPathForFile(file); } catch { return ''; } },
  miniplayer: (on) => ipcRenderer.send('miniplayer', on),
  localPlaying: () => ipcRenderer.send('local-playing'),
  updateCheck: () => ipcRenderer.invoke('update-check'),
  updateDownload: () => ipcRenderer.invoke('update-download'),
  openPath: (path) => ipcRenderer.invoke('open-path', path),
  on: (ch, fn) => ipcRenderer.on(ch, (_e, d) => fn(d))
});
