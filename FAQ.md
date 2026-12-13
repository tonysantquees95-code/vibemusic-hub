# Perguntas frequentes — VibeMusic Hub

## O que ele faz?
Reúne os players web oficiais de Deezer, Spotify, YouTube Music, Tidal, Amazon Music, Apple Music, SoundCloud e Qobuz, com sessões separadas por serviço/conta, e uma biblioteca local para músicas e vídeos do PC.

## Preciso assinar os serviços?
Sim, quando o serviço exige. O VibeMusic Hub não fornece catálogo, assinatura, conteúdo, download nem Premium.

## É oficial ou parceiro dos serviços?
Não. É um projeto independente da Vetorial Tech, sem afiliação com os serviços citados.

## Quais Linux são suportados?
- `.deb`: Linux Mint, Ubuntu, Debian e derivadas compatíveis x86_64.
- `.rpm`: Fedora, openSUSE e derivadas compatíveis x86_64.
- AppImage: Arch/Manjaro e outras distros x86_64 com bibliotecas gráficas/áudio usuais.
- ARM64 e Flatpak estão no roadmap e não devem ser prometidos até haver pacote validado.

O app detecta distro/família, desktop, Wayland/X11, arquitetura e gerenciador de pacotes em **Ajustes > Este Linux** e recomenda o pacote. Bandeja pode depender do ambiente, especialmente no GNOME/Wayland.

## Quais arquivos locais tocam?
MP3, M4A/AAC, OGG/Opus, FLAC, WAV, WebM, MP4/M4V, OGV, MOV e MKV quando o Chromium suporta o codec interno. MKV/MOV são recipientes: um arquivo pode abrir sem som/imagem se usar codec não suportado. Para compatibilidade máxima, MP4 (H.264/AAC), WebM, MP3, FLAC e Opus são as escolhas mais seguras.

## Legendas funcionam?
Sim para `.srt` e `.vtt` com o mesmo nome do vídeo, na mesma pasta. Legendas embutidas em MKV ainda não são expostas.

## Meus arquivos vão para a nuvem?
Não. A biblioteca guarda caminhos, metadados e preferências localmente. O player acessa apenas arquivos que você adicionou, arrastou ou abriu pelo sistema.

## Por que a primeira abertura precisa de internet?
O componente Widevine é baixado na primeira abertura pelo Electron castlabs. Streamings também precisam de internet; arquivos locais não.

## Login com Google/Facebook/Apple funciona?
Pode variar por serviço e pelas regras do provedor. Se o login social for bloqueado, tente o login do próprio serviço e relate nas Issues sem dados pessoais.

## Como atualizo?
Em **Ajustes > Atualização**, verifique e baixe a atualização. O app escolhe o pacote da família da distro e confere o SHA-256 contra o `SHA256SUMS.txt` da release antes de abrir o instalador.

## Como desinstalo?
Use o gerenciador da distro (`apt remove`, `dnf remove` ou `zypper remove vibemusic-hub`) ou apague o AppImage/atalho em `~/.local`. Para apagar logins, use **Gerenciar > Logins guardados** antes.

## É open source?
Sim. O código original do VibeMusic Hub é licenciado sob a Apache License 2.0, publicada no arquivo `LICENSE` do repositório. Componentes de terceiros, o Widevine baixado separadamente e as marcas/serviços de streaming continuam sob as licenças e termos dos respectivos titulares; veja o `NOTICE`. Isso não significa afiliação com os serviços.

## Quais temas prontos existem?
Em **Ajustes > Aparência** há prévia visual de Sistema, Escuro, Claro, Vetorial, Cinnamon Mint, Órbita, Mayvis, Forja, Gelo e Contraste. Também dá para trocar pelo Ctrl+K. A escolha fica salva só neste computador; quem já usava Sistema, Escuro ou Claro mantém a preferência.

## Como peço ajuda?
Abra uma Issue com distro/versão, pacote, desktop/Wayland ou X11, serviço/arquivo, passos e diagnóstico copiado de **Ajustes > Este Linux**. Nunca envie senha, cookies ou dados pessoais.
