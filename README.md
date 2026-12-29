# VibeMusic Hub

[![GitHub stars](https://img.shields.io/github/stars/tonysantquees95-code/vibemusic-hub?style=social)](https://github.com/tonysantquees95-code/vibemusic-hub/stargazers)

⭐ **Curtiu? Deixe uma estrela!** Sou o Toni, desenvolvedor vibecode solo da Vetorial Tech — cada estrela ajuda a divulgar meu trabalho e meus projetos. Obrigado!

⭐ **Liked it? Leave a star!** I'm Toni, a solo vibecode developer behind Vetorial Tech — every star helps spread the word about my work and projects. Thank you!

## English

Official streaming services and your local music/video files in one place, made for Linux by Vetorial Tech.


**Streamings oficiais e seus arquivos de música/vídeo em um só lugar, feito para Linux pela Vetorial Tech.**

Deezer, Spotify, YouTube Music, Tidal, Amazon Music, Apple Music, SoundCloud e Qobuz abrem dentro do app, cada um com login e sessão separados — inclusive várias contas do mesmo serviço. Na mesma janela, a biblioteca local toca músicas e vídeos do PC, com fila, playlists, favoritos, recentes, busca, legendas `.srt/.vtt`, miniplayer/PiP e retomada de onde parou.

> Projeto independente, sem afiliação com os serviços citados. Ele não fornece catálogo, assinatura, download de conteúdo nem Premium. O código original do VibeMusic Hub é open source sob a [Apache License 2.0](LICENSE); veja também o [NOTICE](NOTICE) sobre componentes e marcas de terceiros.


## Instalar no Linux

Baixe na [página de releases](https://github.com/tonysantquees95-code/vibemusic-hub/releases/latest) e confira o `SHA256SUMS.txt`:

- **Linux Mint, Ubuntu e Debian:** `vibemusic-hub.deb`
- **Fedora, openSUSE e derivadas:** `vibemusic-hub.rpm` ou AppImage
- **Arch, Manjaro e outras distros x86_64:** `vibemusic-hub.AppImage`

Instalador que detecta a distro, baixa o pacote certo e confere SHA-256 antes de instalar:

```bash
curl -fsSL https://raw.githubusercontent.com/tonysantquees95-code/vibemusic-hub/main/install.sh | sh
```

O app também detecta distro, ambiente gráfico, Wayland/X11 e arquitetura em **Ajustes > Este Linux**, recomenda o pacote adequado e adapta bandeja, tema/escala, teclas de mídia e atualização. “Qualquer Linux” tem limites reais de arquitetura, bibliotecas e codecs; a matriz validada deve ser consultada no [FAQ](FAQ.md).

### Desinstalar

```bash
# Mint/Ubuntu/Debian
sudo apt remove vibemusic-hub
# Fedora
sudo dnf remove vibemusic-hub
# openSUSE
sudo zypper remove vibemusic-hub
# AppImage instalado pelo script
rm -f ~/.local/bin/vibemusic-hub ~/.local/share/applications/vibemusic-hub.desktop
```

Para apagar sessões antes, use **Gerenciar > Logins guardados** em cada serviço. Preferências/biblioteca ficam no perfil local do app; apagar esse perfil remove sessões e ajustes.

## Biblioteca local

- Adicione arquivos ou pastas, arraste e solte, ou abra pelo gerenciador de arquivos.
- Áudio: MP3, M4A/AAC, OGG/Opus, FLAC, WAV e WebM.
- Vídeo: MP4/M4V, WebM, OGV, MOV e MKV quando o Chromium tem o codec do arquivo.
- Busca, favoritos, recentes, fila, playlists, aleatório/repetir, velocidade, volume, tela cheia, PiP/miniplayer e legendas externas.
- Metadados/capas ID3 e FLAC quando presentes.
- Arquivos não são enviados para a nuvem. O player só acessa caminhos que você adicionou/abriu.

## Streamings

- Cada serviço abre o **player oficial**; o app nunca vê sua senha.
- Sessões isoladas por serviço e conta; hibernação, pausar tudo e timer para dormir.
- Ctrl+K encontra serviços, ações, arquivos locais e temas.
- Temas prontos em **Ajustes > Aparência**, com prévia visual: Sistema, Escuro, Claro, Vetorial, Cinnamon Mint, Órbita, Mayvis, Forja, Gelo e Contraste.
- Teclas de mídia/MPRIS pelo Chromium; tocar arquivo local pausa os streamings e, quando um streaming volta a tocar, o arquivo local pausa.
- Widevine via Electron castlabs é baixado na primeira abertura; por isso ela precisa de internet.

## Rodar do código

```bash
npm install
node node_modules/electron/install.js
npm test
npm start
```

Gerar pacotes locais:

```bash
npm run dist
```

## Ajuda

Veja [FAQ.md](FAQ.md), [PRIVACY.md](PRIVACY.md) e [MANUAL.md](MANUAL.md). Bugs: abra uma Issue com distro/versão, pacote, serviço/arquivo, passos e diagnóstico de **Ajustes > Este Linux** — nunca envie senha ou cookies.

## Licença

O código original do VibeMusic Hub é licenciado sob a [Apache License 2.0](LICENSE). Componentes de terceiros, o Widevine baixado separadamente, os serviços de streaming e suas marcas continuam sujeitos às licenças e termos dos respectivos titulares; veja [NOTICE](NOTICE). A licença não concede direitos sobre marcas nem sugere afiliação, patrocínio ou endosso dos serviços citados.
