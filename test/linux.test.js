'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { parseOsRelease, detectLinux } = require('../src/linux');

const cases = [
  ['Mint', 'ID=linuxmint\nID_LIKE="ubuntu debian"\nPRETTY_NAME="Linux Mint 22"\nVERSION_ID="22"', 'debian', '.deb'],
  ['Ubuntu', 'ID=ubuntu\nID_LIKE=debian\nPRETTY_NAME="Ubuntu 24.04"\nVERSION_ID="24.04"', 'debian', '.deb'],
  ['Debian', 'ID=debian\nPRETTY_NAME="Debian GNU/Linux 12"\nVERSION_ID="12"', 'debian', '.deb'],
  ['Fedora', 'ID=fedora\nPRETTY_NAME="Fedora Linux 41"\nVERSION_ID=41', 'fedora', '.rpm ou AppImage'],
  ['Arch', 'ID=arch\nPRETTY_NAME="Arch Linux"', 'arch', 'AppImage'],
  ['openSUSE', 'ID=opensuse-tumbleweed\nID_LIKE="opensuse suse"\nPRETTY_NAME="openSUSE Tumbleweed"', 'suse', '.rpm ou AppImage'],
];
for (const [name, text, family, pkg] of cases) {
  test(`detecta ${name}`, () => {
    const d = detectLinux({ osReleaseText: text, env: { XDG_CURRENT_DESKTOP: 'Cinnamon', XDG_SESSION_TYPE: 'x11' }, arch: 'x64', exists: () => true });
    assert.equal(d.family, family);
    assert.equal(d.recommendedPackage, pkg);
    assert.equal(d.desktop, 'Cinnamon');
  });
}
test('parse os-release com aspas', () => assert.equal(parseOsRelease('PRETTY_NAME="A \\"B\\""').PRETTY_NAME, 'A "B"'));
test('Wayland e ARM64 geram ajustes honestos', () => {
  const d = detectLinux({ osReleaseText: 'ID=fedora', env: { XDG_CURRENT_DESKTOP: 'GNOME', WAYLAND_DISPLAY: 'wayland-1' }, arch: 'arm64' });
  assert.equal(d.sessionType, 'wayland');
  assert.match(d.adjustments.join(' '), /ARM64/);
});
