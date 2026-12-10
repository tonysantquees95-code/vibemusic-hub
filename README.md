# VibeMusic Hub

Todos os seus streamings de música em um só lugar, feito para Linux pela **Vetorial Tech**.

Deezer, Spotify, YouTube Music, Tidal, Amazon Music, Apple Music, SoundCloud e Qobuz abrem dentro do app, cada um com login e sessão separados. Dá para ter mais de um ao mesmo tempo, e várias contas do mesmo serviço.

## Instalar (Linux)

**Jeito mais fácil:** abra o Terminal e cole:

```bash
curl -fsSL https://raw.githubusercontent.com/tonysantquees95-code/vibemusic-hub/main/install.sh | sh
```

**Ou baixe pelo navegador:** [página de downloads](https://github.com/tonysantquees95-code/vibemusic-hub/releases/latest)

- **Linux Mint, Ubuntu, Debian:** baixe `vibemusic-hub.deb` e dê dois cliques.
- **Qualquer distro:** baixe `vibemusic-hub.AppImage`, permita executar (botão direito > Propriedades > Permissões) e abra.

## Rodar a partir do código

```bash
npm install
npm start
```

## Como funciona

- Usa o **Electron da castlabs** (necessário para o Widevine tocar Spotify, Deezer e Tidal no Linux). O componente do Widevine é baixado na primeira abertura, então a primeira vez precisa de internet.
- Cada serviço abre o **player oficial** do site. O app nunca vê a senha.
- Teclas de mídia e controle pela central do Linux (MPRIS) vêm do Chromium.

Veja o [MANUAL.md](MANUAL.md) para detalhes e para o que ainda falta.
