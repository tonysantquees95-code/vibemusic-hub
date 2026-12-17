'use strict';
const $ = id => document.getElementById(id);
const PLAY = '<svg viewBox="0 0 24 24"><path d="M7 4v16l13-8z"/></svg>';
const PAUSE = '<svg viewBox="0 0 24 24"><path d="M6 5h4v14H6zM14 5h4v14h-4z"/></svg>';
window.mini.on(d => {
  for (const [k, v] of Object.entries(d.colors)) document.documentElement.style.setProperty('--' + k.replace(/[A-Z0-9]+/g, m => '-' + m.toLowerCase()), v);
  $('titulo').textContent = d.title;
  $('artista').textContent = d.artist;
  $('servico').textContent = d.service;
  const capa = $('capa'), art = /^(https:|data:)/.test(d.art) ? d.art : '';
  if (capa.getAttribute('src') !== art) { art ? capa.setAttribute('src', art) : capa.removeAttribute('src'); }
  $('toggle').innerHTML = d.playing ? PAUSE : PLAY;
});
document.querySelectorAll('[data-c]').forEach(b => b.addEventListener('click', () => window.mini.cmd(b.dataset.c)));
$('abrir').addEventListener('click', () => window.mini.cmd('open'));
$('fechar').addEventListener('click', () => window.mini.cmd('close'));
