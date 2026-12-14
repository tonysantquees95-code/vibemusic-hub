'use strict';
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

const AUDIO_EXT = new Set(['.mp3', '.m4a', '.aac', '.ogg', '.oga', '.opus', '.flac', '.wav', '.webm']);
const VIDEO_EXT = new Set(['.mp4', '.m4v', '.webm', '.ogv', '.mov', '.mkv']);
const SUBTITLE_EXT = new Set(['.srt', '.vtt']);
const MAX_SCAN = 5000;
const MAX_DEPTH = 12;

function kindOf(file) {
  const ext = path.extname(String(file)).toLowerCase();
  if (AUDIO_EXT.has(ext)) return 'audio';
  if (VIDEO_EXT.has(ext)) return 'video';
  return null;
}
function isSubtitle(file) { return SUBTITLE_EXT.has(path.extname(String(file)).toLowerCase()); }
function cleanTitle(file) {
  return path.basename(file, path.extname(file)).replace(/[_]+/g, ' ').replace(/\s+/g, ' ').trim() || 'Sem título';
}
function itemId(file) { return crypto.createHash('sha256').update(path.resolve(file)).digest('hex').slice(0, 24); }

function decodeText(buf, encoding) {
  try {
    if (encoding === 1) return buf.toString('utf16le').replace(/^\uFEFF/, '').replace(/\0.*$/s, '').trim();
    if (encoding === 2) return Buffer.from(buf).swap16().toString('utf16le').replace(/\0.*$/s, '').trim();
    if (encoding === 3) return buf.toString('utf8').replace(/\0.*$/s, '').trim();
    return buf.toString('latin1').replace(/\0.*$/s, '').trim();
  } catch { return ''; }
}

function parseId3(buf) {
  const out = {};
  if (!buf || buf.length < 10 || buf.toString('ascii', 0, 3) !== 'ID3') return out;
  const major = buf[3];
  const size = ((buf[6] & 0x7f) << 21) | ((buf[7] & 0x7f) << 14) | ((buf[8] & 0x7f) << 7) | (buf[9] & 0x7f);
  let p = 10;
  const end = Math.min(buf.length, 10 + size);
  const wanted = { TIT2: 'title', TPE1: 'artist', TALB: 'album', TCON: 'genre', TYER: 'year', TDRC: 'year' };
  while (p + 10 <= end) {
    const id = buf.toString('ascii', p, p + 4);
    if (!/^[A-Z0-9]{4}$/.test(id)) break;
    let frameSize;
    if (major >= 4) frameSize = ((buf[p + 4] & 0x7f) << 21) | ((buf[p + 5] & 0x7f) << 14) | ((buf[p + 6] & 0x7f) << 7) | (buf[p + 7] & 0x7f);
    else frameSize = buf.readUInt32BE(p + 4);
    const start = p + 10;
    const stop = Math.min(end, start + frameSize);
    if (frameSize <= 0 || stop <= start) break;
    const frame = buf.subarray(start, stop);
    if (wanted[id] && frame.length > 1) out[wanted[id]] = decodeText(frame.subarray(1), frame[0]);
    if (id === 'APIC' && frame.length > 4 && !out.cover) {
      const enc = frame[0];
      let q = 1;
      while (q < frame.length && frame[q] !== 0) q++;
      const mime = frame.toString('ascii', 1, q) || 'image/jpeg';
      q += 2; // mime NUL + picture type
      if (enc === 1 || enc === 2) { while (q + 1 < frame.length && !(frame[q] === 0 && frame[q + 1] === 0)) q += 2; q += 2; }
      else { while (q < frame.length && frame[q] !== 0) q++; q++; }
      const img = frame.subarray(q);
      if (img.length && img.length <= 2_500_000 && /^image\/(jpeg|png|webp)$/.test(mime)) out.cover = `data:${mime};base64,${img.toString('base64')}`;
    }
    p = start + frameSize;
  }
  return out;
}

function parseFlac(buf) {
  const out = {};
  if (!buf || buf.length < 8 || buf.toString('ascii', 0, 4) !== 'fLaC') return out;
  let p = 4;
  while (p + 4 <= buf.length) {
    const last = (buf[p] & 0x80) !== 0;
    const type = buf[p] & 0x7f;
    const len = (buf[p + 1] << 16) | (buf[p + 2] << 8) | buf[p + 3];
    const start = p + 4;
    const stop = Math.min(buf.length, start + len);
    if (type === 4 && stop > start + 8) {
      let q = start;
      const vendorLen = buf.readUInt32LE(q); q += 4 + vendorLen;
      if (q + 4 <= stop) {
        const count = buf.readUInt32LE(q); q += 4;
        for (let i = 0; i < count && q + 4 <= stop; i++) {
          const n = buf.readUInt32LE(q); q += 4;
          const s = buf.toString('utf8', q, Math.min(stop, q + n)); q += n;
          const eq = s.indexOf('=');
          if (eq > 0) {
            const key = s.slice(0, eq).toLowerCase();
            const value = s.slice(eq + 1).trim();
            if (['title', 'artist', 'album', 'genre', 'date'].includes(key)) out[key === 'date' ? 'year' : key] = value;
          }
        }
      }
    }
    if (type === 6 && stop > start + 32 && !out.cover) {
      let q = start + 4;
      const mimeLen = buf.readUInt32BE(q); q += 4;
      const mime = buf.toString('ascii', q, q + mimeLen); q += mimeLen;
      const descLen = buf.readUInt32BE(q); q += 4 + descLen + 16;
      const imgLen = buf.readUInt32BE(q); q += 4;
      const img = buf.subarray(q, Math.min(stop, q + imgLen));
      if (img.length && img.length <= 2_500_000 && /^image\/(jpeg|png|webp)$/.test(mime)) out.cover = `data:${mime};base64,${img.toString('base64')}`;
    }
    p = start + len;
    if (last) break;
  }
  return out;
}

function readMetadata(file) {
  try {
    const fd = fs.openSync(file, 'r');
    try {
      const buf = Buffer.alloc(4 * 1024 * 1024);
      const n = fs.readSync(fd, buf, 0, buf.length, 0);
      const head = buf.subarray(0, n);
      return { ...parseId3(head), ...parseFlac(head) };
    } finally { fs.closeSync(fd); }
  } catch { return {}; }
}

// .webm serve para música e para vídeo: só é vídeo se o arquivo declarar uma faixa de vídeo.
function webmKind(file) {
  try {
    const fd = fs.openSync(file, 'r');
    try {
      const buf = Buffer.alloc(1024 * 1024);
      const head = buf.subarray(0, fs.readSync(fd, buf, 0, buf.length, 0));
      return ['V_VP8', 'V_VP9', 'V_AV1'].some(codec => head.includes(codec)) ? 'video' : 'audio';
    } finally { fs.closeSync(fd); }
  } catch { return 'audio'; }
}

function describeFile(file) {
  const resolved = path.resolve(String(file));
  let kind = kindOf(resolved);
  if (!kind) return null;
  const stat = fs.statSync(resolved);
  if (!stat.isFile()) return null;
  if (path.extname(resolved).toLowerCase() === '.webm') kind = webmKind(resolved);
  const meta = readMetadata(resolved);
  const dir = path.dirname(resolved);
  const base = path.basename(resolved, path.extname(resolved));
  const subtitles = ['.vtt', '.srt'].map(ext => path.join(dir, base + ext)).filter(p => { try { return fs.statSync(p).isFile(); } catch { return false; } });
  return {
    id: itemId(resolved), path: resolved, kind,
    title: meta.title || cleanTitle(resolved), artist: meta.artist || '', album: meta.album || '',
    genre: meta.genre || '', year: meta.year || '', cover: meta.cover || '',
    size: stat.size, modified: stat.mtimeMs, subtitles,
  };
}

function scanPaths(inputs, opts = {}) {
  const max = opts.max || MAX_SCAN;
  const found = [];
  const seen = new Set();
  const visit = (target, depth) => {
    if (found.length >= max || depth > MAX_DEPTH) return;
    let stat;
    try { stat = fs.lstatSync(target); } catch { return; }
    if (stat.isSymbolicLink()) {
      try { stat = fs.statSync(target); } catch { return; }
    }
    if (stat.isDirectory()) {
      let entries = [];
      try { entries = fs.readdirSync(target, { withFileTypes: true }); } catch { return; }
      entries.sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'));
      for (const entry of entries) {
        if (entry.name.startsWith('.')) continue;
        visit(path.join(target, entry.name), depth + 1);
        if (found.length >= max) break;
      }
      return;
    }
    if (!stat.isFile() || !kindOf(target)) return;
    const resolved = path.resolve(target);
    if (seen.has(resolved)) return;
    seen.add(resolved);
    try { const item = describeFile(resolved); if (item) found.push(item); } catch {}
  };
  for (const input of inputs || []) if (typeof input === 'string' && input) visit(path.resolve(input), 0);
  return found;
}

function srtToVtt(text) {
  const body = String(text || '').replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n')
    .replace(/(\d{2}:\d{2}:\d{2}),(\d{3})/g, '$1.$2');
  return body.startsWith('WEBVTT') ? body : `WEBVTT\n\n${body}`;
}

function nextIndex(current, length, mode = 'off', random = Math.random) {
  if (!length) return -1;
  if (mode === 'one') return current;
  if (mode === 'shuffle') {
    if (length === 1) return 0;
    let n = current;
    while (n === current) n = Math.floor(random() * length);
    return n;
  }
  const n = current + 1;
  if (n < length) return n;
  return mode === 'all' ? 0 : -1;
}

module.exports = { AUDIO_EXT, VIDEO_EXT, kindOf, isSubtitle, cleanTitle, itemId, parseId3, parseFlac, readMetadata, describeFile, scanPaths, srtToVtt, nextIndex };
