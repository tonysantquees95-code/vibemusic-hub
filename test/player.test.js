'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { comandoJs, tituloDaPagina, juntarMusica, escolherMusica } = require('../src/player');

const ctx = { audivel: false, titulo: 'Deezer', servico: 'Deezer' };
const lida = { title: 'Faixa', artist: 'Artista', art: '', estado: 'playing', midia: true, total: 1 };

test('site que demora a responder não faz o player sumir', () => {
  const antes = juntarMusica(null, lida, ctx);
  assert.equal(antes.playing, true);
  assert.equal(juntarMusica(antes, undefined, ctx), antes);
});

test('site sem dados da música usa o título da página enquanto há som', () => {
  const m = juntarMusica(null, null, { ...ctx, audivel: true, titulo: 'Faixa 1 - Artista - Deezer' });
  assert.deepEqual(m, { title: 'Faixa 1 - Artista', artist: '', art: '', playing: true });
  assert.equal(juntarMusica(m, null, ctx).playing, false);
  assert.equal(juntarMusica(m, null, ctx).title, 'Faixa 1 - Artista');
  assert.equal(juntarMusica(null, null, ctx), null);
});

test('pausada continua no player; o que o site declara vale mais que o som que ainda sobra', () => {
  assert.equal(juntarMusica(null, { ...lida, estado: 'paused' }, { ...ctx, audivel: true }).playing, false);
  assert.equal(juntarMusica(null, { ...lida, estado: 'none', midia: false }, { ...ctx, audivel: true }).playing, true);
  assert.equal(juntarMusica(null, { ...lida, midia: false }, ctx).playing, false);
  assert.equal(juntarMusica(null, { ...lida, midia: false, total: 0 }, ctx).playing, true);
});

test('escolhe quem está tocando; sem ninguém, mantém o último', () => {
  const m = new Map([['deezer:0', { playing: false }], ['spotify:0', { playing: true }]]);
  assert.equal(escolherMusica(m, 'deezer:0'), 'spotify:0');
  m.get('spotify:0').playing = false;
  assert.equal(escolherMusica(m, 'deezer:0'), 'deezer:0');
  assert.equal(escolherMusica(m, 'removido:0'), 'spotify:0');
  assert.equal(escolherMusica(new Map(), 'deezer:0'), null);
});

test('título da página sem o nome do serviço', () => {
  assert.equal(tituloDaPagina('▶ Faixa - Artista - Deezer', 'Deezer'), 'Faixa - Artista');
  assert.equal(tituloDaPagina('Faixa | Spotify', 'Spotify'), 'Faixa');
  assert.equal(tituloDaPagina('', 'Deezer'), 'Deezer');
});

test('tocar/pausar segue o estado mostrado no player', () => {
  assert.match(comandoJs('toggle', true), /tocando=true/);
  assert.match(comandoJs('toggle', false), /tocando=false/);
  assert.equal(comandoJs('x'), null);
});
