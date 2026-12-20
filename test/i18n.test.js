'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const I18N = require('../src/i18n');
const { THEMES } = require('../src/themes');
const SERVICES = require('../src/services');
const { detectLinux } = require('../src/linux');

const vars = s => [...String(s).matchAll(/\{(\w+)\}/g)].map(m => m[1]).sort().join(',');

test('português e inglês têm as mesmas chaves, sem texto vazio', () => {
  const pt = I18N.STR['pt-BR'], en = I18N.STR.en;
  assert.deepEqual(Object.keys(en).sort(), Object.keys(pt).sort());
  for (const k of Object.keys(en)) {
    assert.ok(en[k].trim() && pt[k].trim(), k);
    assert.equal(vars(en[k]), vars(pt[k]), 'variáveis diferentes em ' + k);
  }
});

test('todo tema, serviço e ajuste do Linux tem texto nos dois idiomas', () => {
  for (const lang of I18N.LANGS) {
    for (const t of THEMES) { const x = I18N.themeText(lang, t.id); assert.ok(x.name && x.description, lang + ' ' + t.id); }
    for (const s of SERVICES) assert.notEqual(I18N.t(lang, 'svc.' + s.id), 'svc.' + s.id);
  }
  const d = detectLinux({ osReleaseText: 'ID=linuxmint\nID_LIKE=ubuntu', env: { XDG_SESSION_TYPE: 'x11', XDG_CURRENT_DESKTOP: 'X-Cinnamon', APPIMAGE: '/a', FLATPAK_ID: 'x' }, arch: 'arm64' });
  assert.deepEqual(d.adjustmentKeys, ['x11', 'cinnamon', 'appimage', 'flatpak', 'arm64']);
  for (const k of d.adjustmentKeys) assert.notEqual(I18N.t('en', 'adj.' + k), 'adj.' + k);
});

test('idioma automático segue o sistema', () => {
  assert.equal(I18N.resolveLang('auto', ['pt-BR', 'en-US']), 'pt-BR');
  assert.equal(I18N.resolveLang('auto', ['pt_PT']), 'pt-BR');
  assert.equal(I18N.resolveLang('auto', ['de-DE']), 'en');
  assert.equal(I18N.resolveLang(undefined, []), 'en');
  assert.equal(I18N.resolveLang('en', ['pt-BR']), 'en');
  assert.equal(I18N.normalizePref('xx'), 'auto');
  assert.equal(I18N.t('en', 'home.continue', { name: 'Deezer' }), 'Continue on Deezer');
});
