'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { THEMES, normalizeTheme, nativeThemeSource } = require('../src/themes');

function luminance(hex) {
  const rgb = hex.slice(1).match(/../g).map(v => parseInt(v, 16) / 255)
    .map(v => v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
  return 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2];
}
function contrast(a, b) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

test('temas prontos incluem os clássicos e o conjunto Vetorial', () => {
  assert.deepEqual(THEMES.map(t => t.id), ['system', 'dark', 'light', 'vetorial', 'cinnamon', 'orbita', 'mayvis', 'forja', 'gelo', 'contraste']);
  assert.equal(new Set(THEMES.map(t => t.id)).size, THEMES.length);
});

test('migração preserva valores antigos e normaliza desconhecidos', () => {
  assert.equal(normalizeTheme('system'), 'system');
  assert.equal(normalizeTheme('dark'), 'dark');
  assert.equal(normalizeTheme('light'), 'light');
  assert.equal(normalizeTheme('sistema'), 'system');
  assert.equal(normalizeTheme('Cinnamon Mint'), 'system'); // nome de exibição não é id salvo
  assert.equal(normalizeTheme('cinnamon-mint'), 'cinnamon');
  assert.equal(normalizeTheme('qualquer-coisa'), 'system');
  assert.equal(normalizeTheme(), 'system');
});

test('nativeTheme acompanha claro/escuro/sistema', () => {
  assert.equal(nativeThemeSource('system'), 'system');
  assert.equal(nativeThemeSource('light'), 'light');
  assert.equal(nativeThemeSource('gelo'), 'light');
  for (const id of ['dark', 'vetorial', 'cinnamon', 'orbita', 'mayvis', 'forja', 'contraste']) {
    assert.equal(nativeThemeSource(id), 'dark', id);
  }
});

test('texto principal, secundário e botão de acento têm contraste AA', () => {
  for (const theme of THEMES) {
    const c = theme.colors;
    for (const bg of [c.bg, c.surface, c.surface2]) {
      assert.ok(contrast(c.ink, bg) >= 4.5, `${theme.id}: ink em ${bg}`);
      assert.ok(contrast(c.mute, bg) >= 4.5, `${theme.id}: mute em ${bg}`);
    }
    assert.ok(contrast(c.accentInk, c.accent) >= 4.5, `${theme.id}: accent`);
  }
});

test('CSS da casca define cada tema nomeado', () => {
  const css = fs.readFileSync(path.join(__dirname, '..', 'src', 'shell', 'shell.css'), 'utf8');
  for (const theme of THEMES.filter(t => t.id !== 'system')) {
    assert.match(css, new RegExp(`data-theme="${theme.id}"`), theme.id);
  }
});
