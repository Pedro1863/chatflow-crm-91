# Roadmap

## Concluído
- [x] Backup da versão atual na Hostinger (imagem `app-novo-backup:2026-12-03`)
- [x] Métricas de aquisição: leads únicos e tentativas agora usam o período escolhido

## Próximos passos
- [ ] Colar e publicar no banco a função `retention-automation` (versão nova)
- [ ] Colar e publicar no banco a função `whatsapp-status` (versão nova)
- [ ] Rodar o SQL do reset diário do funil (mensagem no mesmo dia da venda não zera o funil)
- [ ] Aumentar o tempo do agendamento diário de 60s para 150s
- [ ] Corrigir os telefones `bling_...` em `customers.telefone` e liberar esses contatos da fila
- [ ] Limpar as mensagens repetidas dos testes de 16/10 no chat
- [ ] Publicar o app atualizado na Hostinger (conserta popup e abas do funil)

## Aguardando resposta
- [ ] Mesclar os contatos duplicados em `contatos` (mesmo telefone, dois registros no funil)
