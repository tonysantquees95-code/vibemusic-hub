'use strict';
const $ = id => document.getElementById(id);
const IC = {
  play: '<svg class="i" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>',
  pause: '<svg class="i" viewBox="0 0 24 24" fill="currentColor"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>',
  check: '<svg class="i" viewBox="0 0 24 24"><path d="M5 12l5 5 9-10"/></svg>',
  trash: '<svg class="i" viewBox="0 0 24 24"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg>',
  open: '<svg class="i" viewBox="0 0 24 24"><path d="M14 4h6v6M20 4l-9 9M18 14v5H5V6h5"/></svg>',
  search: '<svg class="i" viewBox="0 0 24 24"><circle cx="11" cy="11" r="6"/><path d="M20 20l-4-4"/></svg>',
  plus: '<svg class="i" viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>',
  moon: '<svg class="i" viewBox="0 0 24 24"><path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z"/></svg>',
  leaf: '<svg class="i" viewBox="0 0 24 24"><path d="M5 19c0-9 5-14 15-14 0 10-5 15-14 15M5 19l8-8"/></svg>',
  home: '<svg class="i" viewBox="0 0 24 24"><path d="M4 11l8-7 8 7M6 10v10h12V10"/></svg>',
  guide: '<svg class="i" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.4-1 .9-1 1.7M12 17h.01"/></svg>',
  insta: '<svg class="i" viewBox="0 0 24 24"><rect x="4" y="4" width="16" height="16" rx="5"/><circle cx="12" cy="12" r="3.6"/><path d="M16.8 7.2h.01"/></svg>',
  folder: '<svg class="i" viewBox="0 0 24 24"><path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg>',
  close: '<svg class="i" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  music: '<svg class="i" viewBox="0 0 24 24"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>',
  video: '<svg class="i" viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m10 9 5 3-5 3z"/></svg>',
  heart: '<svg class="i" viewBox="0 0 24 24"><path d="M12 20s-7-4.5-9-9a5 5 0 0 1 9-3 5 5 0 0 1 9 3c-2 4.5-9 9-9 9z"/></svg>',
  next: '<svg class="i" viewBox="0 0 24 24" fill="currentColor"><path d="M6 5v14l9-7zM17 5h2v14h-2z"/></svg>',
  prev: '<svg class="i" viewBox="0 0 24 24" fill="currentColor"><path d="M18 5v14l-9-7zM5 5h2v14H5z"/></svg>',
  expand: '<svg class="i" viewBox="0 0 24 24"><path d="M8 3H3v5M16 3h5v5M8 21H3v-5M16 21h5v-5"/></svg>',
  // engrenagem de verdade (8 dentes e furo no meio), o mesmo desenho do vetorial-kit da suíte
  gear: '<svg class="i" viewBox="0 0 24 24"><path d="M10.3 2.6h3.4l.5 2.4a7.5 7.5 0 0 1 1.9 1.1l2.3-.8 1.7 2.9-1.8 1.6a7.6 7.6 0 0 1 0 2.2l1.8 1.6-1.7 2.9-2.3-.8a7.5 7.5 0 0 1-1.9 1.1l-.5 2.4h-3.4l-.5-2.4a7.5 7.5 0 0 1-1.9-1.1l-2.3.8-1.7-2.9 1.8-1.6a7.6 7.6 0 0 1 0-2.2L3.9 8.2l1.7-2.9 2.3.8a7.5 7.5 0 0 1 1.9-1.1z"/><circle cx="12" cy="12" r="3"/></svg>'
};

let S = [], st = {}, info = {};
let rt = { active: {}, activeId: null };
let view = 'home', ov = null, q = '', hl = 0, tour = 0, confirm = null;
let sleepSel = 0, sleepLeft = 0, wv = { s: 'idle' }, upd = '';
let lay = { w: 1180, mode: 'full' };
let nowPlaying = null, dockSrc = 'svc';
let localFilter = 'all', localQ = '', currentLocalId = null, localQueue = [], miniMode = false, subtitleUrl = '';
const THEME_API = window.VMH_THEMES;
const I18N = window.VMH_I18N;
const INICIO = window.VMH_INICIO;
let dicaN = INICIO.dicaDoDia(new Date()), noticias = { itens: [], offline: false };
let LANG = 'pt-BR';
const T = (k, v) => I18N.t(LANG, k, v);
const themeName = th => I18N.themeText(LANG, th.id);
const svcDesc = s => T('svc.' + s.id);
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

const isOn = s => st.installed.includes(s.id);
const get = id => S.find(x => x.id === id);
const accs = id => st.accounts[id] || [T('acc.personal')];
const mono = s => `<span class="mono" style="background:${s.c}">${s.m}</span>`;
const fmt = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
const persist = () => window.vmh.save({ lang: st.lang, installed: st.installed, accounts: st.accounts, accSel: st.accSel, theme: st.theme, casa: st.casa, flags: st.flags, hibMin: st.hibMin, tourDone: st.tourDone, lastService: st.lastService, local: st.local });
const audible = id => !!(rt.active[id] && rt.active[id].audible);
const anyAudible = () => Object.keys(rt.active).some(audible);
const eq = () => `<span class="eqm" aria-label="${T('aria.playing')}"><i></i><i></i><i></i></span>`;

function logoSvg(sz) {
  return `<svg class="lg" width="${sz}" height="${sz}" viewBox="0 0 64 64" role="img" aria-label="${T('aria.logo')}"><defs><linearGradient id="lgG${sz}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff4f86"/><stop offset="1" stop-color="#ff9a4d"/></linearGradient></defs><rect width="64" height="64" rx="18" fill="url(#lgG${sz})"/><g fill="#fff"><rect class="b b1" x="9" y="13" width="7" height="38" rx="3.5"/><rect class="b b2" x="19.5" y="20" width="7" height="26" rx="3.5"/><rect class="b b3" x="30" y="26" width="7" height="14" rx="3.5"/><rect class="b b4" x="40.5" y="20" width="7" height="26" rx="3.5"/><rect class="b b5" x="51" y="13" width="7" height="38" rx="3.5"/></g></svg>`;
}
function vLogo(sz) {
  return `<svg width="${sz}" height="${sz}" viewBox="0 0 64 64" role="img" aria-label="${T('aria.vlogo')}"><defs><linearGradient id="vtG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff4fa3"/><stop offset="1" stop-color="#22d3ee"/></linearGradient></defs><path d="M6 8h14l12 30 12-30h14L39 57H25z" fill="url(#vtG)"/></svg>`;
}
function applyTheme(v) {
  const id = THEME_API.normalizeTheme(v);
  const r = document.documentElement;
  id === 'system' ? r.removeAttribute('data-theme') : r.setAttribute('data-theme', id);
  return id;
}
function setTheme(v) {
  st.theme = applyTheme(v);
  persist();
}
function themeCards() {
  const cur = THEME_API.normalizeTheme(st.theme);
  return `<div class="theme-grid" role="radiogroup" aria-label="${T('aria.themes')}">${THEME_API.THEMES.map(t => {
    const c = t.colors, on = cur === t.id, tx = themeName(t);
    return `<button class="theme-card ${on ? 'on' : ''}" role="radio" aria-checked="${on}" data-theme="${t.id}" aria-label="${esc(T('aria.theme', { name: tx.name }))}">
      <span class="theme-preview" aria-hidden="true" style="background:${c.bg};border-color:${c.line}">
        <span class="tp-side" style="background:${c.surface}"><i class="tp-dot" style="background:${c.accent}"></i><i style="background:${c.mute}"></i><i style="background:${c.surface2}"></i></span>
        <span class="tp-main" style="background:${c.surface}"><i style="background:${c.ink};width:72%"></i><i style="background:${c.mute};width:92%"></i><i style="background:${c.accent};width:44%"></i><i style="background:${c.accent2};width:58%"></i></span>
      </span>
      <span class="theme-meta"><span class="grow"><b>${esc(tx.name)}</b><span>${esc(tx.description)}</span></span><span class="theme-check">${IC.check}</span></span>
    </button>`;
  }).join('')}</div>`;
}

function applyLangStatic() {
  document.documentElement.lang = LANG;
  const side = document.querySelector('.side'); if (side) side.setAttribute('aria-label', T('aria.side'));
  const by = $('brandBy'); if (by) by.textContent = T('app.by');
  const sec = $('secServices'); if (sec) sec.textContent = T('nav.myServices');
  const dock = $('playerDock'); if (dock) dock.setAttribute('aria-label', T('aria.dock'));
}
async function setLang(pref) {
  st.lang = I18N.normalizePref(pref);
  const r = await window.vmh.save({ lang: st.lang });
  LANG = (r && r.lang) || I18N.resolveLang(st.lang, navigator.languages);
  applyLangStatic(); relabelDock(); draw(); buscarNoticias();
}
function relabelDock() {
  const dock = $('playerDock'); if (!dock) return;
  const L = { prev: 'dock.prev', toggle: 'dock.toggle', next: 'dock.next', shuffle: 'dock.shuffle', repeat: 'dock.repeat', pip: 'dock.pip', mini: 'dock.mini', full: 'dock.full' };
  for (const [k, key] of Object.entries(L)) dock.querySelector(`[data-player="${k}"]`)?.setAttribute('aria-label', T(key));
  $('dockSeek')?.setAttribute('aria-label', T('dock.pos')); $('dockRate')?.setAttribute('aria-label', T('dock.rate')); $('dockVolume')?.setAttribute('aria-label', T('dock.volume'));
  $('nowBar')?.setAttribute('aria-label', T('aria.nowBar')); drawNowBar();
  if (!currentLocalId) { $('dockTitle').textContent = T('dock.none'); $('dockSub').textContent = T('dock.pick'); }
}

/* ---------- barra lateral ---------- */
function navHtml(id, icon, label, extra) { $(id).innerHTML = `<span class="ico">${icon}</span><span class="lbl">${label}${extra || ''}</span>`; }
function side() {
  navHtml('navHome', IC.home, T('nav.home'));
  navHtml('navLocal', IC.folder, T('nav.local'));
  navHtml('navQ', IC.search, T('nav.goto'), '<span class="kbd">Ctrl K</span>');
  navHtml('navAdd', IC.plus, T('nav.add'));
  navHtml('navSet', IC.gear, T('nav.settings'));
  navHtml('navSleep', IC.moon, sleepLeft ? T('nav.sleepIn', { time: fmt(sleepLeft) }) : T('nav.sleep'));
  navHtml('navPause', IC.pause, T('nav.pauseAll'));
  $('navPause').classList.toggle('hide', !anyAudible());
  $('svcList').innerHTML = S.filter(isOn).map(s => {
    const on = view === 'svc:' + s.id;
    return `<button class="nav ${on ? 'on' : ''}" data-go="svc:${s.id}" aria-current="${on}">${mono(s)}<span class="lbl">${s.name}</span>${audible(s.id) ? eq() : ''}</button>`;
  }).join('');
  ['navHome:home', 'navLocal:local', 'navAdd:add', 'navSet:set'].forEach(p => { const [id, v] = p.split(':'); $(id).classList.toggle('on', view === v); });
}

/* ---------- telas ---------- */
/* ---------- início: dicas, notícias e apps da Vetorial Tech ---------- */
const cabecalho = (parte) => `<div class="novo-top"><h2>${T('casa.' + parte)}</h2><button class="icon-btn mini-x" data-casa="${parte}" title="${T('casa.hide')}" aria-label="${esc(T('casa.hideOne', { name: T('casa.' + parte) }))}">${IC.close}</button></div>`;
const diaCurto = (ms) => new Date(ms).toLocaleDateString(LANG, { day: 'numeric', month: 'long' });
function noticiasHtml() {
  // As notícias são em português: com o app em inglês, esta parte não aparece.
  if (!st.casa.noticias || LANG !== 'pt-BR' || !noticias.itens.length) return '';
  return `<section class="card">${cabecalho('noticias')}<div class="news">${noticias.itens.map((n, i) => `<button data-news="${i}"><b>${esc(n.titulo)}</b><span>${esc(n.fonte)} · ${diaCurto(n.data)}</span></button>`).join('')}</div>
  <span class="note">${T(noticias.offline ? 'casa.newsOff' : 'casa.newsNote')}</span></section>`;
}
function dicaHtml() {
  if (!st.casa.dicas) return '';
  const [ic, k] = INICIO.DICAS[dicaN];
  return `<section class="card dica">${cabecalho('dicas')}<div class="dica-corpo"><span class="ico">${IC[ic]}</span><div><b>${T(`dica.${k}T`)}</b><p>${T(`dica.${k}D`)}</p></div></div>
  <div class="row"><button class="btn" data-dica>${T('casa.nextTip')}</button></div></section>`;
}
function suiteHtml() {
  if (!st.casa.suite) return '';
  return `<section class="suite">${cabecalho('suite')}<div class="suite-grid">${INICIO.suiteDoDia(new Date()).map(a => `<button class="suite-app" data-ext="${INICIO.SITE + a.pagina}"><img src="apps/${a.id}.png" alt="" width="44" height="44"><span><b>${a.nome}</b><small>${T('suite.' + a.id)}</small></span></button>`).join('')}</div></section>`;
}
async function buscarNoticias() {
  if (!st.casa.noticias || LANG !== 'pt-BR') return;
  const antes = JSON.stringify(noticias);
  noticias = await window.vmh.homeNews().catch(() => noticias);
  if (view === 'home' && JSON.stringify(noticias) !== antes) main();
}
function homeView() {
  const h = new Date().getHours(), g = T(h < 12 ? 'home.morning' : h < 18 ? 'home.afternoon' : 'home.evening');
  const L = S.filter(isOn), c = get(st.lastService);
  const novas = noticiasHtml() + dicaHtml();
  const stateOf = s => T(audible(s.id) ? 'home.stPlaying' : rt.active[s.id] ? 'home.stOpen' : 'home.stClosed');
  return `<div class="wrap">
 <div class="topline"><span class="vt">${vLogo(24)} Vetorial Tech</span><a class="soc" data-ext="https://www.instagram.com/vetorial_tech/" role="button" tabindex="0" aria-label="${T('aria.insta')}">${IC.insta}</a></div>
 <section class="hero">${logoSvg(112)}<div class="txt"><span class="muted">${g}!</span><h1>VibeMusic Hub</h1><p class="muted" style="margin:0">${T('home.tagline')}</p><div class="row" style="margin-top:8px">${c && isOn(c) ? `<button class="btn pri" data-go="svc:${c.id}">${IC.play} ${T('home.continue', { name: c.name })}</button>` : `<button class="btn pri" data-go="add">${IC.plus} ${T('nav.add')}</button>`}<button class="btn" data-tour="open">${IC.guide} ${T('home.guide')}</button></div></div></section>
 ${novas ? `<div class="duas">${novas}</div>` : ''}
 <h2>${T('home.yourServices')}</h2>
 <div class="grid">${L.map(s => `<div class="card"><div class="top">${mono(s)}<div><b>${s.name}</b><div class="note">${stateOf(s)} · ${T('home.accounts', { n: accs(s.id).length })}</div></div></div><div class="row"><button class="btn pri" data-go="svc:${s.id}">${IC.play} ${T('home.open')}</button><button class="btn" data-go="manage:${s.id}">${T('home.manage')}</button></div></div>`).join('')}<div class="card"><div class="top"><span class="mono" style="background:var(--surface2);color:var(--accent)">${IC.plus}</span><b>${T('nav.add')}</b></div><button class="btn" data-go="add">${T('home.catalog')}</button></div></div>
 <h2>${T('home.yourFiles')}</h2><div class="card"><div class="top"><span class="mono" style="background:var(--accent)">${IC.folder}</span><div><b>${T('home.localLib')}</b><div class="note">${T('home.filesCount', { n: (st.local?.items || []).length })}</div></div></div><div class="row"><button class="btn pri" data-go="local">${IC.play} ${T('home.openLib')}</button><button class="btn" data-local-pick="files">${IC.plus} ${T('home.addFiles')}</button></div></div>
 ${suiteHtml()}
 <div class="row" style="align-items:center"><span class="note">VibeMusic Hub ${info.version || ''}</span><button class="btn" data-go="set">${T('nav.settings')}</button></div></div>`;
}
function addView() {
  return `<div class="wrap"><div><h1>${T('add.title')}</h1><p class="muted" style="margin:6px 0 0">${T('add.note')}</p></div>
 <div class="grid">${S.map(s => `<div class="card"><div class="top">${mono(s)}<div><b>${s.name}</b></div></div><p>${svcDesc(s)}</p>${isOn(s) ? `<button class="btn" data-go="svc:${s.id}">${IC.open} ${T('home.open')}</button>` : `<button class="btn pri" data-inst="${s.id}">${IC.plus} ${T('add.add')}</button>`}</div>`).join('')}</div></div>`;
}
function acctOpts(s) {
  const A = accs(s.id), c = st.accSel[s.id] || 0;
  return `<div class="seg" role="radiogroup" aria-label="${esc(T('aria.accounts', { name: s.name }))}">${A.map((n, i) => `<button class="opt ${c === i ? 'on' : ''}" role="radio" aria-checked="${c === i}" data-acc="${s.id}:${i}"><span class="dot">${IC.check}</span>${esc(n)}</button>`).join('')}<button class="btn" data-addacc="${s.id}">${IC.plus} ${T('manage.newAccount')}</button></div>`;
}
function manageView(id) {
  const s = get(id); if (!s) return addView();
  const open = !!rt.active[id];
  return `<div class="wrap"><div class="head">${mono(s)}<div class="grow"><h1>${s.name}</h1><div class="chips"><span class="chip ok">${IC.check} ${T('manage.added')}</span><span class="chip">${T('manage.isolated')}</span><span class="chip">${IC.leaf} ${T(audible(id) ? 'home.stPlaying' : open ? 'home.stOpen' : 'manage.closed')}</span></div></div>
 <div class="row"><button class="btn pri" data-go="svc:${s.id}">${IC.play} ${T('home.open')}</button></div></div>
 <section class="set"><h2>${T('manage.accounts')}</h2>${acctOpts(s)}<span class="note">${T('manage.accountsNote', { name: s.name })}</span></section>
 <section class="set"><h2>${T('manage.memory')}</h2><div class="note">${T('manage.memoryNote')}</div><div><button class="btn" data-hib="${s.id}" ${open ? '' : 'disabled'}>${IC.leaf} ${T('manage.hibernate')}</button></div></section>
 <section class="set"><h2>${T('manage.logins')}</h2><div class="note">${T('manage.loginsNote', { name: s.name })}</div><div class="row">${confirm === 'apagar:' + s.id ? `<button class="btn warn" data-clear="${s.id}">${IC.trash} ${T('manage.confirmClear')}</button><button class="btn" data-cancel>${T('manage.cancel')}</button>` : `<button class="btn" data-askclear="${s.id}">${IC.trash} ${T('manage.clear')}</button>`}</div></section>
 <section class="set"><h2>${T('manage.remove')}</h2><div class="note">${T('manage.removeNote', { name: s.name })}</div><div class="row">${confirm === s.id ? `<button class="btn warn" data-rm="${s.id}">${IC.trash} ${T('manage.confirmRemove')}</button><button class="btn" data-cancel>${T('manage.cancel')}</button>` : `<button class="btn" data-ask="${s.id}">${IC.trash} ${T('manage.remove')}</button>`}</div></section></div>`;
}
function opts(name, list, cur, at) {
  return `<div class="seg" role="radiogroup" aria-label="${name}">${list.map(([v, l]) => `<button class="opt ${cur === v ? 'on' : ''}" role="radio" aria-checked="${cur === v}" data-${at}="${v}"><span class="dot">${IC.check}</span>${l}</button>`).join('')}</div>`;
}
function wvUI() {
  if (wv.s === 'idle') return `<div><button class="btn" data-wv>${T('wv.test')}</button></div>`;
  if (wv.s === 'run') return `<span class="note">${T('wv.testing')}</span>`;
  if (wv.s === 'ok') return `<div><span class="chip ok">${IC.check} ${T('wv.ok')}</span></div>`;
  return `<div><span class="chip">${T('wv.err')}</span></div><span class="note">${esc(wv.msg || '')} ${T('wv.errNote')}</span>`;
}
function pkgLabel(v) {
  return String(v || 'AppImage').replace(' ou ', ` ${T('pkg.or')} `).replace('(arquitetura não validada)', T('pkg.unvalidated'));
}
const unk = v => (!v || v === 'desconhecido') ? T('set.unknown') : v;
function setView() {
  const L = info.linux || {};
  const langs = [['auto', T('set.langAuto')], ['pt-BR', 'Português (Brasil)'], ['en', 'English']];
  return `<div class="wrap"><h1>${T('set.title')}</h1>
 <section class="set"><h2>${T('set.lang')}</h2><div class="note">${T('set.langNote')}</div>${opts(T('aria.lang'), langs, st.lang || 'auto', 'lang')}</section>
 <section class="set"><h2>${T('set.look')}</h2><div class="note">${T('set.lookNote')}</div>${themeCards()}</section>
 <section class="set"><h2>${T('nav.home')}</h2><div class="note">${T('casa.setNote')}</div>${INICIO.PARTES.map(p => `<div class="linha-casa"><b>${T('casa.' + p)}</b>${opts(T('casa.' + p), [['1:' + p, T('casa.show')], ['0:' + p, T('casa.hide')]], (st.casa[p] ? '1:' : '0:') + p, 'casaset')}</div>`).join('')}</section>
 <section class="set"><h2>${T('set.mem')}</h2><div class="note">${T('set.memNote')}</div>${opts(T('aria.hibAfter'), [['0', T('set.never')], ['15', T('set.min', { n: 15 })], ['30', T('set.min', { n: 30 })], ['60', T('set.hour')]], String(st.hibMin), 'hmin')}</section>
 <section class="set"><h2>${T('set.wv')}</h2><div class="note">${T('set.wvNote')}</div>${wvUI()}</section>
 <section class="set"><h2>${T('set.keys')}</h2><div class="note">${T('set.keysNote')}</div></section>
 <section class="set"><h2>${T('set.linux')}</h2><div class="note">${esc(L.name || 'Linux')} ${esc(L.version || '')} · ${esc(unk(L.desktop))} · ${esc(unk(L.sessionType))} · ${esc(L.arch || '')}</div><div class="note">${esc(T('set.family', { v: L.family || '' }))} · ${esc(T('set.pm', { v: unk(L.packageManager) }))} · ${T('set.pkg')} <b>${esc(pkgLabel(L.recommendedPackage))}</b>${info.display ? ` · ${esc(T('set.scale', { v: info.display.scaleFactor }))}` : ''}</div>${(L.adjustmentKeys || []).map(k => `<div class="note">• ${esc(T('adj.' + k))}</div>`).join('')}<div><button class="btn" data-diag>${T('set.diag')}</button></div></section>
 <section class="set"><h2>${T('set.update')}</h2><div class="note">VibeMusic Hub ${info.version || ''} · Chromium ${info.chrome || ''} · Electron ${info.electron || ''}</div><div class="row"><button class="btn" data-upd>${T('set.check')}</button>${info.flatpak ? '' : `<button class="btn" data-upd-download>${T('set.download')}</button>`}</div>${upd ? `<span class="note">${esc(upd)}</span>` : ''}</section>
 <section class="set"><h2>${T('set.guide')}</h2><div><button class="btn" data-tour="open">${IC.guide} ${T('set.guideAgain')}</button></div></section></div>`;
}
function main() {
  let h;
  if (view === 'home') h = homeView();
  else if (view === 'local') h = localView();
  else if (view === 'add') h = addView();
  else if (view === 'set') h = setView();
  else if (view.startsWith('manage:')) h = manageView(view.slice(7));
  else h = homeView();
  $('main').innerHTML = h;
}

/* ---------- janelinhas ---------- */
function qItems() {
  const t = q.trim().toLowerCase();
  const it = [
    ...S.filter(isOn).map(s => ({ l: T('q.open', { name: s.name }), go: 'svc:' + s.id, s })),
    ...S.filter(s => !isOn(s)).map(s => ({ l: T('q.add', { name: s.name }), inst: s.id, s })),
    { l: T('nav.home'), go: 'home' }, { l: T('nav.local'), go: 'local' }, ...(st.local?.items || []).slice(0, 200).map(i => ({ l: T('q.play', { name: i.title }), local: i.id })), { l: T('nav.settings'), go: 'set' }, { l: T('nav.sleep'), ov: 'sl' }, { l: T('nav.pauseAll'), media: 'pause' },
    ...THEME_API.THEMES.map(t => ({ l: T('q.theme', { name: themeName(t).name }), theme: t.id }))
  ];
  return it.filter(x => x.l.toLowerCase().includes(t));
}
function resHtml() {
  const L = qItems(); hl = Math.min(hl, Math.max(0, L.length - 1));
  return L.map((x, i) => `<button class="nav ${i === hl ? 'hl' : ''}" data-qi="${i}">${x.s ? mono(x.s) : `<span class="ico">${IC.open}</span>`}<span class="lbl">${esc(x.l)}</span></button>`).join('') || `<p class="note">${T('q.none')}</p>`;
}
function tourHtml() {
  const P = [null, IC.home, IC.plus, IC.search, IC.leaf].map((ic, k) => [ic, T(`tour.${k + 1}t`), T(`tour.${k + 1}d`)]);
  const i = tour, t = P[i], last = i === P.length - 1;
  return `<div class="dlg tour" role="dialog" aria-label="${T('aria.tour')}"><div class="tc">${i === 0 ? logoSvg(92) : `<span class="ico big">${t[0]}</span>`}</div><h2 style="text-align:center">${t[1]}</h2><p class="muted" style="margin:0;text-align:center">${t[2]}</p><div class="stepdots" role="img" aria-label="${T('aria.step', { n: i + 1, total: P.length })}">${P.map((_, k) => `<i class="${k === i ? 'on' : ''}"></i>`).join('')}</div><div class="row" style="justify-content:space-between"><button class="btn" data-tour="${i ? 'prev' : 'skip'}">${T(i ? 'tour.back' : 'tour.skip')}</button><button class="btn pri" data-tour="${last ? 'skip' : 'next'}">${T(last ? 'tour.start' : 'tour.next')}</button></div></div>`;
}
function drawOv() {
  const o = $('ov'); o.classList.toggle('show', !!ov);
  if (!ov) { o.innerHTML = ''; return; }
  if (ov === 'q') o.innerHTML = `<div class="dlg" role="dialog" aria-label="${T('aria.goto')}"><input class="q" id="qi" placeholder="${T('q.placeholder')}" value="${q.replace(/"/g, '&quot;')}" autocomplete="off"><div class="res">${resHtml()}</div></div>`;
  else if (ov === 'tour') o.innerHTML = tourHtml();
  else o.innerHTML = `<div class="dlg" role="dialog" aria-label="${T('nav.sleep')}"><h2>${T('nav.sleep')}</h2><div class="note">${T('sleep.note')}</div><div class="seg" role="radiogroup" aria-label="${T('aria.time')}">${[[0, T('sleep.off')], [15, T('set.min', { n: 15 })], [30, T('set.min', { n: 30 })], [45, T('set.min', { n: 45 })], [60, T('set.hour')]].map(([v, l]) => `<button class="opt ${sleepSel === v ? 'on' : ''}" role="radio" aria-checked="${sleepSel === v}" data-sl="${v}"><span class="dot">${IC.check}</span>${l}</button>`).join('')}</div><div><button class="btn" data-close>${T('sleep.close')}</button></div></div>`;
}
function ovOpen(m) {
  if (m !== 'tour' && lay.mode === 'service') { view = 'home'; window.vmh.showShell(); draw(); }
  ov = m; q = ''; hl = 0; drawOv();
  if (m === 'q') setTimeout(() => { const i = $('qi'); i && i.focus(); }, 0);
}
function ovClose() { const wasTour = ov === 'tour'; ov = null; drawOv(); if (wasTour && !st.tourDone) { st.tourDone = true; persist(); } }
function tourAct(a) {
  if (a === 'next') { tour++; return drawOv(); }
  if (a === 'prev') { tour = Math.max(0, tour - 1); return drawOv(); }
  if (a === 'open') { tour = 0; return ovOpen('tour'); }
  ovClose();
}
function pick(i) {
  const x = qItems()[i]; if (!x) return;
  if (x.ov) return ovOpen(x.ov);
  ovClose();
  if (x.theme) { setTheme(x.theme); return draw(); }
  if (x.media) return window.vmh.media(x.media);
  if (x.inst) { addService(x.inst); return; }
  if (x.local) { go('local'); playLocal(x.local); return; }
  go(x.go);
}

/* ---------- ações ---------- */
function layout() {
  const bp = lay.w <= 760 ? 'bottom' : lay.w <= 1040 ? 'rail' : 'wide';
  document.body.className = `bp-${bp} ${lay.mode}`;
}
function draw() { layout(); side(); main(); }
let avisoT = null;
function aviso(texto) {
  const a = $('aviso'); a.textContent = texto; a.classList.add('show');
  clearTimeout(avisoT); avisoT = setTimeout(() => a.classList.remove('show'), 5000);
}
function go(v) {
  view = v; confirm = null;
  if (v === 'home') buscarNoticias();
  if (v.startsWith('svc:')) { const id = v.slice(4); st.lastService = id; persist(); window.vmh.showService(id); }
  else window.vmh.showShell();
  draw();
}
function addService(id) {
  if (!st.installed.includes(id)) st.installed.push(id);
  persist(); go('svc:' + id);
}

document.addEventListener('click', e => {
  if (e.target.id === 'ov') return ovClose();
  const ext = e.target.closest('[data-ext]'); if (ext) return window.vmh.openExternal(ext.dataset.ext);
  const b = e.target.closest('button'); if (!b) return;
  const d = b.dataset;
  if (b.id === 'navHome') return go('home');
  if (b.id === 'navLocal') return go('local');
  if (b.id === 'navQ') return ovOpen('q');
  if (b.id === 'navAdd') return go('add');
  if (b.id === 'navSet') return go('set');
  if (b.id === 'navSleep') return ovOpen('sl');
  if (b.id === 'navPause') return window.vmh.media('pause');
  if (d.now) return window.vmh.player(d.now);
  if (d.news) { const n = noticias.itens[+d.news]; if (n) window.vmh.openExternal(n.link); return; }
  if ('dica' in d) { dicaN = (dicaN + 1) % INICIO.DICAS.length; main(); return document.querySelector('[data-dica]')?.focus(); }
  if (d.casa) { st.casa[d.casa] = false; persist(); main(); return aviso(T('casa.hidden')); }
  if (d.casaset) { const [v, p] = d.casaset.split(':'); st.casa[p] = v === '1'; persist(); main(); return buscarNoticias(); }
  if (d.go) return go(d.go);
  if (d.tour) return tourAct(d.tour);
  if ('close' in d) return ovClose();
  if (d.qi !== undefined) return pick(+d.qi);
  if (d.inst) return addService(d.inst);
  if (d.sl !== undefined) { sleepSel = +d.sl; sleepLeft = sleepSel * 60; window.vmh.sleep(sleepSel); drawOv(); return side(); }
  if (d.hib) { window.vmh.hibernate(d.hib); return; }
  if (d.ask) { confirm = d.ask; return main(); }
  if (d.askclear) { confirm = 'apagar:' + d.askclear; return main(); }
  if (d.clear) { const id = d.clear; confirm = null; window.vmh.clearSessions(id).then(() => main()); return; }
  if ('cancel' in d) { confirm = null; return main(); }
  if (d.rm) { const id = d.rm; st.installed = st.installed.filter(x => x !== id); window.vmh.removeService(id); persist(); confirm = null; return go('home'); }
  if (d.acc) { const p = d.acc.split(':'); st.accSel[p[0]] = +p[1]; persist(); window.vmh.accountChanged(p[0]); return main(); }
  if (d.addacc) { const A = st.accounts[d.addacc] = (st.accounts[d.addacc] || [T('acc.personal')]).slice(); A.push([T('acc.work'), T('acc.family')][A.length - 1] || T('acc.n', { n: A.length + 1 })); st.accSel[d.addacc] = A.length - 1; persist(); window.vmh.accountChanged(d.addacc); return main(); }
  if (d.theme) { setTheme(d.theme); return main(); }
  if (d.lang) { setLang(d.lang); return; }
  if (d.hmin !== undefined) { st.hibMin = d.hmin; persist(); return main(); }
  if ('wv' in d) { wv = { s: 'run' }; main(); window.vmh.widevine().then(r => { wv = r.ok ? { s: 'ok' } : { s: 'err', msg: r.msg }; if (view === 'set') main(); }); return; }
  if ('diag' in d) { navigator.clipboard?.writeText(JSON.stringify({ version: info.version, linux: info.linux, display: info.display }, null, 2)); upd = T('set.diagDone'); return main(); }
  if ('upd' in d) { upd = T('upd.checking'); main(); window.vmh.updateCheck().then(r => { upd = r.ok ? (r.hasUpdate ? T('upd.available', { v: r.latest, pkg: r.asset?.name || (r.flatpak ? T('upd.flatpakPkg') : pkgLabel(r.package)) }) : T('upd.latest', { v: r.current })) : T('upd.fail', { msg: r.msg }); if (view === 'set') main(); }); return; }
  if ('updDownload' in d) { upd = T('upd.downloading'); main(); window.vmh.updateDownload().then(r => { upd = r.ok ? T('upd.done', { path: r.path }) : T('upd.notDone', { msg: r.msg }); if (view === 'set') main(); if (r.ok) window.vmh.openPath(r.path); }); return; }
  if (handleLocalClick(d, b)) return;
});
document.addEventListener('input', e => { if (e.target.id === 'localQ') { localQ = e.target.value; const el = $('localList'); if (el) el.innerHTML = localListHtml(); return; } if (e.target.id === 'qi') { q = e.target.value; hl = 0; const r = document.querySelector('#ov .res'); if (r) r.innerHTML = resHtml(); } });
document.addEventListener('keydown', e => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); return ov ? ovClose() : ovOpen('q'); }
  if (!ov) return;
  if (e.key === 'Escape') return ovClose();
  if (ov === 'q') {
    const n = Math.max(1, qItems().length); const r = () => { const el = document.querySelector('#ov .res'); if (el) el.innerHTML = resHtml(); };
    if (e.key === 'ArrowDown') { e.preventDefault(); hl = (hl + 1) % n; r(); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); hl = (hl - 1 + n) % n; r(); }
    else if (e.key === 'Enter') { e.preventDefault(); pick(hl); }
  }
});

setInterval(() => {
  if (sleepLeft > 0) { sleepLeft--; if (sleepLeft === 0) sleepSel = 0; side(); if (ov === 'sl') drawOv(); }
}, 1000);

window.vmh.on('layout', l => { lay = l; if (l.mode === 'full' && view.startsWith('svc:')) view = 'home'; draw(); });
window.vmh.on('runtime', r => { rt = r; if (anyAudible()) pauseLocal(); side(); if (view === 'home' || view.startsWith('manage:')) main(); });
window.vmh.on('player', p => {
  const comecou = p?.playing && !(nowPlaying?.playing && nowPlaying.id === p.id);
  nowPlaying = p;
  if (comecou) pauseLocal();   // um som de cada vez
  if (p?.playing && $('localMedia')?.paused !== false) dockSrc = 'svc';
  drawNowBar(); updateDock();
});
window.vmh.on('abrir-servico', ({ id, acc }) => {
  if ((st.accSel[id] || 0) !== acc) { st.accSel[id] = acc; persist(); }
  ovClose(); go('svc:' + id);
});
window.vmh.on('palette', () => { view = 'home'; draw(); ovOpen('q'); });
window.vmh.on('sleep-done', () => { sleepLeft = 0; sleepSel = 0; pauseLocal(); side(); });
window.vmh.on('pause-local', () => pauseLocal());
window.vmh.on('open-local', items => { addLocalItems(items); go('local'); if (items[0]) playLocal(items[0].id, items.map(i => i.id)); });

/* ---------- biblioteca e player local ---------- */
const localById = id => (st.local?.items || []).find(i => i.id === id);
function addLocalItems(items) {
  const map = new Map((st.local.items || []).map(i => [i.path, i]));
  for (const item of items || []) map.set(item.path, { ...(map.get(item.path) || {}), ...item });
  st.local.items = [...map.values()].sort((a, b) => a.title.localeCompare(b.title, LANG));
  persist();
  if (view === 'local' || view === 'home') main();
  side();
}
function filteredLocal() {
  const q = localQ.trim().toLowerCase();
  let items = [...(st.local.items || [])];
  if (localFilter === 'audio' || localFilter === 'video') items = items.filter(i => i.kind === localFilter);
  if (localFilter === 'fav') items = items.filter(i => st.local.favorites.includes(i.id));
  if (localFilter === 'recent') items = st.local.recents.map(localById).filter(Boolean);
  if (q) items = items.filter(i => [i.title, i.artist, i.album, i.path].join(' ').toLowerCase().includes(q));
  return items;
}
function localListHtml() {
  const items = filteredLocal();
  if (!items.length) return `<div class="empty"><span class="ico big">${IC.folder}</span><b>${T('local.empty')}</b><span class="note">${T('local.emptyNote')}</span></div>`;
  return items.map(i => `<div class="local-row ${i.id === currentLocalId ? 'on' : ''}">
    ${i.cover ? `<img class="cover" src="${i.cover}" alt="">` : `<span class="mono" style="background:${i.kind === 'video' ? '#7c3aed' : 'var(--accent)'}">${i.kind === 'video' ? IC.video : IC.music}</span>`}
    <button class="local-main" data-local-play="${i.id}"><b>${esc(i.title)}</b><span>${esc([i.artist, i.album, T(i.kind === 'video' ? 'local.video' : 'local.music')].filter(Boolean).join(' · '))}</span></button>
    <button class="icon-btn ${st.local.favorites.includes(i.id) ? 'fav' : ''}" data-local-fav="${i.id}" aria-label="${T('local.fav')}">${IC.heart}</button>
    <button class="icon-btn" data-local-queue="${i.id}" aria-label="${T('local.queue')}">${IC.plus}</button>
    <button class="icon-btn" data-local-remove="${i.id}" aria-label="${T('local.remove')}">${IC.trash}</button>
  </div>`).join('');
}
function localView() {
  const filters = [['all',T('local.all')],['audio',T('local.songs')],['video',T('local.videos')],['fav',T('local.favs')],['recent',T('local.recent')]];
  return `<div class="wrap local-wrap"><div class="head"><span class="mono" style="background:var(--accent)">${IC.folder}</span><div class="grow"><h1>${T('nav.local')}</h1><div class="note">${T('local.note')}</div></div>
  <div class="row"><button class="btn pri" data-local-pick="files">${IC.plus} ${T('local.files')}</button><button class="btn" data-local-pick="folder">${IC.folder} ${T('local.folder')}</button></div></div>
  <input class="q local-search" id="localQ" placeholder="${T('local.search')}" value="${esc(localQ)}">
  <div class="seg">${filters.map(([v,l]) => `<button class="opt ${localFilter===v?'on':''}" data-local-filter="${v}"><span class="dot">${IC.check}</span>${l}</button>`).join('')}</div>
  <section class="set"><h2>${T('local.library')}</h2><div id="localList" class="local-list">${localListHtml()}</div></section>
  <section class="set"><h2>${T('local.queueTitle')}</h2><div class="note">${T('local.queueNote', { n: localQueue.length, repeat: T({ all: 'local.repAll', one: 'local.repOne' }[st.local.repeat] || 'local.repOff'), shuffle: T(st.local.shuffle ? 'local.on' : 'local.offShuffle') })}</div>
  <div class="row"><input class="q grow-input" id="playlistName" placeholder="${T('local.plName')}"><button class="btn" data-playlist-create>${T('local.plSave')}</button></div>
  ${(st.local.playlists || []).map((p,idx) => `<div class="row playlist-row"><b>${esc(p.name)}</b><span class="note">${T('local.items', { n: p.items.length })}</span><button class="btn" data-playlist-play="${idx}">${IC.play} ${T('local.play')}</button><button class="btn" data-playlist-delete="${idx}">${IC.trash} ${T('local.delete')}</button></div>`).join('') || `<span class="note">${T('local.noPl')}</span>`}</section></div>`;
}
function renderDock() {
  const dock = $('playerDock'); if (!dock) return;
  dock.innerHTML = `<video id="localMedia" playsinline></video>
  <div class="dock-info"><b id="dockTitle">${T('dock.none')}</b><span id="dockSub">${T('dock.pick')}</span>
  <div class="dock-progress"><span id="dockTime">0:00</span><input id="dockSeek" type="range" min="0" max="1000" value="0" aria-label="${T('dock.pos')}"><span id="dockDur">0:00</span></div></div>
  <div class="dock-controls">
    <button class="icon-btn" data-player="prev" aria-label="${T('dock.prev')}">${IC.prev}</button>
    <button class="icon-btn main-play" data-player="toggle" aria-label="${T('dock.toggle')}">${IC.play}</button>
    <button class="icon-btn" data-player="next" aria-label="${T('dock.next')}">${IC.next}</button>
    <button class="icon-btn" data-player="shuffle" aria-label="${T('dock.shuffle')}">⇄</button>
    <button class="icon-btn" data-player="repeat" aria-label="${T('dock.repeat')}">↻</button>
    <select id="dockRate" aria-label="${T('dock.rate')}">${[0.5,0.75,1,1.25,1.5,2].map(r=>`<option value="${r}">${r}x</option>`).join('')}</select>
    <input id="dockVolume" type="range" min="0" max="1" step="0.01" value="1" aria-label="${T('dock.volume')}">
    <button class="icon-btn" data-player="pip" aria-label="${T('dock.pip')}">${IC.video}</button>
    <button class="icon-btn" data-player="mini" aria-label="${T('dock.mini')}">${IC.expand}</button>
    <button class="icon-btn" data-player="full" aria-label="${T('dock.full')}">${IC.expand}</button>
  </div>`;
  const media = $('localMedia');
  media.volume = st.local?.volume ?? 1; media.playbackRate = st.local?.rate ?? 1;
  $('dockVolume').value = media.volume; $('dockRate').value = String(media.playbackRate);
  media.addEventListener('play', () => { window.vmh.localPlaying(); dockSrc = 'local'; drawNowBar(); updateDock(); });
  media.addEventListener('pause', () => { saveResume(); updateDock(); });
  media.addEventListener('timeupdate', () => { updateDockTime(); if (Math.floor(media.currentTime) % 5 === 0) saveResume(false); });
  media.addEventListener('loadedmetadata', () => { const item = localById(currentLocalId); if (item) { item.duration = media.duration; persist(); } updateDockTime(); });
  media.addEventListener('ended', () => nextLocal(false));
  media.addEventListener('error', () => { $('dockSub').textContent = T('dock.codec'); });
  $('dockSeek').addEventListener('input', e => { if (media.duration) media.currentTime = media.duration * Number(e.target.value) / 1000; });
  $('dockVolume').addEventListener('input', e => { media.volume = Number(e.target.value); st.local.volume = media.volume; persist(); });
  $('dockRate').addEventListener('change', e => { media.playbackRate = Number(e.target.value); st.local.rate = media.playbackRate; persist(); });
}
/* player do serviço que está tocando: aparece em toda tela, menos dentro do próprio serviço */
function drawNowBar() {
  const bar = $('nowBar'); if (!bar) return;
  const p = nowPlaying, s = p && get(p.id);
  const on = !!(s && !p.aqui && (dockSrc === 'svc' || !localById(currentLocalId)));
  bar.classList.toggle('hide', !on);
  if (!on) return;
  if (!bar.firstChild) bar.innerHTML = `<button class="now-open" data-now="open"><span class="now-cover" id="nowCover"></span><span class="now-txt"><b id="nowTitle"></b><span id="nowSub"></span></span></button>
  <div class="dock-controls"><button class="icon-btn" data-now="previous">${IC.prev}</button><button class="icon-btn main-play" data-now="toggle"></button><button class="icon-btn" data-now="next">${IC.next}</button></div>`;
  const btn = c => bar.querySelector(`[data-now="${c}"]`);
  for (const [c, k] of [['open', 'mini.open'], ['previous', 'mini.prev'], ['toggle', 'mini.toggle'], ['next', 'mini.next']]) { btn(c).setAttribute('aria-label', T(k)); btn(c).title = T(k); }
  $('nowTitle').textContent = p.title;
  $('nowSub').textContent = [p.artist, s.name].filter(Boolean).join(' · ');
  btn('toggle').innerHTML = p.playing ? IC.pause : IC.play;
  const cover = $('nowCover'), art = /^(https:|data:)/.test(p.art) ? p.art : '';
  if (cover.dataset.art !== art + '|' + s.id) {
    cover.dataset.art = art + '|' + s.id;
    cover.innerHTML = mono(s);
    if (art) { const img = new Image(); img.alt = ''; img.onload = () => { if (cover.dataset.art === art + '|' + s.id) cover.replaceChildren(img); }; img.src = art; }
  }
}
function updateDock() {
  const dock = $('playerDock'), media = $('localMedia'), item = localById(currentLocalId);
  if (!dock || !media) return;
  dock.classList.toggle('hide', !item || (dockSrc === 'svc' && !!nowPlaying));
  dock.classList.toggle('video', item?.kind === 'video');
  dock.classList.toggle('mini', miniMode);
  if (item) { $('dockTitle').textContent = item.title; $('dockSub').textContent = [item.artist, item.album].filter(Boolean).join(' · ') || item.path; }
  const btn = dock.querySelector('[data-player="toggle"]'); if (btn) btn.innerHTML = media.paused ? IC.play : IC.pause;
  dock.querySelector('[data-player="shuffle"]')?.classList.toggle('fav', !!st.local.shuffle);
  dock.querySelector('[data-player="repeat"]')?.classList.toggle('fav', st.local.repeat !== 'off');
}
function updateDockTime() {
  const media = $('localMedia'); if (!media) return;
  $('dockTime').textContent = fmt(media.currentTime || 0);
  $('dockDur').textContent = fmt(media.duration || 0);
  if (media.duration) $('dockSeek').value = Math.round(media.currentTime / media.duration * 1000);
}
function saveResume(persistNow = true) {
  const media = $('localMedia'); if (!media || !currentLocalId) return;
  st.local.resume[currentLocalId] = media.currentTime || 0;
  if (persistNow) persist();
}
async function playLocal(id, queueIds) {
  const item = localById(id); if (!item) return;
  if (queueIds?.length) localQueue = [...queueIds];
  else if (!localQueue.includes(id)) localQueue = filteredLocal().map(i => i.id);
  st.local.queue = localQueue;
  currentLocalId = id;
  st.local.recents = [id, ...(st.local.recents || []).filter(x => x !== id)].slice(0, 100);
  const url = await window.vmh.localUrl(item.path);
  const media = $('localMedia');
  if (!url || !media) { upd = T('local.notFound'); return; }
  media.querySelectorAll('track').forEach(t => t.remove());
  if (subtitleUrl) URL.revokeObjectURL(subtitleUrl);
  media.src = url;
  media.playbackRate = st.local.rate || 1;
  const resume = Number(st.local.resume[id] || 0);
  media.addEventListener('loadedmetadata', function once() { media.removeEventListener('loadedmetadata', once); if (resume > 5 && resume < media.duration - 10) media.currentTime = resume; });
  if (item.subtitles?.length) {
    const vtt = await window.vmh.localSubtitle(item.subtitles[0]);
    if (vtt) { subtitleUrl = URL.createObjectURL(new Blob([vtt], { type: 'text/vtt' })); const track = document.createElement('track'); track.kind = 'subtitles'; track.label = T('local.subtitle'); track.srclang = LANG === 'en' ? 'en' : 'pt'; track.src = subtitleUrl; track.default = true; media.appendChild(track); }
  }
  persist(); updateDock();
  if (view === 'local') main();
  try { await media.play(); } catch {}
  if ('mediaSession' in navigator) {
    navigator.mediaSession.metadata = new MediaMetadata({ title: item.title, artist: item.artist || T('local.localFile'), album: item.album || 'VibeMusic Hub', artwork: item.cover ? [{ src: item.cover }] : [] });
    navigator.mediaSession.setActionHandler('play', () => media.play());
    navigator.mediaSession.setActionHandler('pause', () => media.pause());
    navigator.mediaSession.setActionHandler('nexttrack', () => nextLocal(true));
    navigator.mediaSession.setActionHandler('previoustrack', () => prevLocal());
  }
  window.vmh.notify({ title: item.title, body: item.artist || T('local.playingLocal') });
}
function pauseLocal() { const m = $('localMedia'); if (m && !m.paused) m.pause(); }
function nextLocal(manual) {
  if (!localQueue.length) return;
  const cur = localQueue.indexOf(currentLocalId);
  let next = -1;
  if (st.local.repeat === 'one' && !manual) next = cur;
  else if (st.local.shuffle && localQueue.length > 1) { do { next = Math.floor(Math.random() * localQueue.length); } while (next === cur); }
  else { next = cur + 1; if (next >= localQueue.length) next = st.local.repeat === 'all' ? 0 : -1; }
  if (next >= 0) playLocal(localQueue[next], localQueue); else updateDock();
}
function prevLocal() {
  const media = $('localMedia');
  if (media && media.currentTime > 5) { media.currentTime = 0; return; }
  const cur = localQueue.indexOf(currentLocalId);
  if (cur > 0) playLocal(localQueue[cur - 1], localQueue);
}
function handleLocalClick(d, b) {
  if (d.localPick) { window.vmh.localPick(d.localPick).then(items => { addLocalItems(items); if (items.length) go('local'); }); return true; }
  if (d.localFilter) { localFilter = d.localFilter; main(); return true; }
  if (d.localPlay) { playLocal(d.localPlay); return true; }
  if (d.localFav) { const id = d.localFav; st.local.favorites = st.local.favorites.includes(id) ? st.local.favorites.filter(x => x !== id) : [...st.local.favorites, id]; persist(); main(); return true; }
  if (d.localQueue) { if (!localQueue.includes(d.localQueue)) localQueue.push(d.localQueue); st.local.queue = localQueue; persist(); main(); return true; }
  if (d.localRemove) { st.local.items = st.local.items.filter(i => i.id !== d.localRemove); localQueue = localQueue.filter(x => x !== d.localRemove); persist(); main(); return true; }
  if ('playlistCreate' in d) { const name = $('playlistName')?.value.trim() || T('local.plDefault', { n: (st.local.playlists.length || 0) + 1 }); st.local.playlists.push({ name, items: [...localQueue] }); persist(); main(); return true; }
  if (d.playlistPlay !== undefined) { const p = st.local.playlists[+d.playlistPlay]; if (p?.items.length) playLocal(p.items[0], p.items); return true; }
  if (d.playlistDelete !== undefined) { st.local.playlists.splice(+d.playlistDelete, 1); persist(); main(); return true; }
  if (d.player) {
    const media = $('localMedia');
    if (d.player === 'toggle') media?.paused ? media.play() : media?.pause();
    if (d.player === 'next') nextLocal(true);
    if (d.player === 'prev') prevLocal();
    if (d.player === 'shuffle') { st.local.shuffle = !st.local.shuffle; persist(); updateDock(); }
    if (d.player === 'repeat') { st.local.repeat = st.local.repeat === 'off' ? 'all' : st.local.repeat === 'all' ? 'one' : 'off'; persist(); updateDock(); if (view === 'local') main(); }
    if (d.player === 'full') media?.requestFullscreen?.();
    if (d.player === 'pip') media?.requestPictureInPicture?.().catch(() => {});
    if (d.player === 'mini') { miniMode = !miniMode; window.vmh.miniplayer(miniMode); updateDock(); }
    return true;
  }
  return false;
}
document.addEventListener('dragover', e => { e.preventDefault(); document.body.classList.add('dragging'); });
document.addEventListener('dragleave', () => document.body.classList.remove('dragging'));
document.addEventListener('drop', async e => {
  e.preventDefault(); document.body.classList.remove('dragging');
  const paths = [...e.dataTransfer.files].map(f => window.vmh.pathForFile(f)).filter(Boolean);
  const items = await window.vmh.localAddPaths(paths);
  addLocalItems(items); go('local'); if (items[0]) playLocal(items[0].id, items.map(i => i.id));
});

(async () => {
  const init = await window.vmh.init();
  S = init.services; st = init.state; info = init;
  st.lang = I18N.normalizePref(st.lang); LANG = info.lang || I18N.resolveLang(st.lang, navigator.languages); applyLangStatic();
  st.accSel = st.accSel || {}; st.accounts = st.accounts || {};
  st.local = Object.assign({ items: [], folders: [], favorites: [], recents: [], playlists: [], queue: [], resume: {}, volume: 1, rate: 1, repeat: 'off', shuffle: false }, st.local || {});
  localQueue = st.local.queue || [];
  renderDock();
  new ResizeObserver(() => window.vmh.dockHeight($('dockRow').offsetHeight)).observe($('dockRow'));
  drawNowBar();
  if (info.pendingOpen?.length) { addLocalItems(info.pendingOpen); view = 'local'; }
  st.theme = applyTheme(st.theme);
  st.casa = INICIO.normalizarCasa(st.casa, info.flatpak);
  $('logoSide').innerHTML = logoSvg(38);
  draw();
  buscarNoticias();
  if (!st.tourDone) { tour = 0; ovOpen('tour'); }
})();
