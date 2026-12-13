'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { compareVersions, assetFor, parseChecksums, isTrustedGithubDownload } = require('../src/update');
test('semver', () => { assert.ok(compareVersions('v0.2.0', '0.1.2') > 0); assert.ok(compareVersions('1.3', 'v0.9.9') > 0); });
test('asset por família', () => {
  const rel = { assets: [{ name: 'vibemusic-hub.deb' }, { name: 'vibemusic-hub.rpm' }, { name: 'vibemusic-hub.AppImage' }] };
  assert.equal(assetFor(rel, 'debian').name, 'vibemusic-hub.deb');
  assert.equal(assetFor(rel, 'fedora').name, 'vibemusic-hub.rpm');
  assert.equal(assetFor(rel, 'arch').name, 'vibemusic-hub.AppImage');
});
test('checksums e hosts', () => {
  assert.equal(parseChecksums('a'.repeat(64) + '  vibemusic-hub.deb')['vibemusic-hub.deb'], 'a'.repeat(64));
  assert.equal(isTrustedGithubDownload('https://github.com/x/y'), true);
  assert.equal(isTrustedGithubDownload('https://github.com.evil.example/x'), false);
});
