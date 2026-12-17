'use strict';
// Tema escuro forçado nos serviços e leitura/controle da música para o mini player.

// Roda antes do site: guarda as ações de mídia que o player oficial registra.
const GANCHO = `(()=>{const ms=navigator.mediaSession;if(!ms||window.__vmhActions)return;
const guardadas=window.__vmhActions={};const original=ms.setActionHandler.bind(ms);
ms.setActionHandler=(acao,fn)=>{guardadas[acao]=fn;return original(acao,fn)};})()`;

const LEITURA = `(()=>{const ms=navigator.mediaSession,m=ms&&ms.metadata;if(!m||!m.title)return null;
const midias=[...document.querySelectorAll('audio,video')];
const capa=[...(m.artwork||[])].pop();
return{title:String(m.title).slice(0,200),artist:String(m.artist||'').slice(0,200),art:capa?String(capa.src):'',
playing:ms.playbackState==='playing'||(ms.playbackState!=='paused'&&midias.some(x=>!x.paused))}})()`;

const COMANDOS = { previous: 'previoustrack', next: 'nexttrack' };
function comandoJs(cmd) {
  if (cmd === 'toggle') return `(()=>{const a=window.__vmhActions||{},ms=navigator.mediaSession,midias=[...document.querySelectorAll('audio,video')];
const tocando=ms.playbackState==='playing'||(ms.playbackState!=='paused'&&midias.some(x=>!x.paused));
const acao=tocando?'pause':'play';if(a[acao]){a[acao]({action:acao});return true}
if(tocando){midias.forEach(x=>x.pause());return true}if(midias[0]){midias[0].play();return true}return false})()`;
  const acao = COMANDOS[cmd];
  if (!acao) return null;
  return `(()=>{const f=(window.__vmhActions||{})['${acao}'];if(!f)return false;f({action:'${acao}'});return true})()`;
}

// O modo escuro automático do Chromium escurece sites que só têm tema claro (ex.: Deezer).
function aplicarEscuro(wc, escuro) {
  if (wc.isDestroyed() || !wc.debugger.isAttached()) return Promise.resolve();
  return wc.debugger.sendCommand('Emulation.setAutoDarkModeOverride', escuro ? { enabled: true } : {}).catch(e => console.error('tema do serviço:', e.message));
}

// Devolve uma promessa para carregar o site só depois do gancho instalado.
function prepararServico(wc, escuro) {
  try { wc.debugger.attach('1.3'); } catch (e) { console.error('tema do serviço:', e.message); return Promise.resolve(); }
  // Sem uma página aberta o Chromium não responde a esses comandos.
  const pronto = wc.loadURL('about:blank').then(() => Promise.all([
    wc.debugger.sendCommand('Page.enable'),
    wc.debugger.sendCommand('Page.addScriptToEvaluateOnNewDocument', { source: GANCHO }),
    aplicarEscuro(wc, escuro),
  ])).catch(e => console.error('preparo do serviço:', e.message));
  return Promise.race([pronto, new Promise(r => setTimeout(r, 3000))]);
}

module.exports = { GANCHO, LEITURA, comandoJs, aplicarEscuro, prepararServico };
