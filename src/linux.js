'use strict';

function parseOsRelease(text = '') {
  const out = {};
  for (const raw of String(text).split(/\r?\n/)) {
    const line = raw.trim();
    if (!line || line.startsWith('#')) continue;
    const eq = line.indexOf('=');
    if (eq < 1) continue;
    const key = line.slice(0, eq).trim();
    let value = line.slice(eq + 1).trim();
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1).replace(/\\"/g, '"').replace(/\\\\/g, '\\');
    }
    out[key] = value;
  }
  return out;
}

const FAMILIES = [
  ['debian', ['debian', 'ubuntu', 'linuxmint', 'pop', 'elementary', 'zorin', 'kali', 'raspbian']],
  ['fedora', ['fedora', 'rhel', 'centos', 'rocky', 'almalinux', 'nobara']],
  ['arch', ['arch', 'manjaro', 'endeavouros', 'garuda', 'cachyos']],
  ['suse', ['opensuse', 'opensuse-leap', 'opensuse-tumbleweed', 'sles', 'sled']],
  ['alpine', ['alpine']],
  ['void', ['void']],
  ['gentoo', ['gentoo']],
  ['nixos', ['nixos']],
];

function familyOf(id = '', idLike = '') {
  const ids = [id, ...String(idLike).split(/\s+/)].map(x => String(x).toLowerCase()).filter(Boolean);
  for (const [family, known] of FAMILIES) if (ids.some(x => known.includes(x))) return family;
  if (ids.includes('debian') || ids.includes('ubuntu')) return 'debian';
  if (ids.includes('fedora') || ids.includes('rhel')) return 'fedora';
  if (ids.includes('arch')) return 'arch';
  if (ids.some(x => x.includes('suse'))) return 'suse';
  return 'other';
}

function packageManagerFor(family, exists = () => false) {
  const candidates = {
    debian: [['apt', '/usr/bin/apt'], ['apt-get', '/usr/bin/apt-get']],
    fedora: [['dnf', '/usr/bin/dnf'], ['yum', '/usr/bin/yum']],
    arch: [['pacman', '/usr/bin/pacman']],
    suse: [['zypper', '/usr/bin/zypper']],
    alpine: [['apk', '/sbin/apk']],
    void: [['xbps-install', '/usr/bin/xbps-install']],
    gentoo: [['emerge', '/usr/bin/emerge']],
    nixos: [['nix', '/run/current-system/sw/bin/nix']],
  }[family] || [];
  for (const [name, file] of candidates) if (exists(file)) return name;
  return candidates[0]?.[0] || 'desconhecido';
}

function recommendedPackage(family, arch) {
  if (arch !== 'x64' && arch !== 'arm64') return 'AppImage (arquitetura não validada)';
  if (family === 'debian') return '.deb';
  if (family === 'fedora' || family === 'suse') return '.rpm ou AppImage';
  return 'AppImage';
}

function detectLinux(input = {}) {
  const os = parseOsRelease(input.osReleaseText || '');
  const env = input.env || {};
  const arch = input.arch || process.arch;
  const exists = input.exists || (() => false);
  const id = String(os.ID || 'linux').toLowerCase();
  const family = familyOf(id, os.ID_LIKE || '');
  const desktopRaw = env.XDG_CURRENT_DESKTOP || env.DESKTOP_SESSION || env.XDG_SESSION_DESKTOP || '';
  const desktop = String(desktopRaw).split(':').filter(Boolean)[0] || 'desconhecido';
  const sessionType = String(env.XDG_SESSION_TYPE || (env.WAYLAND_DISPLAY ? 'wayland' : env.DISPLAY ? 'x11' : 'desconhecido')).toLowerCase();
  const packageManager = packageManagerFor(family, exists);
  const isAppImage = Boolean(env.APPIMAGE);
  const isFlatpak = Boolean(env.FLATPAK_ID) || exists('/.flatpak-info');
  const adjustments = [], adjustmentKeys = [];
  if (sessionType === 'wayland') adjustmentKeys.push('wayland'), adjustments.push('Wayland: decoração e escala nativas; bandeja depende do ambiente.');
  if (sessionType === 'x11') adjustmentKeys.push('x11'), adjustments.push('X11: bandeja, teclas de mídia e miniplayer sempre no topo disponíveis quando o ambiente permite.');
  if (/cinnamon/i.test(desktop)) adjustmentKeys.push('cinnamon'), adjustments.push('Cinnamon: tema do sistema, MPRIS e bandeja priorizados.');
  if (/gnome/i.test(desktop)) adjustmentKeys.push('gnome'), adjustments.push('GNOME: notificações/MPRIS priorizados; bandeja pode exigir extensão.');
  if (/kde|plasma/i.test(desktop)) adjustmentKeys.push('kde'), adjustments.push('KDE Plasma: bandeja, MPRIS e tema do sistema priorizados.');
  if (isAppImage) adjustmentKeys.push('appimage'), adjustments.push('AppImage: atualização baixando o novo AppImage e conferindo SHA-256.');
  if (isFlatpak) adjustmentKeys.push('flatpak'), adjustments.push('Flatpak detectado: acesso a arquivos segue as permissões do portal/sandbox.');
  if (arch === 'arm64') adjustmentKeys.push('arm64'), adjustments.push('ARM64 detectado: pacotes desta candidata ainda precisam de validação/publicação própria.');
  return {
    id,
    name: os.PRETTY_NAME || os.NAME || 'Linux',
    version: os.VERSION_ID || os.VERSION || '',
    idLike: os.ID_LIKE || '',
    family,
    desktop,
    sessionType,
    arch,
    packageManager,
    recommendedPackage: recommendedPackage(family, arch),
    isAppImage,
    isFlatpak,
    adjustments,
    adjustmentKeys,
    support: {
      deb: family === 'debian' && (arch === 'x64' || arch === 'arm64'),
      rpm: (family === 'fedora' || family === 'suse') && (arch === 'x64' || arch === 'arm64'),
      appImage: arch === 'x64' || arch === 'arm64',
      tray: sessionType !== 'wayland' || /cinnamon|kde|plasma|xfce|mate/i.test(desktop),
      mediaKeys: true,
      notifications: true,
    },
  };
}

module.exports = { parseOsRelease, familyOf, packageManagerFor, recommendedPackage, detectLinux };
