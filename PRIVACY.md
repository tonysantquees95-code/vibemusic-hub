# Privacidade — VibeMusic Hub

O VibeMusic Hub é um aplicativo desktop independente da Vetorial Tech. O código original é open source sob Apache-2.0; isso não altera o tratamento de dados descrito abaixo nem licencia serviços, conteúdo ou marcas de terceiros.

- Ele abre os players web oficiais escolhidos e mantém sessões isoladas por serviço e conta no computador do usuário.
- O app não pede, não recebe e não envia sua senha para a Vetorial Tech.
- Cookies, armazenamento local e sessões dos serviços ficam no perfil local do app.
- Cada serviço recebe os dados necessários ao seu próprio player, conforme a política de privacidade dele.
- A biblioteca local guarda caminhos, metadados/capas, favoritos, playlists, fila, tema escolhido e posições de retomada apenas localmente. Arquivos de música/vídeo não são enviados para a Vetorial Tech.
- O player local só recebe acesso aos arquivos que o usuário adicionou, arrastou ou abriu pelo sistema, por meio de um protocolo interno com token temporário.
- A verificação de atualização consulta a API pública do GitHub e baixa pacotes/checksums da release oficial. Não há telemetria própria nesta versão.
- As notícias de música da tela Início vêm de uma lista pública no servidor da Vetorial Tech, buscada no máximo a cada 6 horas e só com o app aberto em português. O pedido não leva conta, músicas ouvidas nem identificação sua. Para não buscar, esconda as notícias em **Ajustes > Início**.
- Notícias e apps da Vetorial Tech abrem no navegador do sistema só quando você clica.
- Em **Gerenciar > Logins guardados**, é possível apagar os logins de um serviço.
- Não inclua senhas, cookies ou dados pessoais em Issues públicas.

Este texto deve ser atualizado se telemetria, sincronização ou novos serviços forem adicionados.
