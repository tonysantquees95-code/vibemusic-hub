'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { pedidoDeTocar, urlDeBusca, LIMITE } = require('../src/tocar');

test('lê o pedido de música do Marvin', () => {
  assert.deepEqual(pedidoDeTocar(['/opt/app', '--tocar=Imagine Dragons Believer']), { servico: 'deezer', texto: 'Imagine Dragons Believer', fundo: false });
  assert.equal(pedidoDeTocar(['/opt/app', 'musica.mp3']), null);
  assert.equal(pedidoDeTocar(['--tocar=   ']), null);
});
test('limpa caracteres de controle e limita o tamanho', () => {
  assert.equal(pedidoDeTocar(['--tocar=a\nb\tc']).texto, 'a b c');
  assert.equal(pedidoDeTocar(['--tocar=' + 'x'.repeat(500)]).texto.length, LIMITE);
});
test('a busca fica no Deezer e o texto vai codificado', () => {
  const u = new URL(urlDeBusca('AC/DC & Queen?#x'));
  assert.equal(u.hostname, 'www.deezer.com');
  assert.equal(decodeURIComponent(u.pathname.split('/').pop()), 'AC/DC & Queen?#x');
  assert.equal(u.search, '');
  assert.equal(u.hash, '');
});
test('com --fundo o pedido toca sem mostrar a janela', () => {
  assert.equal(pedidoDeTocar(['/opt/app', '--tocar=Believer', '--fundo']).fundo, true);
  assert.equal(pedidoDeTocar(['/opt/app', '--fundo', '--tocar=Believer']).fundo, true);
  assert.equal(pedidoDeTocar(['/opt/app', '--tocar=--fundo']).fundo, false);
  assert.equal(pedidoDeTocar(['/opt/app', '--fundo']), null);
});
