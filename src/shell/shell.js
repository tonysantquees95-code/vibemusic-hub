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
  gear: '<svg class="i" viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>'
};

let S = [], st = {}, info = {};
let rt = { active: {}, activeId: null };
let view = 'home', ov = null, q = '', hl = 0, tour = 0, confirm = null;
let sleepSel = 0, sleepLeft = 0, wv = { s: 'idle' }, upd = '';
let lay = { w: 1180, mode: 'full' };

const isOn = s => st.installed.includes(s.id);
const get = id => S.find(x => x.id === id);
const accs = id => st.accounts[id] || ['Pessoal'];
const mono = s => `<span class="mono" style="background:${s.c}">${s.m}</span>`;
const fmt = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
const persist = () => window.vmh.save({ installed: st.installed, accounts: st.accounts, accSel: st.accSel, theme: st.theme, hibMin: st.hibMin, tourDone: st.tourDone, lastService: st.lastService });
const audible = id => !!(rt.active[id] && rt.active[id].audible);
const anyAudible = () => Object.keys(rt.active).some(audible);
const eq = '<span class="eqm" aria-label="Tocando"><i></i><i></i><i></i></span>';

function logoSvg(sz) {
  return `<svg class="lg" width="${sz}" height="${sz}" viewBox="0 0 64 64" role="img" aria-label="Logo VibeMusic Hub"><defs><linearGradient id="lgG${sz}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff4f86"/><stop offset="1" stop-color="#ff9a4d"/></linearGradient></defs><rect width="64" height="64" rx="18" fill="url(#lgG${sz})"/><g fill="#fff"><rect class="b b1" x="9" y="13" width="7" height="38" rx="3.5"/><rect class="b b2" x="19.5" y="20" width="7" height="26" rx="3.5"/><rect class="b b3" x="30" y="26" width="7" height="14" rx="3.5"/><rect class="b b4" x="40.5" y="20" width="7" height="26" rx="3.5"/><rect class="b b5" x="51" y="13" width="7" height="38" rx="3.5"/></g></svg>`;
}
function vLogo(sz) {
  return `<svg width="${sz}" height="${sz}" viewBox="0 0 64 64" role="img" aria-label="Logo Vetorial Tech"><defs><linearGradient id="vtG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff4fa3"/><stop offset="1" stop-color="#22d3ee"/></linearGradient></defs><path d="M6 8h14l12 30 12-30h14L39 57H25z" fill="url(#vtG)"/></svg>`;
}
function setTheme(v) {
  st.theme = v;
  const r = document.documentElement;
  v === 'system' ? r.removeAttribute('data-theme') : r.setAttribute('data-theme', v);
  persist();
}

/* ---------- barra lateral ---------- */
function navHtml(id, icon, label, extra) { $(id).innerHTML = `<span class="ico">${icon}</span><span class="lbl">${label}${extra || ''}</span>`; }
function side() {
  navHtml('navHome', IC.home, 'Início');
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
  ['navHome:home', 'navAdd:add', 'navSet:set'].forEach(p => { const [id, v] = p.split(':'); $(id).classList.toggle('on', view === v); });
}

/* ---------- telas ---------- */
function homeView() {
  const h = new Date().getHours(), g = h < 12 ? 'Bom dia' : h < 18 ? 'Boa tarde' : 'Boa noite';
  const L = S.filter(isOn), c = get(st.lastService);
  const stateOf = s => audible(s.id) ? 'Tocando agora' : rt.active[s.id] ? 'Aberto' : 'Fechado, sem gastar memória';
  return `<div class="wrap">
 <div class="topline"><span class="vt">${vLogo(24)} Vetorial Tech</span><a class="soc" data-ext="https://www.instagram.com/vetorial_tech/" role="button" tabindex="0" aria-label="Instagram da Vetorial Tech">${IC.insta}</a></div>
 <section class="hero">${logoSvg(112)}<div class="txt"><span class="muted">${g}!</span><h1>VibeMusic Hub</h1><p class="muted" style="margin:0">Todos os seus streamings de música em um só lugar.</p><div class="row" style="margin-top:8px">${c && isOn(c) ? `<button class="btn pri" data-go="svc:${c.id}">${IC.play} Continuar em ${c.name}</button>` : `<button class="btn pri" data-go="add">${IC.plus} Adicionar serviço</button>`}<button class="btn" data-tour="open">${IC.guide} Ver guia</button></div></div></section>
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
 <section class="set"><h2>Aparência</h2>${opts('Tema', [['system', 'Sistema'], ['dark', 'Escuro'], ['light', 'Claro']], st.theme, 'theme')}</section>
 <section class="set"><h2>Economia de memória</h2><div class="note">Serviços fora de uso e sem tocar são fechados sozinhos e voltam quando você abrir. Ajuda em computadores mais simples.</div>${opts('Hibernar após', [['0', 'Nunca'], ['15', '15 min'], ['30', '30 min'], ['60', '1 hora']], String(st.hibMin), 'hmin')}</section>
 <section class="set"><h2>Áudio protegido (Widevine)</h2><div class="note">Necessário para tocar Spotify, Deezer e Tidal no Linux.</div>${wvUI()}</section>
 <section class="set"><h2>Teclas de mídia</h2><div class="note">Play, pausa e próxima faixa do teclado e da central do Linux funcionam sozinhos (MPRIS), com o serviço que estiver tocando.</div></section>
 <section class="set"><h2>Atualização</h2><div class="note">VibeMusic Hub ${info.version || ''} · Chromium ${info.chrome || ''} · Electron ${info.electron || ''}</div><div><button class="btn" data-upd>Verificar atualizações</button></div>${upd ? `<span class="note">${upd}</span>` : ''}</section>
 <section class="set"><h2>Guia</h2><div><button class="btn" data-tour="open">${IC.guide} Ver o guia de novo</button></div></section></div>`;
}
function main() {
  let h;
  if (view === 'home') h = homeView();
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
    { l: 'Início', go: 'home' }, { l: 'Ajustes', go: 'set' }, { l: 'Timer para dormir', ov: 'sl' }, { l: 'Pausar tudo', media: 'pause' },
    { l: 'Tema escuro', theme: 'dark' }, { l: 'Tema claro', theme: 'light' }
  ];
  return it.filter(x => x.l.toLowerCase().includes(t));
}
function resHtml() {
  const L = qItems(); hl = Math.min(hl, Math.max(0, L.length - 1));
  return L.map((x, i) => `<button class="nav ${i === hl ? 'hl' : ''}" data-qi="${i}">${x.s ? mono(x.s) : `<span class="ico">${IC.open}</span>`}<span class="lbl">${x.l}</span></button>`).join('') || '<p class="note">Nada encontrado.</p>';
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
  if ('upd' in d) { upd = 'O servidor de atualizações da Vetorial Tech ainda não está ligado a este app. Por enquanto, baixe a versão nova pelo Painel Dev.'; return main(); }
});
document.addEventListener('input', e => { if (e.target.id === 'qi') { q = e.target.value; hl = 0; const r = document.querySelector('#ov .res'); if (r) r.innerHTML = resHtml(); } });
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
window.vmh.on('runtime', r => { rt = r; side(); if (view === 'home' || view.startsWith('manage:')) main(); });
window.vmh.on('palette', () => { view = 'home'; draw(); ovOpen('q'); });
window.vmh.on('sleep-done', () => { sleepLeft = 0; sleepSel = 0; side(); });

(async () => {
  const init = await window.vmh.init();
  S = init.services; st = init.state; info = init;
  st.accSel = st.accSel || {}; st.accounts = st.accounts || {};
  if (st.theme && st.theme !== 'system') document.documentElement.setAttribute('data-theme', st.theme);
  $('logoSide').innerHTML = logoSvg(38);
  draw();
  if (!st.tourDone) { tour = 0; ovOpen('tour'); }
})();
