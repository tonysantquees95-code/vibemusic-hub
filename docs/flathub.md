# VibeMusic Hub no Flathub

Situação em 2026-12-20. Regras conferidas em docs.flathub.org (Requirements, Submission, MetaInfo guidelines e Quality guidelines).

## O que já está pronto neste repositório

| Arquivo | Para que serve |
|---|---|
| `data/io.github.tonysantquees95_code.vibemusic-hub.metainfo.xml` | Ficha da loja: nome, resumo, descrição (inglês e português), 4 capturas em cada idioma, versões, licença Apache-2.0, classificação OARS e cores da marca. Passa no `appstreamcli validate --pedantic`. |
| `data/io.github.tonysantquees95_code.vibemusic-hub.desktop` | Atalho do menu de apps. Passa no `desktop-file-validate`. |
| `data/icons/io.github.tonysantquees95_code.vibemusic-hub.svg` | Ícone para o Flathub: o mesmo desenho de `build/icon.svg`, com uma pequena margem, como pede o guia de qualidade. |
| `AI-DISCLOSURE.md` | Declaração do uso de IA no app, que o Flathub exige. |
| `src/main.js` | Dentro do Flatpak o app usa o ID do Flatpak como nome do atalho (ícone certo no Wayland) e não baixa .deb nem AppImage: avisa que a atualização vem pela loja. Fora do Flatpak nada muda. |

**ID do app:** `io.github.tonysantquees95_code.vibemusic-hub`. Segue a regra do Flathub para apps no GitHub (traço do usuário vira sublinhado; o último pedaço é o nome do repositório). A Vetorial Tech ainda não tem domínio próprio, por isso não dá para usar um ID com o domínio. Trocar o ID depois de aprovado é difícil.

## O que ainda impede o envio

1. **Interface em inglês (resolvido na 0.3.0).** A interface agora está em inglês e português, com o ajuste de Idioma (o automático segue o Linux). Falta criar a tag v0.3.0 para a versão sair.
2. **Capturas de tela (resolvido).** Quatro capturas em inglês e as mesmas em português, da versão 0.3.0, em 1000x700 com a borda da janela e músicas de exemplo, em `docs/screenshots/en-*.png` e `pt-*.png`. A ficha aponta para o commit que as trouxe. Se quiser capturas tiradas no seu Mint (com o tema e a sombra do Cinnamon), é só trocar os arquivos e o endereço na ficha.
3. **Uso de IA.** Quase todo o app foi feito com IA. O Flathub aceita se for declarado, mas os revisores podem recusar pela quantidade.
4. **Histórico curto.** O repositório existe desde 2026-12-09. O Flathub pede histórico de desenvolvimento e versões regulares; algumas semanas a mais de versões ajudam.
5. **Embrulho de site.** O Flathub recusa apps que só mostram sites. A biblioteca local, o mini player, as teclas de mídia, o timer e a economia de memória contam a favor, e a descrição destaca isso.
6. **Electron com Widevine.** O app usa o Electron da castlabs para tocar Deezer, Spotify e outros com proteção de conteúdo. É preciso testar dentro do Flatpak (com `org.electronjs.Electron2.BaseApp` e o zypak, que substitui o `--no-sandbox`) se o Widevine baixa e toca.

## Passo a passo que é do Toni

O Flathub não aceita pedido aberto por IA nem manifesto escrito ou ajudado por IA. Estes passos precisam ser feitos por você:

1. O repositório já é público e tem a licença Apache-2.0. Nada a mudar aqui.
2. Ligar a verificação em duas etapas no GitHub (Configurações > Senha e autenticação).
3. Escrever o manifesto `io.github.tonysantquees95_code.vibemusic-hub.yml` seguindo o guia oficial de Electron do Flathub. Ele precisa instalar os três arquivos de `data/` (ficha em `/app/share/metainfo/`, atalho em `/app/share/applications/`, ícone em `/app/share/icons/hicolor/scalable/apps/`) e o `LICENSE`.
4. Testar no seu Linux com `flatpak-builder` e rodar o `flatpak-builder-lint` (manifesto, ficha e build).
5. Fazer um fork do `flathub/flathub` (desmarcando "copiar só a branch master"), criar um branch a partir de `new-pr`, pôr o manifesto e abrir o pedido para `new-pr` com o título "Add io.github.tonysantquees95_code.vibemusic-hub", escrito por você. No pedido, declarar o uso de IA (pode apontar para `AI-DISCLOSURE.md`) e explicar cada permissão.
6. Responder os revisores você mesmo e, se aprovado, aceitar o convite do repositório em até uma semana.

## Tela Início e divulgação de outros apps (0.4.0)

A parte "Mais da Vetorial Tech" mostra três apps nossos. Nas regras lidas em 2026-12-30 (Requirements e Quality guidelines) não há proibição, mas as capturas da loja não podem ter propaganda. Por isso, dentro do Flatpak essa parte começa escondida, e as capturas da ficha devem ser tiradas com ela escondida.
