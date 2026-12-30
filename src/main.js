'use strict';
// VibeMusic Hub, por Vetorial Tech.
// Electron da castlabs (necessário para o Widevine tocar Spotify, Deezer e Tidal no Linux).
const { app, BrowserWindow, WebContentsView, ipcMain, shell, session, Notification, nativeTheme, dialog, Tray, Menu, protocol, net, screen } = require('electron');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const { pathToFileURL } = require('url');
const SERVICES = require('./services');
const { detectLinux } = require('./linux');
const { scanPaths, describeFile, kindOf, isSubtitle, srtToVtt } = require('./local-media');
const { compareVersions, assetFor, parseChecksums, sha256File, isTrustedGithubDownload } = require('./update');
const { normalizeTheme, nativeThemeSource, themeById } = require('./themes');
const { pedidoDeTocar, urlDeBusca, TOCAR_PRIMEIRO } = require('./tocar');
const I18N = require('./i18n');
const INICIO = require('./inicio');
const { LEITURA, comandoJs, juntarMusica, escolherMusica, aplicarEscuro, prepararServico } = require('./player');

protocol.registerSchemesAsPrivileged([{ scheme: 'vmh-media', privileges: { standard: true, secure: true, supportFetchAPI: true, stream: true } }]);

// Teclas de mídia e controle pelo sistema (MPRIS) vêm do próprio Chromium.
app.commandLine.appendSwitch('enable-features', 'HardwareMediaKeyHandling,MediaSessionService');
app.commandLine.appendSwitch('disable-features', 'MediaRouter');
process.on('unhandledRejection', (e) => console.error('aviso:', e && e.message));
if (process.env.APPIMAGE) app.commandLine.appendSwitch('no-sandbox'); // AppImage não instala o helper de sandbox
app.setName('VibeMusic Hub');
// No Flatpak o atalho instalado tem o ID do app; o nome precisa bater para o ícone certo no Wayland.
const FLATPAK_ID = process.env.FLATPAK_ID || '';
if (process.platform === 'linux') app.setDesktopName(FLATPAK_ID ? `${FLATPAK_ID}.desktop` : 'vibemusic-hub.desktop');

const LINUX = (() => {
  let osReleaseText = '';
  try { osReleaseText = fs.readFileSync('/etc/os-release', 'utf8'); } catch {}
  return detectLinux({ osReleaseText, env: process.env, arch: process.arch, exists: p => fs.existsSync(p) });
})();
if (LINUX.sessionType === 'wayland') {
  app.commandLine.appendSwitch('ozone-platform-hint', 'auto');
  app.commandLine.appendSwitch('enable-features', 'WaylandWindowDecorations,HardwareMediaKeyHandling,MediaSessionService');
}

const SIDEBAR_W = 260, SIDEBAR_RAIL = 84, RAIL_BREAKPOINT = 1040;
let win, shellView, activeId = null;
const views = new Map();          // 'serviceId:contaIndex' -> WebContentsView
let state = null;                 // preferências salvas
// Idioma: 'auto' segue o sistema (português se o Linux estiver em português, inglês nos outros casos).
const systemLocales = () => { try { return app.getPreferredSystemLanguages?.().length ? app.getPreferredSystemLanguages() : [app.getLocale()]; } catch { return [process.env.LANG || '']; } };
const lang = () => I18N.resolveLang(state?.lang, systemLocales());
const tr = (k, v) => I18N.t(lang(), k, v);
let barraH = 0;                   // altura do player no rodapé, medida pelo shell
const BARRA_INFERIOR = 94;        // barra de navegação em tela estreita
let sleepTimer = null;
let tray = null;
const mediaTokens = new Map();
const approvedMedia = new Set();
let pendingOpenPaths = process.argv.slice(1).filter(p => kindOf(p));
const pedidoInicial = pedidoDeTocar(process.argv);

// ---------- preferências ----------
const stateFile = () => path.join(app.getPath('userData'), 'vibemusic-state.json');
function loadState() {
  const def = { lang: 'auto', casa: INICIO.normalizarCasa(null, Boolean(FLATPAK_ID)), installed: ['deezer', 'spotify'], accounts: {}, accSel: {}, theme: 'system', flags: { notif: true, discord: false, dnd: false }, tourDone: false, hibMin: '15', lastService: 'deezer', bounds: { width: 1180, height: 760 }, local: { items: [], folders: [], favorites: [], recents: [], playlists: [], queue: [], resume: {}, volume: 1, rate: 1, repeat: 'off', shuffle: false } };
  try {
    const loaded = Object.assign(def, JSON.parse(fs.readFileSync(stateFile(), 'utf8')));
    loaded.theme = normalizeTheme(loaded.theme);
    loaded.lang = I18N.normalizePref(loaded.lang);
    loaded.casa = INICIO.normalizarCasa(loaded.casa, Boolean(FLATPAK_ID));
    loaded.local = Object.assign(def.local, loaded.local || {});
    for (const item of loaded.local.items || []) if (item && item.path && kindOf(item.path)) approvedMedia.add(path.resolve(item.path));
    return loaded;
  } catch { return def; }
}
function saveState() { try { fs.writeFileSync(stateFile(), JSON.stringify(state, null, 1)); } catch {} }

// ---------- Widevine (castlabs) ----------
// O componente é baixado na primeira abertura. Não trava a janela: só espera antes de carregar um serviço.
const wvReady = (async () => {
  try {
    const { components } = require('electron');
    if (components && components.whenReady) await Promise.race([components.whenReady(), new Promise(r => setTimeout(r, 40000))]);
  } catch (e) { console.error('Widevine indisponível:', e && e.message); }
})();

// ---------- mídia local segura ----------
function approveItems(items) {
  for (const item of items) approvedMedia.add(path.resolve(item.path));
  return items;
}
function mediaUrlFor(file) {
  const resolved = path.resolve(String(file || ''));
  if (!approvedMedia.has(resolved) || !kindOf(resolved)) return null;
  try { if (!fs.statSync(resolved).isFile()) return null; } catch { return null; }
  const token = crypto.randomBytes(24).toString('hex');
  mediaTokens.set(token, resolved);
  return `vmh-media://media/${token}`;
}
function registerMediaProtocol() {
  protocol.handle('vmh-media', request => {
    const token = new URL(request.url).pathname.replace(/^\//, '');
    const file = mediaTokens.get(token);
    if (!file || !approvedMedia.has(file)) return new Response('Não autorizado', { status: 403 });
    return net.fetch(pathToFileURL(file).toString(), { headers: request.headers });
  });
}
function openPathsInShell(paths) {
  const items = approveItems(scanPaths(paths));
  if (!items.length) return;
  if (shellView && !shellView.webContents.isDestroyed()) shellView.webContents.send('open-local', items);
  else pendingOpenPaths = items.map(i => i.path);
}

// ---------- visões dos serviços ----------
const CHROME_UA = () => `Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/${process.versions.chrome} Safari/537.36`;
const accounts = id => state.accounts[id] || ['Pessoal'];
// Hosts exatos que podem abrir janela de login dentro do app: os provedores
// de login (Google, Facebook, Apple) e os hosts oficiais dos serviços.
const HOSTS_DE_LOGIN = new Set([
  'accounts.google.com', 'facebook.com', 'www.facebook.com', 'appleid.apple.com',
  'accounts.spotify.com', 'login.tidal.com', 'www.amazon.com.br', 'amazon.com.br',
  ...SERVICES.map(s => new URL(s.url).hostname)
]);
const keyOf = (id, i) => `${id}:${i}`;
const partitionOf = (id, i) => `persist:vmh-${id}-${i}`;

function ensureView(id, acc) {
  const key = keyOf(id, acc);
  if (views.has(key)) return views.get(key);
  const svc = SERVICES.find(s => s.id === id);
  const v = new WebContentsView({ webPreferences: { partition: partitionOf(id, acc), contextIsolation: true, sandbox: true, backgroundThrottling: false } });
  v.webContents.setUserAgent(CHROME_UA());
  // Links externos abrem no navegador do sistema; logins (OAuth) abrem numa janela própria.
  v.webContents.setWindowOpenHandler(({ url }) => {
    let u;
    try { u = new URL(url); } catch { return { action: 'deny' }; }
    if (u.protocol !== 'https:') return { action: 'deny' };
    // Janela de login (OAuth) só para hosts EXATOS conhecidos: nada de regex
    // frouxa, que casava facebook.com.evil.com ou login.<qualquer-coisa> e
    // abria página de phishing sem barra de endereço. Host fora da lista
    // abre no navegador do sistema, onde o endereço fica visível.
    if (HOSTS_DE_LOGIN.has(u.hostname)) {
      return { action: 'allow', overrideBrowserWindowOptions: { width: 520, height: 720, autoHideMenuBar: true, parent: win, webPreferences: { contextIsolation: true, sandbox: true, nodeIntegration: false } } };
    }
    shell.openExternal(url); return { action: 'deny' };
  });
  v.webContents.on('page-title-updated', () => notifyShell());
  v.webContents.on('before-input-event', (e, input) => {
    if (input.type === 'keyDown' && (input.control || input.meta) && String(input.key).toLowerCase() === 'k') {
      e.preventDefault(); showShell(); shellView.webContents.send('palette');
    }
  });
  v.webContents.on('did-fail-load', (_e, code, desc, url, isMain) => { if (isMain && code !== -3 && shellView && !shellView.webContents.isDestroyed()) shellView.webContents.send('load-error', { id, desc }); });
  const preparo = prepararServico(v.webContents, temaEscuro());
  Promise.all([wvReady, preparo]).then(() => { if (!v.webContents.isDestroyed()) v.webContents.loadURL(svc.url); });
  v.__preparo = preparo;
  views.set(key, v);
  return v;
}

// O shell ocupa a janela toda e o serviço fica por cima, só na área do conteúdo:
// assim a barra lateral e o player do rodapé aparecem em qualquer tela sem cobrir nada.
function currentBounds() {
  const [w, h] = win.getContentSize();
  const side = w <= 760 ? 0 : (w <= RAIL_BREAKPOINT ? SIDEBAR_RAIL : SIDEBAR_W);
  const rodape = barraH + (w <= 760 ? BARRA_INFERIOR : 0);
  return { x: side, y: 0, width: Math.max(0, w - side), height: Math.max(0, h - rodape) };
}
function placeActive() {
  if (!activeId || !win) return;
  const v = views.get(activeId);
  if (v) v.setBounds(currentBounds());
}

function showService(id) {
  const acc = (state.accSel[id] || 0);
  const key = keyOf(id, acc);
  for (const [k, v] of views) if (k !== key && win.contentView.children.includes(v)) win.contentView.removeChildView(v);
  const v = ensureView(id, acc);
  if (!win.contentView.children.includes(v)) win.contentView.addChildView(v);
  activeId = key; state.lastService = id; saveState();
  setShellBounds();
  sendLayout();
  enviarPlayer();
}
// Pedido do Marvin: abre a busca do serviço dentro do app e tenta tocar o primeiro resultado.
function tocarBusca(pedido) {
  if (!pedido || !win || !shellView) return;
  if (!pedido.fundo) { if (win.isMinimized()) win.restore(); win.show(); win.focus(); }
  shellView.webContents.executeJavaScript(`addService(${JSON.stringify(pedido.servico)})`).catch(() => {});
  const v = ensureView(pedido.servico, state.accSel[pedido.servico] || 0);
  Promise.all([wvReady, v.__preparo]).then(() => {
    if (v.webContents.isDestroyed()) return;
    let tentativas = 0;
    const tentar = () => {
      if (v.webContents.isDestroyed() || tentativas++ >= 8) return;
      v.webContents.executeJavaScript(TOCAR_PRIMEIRO).then(ok => { if (!ok) setTimeout(tentar, 1500); }).catch(() => setTimeout(tentar, 1500));
    };
    v.webContents.once('did-finish-load', () => setTimeout(tentar, 2500));
    v.webContents.loadURL(urlDeBusca(pedido.texto));
  });
}
function showShell() {
  if (activeId) { const v = views.get(activeId); if (v && win.contentView.children.includes(v)) win.contentView.removeChildView(v); }
  activeId = null;
  setShellBounds();
  sendLayout();
  enviarPlayer();
}
function setShellBounds() {
  const [w, h] = win.getContentSize();
  shellView.setBounds({ x: 0, y: 0, width: w, height: h });
  placeActive();
}

function hibernate(id) {
  for (const [k, v] of [...views]) if (k.startsWith(id + ':')) {
    if (win.contentView.children.includes(v)) win.contentView.removeChildView(v);
    try { v.webContents.close(); } catch {}
    views.delete(k);
    if (activeId === k) activeId = null;
    // O player continua na tela com a última música; tocar de novo reabre o serviço.
    if (k === miniKey && musicas.has(k)) musicas.set(k, { ...musicas.get(k), playing: false, dorme: true }); else musicas.delete(k);
  }
}
function esquecerMusica(id) {
  for (const k of [...musicas.keys()]) if (k.startsWith(id + ':')) musicas.delete(k);
  atualizarMini();
}

function playerCmd(js) { const v = views.get(activeId); if (v) v.webContents.executeJavaScript(js).catch(() => {}); }
const PAUSE_ALL = `document.querySelectorAll('audio,video').forEach(m=>{try{m.pause()}catch(e){}})`;
function pauseEverything() { for (const v of views.values()) v.webContents.executeJavaScript(PAUSE_ALL).catch(() => {}); }

// ---------- janela ----------
async function createWindow() {
  win = new BrowserWindow({
    width: state.bounds.width, height: state.bounds.height, minWidth: 360, minHeight: 560,
    title: 'VibeMusic Hub', icon: path.join(__dirname, '..', 'build', 'icon.png'),
    backgroundColor: themeById(state.theme).colors.bg, autoHideMenuBar: true, show: false
  });
  win.setMenuBarVisibility(false);
  shellView = new WebContentsView({ webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, sandbox: true, nodeIntegration: false } });
  win.contentView.addChildView(shellView);
  shellView.webContents.loadFile(path.join(__dirname, 'shell', 'index.html'));
  shellView.webContents.on('did-finish-load', () => { sendLayout(); notifyShell(); ultimoEnvio = ''; enviarPlayer(); });
  const [w, h] = win.getContentSize(); shellView.setBounds({ x: 0, y: 0, width: w, height: h });
  // A janela não carrega página própria (tudo fica no shellView), então 'ready-to-show' nunca dispara.
  // Mostra quando o shell termina de carregar, com uma garantia de 4s.
  // Pedido do Marvin com --fundo: a janela abre minimizada, sem tomar a tela, e a música toca atrás.
  const reveal = () => {
    if (!win || win.isDestroyed() || win.isVisible()) return;
    if (pedidoInicial && pedidoInicial.fundo) { win.showInactive(); win.minimize(); } else win.show();
  };
  shellView.webContents.once('did-finish-load', reveal);
  setTimeout(reveal, 4000);
  win.on('resize', () => { const [W, H] = win.getContentSize(); state.bounds = { width: W, height: H }; setShellBounds(); sendLayout(); });
  // Fechar a janelinha no X vale até a pessoa voltar ao app; depois ela aparece de novo ao sair.
  win.on('focus', () => { miniFechado = false; atualizarMini(); });
  win.on('blur', () => atualizarMini());
  win.on('close', saveState);
  win.on('closed', () => { win = null; destruirMini(); });
  nativeTheme.themeSource = nativeThemeSource(state.theme);
  nativeTheme.on('updated', retemarServicos);
}

function sendLayout() {
  if (!shellView || shellView.webContents.isDestroyed() || !win) return;
  shellView.webContents.send('layout', { w: win.getContentSize()[0], h: win.getContentSize()[1], mode: activeId ? 'service' : 'full' });
}
function notifyShell() {
  if (!shellView || shellView.webContents.isDestroyed()) return;
  const active = {};
  for (const [k, v] of views) { const [id] = k.split(':'); active[id] = { title: v.webContents.getTitle(), audible: v.webContents.isCurrentlyAudible() }; }
  shellView.webContents.send('runtime', { active, activeId: activeId ? activeId.split(':')[0] : null });
}

function trayMenu() {
  if (!tray) return;
  tray.setContextMenu(Menu.buildFromTemplate([
    { label: tr('tray.open'), click: () => { win?.show(); win?.focus(); } },
    { label: tr('tray.pause'), click: () => { pauseEverything(); shellView?.webContents.send('pause-local'); } },
    { type: 'separator' },
    { label: tr('tray.quit'), click: () => app.quit() },
  ]));
}
function createTray() {
  if (tray || process.platform !== 'linux' || !LINUX.support.tray) return;
  try {
    tray = new Tray(path.join(__dirname, '..', 'build', 'icon.png'));
    tray.setToolTip('VibeMusic Hub');
    trayMenu();
    tray.on('click', () => { if (!win) return; win.isVisible() ? win.hide() : (win.show(), win.focus()); });
  } catch (e) { console.error('Bandeja indisponível:', e.message); tray = null; }
}

// ---------- tema dos serviços e mini player ----------
const temaEscuro = () => nativeTheme.shouldUseDarkColors;
function retemarServicos() {
  for (const v of views.values()) aplicarEscuro(v.webContents, temaEscuro());
}

let mini = null, miniKey = null, miniFechado = false, ultimoEnvio = '';
const musicas = new Map();        // 'serviceId:contaIndex' -> última música conhecida do serviço
const miniCores = () => themeById(state.theme === 'system' ? (temaEscuro() ? 'dark' : 'light') : state.theme).colors;
function destruirMini() { if (mini && !mini.isDestroyed()) mini.destroy(); mini = null; }
function criarMini() {
  const area = screen.getPrimaryDisplay().workArea;
  mini = new BrowserWindow({
    width: 380, height: 86, x: area.x + area.width - 396, y: area.y + area.height - 102,
    frame: false, resizable: false, maximizable: false, fullscreenable: false, skipTaskbar: true, show: false,
    title: 'VibeMusic Hub - mini player', backgroundColor: miniCores().surface,
    webPreferences: { preload: path.join(__dirname, 'mini', 'mini-preload.js'), contextIsolation: true, sandbox: true, nodeIntegration: false }
  });
  mini.setAlwaysOnTop(true, 'floating');
  mini.setVisibleOnAllWorkspaces(true);
  mini.on('closed', () => { mini = null; });
  mini.loadFile(path.join(__dirname, 'mini', 'index.html'));
}
// Lê a música de um serviço. Num computador ocupado o site demora a responder: não empilha pedidos
// e, enquanto espera, vale o que já se sabia.
async function lerServico(key, v) {
  const wc = v.webContents;
  if (wc.isDestroyed()) return;
  let leitura;
  if (!v.__lendo) {
    v.__lendo = true;
    const pedido = wc.executeJavaScript(LEITURA).catch(() => undefined).finally(() => { v.__lendo = false; });
    leitura = await Promise.race([pedido, new Promise(r => setTimeout(r, 800))]);
  }
  if (wc.isDestroyed() || views.get(key) !== v) return;
  const svc = SERVICES.find(s => s.id === key.split(':')[0]);
  const info = juntarMusica(musicas.get(key), leitura, { audivel: wc.isCurrentlyAudible(), titulo: wc.getTitle(), servico: svc.name });
  if (info) musicas.set(key, info);
}
function estadoDoPlayer() {
  const m = miniKey && musicas.get(miniKey);
  if (!m) return null;
  const [id, acc] = miniKey.split(':');
  return { id, acc: Number(acc), title: m.title, artist: m.artist, art: m.art, playing: m.playing, service: SERVICES.find(s => s.id === id).name };
}
// Player do rodapé do app. No próprio serviço que toca, o player dele já está na tela.
function enviarPlayer() {
  if (!shellView || shellView.webContents.isDestroyed()) return;
  const p = estadoDoPlayer();
  const dados = p && { ...p, aqui: activeId === miniKey };
  const texto = JSON.stringify(dados);
  if (texto === ultimoEnvio) return;
  ultimoEnvio = texto;
  shellView.webContents.send('player', dados);
}
async function atualizarMini() {
  if (!win) return;
  await Promise.all([...views].map(([key, v]) => lerServico(key, v)));
  if (!win) return;
  miniKey = escolherMusica(musicas, miniKey);
  enviarPlayer();
  const p = estadoDoPlayer();
  // A janelinha flutuante é para quando a pessoa está em outro programa; dentro do app há o player do rodapé.
  if (!p || miniFechado || win.isFocused()) { if (mini) mini.hide(); return; }
  if (!mini) criarMini();
  if (mini.webContents.isLoading()) return;
  mini.webContents.send('mini-estado', { ...p, colors: miniCores(), lang: lang() });
  if (!mini.isVisible()) mini.showInactive();
}
function abrirServicoTocando() {
  const p = estadoDoPlayer();
  if (!p || !win) return;
  if (win.isMinimized()) win.restore();
  win.show(); win.focus();
  shellView.webContents.send('abrir-servico', { id: p.id, acc: p.acc });
}
function comandarPlayer(cmd) {
  if (!win || !miniKey) return;
  if (cmd === 'open') return abrirServicoTocando();
  const v = views.get(miniKey), m = musicas.get(miniKey);
  if (!v) return abrirServicoTocando();   // o serviço dormiu para poupar memória
  const js = comandoJs(cmd, m?.playing);
  if (!js) return;
  v.webContents.executeJavaScript(js, true).then(ok => {
    if (!ok && cmd === 'toggle') return abrirServicoTocando();
    setTimeout(atualizarMini, 250);
  }).catch(() => {});
}
ipcMain.on('mini-cmd', (e, cmd) => {
  if (!mini || e.sender !== mini.webContents) return;
  if (cmd === 'close') { miniFechado = true; mini.hide(); return; }
  comandarPlayer(cmd);
});
ipcMain.on('player-cmd', (e, cmd) => { if (shellView && e.sender === shellView.webContents) comandarPlayer(cmd); });
setInterval(atualizarMini, 1000);

// ---------- IPC ----------
ipcMain.handle('init', () => ({ services: SERVICES, state, lang: lang(), flatpak: Boolean(FLATPAK_ID), version: app.getVersion(), chrome: process.versions.chrome, electron: process.versions.electron, linux: LINUX, display: (() => { try { const d = screen.getPrimaryDisplay(); return { scaleFactor: d.scaleFactor, size: d.size }; } catch { return null; } })(), pendingOpen: approveItems(scanPaths(pendingOpenPaths)) }));
ipcMain.handle('widevine', async () => {
  try {
    const { components } = require('electron');
    if (!components || !components.whenReady) return { ok: false, msg: tr('wv.noWidevine') };
    await components.whenReady();
    return { ok: true, status: JSON.stringify(components.status ? components.status() : {}) };
  } catch (e) { return { ok: false, msg: String((e && e.message) || e) }; }
});
ipcMain.handle('save', (_e, patch) => {
  const allowed = ['lang', 'casa', 'installed', 'accounts', 'accSel', 'theme', 'flags', 'tourDone', 'hibMin', 'lastService', 'local'];
  const clean = {};
  for (const key of allowed) if (Object.prototype.hasOwnProperty.call(patch || {}, key)) clean[key] = patch[key];
  if (clean.local) {
    clean.local.items = (clean.local.items || []).filter(i => i && i.path && kindOf(i.path)).slice(0, 5000);
    for (const item of clean.local.items) approvedMedia.add(path.resolve(item.path));
  }
  if (Object.prototype.hasOwnProperty.call(clean, 'theme')) clean.theme = normalizeTheme(clean.theme);
  if (Object.prototype.hasOwnProperty.call(clean, 'lang')) clean.lang = I18N.normalizePref(clean.lang);
  if (clean.casa) clean.casa = INICIO.normalizarCasa(clean.casa, Boolean(FLATPAK_ID));
  Object.assign(state, clean); patch = clean;
  if (patch.theme) { nativeTheme.themeSource = nativeThemeSource(patch.theme); retemarServicos(); if (win && !win.isDestroyed()) win.setBackgroundColor(themeById(patch.theme).colors.bg); }
  if (Object.prototype.hasOwnProperty.call(patch, 'lang')) trayMenu();
  saveState(); return { ok: true, lang: lang() };
});
ipcMain.on('show-service', (_e, id) => showService(id));
ipcMain.on('show-shell', () => showShell());
ipcMain.on('hibernate', (_e, id) => { hibernate(id); notifyShell(); });
ipcMain.on('remove-service', (_e, id) => { hibernate(id); esquecerMusica(id); notifyShell(); });
// Apaga os logins guardados de um serviço (todas as contas): fecha as visões
// e limpa cookies/cache/armazenamento de cada sessão isolada. A conta continua
// listada (remover da lista deslocaria os índices e misturaria sessões).
ipcMain.handle('clear-sessions', async (_e, id) => {
  if (!SERVICES.some(s => s.id === id)) return false;
  hibernate(id);
  esquecerMusica(id);
  const total = Math.max(accounts(id).length, 1);
  for (let i = 0; i < total; i++) {
    const ses = session.fromPartition(partitionOf(id, i));
    await ses.clearStorageData();
    await ses.clearCache();
  }
  notifyShell();
  return true;
});
ipcMain.on('account-changed', (_e, id) => { if (activeId && activeId.startsWith(id + ':')) showService(id); });
ipcMain.on('barra-altura', (_e, h) => { const n = Math.max(0, Math.min(400, Math.round(Number(h) || 0))); if (n !== barraH) { barraH = n; placeActive(); } });
ipcMain.on('media', (_e, cmd) => {
  if (cmd === 'pause') pauseEverything();
  else if (cmd === 'playpause') playerCmd(`(()=>{const m=[...document.querySelectorAll('audio,video')];if(!m.length)return;const p=m.find(x=>!x.paused);if(p)m.forEach(x=>x.pause());else m[0].play()})()`);
});
ipcMain.on('sleep', (_e, minutes) => {
  if (sleepTimer) { clearTimeout(sleepTimer); sleepTimer = null; }
  if (minutes > 0) sleepTimer = setTimeout(() => { pauseEverything(); sleepTimer = null; shellView.webContents.send('sleep-done'); }, minutes * 60000);
});
ipcMain.on('open-external', (_e, url) => { if (/^https:\/\//.test(url)) shell.openExternal(url); });
ipcMain.on('notify', (_e, t) => { if (state.flags.notif && !state.flags.dnd && Notification.isSupported()) new Notification({ title: String(t.title || 'VibeMusic Hub').slice(0, 120), body: String(t.body || '').slice(0, 240) }).show(); });

ipcMain.handle('local-pick', async (_e, mode) => {
  const filters = [
    { name: tr('dlg.media'), extensions: ['mp3', 'm4a', 'aac', 'ogg', 'oga', 'opus', 'flac', 'wav', 'webm', 'mp4', 'm4v', 'ogv', 'mov', 'mkv'] },
    { name: tr('dlg.all'), extensions: ['*'] },
  ];
  const result = await dialog.showOpenDialog(win, {
    title: tr(mode === 'folder' ? 'dlg.folder' : 'dlg.files'),
    properties: mode === 'folder' ? ['openDirectory', 'multiSelections'] : ['openFile', 'multiSelections'],
    filters,
  });
  if (result.canceled) return [];
  return approveItems(scanPaths(result.filePaths));
});
ipcMain.handle('local-add-paths', (_e, paths) => approveItems(scanPaths(Array.isArray(paths) ? paths.slice(0, 100) : [])));
ipcMain.handle('local-url', (_e, file) => mediaUrlFor(file));
ipcMain.handle('local-subtitle', async (_e, file) => {
  const resolved = path.resolve(String(file || ''));
  if (!isSubtitle(resolved)) return null;
  const mediaBase = resolved.replace(/\.(srt|vtt)$/i, '');
  const ownsMedia = [...approvedMedia].some(p => p.replace(/\.[^.]+$/, '') === mediaBase);
  if (!ownsMedia) return null;
  const text = await fs.promises.readFile(resolved, 'utf8');
  return srtToVtt(text.slice(0, 2_000_000));
});
ipcMain.handle('local-refresh', (_e, paths) => approveItems((Array.isArray(paths) ? paths : []).map(p => { try { return describeFile(p); } catch { return null; } }).filter(Boolean)));
ipcMain.on('miniplayer', (_e, on) => { if (win) { win.setAlwaysOnTop(Boolean(on), 'floating'); if (on) win.setSize(420, 320); } });
ipcMain.on('local-playing', () => pauseEverything());

// ---------- notícias da página inicial ----------
// Lista curta do servidor da Vetorial (só título, endereço, fonte e data). Vale 6 horas; sem internet, fica a última guardada.
const noticiasFile = () => path.join(app.getPath('userData'), 'noticias.json');
let noticiasTentativa = 0;
ipcMain.handle('home-news', async () => {
  let guardada = null;
  try { guardada = JSON.parse(fs.readFileSync(noticiasFile(), 'utf8')); } catch {}
  const itens = INICIO.conferirNoticias(guardada);
  // lista vazia vale só meia hora: pode ter saído notícia nova
  const nova = guardada && Date.now() - guardada.em < (itens.length ? INICIO.VALIDADE : 1800000) && Date.now() >= guardada.em;
  if (nova) return { itens, offline: false };
  if (Date.now() - noticiasTentativa < 60000) return { itens, offline: true };
  noticiasTentativa = Date.now();
  try {
    const res = await fetch(INICIO.NOTICIAS_URL, { signal: AbortSignal.timeout(8000), headers: { Accept: 'application/json' } });
    if (!res.ok) throw new Error(String(res.status));
    const dados = await res.json();
    if (!Array.isArray(dados.itens)) throw new Error('resposta');
    fs.writeFileSync(noticiasFile(), JSON.stringify({ em: Date.now(), itens: dados.itens.slice(0, 20) }));
    noticiasTentativa = 0;
    return { itens: INICIO.conferirNoticias(dados), offline: false };
  } catch { return { itens, offline: true }; }
});

async function latestRelease() {
  const res = await fetch('https://api.github.com/repos/tonysantquees95-code/vibemusic-hub/releases/latest', { headers: { 'User-Agent': 'VibeMusic-Hub', Accept: 'application/vnd.github+json' } });
  if (!res.ok) throw new Error(tr('upd.github', { status: res.status }));
  return res.json();
}
ipcMain.handle('update-check', async () => {
  try {
    const rel = await latestRelease();
    if (FLATPAK_ID) return { ok: true, current: app.getVersion(), latest: String(rel.tag_name || '').replace(/^v/, ''), hasUpdate: compareVersions(rel.tag_name, app.getVersion()) > 0, asset: null, url: rel.html_url, notes: String(rel.body || '').slice(0, 4000), package: 'Flatpak', flatpak: true };
    const asset = assetFor(rel, LINUX.family);
    return { ok: true, current: app.getVersion(), latest: String(rel.tag_name || '').replace(/^v/, ''), hasUpdate: compareVersions(rel.tag_name, app.getVersion()) > 0, asset: asset ? { name: asset.name, size: asset.size } : null, url: rel.html_url, notes: String(rel.body || '').slice(0, 4000), package: LINUX.recommendedPackage };
  } catch (e) { return { ok: false, msg: e.message }; }
});
ipcMain.handle('update-download', async () => {
  // No Flatpak quem atualiza é a loja de apps (Flathub); baixar .deb/AppImage aqui não serviria.
  if (FLATPAK_ID) return { ok: false, msg: tr('upd.flatpak') };
  try {
    const rel = await latestRelease();
    const asset = assetFor(rel, LINUX.family);
    const sumsAsset = (rel.assets || []).find(a => /^SHA256SUMS(\.txt)?$/i.test(a.name));
    if (!asset || !sumsAsset) throw new Error(tr('upd.noAsset'));
    if (!isTrustedGithubDownload(asset.browser_download_url) || !isTrustedGithubDownload(sumsAsset.browser_download_url)) throw new Error(tr('upd.untrusted'));
    const sums = parseChecksums(await (await fetch(sumsAsset.browser_download_url)).text());
    const expected = sums[asset.name];
    if (!expected) throw new Error(tr('upd.noSum'));
    const dest = path.join(app.getPath('downloads'), path.basename(asset.name));
    const res = await fetch(asset.browser_download_url);
    if (!res.ok || !res.body) throw new Error(tr('upd.dlFail', { status: res.status }));
    const out = fs.createWriteStream(dest);
    for await (const chunk of res.body) out.write(chunk);
    await new Promise((resolve, reject) => out.end(err => err ? reject(err) : resolve()));
    const actual = await sha256File(dest);
    if (actual !== expected) { await fs.promises.unlink(dest).catch(() => {}); throw new Error(tr('upd.badSum')); }
    return { ok: true, path: dest, name: asset.name, sha256: actual };
  } catch (e) { return { ok: false, msg: e.message }; }
});
ipcMain.handle('open-path', async (_e, file) => {
  const downloads = path.resolve(app.getPath('downloads'));
  const resolved = path.resolve(String(file || ''));
  if (!resolved.startsWith(downloads + path.sep)) return tr('upd.badPath');
  return shell.openPath(resolved);
});

// auto-hibernação: serviços parados e fora de uso vão dormir
setInterval(() => {
  const mins = parseInt(state?.hibMin || '0', 10);
  if (!mins) return;
  for (const [k, v] of [...views]) {
    if (k === activeId) { v.__idle = Date.now(); continue; }
    if (v.webContents.isCurrentlyAudible()) { v.__idle = Date.now(); continue; }
    if (!v.__idle) v.__idle = Date.now();
    if (Date.now() - v.__idle > mins * 60000) { hibernate(k.split(':')[0]); notifyShell(); }
  }
  notifyShell();
}, 15000);

// ---------- ciclo de vida ----------
const lock = app.requestSingleInstanceLock();
if (!lock) app.quit();
else {
  app.on('second-instance', (_e, argv) => {
    const pedido = pedidoDeTocar(argv);
    if (win && !(pedido && pedido.fundo)) { if (win.isMinimized()) win.restore(); win.show(); win.focus(); }
    openPathsInShell(argv.filter(p => kindOf(p)));
    tocarBusca(pedido);
  });
  app.on('open-file', (e, file) => { e.preventDefault(); openPathsInShell([file]); });
  const boot = async () => {
    state = loadState();
    if (process.env.VMH_SIZE) { const [w, h] = process.env.VMH_SIZE.split('x').map(Number); state.bounds = { width: w, height: h }; }
    if (process.env.VMH_FRESH) { state.tourDone = !!process.env.VMH_TOURDONE; }
    if (process.env.VMH_THEME) state.theme = normalizeTheme(process.env.VMH_THEME);
    registerMediaProtocol();
    await createWindow();
    createTray();
    if (process.env.VMH_VIEW) setTimeout(() => { shellView.webContents.executeJavaScript(`go(${JSON.stringify(process.env.VMH_VIEW)})`).catch(() => {}); }, 2500);
    if (process.env.VMH_PLAY_FIRST) setTimeout(() => { shellView.webContents.executeJavaScript(`(() => { const i = (st.local.items || [])[0]; if (i) playLocal(i.id); })()`).catch(() => {}); }, 3200);
    if (process.env.VMH_SHOT) setTimeout(async () => { try { const img = await shellView.webContents.capturePage(); fs.writeFileSync(process.env.VMH_SHOT, img.toPNG()); } catch (e) { console.error(e); } app.quit(); }, Number(process.env.VMH_SHOT_DELAY || 7000));
    if (pedidoInicial) setTimeout(() => tocarBusca(pedidoInicial), 2500);
    if (process.env.VMH_OPEN) setTimeout(() => { shellView.webContents.executeJavaScript(`go('svc:${process.env.VMH_OPEN}')`).catch(() => {}); }, 3500);
  };
  app.whenReady().then(boot);
  app.on('window-all-closed', () => app.quit());
}
