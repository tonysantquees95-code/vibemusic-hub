'use strict';
// Pedido de música vindo de fora (o Marvin, mordomo da suíte Vetorial):
//   vibemusic-hub --tocar="nome da música ou artista"
// Abre a busca do Deezer dentro do app e tenta tocar o primeiro resultado.

const LIMITE = 120;

function pedidoDeTocar(argv) {
  for (const a of argv || []) {
    const s = String(a);
    if (!s.startsWith('--tocar=')) continue;
    const texto = s.slice(8).replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, LIMITE);
    if (texto) return { servico: 'deezer', texto };
  }
  return null;
}

const urlDeBusca = (texto) => 'https://www.deezer.com/br/search/' + encodeURIComponent(texto);

// Roda na página do Deezer: aperta o play do primeiro resultado, se achar.
const TOCAR_PRIMEIRO = `(() => {
  const sel = ['[data-testid="play-button"]', 'button[aria-label*="Ouvir"]', 'button[aria-label*="Play"]', 'button[aria-label*="Tocar"]'];
  for (const s of sel) { const b = document.querySelector(s); if (b) { b.click(); return true; } }
  return false;
})()`;

module.exports = { pedidoDeTocar, urlDeBusca, TOCAR_PRIMEIRO, LIMITE };
