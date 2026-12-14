'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { kindOf, scanPaths, srtToVtt, nextIndex, parseId3 } = require('../src/local-media');

test('formatos locais', () => {
  assert.equal(kindOf('a.mp3'), 'audio');
  assert.equal(kindOf('a.mkv'), 'video');
  assert.equal(kindOf('a.exe'), null);
});
test('scan recursivo ignora ocultos e associa legenda', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'vmh-'));
  fs.mkdirSync(path.join(dir, 'sub'));
  fs.writeFileSync(path.join(dir, 'sub', 'musica_teste.mp3'), 'x');
  fs.writeFileSync(path.join(dir, 'filme.mp4'), 'x');
  fs.writeFileSync(path.join(dir, 'filme.srt'), '1\n00:00:01,000 --> 00:00:02,000\nOi');
  fs.writeFileSync(path.join(dir, '.oculto.mp3'), 'x');
  const items = scanPaths([dir]);
  assert.equal(items.length, 2);
  assert.equal(items.find(x => x.kind === 'video').subtitles.length, 1);
});
test('SRT vira WebVTT', () => assert.match(srtToVtt('1\n00:00:01,250 --> 00:00:02,000\nOi'), /^WEBVTT[\s\S]*00:00:01\.250/));
test('fila repeat/shuffle', () => {
  assert.equal(nextIndex(1, 3, 'off'), 2);
  assert.equal(nextIndex(2, 3, 'off'), -1);
  assert.equal(nextIndex(2, 3, 'all'), 0);
  assert.equal(nextIndex(1, 3, 'one'), 1);
  assert.notEqual(nextIndex(1, 3, 'shuffle', () => 0.9), 1);
});
test('ID3 título/artista', () => {
  const frame = (id, text) => { const body = Buffer.concat([Buffer.from([3]), Buffer.from(text)]); const h = Buffer.alloc(10); h.write(id); h.writeUInt32BE(body.length, 4); return Buffer.concat([h, body]); };
  const frames = Buffer.concat([frame('TIT2', 'Canção'), frame('TPE1', 'Artista')]);
  const head = Buffer.alloc(10); head.write('ID3'); head[3] = 3;
  head[6] = (frames.length >> 21) & 0x7f; head[7] = (frames.length >> 14) & 0x7f; head[8] = (frames.length >> 7) & 0x7f; head[9] = frames.length & 0x7f;
  assert.deepEqual(parseId3(Buffer.concat([head, frames])), { title: 'Canção', artist: 'Artista' });
});
test('webm com faixa de vídeo é vídeo; só com áudio é música', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'vmh-'));
  fs.writeFileSync(path.join(dir, 'clipe.webm'), Buffer.from('cabecalho V_VP9 A_OPUS'));
  fs.writeFileSync(path.join(dir, 'faixa.webm'), Buffer.from('cabecalho A_OPUS'));
  const kinds = Object.fromEntries(scanPaths([dir]).map(i => [i.title, i.kind]));
  assert.deepEqual(kinds, { clipe: 'video', faixa: 'audio' });
});
