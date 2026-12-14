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
  music: '<svg class="i" viewBox="0 0 24 24"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>',
  video: '<svg class="i" viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m10 9 5 3-5 3z"/></svg>',
  heart: '<svg class="i" viewBox="0 0 24 24"><path d="M12 20s-7-4.5-9-9a5 5 0 0 1 9-3 5 5 0 0 1 9 3c-2 4.5-9 9-9 9z"/></svg>',
  next: '<svg class="i" viewBox="0 0 24 24" fill="currentColor"><path d="M6 5v14l9-7zM17 5h2v14h-2z"/></svg>',
  prev: '<svg class="i" viewBox="0 0 24 24" fill="currentColor"><path d="M18 5v14l-9-7zM5 5h2v14H5z"/></svg>',
  expand: '<svg class="i" viewBox="0 0 24 24"><path d="M8 3H3v5M16 3h5v5M8 21H3v-5M16 21h5v-5"/></svg>',
  gear: '<svg class="i" viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>'
};

let S = [], st = {}, info = {};
let rt = { active: {}, activeId: null };
let view = 'home', ov = null, q = '', hl = 0, tour = 0, confirm = null;
let sleepSel = 0, sleepLeft = 0, wv = { s: 'idle' }, upd = '';
let lay = { w: 1180, mode: 'full' };
let localFilter = 'all', localQ = '', currentLocalId = null, localQueue = [], miniMode = false, subtitleUrl = '';
const THEME_API = window.VMH_THEMES;
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

const isOn = s => st.installed.includes(s.id);
const get = id => S.find(x => x.id === id);
const accs = id => st.accounts[id] || ['Pessoal'];
const mono = s => `<span class="mono" style="background:${s.c}">${s.m}</span>`;
const fmt = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
const persist = () => window.vmh.save({ installed: st.installed, accounts: st.accounts, accSel: st.accSel, theme: st.theme, flags: st.flags, hibMin: st.hibMin, tourDone: st.tourDone, lastService: st.lastService, local: st.local });
const audible = id => !!(rt.active[id] && rt.active[id].audible);
const anyAudible = () => Object.keys(rt.active).some(audible);
const eq = '<span class="eqm" aria-label="Tocando"><i></i><i></i><i></i></span>';

function logoSvg(sz) {
  return `<svg class="lg" width="${sz}" height="${sz}" viewBox="0 0 64 64" role="img" aria-label="Logo VibeMusic Hub"><defs><linearGradient id="lgG${sz}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff4f86"/><stop offset="1" stop-color="#ff9a4d"/></linearGradient></defs><rect width="64" height="64" rx="18" fill="url(#lgG${sz})"/><g fill="#fff"><rect class="b b1" x="9" y="13" width="7" height="38" rx="3.5"/><rect class="b b2" x="19.5" y="20" width="7" height="26" rx="3.5"/><rect class="b b3" x="30" y="26" width="7" height="14" rx="3.5"/><rect class="b b4" x="40.5" y="20" width="7" height="26" rx="3.5"/><rect class="b b5" x="51" y="13" width="7" height="38" rx="3.5"/></g></svg>`;
}
function vLogo(sz) {
  return `<svg width="${sz}" height="${sz}" viewBox="0 0 64 64" role="img" aria-label="Logo Vetorial Tech"><defs><linearGradient id="vtG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff4fa3"/><stop offset="1" stop-color="#22d3ee"/></linearGradient></defs><path d="M6 8h14l12 30 12-30h14L39 57H25z" fill="url(#vtG)"/></svg>`;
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
  return `<div class="theme-grid" role="radiogroup" aria-label="Temas prontos">${THEME_API.THEMES.map(t => {
    const c = t.colors, on = cur === t.id;
    return `<button class="theme-card ${on ? 'on' : ''}" role="radio" aria-checked="${on}" data-theme="${t.id}" aria-label="Tema ${esc(t.name)}">
      <span class="theme-preview" aria-hidden="true" style="background:${c.bg};border-color:${c.line}">
        <span class="tp-side" style="background:${c.surface}"><i class="tp-dot" style="background:${c.accent}"></i><i style="background:${c.mute}"></i><i style="background:${c.surface2}"></i></span>
        <span class="tp-main" style="background:${c.surface}"><i style="background:${c.ink};width:72%"></i><i style="background:${c.mute};width:92%"></i><i style="background:${c.accent};width:44%"></i><i style="background:${c.accent2};width:58%"></i></span>
      </span>
      <span class="theme-meta"><span class="grow"><b>${esc(t.name)}</b><span>${esc(t.description)}</span></span><span class="theme-check">${IC.check}</span></span>
    </button>`;
  }).join('')}</div>`;
}

/* ---------- barra lateral ---------- */
function navHtml(id, icon, label, extra) { $(id).innerHTML = `<span class="ico">${icon}</span><span class="lbl">${label}${extra || ''}</span>`; }
function side() {
  navHtml('navHome', IC.home, 'Início');
  navHtml('navLocal', IC.folder, 'Meus arquivos');
  navHtml('navQ', IC.search, 'Ir para…', '<span class="kbd">Ctrl K</span>');
  navHtml('navAdd', IC.plus, 'Adicionar serviço');
  navHtml('navSet', IC.gear, 'Ajustes');
  navHtml('navSleep', IC.moon, sleepLeft ? 'Dorme em ' + fmt(sleepLeft) : 'Timer para dormir');
  navHtml('navPause', IC.pause, 'Pausar tudo');
  $('navPause').classList.toggle('hide', !anyAudible());
  $('svcList').innerHTML = S.filter(isOn).map(s => {
    const on = view === 'svc:' + s.id;
    return `<button class="nav ${on ? 'on' : ''}" data-go="svc:${s.id}" aria-current="${on}">${mono(s)}<span class="lbl">${s.name}</span>${audible(s.id) ? eq : ''}</button>`;
  }).join('');
  ['navHome:home', 'navLocal:local', 'navAdd:add', 'navSet:set'].forEach(p => { const [id, v] = p.split(':'); $(id).classList.toggle('on', view === v); });
}

/* ---------- telas ---------- */
function homeView() {
  const h = new Date().getHours(), g = h < 12 ? 'Bom dia' : h < 18 ? 'Boa tarde' : 'Boa noite';
  const L = S.filter(isOn), c = get(st.lastService);
  const stateOf = s => audible(s.id) ? 'Tocando agora' : rt.active[s.id] ? 'Aberto' : 'Fechado, sem gastar memória';
  return `<div class="wrap">
 <div class="topline"><span class="vt">${vLogo(24)} Vetorial Tech</span><a class="soc" data-ext="https://www.instagram.com/vetorial_tech/" role="button" tabindex="0" aria-label="Instagram da Vetorial Tech">${IC.insta}</a></div>
 <section class="hero">${logoSvg(112)}<div class="txt"><span class="muted">${g}!</span><h1>VibeMusic Hub</h1><p class="muted" style="margin:0">Streamings oficiais e seus arquivos de música/vídeo em um só lugar.</p><div class="row" style="margin-top:8px">${c && isOn(c) ? `<button class="btn pri" data-go="svc:${c.id}">${IC.play} Continuar em ${c.name}</button>` : `<button class="btn pri" data-go="add">${IC.plus} Adicionar serviço</button>`}<button class="btn" data-tour="open">${IC.guide} Ver guia</button></div></div></section>
 <h2>Seus arquivos</h2><div class="card"><div class="top"><span class="mono" style="background:var(--accent)">${IC.folder}</span><div><b>Biblioteca local</b><div class="note">${(st.local?.items || []).length} arquivo(s) · privado, sem upload</div></div></div><div class="row"><button class="btn pri" data-go="local">${IC.play} Abrir biblioteca</button><button class="btn" data-local-pick="files">${IC.plus} Adicionar arquivos</button></div></div>
 <h2>Seus serviços</h2>
 <div class="grid">${L.map(s => `<div class="card"><div class="top">${mono(s)}<div><b>${s.name}</b><div class="note">${stateOf(s)} · ${accs(s.id).length} conta(s)</div></div></div><div class="row"><button class="btn pri" data-go="svc:${s.id}">${IC.play} Abrir</button><button class="btn" data-go="manage:${s.id}">Gerenciar</button></div></div>`).join('')}<div class="card"><div class="top"><span class="mono" style="background:var(--surface2);color:var(--accent)">${IC.plus}</span><b>Adicionar serviço</b></div><button class="btn" data-go="add">Ver catálogo</button></div></div>
 <h2>Dicas rápidas</h2>
 <div class="tips"><div class="tip"><span class="ico">${IC.search}</span><div><b>Ctrl+K</b><div class="note">Vá a qualquer serviço ou ajuste digitando.</div></div></div><div class="tip"><span class="ico">${IC.moon}</span><div><b>Timer para dormir</b><div class="note">A música pausa sozinha quando o tempo acaba.</div></div></div><div class="tip"><span class="ico">${IC.leaf}</span><div><b>Economia de memória</b><div class="note">Serviços parados dormem sozinhos.</div></div></div></div>
 <div class="row" style="align-items:center"><span class="note">VibeMusic Hub ${info.version || ''}</span><button class="btn" data-go="set">Ajustes</button></div></div>`;
}
function addView() {
  return `<div class="wrap"><div><h1>Adicionar serviço</h1><p class="muted" style="margin:6px 0 0">Adicione quantos quiser. Cada um fica separado, com login próprio, direto no site oficial.</p></div>
 <div class="grid">${S.map(s => `<div class="card"><div class="top">${mono(s)}<div><b>${s.name}</b></div></div><p>${s.d}</p>${isOn(s) ? `<button class="btn" data-go="svc:${s.id}">${IC.open} Abrir</button>` : `<button class="btn pri" data-inst="${s.id}">${IC.plus} Adicionar</button>`}</div>`).join('')}</div></div>`;
}
function acctOpts(s) {
  const A = accs(s.id), c = st.accSel[s.id] || 0;
  return `<div class="seg" role="radiogroup" aria-label="Contas de ${s.name}">${A.map((n, i) => `<button class="opt ${c === i ? 'on' : ''}" role="radio" aria-checked="${c === i}" data-acc="${s.id}:${i}"><span class="dot">${IC.check}</span>${n}</button>`).join('')}<button class="btn" data-addacc="${s.id}">${IC.plus} Nova conta</button></div>`;
}
function manageView(id) {
  const s = get(id); if (!s) return addView();
  const open = !!rt.active[id];
  return `<div class="wrap"><div class="head">${mono(s)}<div class="grow"><h1>${s.name}</h1><div class="chips"><span class="chip ok">${IC.check} Adicionado</span><span class="chip">Sessão isolada</span><span class="chip">${IC.leaf} ${audible(id) ? 'Tocando agora' : open ? 'Aberto' : 'Fechado'}</span></div></div>
 <div class="row"><button class="btn pri" data-go="svc:${s.id}">${IC.play} Abrir</button></div></div>
 <section class="set"><h2>Contas</h2>${acctOpts(s)}<span class="note">Cada conta tem login, histórico e playlists separados. Você entra pelo site oficial de ${s.name}; a senha nunca passa pelo VibeMusic Hub.</span></section>
 <section class="set"><h2>Memória</h2><div class="note">Feche o serviço para liberar memória. Ele abre de novo quando você tocar em Abrir.</div><div><button class="btn" data-hib="${s.id}" ${open ? '' : 'disabled'}>${IC.leaf} Hibernar agora</button></div></section>
 <section class="set"><h2>Logins guardados</h2><div class="note">Apaga os logins de todas as contas de ${s.name} neste computador. Na próxima abertura o serviço pede login de novo.</div><div class="row">${confirm === 'apagar:' + s.id ? `<button class="btn warn" data-clear="${s.id}">${IC.trash} Confirmar: apagar logins</button><button class="btn" data-cancel>Cancelar</button>` : `<button class="btn" data-askclear="${s.id}">${IC.trash} Apagar logins</button>`}</div></section>
 <section class="set"><h2>Remover</h2><div class="note">Tira ${s.name} da barra lateral. Os logins continuam guardados caso você adicione de novo (para apagar, use o botão acima).</div><div class="row">${confirm === s.id ? `<button class="btn warn" data-rm="${s.id}">${IC.trash} Confirmar remoção</button><button class="btn" data-cancel>Cancelar</button>` : `<button class="btn" data-ask="${s.id}">${IC.trash} Remover</button>`}</div></section></div>`;
}
function opts(name, list, cur, at) {
  return `<div class="seg" role="radiogroup" aria-label="${name}">${list.map(([v, l]) => `<button class="opt ${cur === v ? 'on' : ''}" role="radio" aria-checked="${cur === v}" data-${at}="${v}"><span class="dot">${IC.check}</span>${l}</button>`).join('')}</div>`;
}
function wvUI() {
  if (wv.s === 'idle') return `<div><button class="btn" data-wv>Testar agora</button></div>`;
  if (wv.s === 'run') return `<span class="note">Testando…</span>`;
  if (wv.s === 'ok') return `<div><span class="chip ok">${IC.check} Pronto: Spotify, Deezer e Tidal podem tocar</span></div>`;
  return `<div><span class="chip">Não foi possível preparar o Widevine</span></div><span class="note">${wv.msg || ''} Verifique a internet e abra o app de novo; o componente é baixado na primeira vez.</span>`;
}
function setView() {
  return `<div class="wrap"><h1>Ajustes</h1>
 <section class="set"><h2>Aparência</h2><div class="note">Escolha um tema pronto. A prévia mostra fundo, superfícies e acentos; a troca vale na hora para biblioteca, player e ajustes, e fica salva neste computador.</div>${themeCards()}</section>
 <section class="set"><h2>Economia de memória</h2><div class="note">Serviços fora de uso e sem tocar são fechados sozinhos e voltam quando você abrir. Ajuda em computadores mais simples.</div>${opts('Hibernar após', [['0', 'Nunca'], ['15', '15 min'], ['30', '30 min'], ['60', '1 hora']], String(st.hibMin), 'hmin')}</section>
 <section class="set"><h2>Áudio protegido (Widevine)</h2><div class="note">Necessário para tocar Spotify, Deezer e Tidal no Linux.</div>${wvUI()}</section>
 <section class="set"><h2>Teclas de mídia</h2><div class="note">Play, pausa e próxima faixa do teclado e da central do Linux funcionam sozinhos (MPRIS), com o serviço que estiver tocando.</div></section>
 <section class="set"><h2>Este Linux</h2><div class="note">${esc(info.linux?.name || 'Linux')} ${esc(info.linux?.version || '')} · ${esc(info.linux?.desktop || '')} · ${esc(info.linux?.sessionType || '')} · ${esc(info.linux?.arch || '')}</div><div class="note">Família ${esc(info.linux?.family || '')} · gerenciador ${esc(info.linux?.packageManager || '')} · pacote recomendado: <b>${esc(info.linux?.recommendedPackage || 'AppImage')}</b>${info.display ? ` · escala ${info.display.scaleFactor}x` : ''}</div>${(info.linux?.adjustments || []).map(a => `<div class="note">• ${esc(a)}</div>`).join('')}<div><button class="btn" data-diag>Copiar diagnóstico</button></div></section>
 <section class="set"><h2>Atualização</h2><div class="note">VibeMusic Hub ${info.version || ''} · Chromium ${info.chrome || ''} · Electron ${info.electron || ''}</div><div class="row"><button class="btn" data-upd>Verificar atualizações</button><button class="btn" data-upd-download>Baixar atualização verificada</button></div>${upd ? `<span class="note">${esc(upd)}</span>` : ''}</section>
 <section class="set"><h2>Guia</h2><div><button class="btn" data-tour="open">${IC.guide} Ver o guia de novo</button></div></section></div>`;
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
    ...S.filter(isOn).map(s => ({ l: 'Abrir ' + s.name, go: 'svc:' + s.id, s })),
    ...S.filter(s => !isOn(s)).map(s => ({ l: 'Adicionar ' + s.name, inst: s.id, s })),
    { l: 'Início', go: 'home' }, { l: 'Meus arquivos', go: 'local' }, ...(st.local?.items || []).slice(0, 200).map(i => ({ l: 'Tocar ' + i.title, local: i.id })), { l: 'Ajustes', go: 'set' }, { l: 'Timer para dormir', ov: 'sl' }, { l: 'Pausar tudo', media: 'pause' },
    ...THEME_API.THEMES.map(t => ({ l: 'Tema ' + t.name, theme: t.id }))
  ];
  return it.filter(x => x.l.toLowerCase().includes(t));
}
function resHtml() {
  const L = qItems(); hl = Math.min(hl, Math.max(0, L.length - 1));
  return L.map((x, i) => `<button class="nav ${i === hl ? 'hl' : ''}" data-qi="${i}">${x.s ? mono(x.s) : `<span class="ico">${IC.open}</span>`}<span class="lbl">${esc(x.l)}</span></button>`).join('') || '<p class="note">Nada encontrado.</p>';
}
function tourHtml() {
  const T = [[null, 'Bem-vindo ao VibeMusic Hub', 'Todos os seus streamings de música em um só lugar, leve e feito para Linux.'], [IC.home, 'Seus serviços', 'Cada serviço fica na barra lateral, com login e sessão separados dos outros.'], [IC.plus, 'Adicione quantos quiser', 'Adicione Deezer, Spotify, YouTube Music e outros. Pode usar dois ou mais ao mesmo tempo.'], [IC.search, 'Vá a qualquer lugar', 'Aperte Ctrl+K para buscar serviços e ações, de qualquer tela.'], [IC.leaf, 'Leve no computador', 'Serviços parados dormem sozinhos, e o timer para dormir pausa a música na hora que você escolher.']];
  const i = tour, t = T[i], last = i === T.length - 1;
  return `<div class="dlg tour" role="dialog" aria-label="Guia do app"><div class="tc">${i === 0 ? logoSvg(92) : `<span class="ico big">${t[0]}</span>`}</div><h2 style="text-align:center">${t[1]}</h2><p class="muted" style="margin:0;text-align:center">${t[2]}</p><div class="stepdots" role="img" aria-label="Passo ${i + 1} de ${T.length}">${T.map((_, k) => `<i class="${k === i ? 'on' : ''}"></i>`).join('')}</div><div class="row" style="justify-content:space-between"><button class="btn" data-tour="${i ? 'prev' : 'skip'}">${i ? 'Voltar' : 'Pular guia'}</button><button class="btn pri" data-tour="${last ? 'skip' : 'next'}">${last ? 'Começar' : 'Próximo'}</button></div></div>`;
}
function drawOv() {
  const o = $('ov'); o.classList.toggle('show', !!ov);
  if (!ov) { o.innerHTML = ''; return; }
  if (ov === 'q') o.innerHTML = `<div class="dlg" role="dialog" aria-label="Ir para"><input class="q" id="qi" placeholder="Buscar serviço ou ação…" value="${q.replace(/"/g, '&quot;')}" autocomplete="off"><div class="res">${resHtml()}</div></div>`;
  else if (ov === 'tour') o.innerHTML = tourHtml();
  else o.innerHTML = `<div class="dlg" role="dialog" aria-label="Timer para dormir"><h2>Timer para dormir</h2><div class="note">A música pausa sozinha quando o tempo acabar.</div><div class="seg" role="radiogroup" aria-label="Tempo">${[[0, 'Desligado'], [15, '15 min'], [30, '30 min'], [45, '45 min'], [60, '1 hora']].map(([v, l]) => `<button class="opt ${sleepSel === v ? 'on' : ''}" role="radio" aria-checked="${sleepSel === v}" data-sl="${v}"><span class="dot">${IC.check}</span>${l}</button>`).join('')}</div><div><button class="btn" data-close>Fechar</button></div></div>`;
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
function go(v) {
  view = v; confirm = null;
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
  if (d.addacc) { const A = st.accounts[d.addacc] = (st.accounts[d.addacc] || ['Pessoal']).slice(); A.push(['Trabalho', 'Família'][A.length - 1] || 'Conta ' + (A.length + 1)); st.accSel[d.addacc] = A.length - 1; persist(); window.vmh.accountChanged(d.addacc); return main(); }
  if (d.theme) { setTheme(d.theme); return main(); }
  if (d.hmin !== undefined) { st.hibMin = d.hmin; persist(); return main(); }
  if ('wv' in d) { wv = { s: 'run' }; main(); window.vmh.widevine().then(r => { wv = r.ok ? { s: 'ok' } : { s: 'err', msg: r.msg }; if (view === 'set') main(); }); return; }
  if ('diag' in d) { navigator.clipboard?.writeText(JSON.stringify({ version: info.version, linux: info.linux, display: info.display }, null, 2)); upd = 'Diagnóstico copiado.'; return main(); }
  if ('upd' in d) { upd = 'Verificando…'; main(); window.vmh.updateCheck().then(r => { upd = r.ok ? (r.hasUpdate ? `Versão ${r.latest} disponível (${r.asset?.name || r.package}).` : `Você já está na versão mais nova (${r.current}).`) : 'Não foi possível verificar: ' + r.msg; if (view === 'set') main(); }); return; }
  if ('updDownload' in d) { upd = 'Baixando e conferindo SHA-256…'; main(); window.vmh.updateDownload().then(r => { upd = r.ok ? `Baixado e verificado: ${r.path}` : 'Atualização não baixada: ' + r.msg; if (view === 'set') main(); if (r.ok) window.vmh.openPath(r.path); }); return; }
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
window.vmh.on('palette', () => { view = 'home'; draw(); ovOpen('q'); });
window.vmh.on('sleep-done', () => { sleepLeft = 0; sleepSel = 0; pauseLocal(); side(); });
window.vmh.on('pause-local', () => pauseLocal());
window.vmh.on('open-local', items => { addLocalItems(items); go('local'); if (items[0]) playLocal(items[0].id, items.map(i => i.id)); });

/* ---------- biblioteca e player local ---------- */
const localById = id => (st.local?.items || []).find(i => i.id === id);
function addLocalItems(items) {
  const map = new Map((st.local.items || []).map(i => [i.path, i]));
  for (const item of items || []) map.set(item.path, { ...(map.get(item.path) || {}), ...item });
  st.local.items = [...map.values()].sort((a, b) => a.title.localeCompare(b.title, 'pt-BR'));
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
  if (!items.length) return `<div class="empty"><span class="ico big">${IC.folder}</span><b>Nenhum arquivo aqui ainda</b><span class="note">Adicione músicas/vídeos ou arraste arquivos para esta janela. Nada sai do seu computador.</span></div>`;
  return items.map(i => `<div class="local-row ${i.id === currentLocalId ? 'on' : ''}">
    ${i.cover ? `<img class="cover" src="${i.cover}" alt="">` : `<span class="mono" style="background:${i.kind === 'video' ? '#7c3aed' : 'var(--accent)'}">${i.kind === 'video' ? IC.video : IC.music}</span>`}
    <button class="local-main" data-local-play="${i.id}"><b>${esc(i.title)}</b><span>${esc([i.artist, i.album, i.kind === 'video' ? 'Vídeo' : 'Música'].filter(Boolean).join(' · '))}</span></button>
    <button class="icon-btn ${st.local.favorites.includes(i.id) ? 'fav' : ''}" data-local-fav="${i.id}" aria-label="Favoritar">${IC.heart}</button>
    <button class="icon-btn" data-local-queue="${i.id}" aria-label="Adicionar à fila">${IC.plus}</button>
    <button class="icon-btn" data-local-remove="${i.id}" aria-label="Remover da biblioteca">${IC.trash}</button>
  </div>`).join('');
}
function localView() {
  const filters = [['all','Tudo'],['audio','Músicas'],['video','Vídeos'],['fav','Favoritos'],['recent','Recentes']];
  return `<div class="wrap local-wrap"><div class="head"><span class="mono" style="background:var(--accent)">${IC.folder}</span><div class="grow"><h1>Meus arquivos</h1><div class="note">Música e vídeo do PC, privados e sem upload. Arraste arquivos para cá.</div></div>
  <div class="row"><button class="btn pri" data-local-pick="files">${IC.plus} Arquivos</button><button class="btn" data-local-pick="folder">${IC.folder} Pasta</button></div></div>
  <input class="q local-search" id="localQ" placeholder="Buscar título, artista, álbum ou caminho…" value="${esc(localQ)}">
  <div class="seg">${filters.map(([v,l]) => `<button class="opt ${localFilter===v?'on':''}" data-local-filter="${v}"><span class="dot">${IC.check}</span>${l}</button>`).join('')}</div>
  <section class="set"><h2>Biblioteca</h2><div id="localList" class="local-list">${localListHtml()}</div></section>
  <section class="set"><h2>Fila e playlists</h2><div class="note">Fila atual: ${localQueue.length} item(ns). Repetir: ${esc(st.local.repeat)} · Aleatório: ${st.local.shuffle ? 'ligado' : 'desligado'}</div>
  <div class="row"><input class="q grow-input" id="playlistName" placeholder="Nome da playlist"><button class="btn" data-playlist-create>Salvar fila como playlist</button></div>
  ${(st.local.playlists || []).map((p,idx) => `<div class="row playlist-row"><b>${esc(p.name)}</b><span class="note">${p.items.length} item(ns)</span><button class="btn" data-playlist-play="${idx}">${IC.play} Tocar</button><button class="btn" data-playlist-delete="${idx}">${IC.trash} Excluir</button></div>`).join('') || '<span class="note">Nenhuma playlist ainda.</span>'}</section></div>`;
}
function renderDock() {
  const dock = $('playerDock'); if (!dock) return;
  dock.innerHTML = `<video id="localMedia" playsinline></video>
  <div class="dock-info"><b id="dockTitle">Nenhum arquivo</b><span id="dockSub">Escolha uma música ou vídeo local</span>
  <div class="dock-progress"><span id="dockTime">0:00</span><input id="dockSeek" type="range" min="0" max="1000" value="0" aria-label="Posição"><span id="dockDur">0:00</span></div></div>
  <div class="dock-controls">
    <button class="icon-btn" data-player="prev" aria-label="Anterior">${IC.prev}</button>
    <button class="icon-btn main-play" data-player="toggle" aria-label="Tocar ou pausar">${IC.play}</button>
    <button class="icon-btn" data-player="next" aria-label="Próxima">${IC.next}</button>
    <button class="icon-btn" data-player="shuffle" aria-label="Aleatório">⇄</button>
    <button class="icon-btn" data-player="repeat" aria-label="Repetir">↻</button>
    <select id="dockRate" aria-label="Velocidade">${[0.5,0.75,1,1.25,1.5,2].map(r=>`<option value="${r}">${r}x</option>`).join('')}</select>
    <input id="dockVolume" type="range" min="0" max="1" step="0.01" value="1" aria-label="Volume">
    <button class="icon-btn" data-player="pip" aria-label="Picture in picture">${IC.video}</button>
    <button class="icon-btn" data-player="mini" aria-label="Miniplayer">${IC.expand}</button>
    <button class="icon-btn" data-player="full" aria-label="Tela cheia">${IC.expand}</button>
  </div>`;
  const media = $('localMedia');
  media.volume = st.local?.volume ?? 1; media.playbackRate = st.local?.rate ?? 1;
  $('dockVolume').value = media.volume; $('dockRate').value = String(media.playbackRate);
  media.addEventListener('play', () => { window.vmh.localPlaying(); updateDock(); });
  media.addEventListener('pause', () => { saveResume(); updateDock(); });
  media.addEventListener('timeupdate', () => { updateDockTime(); if (Math.floor(media.currentTime) % 5 === 0) saveResume(false); });
  media.addEventListener('loadedmetadata', () => { const item = localById(currentLocalId); if (item) { item.duration = media.duration; persist(); } updateDockTime(); });
  media.addEventListener('ended', () => nextLocal(false));
  media.addEventListener('error', () => { $('dockSub').textContent = 'Formato/codec não suportado pelo Chromium; tente MP4/WebM/MP3/FLAC/Opus.'; });
  $('dockSeek').addEventListener('input', e => { if (media.duration) media.currentTime = media.duration * Number(e.target.value) / 1000; });
  $('dockVolume').addEventListener('input', e => { media.volume = Number(e.target.value); st.local.volume = media.volume; persist(); });
  $('dockRate').addEventListener('change', e => { media.playbackRate = Number(e.target.value); st.local.rate = media.playbackRate; persist(); });
}
function updateDock() {
  const dock = $('playerDock'), media = $('localMedia'), item = localById(currentLocalId);
  if (!dock || !media) return;
  dock.classList.toggle('hide', !item);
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
  if (!url || !media) { upd = 'Arquivo não encontrado ou não autorizado.'; return; }
  media.querySelectorAll('track').forEach(t => t.remove());
  if (subtitleUrl) URL.revokeObjectURL(subtitleUrl);
  media.src = url;
  media.playbackRate = st.local.rate || 1;
  const resume = Number(st.local.resume[id] || 0);
  media.addEventListener('loadedmetadata', function once() { media.removeEventListener('loadedmetadata', once); if (resume > 5 && resume < media.duration - 10) media.currentTime = resume; });
  if (item.subtitles?.length) {
    const vtt = await window.vmh.localSubtitle(item.subtitles[0]);
    if (vtt) { subtitleUrl = URL.createObjectURL(new Blob([vtt], { type: 'text/vtt' })); const track = document.createElement('track'); track.kind = 'subtitles'; track.label = 'Legenda local'; track.srclang = 'pt'; track.src = subtitleUrl; track.default = true; media.appendChild(track); }
  }
  persist(); updateDock();
  if (view === 'local') main();
  try { await media.play(); } catch {}
  if ('mediaSession' in navigator) {
    navigator.mediaSession.metadata = new MediaMetadata({ title: item.title, artist: item.artist || 'Arquivo local', album: item.album || 'VibeMusic Hub', artwork: item.cover ? [{ src: item.cover }] : [] });
    navigator.mediaSession.setActionHandler('play', () => media.play());
    navigator.mediaSession.setActionHandler('pause', () => media.pause());
    navigator.mediaSession.setActionHandler('nexttrack', () => nextLocal(true));
    navigator.mediaSession.setActionHandler('previoustrack', () => prevLocal());
  }
  window.vmh.notify({ title: item.title, body: item.artist || 'Tocando arquivo local' });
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
  if ('playlistCreate' in d) { const name = $('playlistName')?.value.trim() || 'Playlist ' + ((st.local.playlists.length || 0) + 1); st.local.playlists.push({ name, items: [...localQueue] }); persist(); main(); return true; }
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
  st.accSel = st.accSel || {}; st.accounts = st.accounts || {};
  st.local = Object.assign({ items: [], folders: [], favorites: [], recents: [], playlists: [], queue: [], resume: {}, volume: 1, rate: 1, repeat: 'off', shuffle: false }, st.local || {});
  localQueue = st.local.queue || [];
  renderDock();
  if (info.pendingOpen?.length) { addLocalItems(info.pendingOpen); view = 'local'; }
  st.theme = applyTheme(st.theme);
  $('logoSide').innerHTML = logoSvg(38);
  draw();
  if (!st.tourDone) { tour = 0; ovOpen('tour'); }
})();
