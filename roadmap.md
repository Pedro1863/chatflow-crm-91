# Roadmap

## Concluído
- [x] Layout de celular: barra de navegação inferior + chat em tela cheia
- [x] Conferir visualmente cada tela no celular (conversas, chat, detalhes, funil, contatos, métricas, ajustes)
- [x] Telas prioritárias no celular: **chat/conversas** e **métricas**
- [x] Implementar Web Push autenticado por dispositivo e configurações de privacidade
- [x] Integrar novas mensagens recebidas ao disparo no servidor, sem alterar WhatsApp/n8n
- [x] Verificar regras de privacidade, duplicação, expiração, contador e links; 21 testes aprovados
- [x] Documentar configuração, SQLs e publicação na Hostinger, com roteiro de teste no iPhone
- [x] Confirmar que as funcionárias compartilham as conversas da Safira
- [x] Botão "Sair" visível no app (barra lateral no computador, topo no celular) — 3 testes aprovados

## Pendente
- [x] Recuperar a ativação ao reabrir o CRM ou reconectar; testes de inscrição perdida, permissão e desativação manual aprovados.
- [ ] Aplicar a recuperação na Hostinger e verificar que os aparelhos deixam de mostrar “Desativado” após algum tempo — depende da instalação e dos aparelhos.
- [ ] Aplicar os arquivos na Hostinger (docker compose up -d --build)
- [ ] Ativar recebimento com uma conta autorizada e conferir o fluxo autenticado completo — depende da conta da administradora; criação de conta de teste não autorizada
- [ ] Se Hostinger usa outro backend, aplicar as migrações e configurar as credenciais nele — depende de acesso ao backend externo
- [ ] Confirmar entrega real em iPhone/Android, com o app fechado e tela bloqueada — depende dos aparelhos e da instalação na Hostinger

## Fora desta mudança
- Nada.
