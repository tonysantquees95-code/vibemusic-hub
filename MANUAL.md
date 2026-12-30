# Manual do VibeMusic Hub (Vetorial Tech)

## Estrutura
- `src/main.js`: janela, sessões isoladas, Widevine, bandeja, diálogos, protocolo seguro de mídia local e atualização verificada.
- `src/linux.js`: detecção de distro/família, desktop, Wayland/X11, arquitetura, gerenciador e ajustes recomendados.
- `src/local-media.js`: varredura limitada de pastas, formatos, metadados ID3/FLAC, legendas e fila.
- `src/update.js`: comparação de versões, escolha de pacote por família e SHA-256.
- `src/inicio.js`: tela Início (dica do dia, apps da Vetorial Tech em rodízio, conferência da lista de notícias). As notícias vêm de `GET /noticias-musica` do `vetorial-servidor`; valem 6 horas e ficam em `noticias.json` no perfil. App novo na lista só com versão para Linux: uma linha em `SUITE`, ícone de 96 px em `src/shell/apps/` e a frase em `i18n.js`.
- `src/themes.js`: registro compartilhado dos temas Sistema/Escuro/Claro/Vetorial/Cinnamon Mint/Órbita/Mayvis/Forja/Gelo/Contraste, migração de valores antigos e mapeamento para `nativeTheme`.
- `src/shell/`: barra lateral, início, catálogo, biblioteca/player local, ajustes/diagnóstico, seletor visual de temas, guia e Ctrl+K.
- `src/services.js`: catálogo dos oito players oficiais.
- `test/`: testes de detecção Linux, mídia local e atualização.

## Player local
- Arquivos/pastas por diálogo, arrastar e soltar ou associação do sistema.
- Biblioteca, busca, favoritos, recentes, fila, playlists, shuffle/repeat, velocidade, volume, resume, fullscreen, PiP e miniplayer sempre no topo.
- Player no rodapé em todas as telas do app; ao passar para outro programa, um mini player flutuante mostra a música.
- Legendas externas `.srt/.vtt` com o mesmo nome do vídeo.
- Metadados/capas ID3 e FLAC; demais formatos usam nome do arquivo.
- O renderer não recebe caminho livre: o main emite token temporário `vmh-media://` só para arquivo aprovado pelo usuário.
- Tocar local pausa streamings; streaming audível pausa o local. Timer pausa ambos.

## Compatibilidade Linux
- Detecção por `/etc/os-release`, variáveis XDG, arquitetura e presença do gerenciador.
- Pacotes x86_64: `.deb` (Debian/Ubuntu/Mint), `.rpm` (Fedora/openSUSE) e AppImage (Arch e outras).
- Ajustes: Wayland/X11, bandeja conforme desktop, temas prontos com prévia e persistência local, `nativeTheme` coerente (Sistema/claro/escuro), escala informada, MPRIS/teclas de mídia e pacote recomendado.
- ARM64/Flatpak: roadmap, sem promessa até build e matriz reais. Ver `docs/flatpak-roadmap.md`.

## Release
- Versão candidata: `0.2.0`; tag futura `v0.2.0` somente após aprovação.
- Assets simples esperados: `vibemusic-hub.deb`, `vibemusic-hub.rpm`, `vibemusic-hub.AppImage`, `latest-linux.yml`, `SHA256SUMS.txt`.
- O workflow reescreve `latest-linux.yml` para os nomes simples publicados e gera checksums de todos os pacotes.
- Atualização interna consulta a release mais nova, escolhe pacote pela família, baixa de host GitHub confiável e só abre após SHA-256 conferir.

## Validação necessária antes de anunciar
- Instalação limpa `.deb` no Mint, `.rpm` em Fedora/openSUSE e AppImage em Arch/outra distro.
- Login/reprodução reais dos oito serviços com contas de Toni/testadores.
- Arquivos locais reais variados, incluindo MKV com codecs diferentes.

## Segurança
- Shell com `contextIsolation`, sandbox e sem Node; serviços em sessões isoladas e sandbox.
- OAuth somente para hosts exatos HTTPS; demais links abrem no navegador do sistema.
- Instalador e atualização conferem SHA-256 antes de instalar/abrir.
- Biblioteca local sem upload; varredura ignora ocultos, limita profundidade/quantidade e valida extensão/caminho.

## Licença
- Toni escolheu Apache-2.0 em 2026-12-13 para o código original do VibeMusic Hub.
- `LICENSE` contém o texto completo da Apache License 2.0; `NOTICE` registra copyright, componentes de terceiros, Widevine e marcas/serviços sem afiliação.
- `package.json`/`package-lock.json` usam `Apache-2.0`; LICENSE e NOTICE entram nos pacotes.
- Não há dependências npm de runtime. As dependências de build do lockfile usam licenças permissivas (principalmente MIT/ISC/BSD/Apache-2.0/BlueOak/0BSD/CC0/Python-2.0 e alternativas WTFPL); Electron/Chromium/Widevine mantêm termos próprios.
