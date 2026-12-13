'use strict';
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

function parseVersion(v) {
  const m = String(v || '').trim().match(/^v?(\d+)\.(\d+)(?:\.(\d+))?/);
  return m ? [Number(m[1]), Number(m[2]), Number(m[3] || 0)] : null;
}
function compareVersions(a, b) {
  const A = parseVersion(a), B = parseVersion(b);
  if (!A || !B) return 0;
  for (let i = 0; i < 3; i++) if (A[i] !== B[i]) return A[i] - B[i];
  return 0;
}
function assetFor(release, family) {
  const assets = release?.assets || [];
  const byName = re => assets.find(a => re.test(a.name || ''));
  if (family === 'debian') return byName(/^vibemusic-hub\.deb$/i) || byName(/\.deb$/i);
  if (family === 'fedora' || family === 'suse') return byName(/^vibemusic-hub\.rpm$/i) || byName(/\.rpm$/i) || byName(/^vibemusic-hub\.AppImage$/i);
  return byName(/^vibemusic-hub\.AppImage$/i) || byName(/\.AppImage$/i);
}
function parseChecksums(text) {
  const out = {};
  for (const line of String(text || '').split(/\r?\n/)) {
    const m = line.trim().match(/^([0-9a-f]{64})\s+\*?(.+)$/i);
    if (m) out[path.basename(m[2].trim())] = m[1].toLowerCase();
  }
  return out;
}
function sha256File(file) {
  return new Promise((resolve, reject) => {
    const hash = crypto.createHash('sha256');
    const stream = fs.createReadStream(file);
    stream.on('data', d => hash.update(d));
    stream.on('error', reject);
    stream.on('end', () => resolve(hash.digest('hex')));
  });
}
function isTrustedGithubDownload(url) {
  try {
    const u = new URL(url);
    return u.protocol === 'https:' && (
      u.hostname === 'github.com' ||
      u.hostname === 'objects.githubusercontent.com' ||
      u.hostname === 'release-assets.githubusercontent.com'
    );
  } catch { return false; }
}
module.exports = { parseVersion, compareVersions, assetFor, parseChecksums, sha256File, isTrustedGithubDownload };
