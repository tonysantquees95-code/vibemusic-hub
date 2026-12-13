'use strict';
/* Temas prontos do VibeMusic Hub.
   Os valores system/dark/light são os históricos e continuam válidos. */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  root.VMH_THEMES = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  const THEMES = [
    { id: 'system', name: 'Sistema', description: 'Segue o claro/escuro do Linux', native: 'system', colors: { bg: '#f5f3f0', surface: '#ffffff', surface2: '#ece9e5', ink: '#1b1a21', mute: '#5f5b68', line: '#d8d3cc', accent: '#c2184f', accentInk: '#ffffff', accent2: '#0369a1' } },
    { id: 'dark', name: 'Escuro', description: 'O escuro clássico do app', native: 'dark', colors: { bg: '#0f1015', surface: '#17181f', surface2: '#20212b', ink: '#f2f0f6', mute: '#aaa5b8', line: '#343545', accent: '#ff6b9a', accentInk: '#2b0714', accent2: '#38bdf8' } },
    { id: 'light', name: 'Claro', description: 'O claro clássico do app', native: 'light', colors: { bg: '#f5f3f0', surface: '#ffffff', surface2: '#ece9e5', ink: '#1b1a21', mute: '#5f5b68', line: '#d8d3cc', accent: '#c2184f', accentInk: '#ffffff', accent2: '#0369a1' } },
    { id: 'vetorial', name: 'Vetorial', description: 'Grafite, rosa e ciano da Vetorial Tech', native: 'dark', colors: { bg: '#08080f', surface: '#12121d', surface2: '#1d1d2c', ink: '#f7f4ff', mute: '#c2bcd4', line: '#3a3a52', accent: '#f0abfc', accentInk: '#2a0a2e', accent2: '#67e8f9' } },
    { id: 'cinnamon', name: 'Cinnamon Mint', description: 'Verde calmo, no espírito do Mint', native: 'dark', colors: { bg: '#101613', surface: '#18201b', surface2: '#243129', ink: '#f2f8f3', mute: '#bdd0c1', line: '#3b5042', accent: '#8bd694', accentInk: '#102015', accent2: '#67e8f9' } },
    { id: 'orbita', name: 'Órbita', description: 'Azul profundo e ciano', native: 'dark', colors: { bg: '#07111f', surface: '#0d1b2e', surface2: '#18304d', ink: '#f0f8ff', mute: '#b8d2e8', line: '#315878', accent: '#7dd3fc', accentInk: '#062033', accent2: '#a78bfa' } },
    { id: 'mayvis', name: 'Mayvis', description: 'Violeta discreto da Mayvis', native: 'dark', colors: { bg: '#120b24', surface: '#1d1436', surface2: '#2c2050', ink: '#f8f3ff', mute: '#d2c4ef', line: '#4b3a78', accent: '#c4b5fd', accentInk: '#24104d', accent2: '#f0abfc' } },
    { id: 'forja', name: 'Forja', description: 'Grafite quente e laranja', native: 'dark', colors: { bg: '#17100c', surface: '#241812', surface2: '#37251a', ink: '#fff6ec', mute: '#e0c6ae', line: '#5a4030', accent: '#fdba74', accentInk: '#351704', accent2: '#facc15' } },
    { id: 'gelo', name: 'Gelo', description: 'Claro, frio e limpo', native: 'light', colors: { bg: '#eef6f8', surface: '#ffffff', surface2: '#dcecf1', ink: '#102a36', mute: '#405f6e', line: '#b9d2dc', accent: '#0369a1', accentInk: '#ffffff', accent2: '#0f766e' } },
    { id: 'contraste', name: 'Contraste', description: 'Preto, branco e amarelo de alto contraste', native: 'dark', colors: { bg: '#000000', surface: '#0a0a0a', surface2: '#1f1f1f', ink: '#ffffff', mute: '#f0f0f0', line: '#ffffff', accent: '#ffff00', accentInk: '#000000', accent2: '#00ffff' } },
  ];
  const aliases = { sistema: 'system', escuro: 'dark', claro: 'light', 'cinnamon-mint': 'cinnamon', mint: 'cinnamon', órbita: 'orbita', orbita: 'orbita' };
  function normalizeTheme(value) {
    const id = aliases[String(value || '').trim().toLowerCase()] || String(value || '').trim().toLowerCase();
    return THEMES.some(t => t.id === id) ? id : 'system';
  }
  function themeById(value) { return THEMES.find(t => t.id === normalizeTheme(value)); }
  function nativeThemeSource(value) { return themeById(value).native; }
  return { THEMES, normalizeTheme, themeById, nativeThemeSource };
});
