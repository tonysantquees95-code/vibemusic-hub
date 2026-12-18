# Flatpak e ARM64 — roadmap

> Atualização 2026-12-18: a ficha, o atalho e o ícone do Flathub estão em `data/`. Veja `docs/flathub.md`.

Esta candidata **não** publica Flatpak nem ARM64. O manifesto abaixo é apenas ponto de partida e não foi validado no Flathub.

## Flatpak
- Usar runtime Freedesktop e `org.electronjs.Electron2.BaseApp`/zypak conforme a orientação vigente do Flathub.
- Permissões mínimas: rede, áudio, Wayland/X11 de fallback, notificações, MPRIS e acesso a arquivos somente pelo portal.
- Widevine/castlabs precisa de validação específica dentro do sandbox; não prometer Spotify/Deezer/Tidal antes do teste.
- Biblioteca local deve usar documentos do portal ou permissão explícita do usuário, sem `--filesystem=home` amplo por padrão.
- Publicar somente após `flatpak-builder`, lint do Flathub e matriz de serviços/arquivos.

## ARM64
- Gerar AppImage/deb/rpm arm64 em runner ou cross-build validado.
- Confirmar disponibilidade do Electron castlabs/Widevine para a arquitetura.
- Testar em Raspberry Pi/VM ARM64 e em distro Debian/Fedora antes de anunciar.
