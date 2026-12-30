'use strict';
/* Página inicial: dicas, notícias de música e apps da Vetorial Tech.
   Usado pelo main (confere a lista que veio do servidor) e pelo shell (dicas, apps e rodízio do dia). */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  root.VMH_INICIO = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  const SITE = 'https://venus-servidor.tonysantquees95.workers.dev';
  const NOTICIAS_URL = SITE + '/noticias-musica';
  const VALIDADE = 6 * 3600 * 1000;
  // [ícone do shell, chave dos textos em i18n.js]
  const DICAS = [['music', 'volume'], ['search', 'busca'], ['moon', 'dormir'], ['music', 'flac'], ['heart', 'produtor'], ['leaf', 'memoria'],
    ['open', 'contas'], ['folder', 'arquivos'], ['music', 'fone'], ['guide', 'tema'], ['heart', 'album'], ['folder', 'legenda']];
  // Só apps que já têm versão para Linux.
  const SUITE = [
    { id: '15-browser', nome: '15 Browser', pagina: '/15-browser.html' },
    { id: 'vlop-clean', nome: 'Vlop Clean', pagina: '/vlop-clean.html' },
    { id: 'wittly', nome: 'Wittly', pagina: '/wittly' },
    { id: 'deepnux', nome: 'DeepNux', pagina: '/deepnux' },
    { id: 'mudanux', nome: 'Mudanux', pagina: '/mudanux.html' },
  ];
  const PARTES = ['noticias', 'dicas', 'suite'];
  /** O que aparece no Início. Na loja (Flatpak) os apps da Vetorial começam escondidos. */
  function normalizarCasa(v, flatpak) {
    const padrao = { noticias: true, dicas: true, suite: !flatpak }, r = {};
    for (const p of PARTES) r[p] = v && typeof v[p] === 'boolean' ? v[p] : padrao[p];
    return r;
  }
  const diaDoAno = (d) => Math.floor((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())) / 864e5);
  const dicaDoDia = (d) => diaDoAno(d) % DICAS.length;
  function suiteDoDia(d) { const i = diaDoAno(d) % SUITE.length; return [0, 1, 2].map((k) => SUITE[(i + k) % SUITE.length]); }
  /** Só passa o que o app sabe mostrar: título curto e endereço https da Agência Brasil. */
  function conferirNoticias(dados) {
    const saida = [];
    for (const n of (dados && Array.isArray(dados.itens) ? dados.itens : []).slice(0, 20)) {
      let u;
      try { u = new URL(String(n && n.link)); } catch { continue; }
      if (u.protocol !== 'https:' || u.hostname !== 'agenciabrasil.ebc.com.br' || u.username) continue;
      const titulo = String(n.titulo || '').replace(/\s+/g, ' ').trim().slice(0, 180), data = Date.parse(n.data);
      if (!titulo || !Number.isFinite(data)) continue;
      saida.push({ titulo, link: u.href, fonte: String(n.fonte || 'Agência Brasil').slice(0, 40), data });
      if (saida.length === 3) break;
    }
    return saida;
  }
  return { SITE, NOTICIAS_URL, VALIDADE, DICAS, SUITE, PARTES, normalizarCasa, dicaDoDia, suiteDoDia, conferirNoticias };
});
