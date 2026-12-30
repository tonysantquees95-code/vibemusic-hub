'use strict';
// Tema escuro forçado nos serviços e leitura/controle da música para o mini player.

// Roda antes do site: guarda as ações de mídia que o player oficial registra.
const GANCHO = `(()=>{const ms=navigator.mediaSession;if(!ms||window.__vmhActions)return;
const guardadas=window.__vmhActions={};const original=ms.setActionHandler.bind(ms);
ms.setActionHandler=(acao,fn)=>{guardadas[acao]=fn;return original(acao,fn)};})()`;

// "estado" é o que o site declara; "midia" é o que os elementos de áudio mostram (o site pode não declarar nada).
const LEITURA = `(()=>{const ms=navigator.mediaSession,m=ms&&ms.metadata;if(!m||!m.title)return null;
const midias=[...document.querySelectorAll('audio,video')];
const capa=[...(m.artwork||[])].pop();
return{title:String(m.title).slice(0,200),artist:String(m.artist||'').slice(0,200),art:capa?String(capa.src):'',
estado:String(ms.playbackState||'none'),midia:midias.some(x=>!x.paused),total:midias.length}})()`;

const COMANDOS = { previous: 'previoustrack', next: 'nexttrack' };
function comandoJs(cmd, tocando) {
  if (cmd === 'toggle') return `(()=>{const a=window.__vmhActions||{},midias=[...document.querySelectorAll('audio,video')];
const tocando=${Boolean(tocando)};
const acao=tocando?'pause':'play';if(a[acao]){a[acao]({action:acao});return true}
if(tocando){const t=midias.filter(x=>!x.paused);t.forEach(x=>x.pause());return t.length>0}if(midias[0]){midias[0].play();return true}return false})()`;
  const acao = COMANDOS[cmd];
  if (!acao) return null;
  return `(()=>{const f=(window.__vmhActions||{})['${acao}'];if(!f)return false;f({action:'${acao}'});return true})()`;
}

// Título da aba sem o nome do serviço, para quando o site não informa a música.
function tituloDaPagina(titulo, servico) {
  const nome = String(servico).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const limpo = String(titulo || '').replace(/^[▶►\s]+/, '').replace(new RegExp(`\\s*[-–—|·•]\\s*${nome}\\b.*$`, 'i'), '').trim();
  return (limpo || String(servico)).slice(0, 200);
}

// Junta a leitura do site com o que já se sabia da música.
// leitura: objeto = o site informou; null = respondeu sem música; undefined = não respondeu a tempo (computador ocupado).
function juntarMusica(antes, leitura, { audivel, titulo, servico }) {
  if (leitura) {
    const { estado, midia, total, ...info } = leitura;
    // Há sites que continuam dizendo "tocando" depois de parados por fora: com áudio na página, vale o áudio.
    const tocando = estado !== 'paused' && Boolean(midia || audivel || (estado === 'playing' && !total));
    return { ...info, playing: tocando };
  }
  if (leitura === undefined && antes) return antes;
  if (audivel) return { title: tituloDaPagina(titulo, servico), artist: '', art: '', playing: true };
  return antes ? { ...antes, playing: false } : null;
}

// Mostra o serviço que está tocando; se nenhum, continua no último (ou em outro que ainda tenha música pausada).
function escolherMusica(musicas, atual) {
  if (musicas.get(atual)?.playing) return atual;
  for (const [chave, m] of musicas) if (m.playing) return chave;
  return musicas.has(atual) ? atual : [...musicas.keys()].pop() || null;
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

module.exports = { GANCHO, LEITURA, comandoJs, tituloDaPagina, juntarMusica, escolherMusica, aplicarEscuro, prepararServico };
