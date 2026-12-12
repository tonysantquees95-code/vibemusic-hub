# Manual do VibeMusic Hub (Vetorial Tech)

## Estrutura
- `src/main.js`: janela, sessões isoladas por serviço e conta (`persist:vmh-<serviço>-<conta>`), hibernação, timer para dormir, Widevine.
- `src/shell/`: a casca (barra lateral, Início, catálogo, Ajustes, guia, busca Ctrl+K).
- `src/services.js`: catálogo de serviços (nome, cor, endereço oficial).
- `build/icon.*`: logo do app.

## Regras da suíte aplicadas
- Opções de escolha mostram claramente qual está selecionada, com espaço entre elas.
- Telinhas seguem o visual do app, não o do sistema.
- Barra lateral no desktop, barra de ícones em tela média e barra inferior em tela estreita.

## Testado
- Abre e carrega a casca; layouts largo, médio e estreito; busca; troca de serviço (lógica da interface, com navegador de teste).
- Pacotes `.deb`, `.AppImage` e `.tar.gz` gerados.

## Ainda não testado (precisa do computador do Toni)
- Tocar áudio de verdade no Deezer e no Spotify (Widevine baixa na primeira abertura).
- Login com Google e Facebook dentro do app (alguns sites bloqueiam navegador embutido; o login por e-mail e senha do próprio serviço deve funcionar).

## Segurança (auditoria de 2026-12-11, lote 1)
- `install.sh` baixa para pasta temporária privada (`mktemp -d`) e confere o SHA-256 do `.deb` contra o `SHA256SUMS.txt` da release antes do `sudo apt install`; se não conferir, não instala.
- Janela de login (OAuth) só abre para hosts exatos de uma lista em `src/main.js` (`HOSTS_DE_LOGIN`) e só em `https:`; link de outro host abre no navegador do sistema (endereço visível) e esquema que não é https é recusado.
- Em Gerenciar > Logins guardados dá para apagar os logins de um serviço (todas as contas). A conta continua listada de propósito: remover da lista deslocaria os índices das sessões isoladas.

## Próximos passos
1. **Widget/mini-player:** música atual, pausar, avançar e voltar; ícone na bandeja do sistema; clicar abre o serviço que está tocando.
2. **Mixer (equalizador)** com predefinições e modo personalizado. Atenção: o áudio protegido (Widevine) não passa pelo Web Audio do navegador, então o equalizador precisa agir no som do sistema (PipeWire/PulseAudio).
3. Atualização por dentro do app (verificar, barra de download, tocar para instalar), ligada ao Painel Dev.
4. Listar no Painel Dev e nos links de download do site.
