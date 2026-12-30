'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const I = require('../src/inicio');
const I18N = require('../src/i18n');

test('toda dica e todo app têm texto nos dois idiomas, e o ícone existe', () => {
  for (const lang of I18N.LANGS) {
    for (const [, k] of I.DICAS) for (const f of ['T', 'D']) assert.notEqual(I18N.t(lang, `dica.${k}${f}`), `dica.${k}${f}`);
    for (const a of I.SUITE) assert.notEqual(I18N.t(lang, 'suite.' + a.id), 'suite.' + a.id);
    for (const p of I.PARTES) assert.notEqual(I18N.t(lang, 'casa.' + p), 'casa.' + p);
  }
  for (const a of I.SUITE) assert.ok(fs.statSync(path.join(__dirname, '../src/shell/apps', a.id + '.png')).size < 20000);
  const shell = fs.readFileSync(path.join(__dirname, '../src/shell/shell.js'), 'utf8');
  for (const [ic] of I.DICAS) assert.match(shell, new RegExp(`\\n  ${ic}: '<svg`));
});

test('dica e apps mudam a cada dia e não repetem no mesmo dia', () => {
  const a = new Date(2026, 11, 30, 23, 50), b = new Date(2026, 11, 31, 0, 10);
  assert.notEqual(I.dicaDoDia(a), I.dicaDoDia(b));
  assert.equal(I.dicaDoDia(a), I.dicaDoDia(new Date(2026, 11, 30, 0, 5)));
  assert.equal(new Set(I.suiteDoDia(a).map((x) => x.id)).size, 3);
  assert.notDeepEqual(I.suiteDoDia(a), I.suiteDoDia(b));
});

test('escolha da pessoa vale; na loja os apps da Vetorial começam escondidos', () => {
  assert.deepEqual(I.normalizarCasa(undefined, false), { noticias: true, dicas: true, suite: true });
  assert.deepEqual(I.normalizarCasa(null, true), { noticias: true, dicas: true, suite: false });
  assert.deepEqual(I.normalizarCasa({ suite: true, dicas: false, outra: 1, noticias: 'x' }, true), { noticias: true, dicas: false, suite: true });
});

test('notícia só passa com endereço da Agência Brasil, título e data', () => {
  const ok = { titulo: ' Samba  na praça ', link: 'https://agenciabrasil.ebc.com.br/cultura/a', fonte: 'Agência Brasil', data: '2026-12-29T10:00:00Z' };
  const ruins = [{ ...ok, link: 'https://agenciabrasil.ebc.com.br.golpe.com/a' }, { ...ok, link: 'http://agenciabrasil.ebc.com.br/a' }, { ...ok, link: 'javascript:alert(1)' }, { ...ok, titulo: '' }, { ...ok, data: 'x' }, null, 5];
  assert.deepEqual(I.conferirNoticias({ itens: [...ruins, ok] }), [{ titulo: 'Samba na praça', link: ok.link, fonte: 'Agência Brasil', data: Date.parse(ok.data) }]);
  assert.equal(I.conferirNoticias({ itens: [ok, ok, ok, ok, ok] }).length, 3);
  for (const x of [null, undefined, {}, { itens: 'a' }, []]) assert.deepEqual(I.conferirNoticias(x), []);
});
