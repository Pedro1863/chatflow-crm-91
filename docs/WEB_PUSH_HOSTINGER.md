# Safira CRM — notificações no celular

## Situação desta entrega

A implementação está preparada no projeto. A entrega real de uma notificação, com uma conta autorizada e um iPhone físico, **ainda não foi verificada**. A instalação e a ativação na sua Hostinger continuam pendentes. Não é necessário transferir a hospedagem do site para Lovable.

As notificações atendem uma única empresa, Safira, com conversas compartilhadas pelas funcionárias autorizadas, conforme confirmado. Não foi criada uma separação fictícia entre empresas.

## O que mudou

- Nova aba **Configurações → Notificações**, com login da conta da funcionária, ativar/desativar por dispositivo, permissão, teste e controle de privacidade.
- Mensagens recebidas em `mensagens` acionam uma fila no servidor e o serviço Web Push. Funciona tanto se o n8n grava diretamente quanto se usa o webhook atual.
- Somente `direcao = 'entrada'` gera notificações. Mensagens enviadas e templates de marketing de saída não geram push.
- Nome e prévia são incluídos, ou substituídos por uma mensagem genérica quando a prévia está desligada.
- O toque abre a conversa depois de verificar a sessão e a autorização no servidor. Se a sessão tiver expirado, solicita login e retoma a conversa.
- Contador de não lidas no ícone, onde o sistema oferece suporte. A contagem começa na inscrição do dispositivo, não inclui todo o histórico antigo e é atualizada ao abrir uma conversa.
- Inscrições rejeitadas com 404/410 são removidas. Outros erros não excluem automaticamente o dispositivo.
- Duplicação é controlada por inscrição e ID WhatsApp (ou ID interno, quando não existe ID WhatsApp), mais uma proteção persistente no dispositivo.
- Nenhum cache offline, interceptação de páginas ou biblioteca de instalação foi acrescentado. O arquivo `crm-push-sw.js` cuida apenas de notificações.

**Não foram alteradas** as funções de WhatsApp, n8n, templates, retenção, RPC de vendas, cálculos de métricas ou dados de conversas existentes. A permissão do navegador não é mais pedida automaticamente ao abrir a página: somente ao tocar no botão de ativação.

## Atenção sobre contas e segurança

A senha coletiva da tela inicial **não é uma conta autenticada**, nem uma autorização segura para acessar os dados. Para push, cada funcionária precisa de uma conta individual no mesmo backend usado pelo site, com papel `staff` ou `admin` na tabela `user_roles`. O papel `user` não autoriza notificações.

Use as contas já existentes, se houver. Atribua os papéis no painel do backend, nunca por informação que a própria funcionária possa editar. O botão **Conectar recebimento** exige papel `admin`.

Os novos dados de notificações têm regras de acesso específicas: cada funcionária só acessa suas inscrições e marcações de leitura; credenciais de disparo e registros de entrega são exclusivos do servidor. Os papéis são novamente conferidos a cada envio.

As políticas antigas permissivas de `contatos`/`mensagens` e a senha coletiva foram preservadas nesta mudança para não quebrar integrações. Isso **não equivale a proteger todo o CRM**: o fechamento dessas permissões deve ser uma mudança separada, revisando também a autenticação do n8n.

## 1. Banco usado pelo site

Há dois cenários:

1. **Hostinger usa o mesmo Lovable Cloud deste projeto:** as duas migrações já foram aplicadas aqui; as credenciais novas já foram geradas e o serviço `web-push` já foi implantado. Não execute o SQL novamente.
2. **Hostinger usa outro backend:** aplique os arquivos `backend/01_crm_web_push.sql` e `backend/02_harden_push_privileges.sql`, nessa ordem, no banco que a Hostinger realmente utiliza. Depois configure e publique o novo serviço nesse mesmo backend. Alterações aqui não atualizam automaticamente um backend externo.

Pré-requisitos do banco externo: tabelas `mensagens`, `contatos`, `user_roles`, funções `is_crm_staff` e `has_role`, papéis `admin`/`staff` e extensão `pg_net`. Confira antes:

```sql
SELECT to_regclass('public.mensagens') AS mensagens,
       to_regclass('public.contatos') AS contatos,
       to_regclass('public.user_roles') AS user_roles,
       to_regprocedure('public.is_crm_staff(uuid)') AS funcao_staff;
SELECT extname FROM pg_extension WHERE extname = 'pg_net';
```

Se algo estiver ausente, pare antes de aplicar: não substitua uma autorização faltante por acesso aberto. Se `pg_net` estiver disponível no seu backend, mas ainda não habilitado, habilite-o no painel de extensões antes da migração.

## 2. Serviço no backend

O novo serviço tem dois arquivos, ambos na mesma pasta:

- `supabase/functions/web-push/index.ts`
- `supabase/functions/web-push/rules.ts`

Não usa `_shared`, não modifica `whatsapp-webhook` nem `whatsapp-status` e não exige mudar o fluxo do n8n.

No backend externo, crie a função **web-push**, adicione os dois arquivos e publique. O caminho `./rules.ts` deve continuar na mesma pasta de `index.ts`. Desative a verificação JWT legada da plataforma para esta função: o próprio código valida a sessão para ações da funcionária e a credencial privada para o aviso do banco.

**Não abra o disparo ao público:** a ação `dispatch` exige `PUSH_DISPATCH_SECRET`. A inicialização administrativa grava a URL e a credencial no servidor, não no navegador. Não é preciso criar nem alterar seu cron de retenção.

## 3. Chaves e variáveis

### No backend

| Nome | Finalidade |
|---|---|
| `VAPID_KEY_SEED` | Segredo aleatório de pelo menos 64 caracteres. A função deriva o par de chaves P-256 no servidor. |
| `PUSH_DISPATCH_SECRET` | Segredo aleatório de pelo menos 64 caracteres para autenticar o aviso do banco. |
| `VAPID_SUBJECT` | Opcional: endereço HTTPS público do CRM, ou contato `mailto:`. Se omitido, usa a origem do backend. |

Os segredos foram gerados no armazenamento seguro **deste** projeto. A chave privada VAPID nunca vai para o navegador. A chave pública é obtida automaticamente do serviço após o login; não precisa copiá-la para o app.

**Não troque `VAPID_KEY_SEED` depois da ativação** sem desativar/reativar os dispositivos: a identidade VAPID precisa permanecer estável. Se trocar `PUSH_DISPATCH_SECRET`, a administradora precisa executar a inicialização de recebimento novamente no backend correspondente.

Se usa outro backend, esses segredos precisam ser gerados e armazenados lá; os valores deste projeto não são exportáveis. Não envie chaves no chat e não coloque segredos em arquivos do GitHub. Quem administra o backend externo pode gerar e salvar os dois segredos diretamente pela CLI, sem imprimir seus valores, usando um arquivo **temporário fora da pasta do projeto**:

```bash
umask 077
ARQUIVO_SEGURO=$(mktemp /tmp/crm-push-secrets.XXXXXX)
printf 'VAPID_KEY_SEED=%s\nPUSH_DISPATCH_SECRET=%s\n' \
  "$(openssl rand -hex 32)" "$(openssl rand -hex 32)" > "$ARQUIVO_SEGURO"
# Execute este comando no projeto externo já vinculado pela CLI:
supabase secrets set --env-file "$ARQUIVO_SEGURO"
rm -f "$ARQUIVO_SEGURO"
```

Não rode isso no projeto de origem já configurado: nomes existentes devem permanecer com seus valores. Se não usa CLI no backend externo, a configuração segura dos segredos fica pendente; não crie valores de exemplo nem publique com uma credencial vazia.

### Na Hostinger

Não há nova variável privada, chave VAPID ou credencial de disparo para a Hostinger. Preserve as variáveis públicas já usadas pelo app para apontar ao backend correto:

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_PUBLISHABLE_KEY`
- `VITE_SUPABASE_PROJECT_ID`, se utilizada na sua versão.

Nada de chaves privadas ou chave de serviço nessas variáveis `VITE_`.

## 4. Arquivos na Hostinger

O pacote contém apenas os arquivos de produção desta mudança e os SQLs do backend. Não contém `.env`, senha coletiva do HTML, dependências, dados, pastas Git ou uma cópia completa do app.

**Pré-requisito:** a pasta da Hostinger deve estar na versão atual do layout de celular já preparada na conversa anterior. Se ainda não instalou aquele pacote, conclua essa instalação primeiro ou peça um pacote compatível com a sua versão; não misture arquivos de versões diferentes.

No terminal da VPS, a linha deve terminar no host, como `root@srv1406677`, e não dentro do contêiner `/app`. Copie somente os comandos, sem o texto `root@...#`.

```bash
cd /var/www/app-novo || exit
pwd
BACKUP="/var/www/app-novo-backup-push-$(date +%Y%m%d-%H%M%S)"
cp -a /var/www/app-novo "$BACKUP"
```

Transfira o ZIP para a VPS pelo método que já usa. Não há link temporário de download embutido nesta entrega. Extraia em uma pasta temporária; não extraia tudo direto no app, porque os SQLs precisam ser aplicados separadamente no backend.

Exemplo, se o ZIP foi transferido para `/tmp/safira-web-push.zip`:

```bash
mkdir -p /tmp/safira-web-push
python3 -m zipfile -e /tmp/safira-web-push.zip /tmp/safira-web-push
cp -a /tmp/safira-web-push/frontend/src/. /var/www/app-novo/src/
cp -a /tmp/safira-web-push/frontend/public/. /var/www/app-novo/public/
```

Adicione **uma vez** estas linhas dentro do `<head>` do `index.html` existente, mantendo o resto do arquivo e o link atual para `site.webmanifest`:

```html
<meta name="theme-color" content="#0D0D0D" />
<meta name="apple-mobile-web-app-capable" content="yes" />
<meta name="apple-mobile-web-app-title" content="Safira" />
```

Confira os arquivos:

```bash
test -f public/crm-push-sw.js && echo "Arquivo de notificações encontrado"
test -f src/components/settings/PushNotificationSettings.tsx && echo "Configurações encontradas"
docker compose up -d --build
docker compose ps
```

Se sua instalação usa `docker-compose`, mantenha esse comando em vez de `docker compose`. Se a reconstrução mostrar erro, não continue a instalação: envie o erro. O backup permite voltar ao estado anterior.

O novo código do navegador usa as bibliotecas que o app já tem. As dependências acrescentadas no repositório são para testes e ferramenta de migração, não para exigir um servidor Node na Hostinger.

Na publicação, `/crm-push-sw.js` precisa responder como JavaScript, **não** como a página HTML do app. O site deve usar HTTPS válido, o manifest e os ícones devem continuar servidos na raiz. Configure revalidação/`Cache-Control: no-cache` para o arquivo do worker no servidor que serve o site; não altere a regra de arquivos estáticos para retornar HTML nesse caminho.

## 5. Ativação

1. Uma administradora entra em **Configurações → Notificações** com sua conta `admin`.
2. Toque em **Conectar recebimento**. Essa ação conecta o aviso do banco ao serviço no backend efetivamente usado pelo app.
3. Cada funcionária entra com a própria conta `staff` ou `admin`.
4. Escolha se quer mostrar nome/prévia.
5. Toque em **Ativar neste dispositivo** e aceite a permissão.
6. Toque em **Enviar teste**.

No iPhone, abra o endereço HTTPS pelo **Safari → Compartilhar → Adicionar à Tela de Início** e depois abra pelo ícone Safira. Web Push no iPhone exige **iOS 16.4 ou superior** e o aplicativo na tela inicial. Não funciona só deixando o site aberto numa aba comum do Safari. Android usa um navegador com Web Push atualizado.

Um atalho antigo pode guardar metadados de instalação. Se não houver permissão ou o ícone estiver desatualizado, recrie o atalho e ative as notificações nele novamente. Isso não apaga conversas do servidor.

## 6. Teste de ponta a ponta no iPhone

- Abra o app pelo ícone, entre na conta e ative as notificações.
- Envie o teste e confirme que apareceu no celular.
- Feche o app e bloqueie a tela. De outro telefone, envie uma mensagem WhatsApp ao número comercial da Safira.
- Confirme a notificação com o contato/prévia. Toque e confira que abriu a conversa correta.
- Desligue a prévia e repita: deve aparecer só “Você recebeu uma nova mensagem”.
- Deixe o CRM aberto e repita: deve haver um único aviso, sem o aviso antigo duplicado. O sistema pode silenciar a notificação enquanto a página está em foco.
- Leia a conversa e confira se o contador diminui. O contador depende do suporte do sistema e das permissões do aparelho.
- Envie uma mensagem pelo próprio CRM: ela **não** deve gerar push.
- Desative neste dispositivo e repita: esse aparelho não deve receber novos avisos.
- Confira também Android e desktop; as notificações antigas permanecem para dispositivos que não ativaram push.

Entrega e horário não são garantidos pelo navegador: internet, Focus/Não Perturbe, permissão e o sistema operacional podem atrasar ou ocultar avisos. A aceitação pelo serviço push não comprova exibição na tela.

## 7. Diagnóstico sem expor credenciais

```sql
SELECT state, http_status, count(*) AS total
FROM public.push_deliveries
WHERE created_at >= now() - interval '1 day'
GROUP BY state, http_status
ORDER BY state;

SELECT id, message_id, state, http_status, created_at, finished_at
FROM public.push_deliveries
ORDER BY created_at DESC
LIMIT 30;
```

Não compartilhe `endpoint`, `p256dh`, `auth`, `dispatch_secret`, JWTs ou resultados que contenham credenciais.

- `accepted`: serviço de notificações aceitou; não é confirmação de entrega no celular.
- `pending`: aviso ainda não foi reivindicado pelo serviço; verificar chamada/implantação do backend.
- `sending`: envio reivindicado, mas sem conclusão registrada; pode ter ocorrido interrupção.
- `failed`: erro ou timeout no serviço push.
- `skipped`: dispositivo desativado ou conta sem papel autorizado.
- Rejeições 404/410 removem a inscrição e seus registros associados; a funcionária precisa reativar.

Para não duplicar avisos, envios ambíguos não são repetidos automaticamente. Registros `pending`/`sending` exigem diagnóstico antes de qualquer reenvio. Não foi criado um cron permanente de verificações.

## Validação feita aqui

- Tela de notificações conferida no celular (390 px) e desktop (1280 px), sem rolagem horizontal indevida.
- Serviço implantado; pedidos sem sessão válida e sem credencial de disparo recusados com 401.
- Tabelas de notificações com RLS; acesso anônimo removido; tabelas de credenciais/entregas sem acesso das contas do navegador.
- Testes de entrada/saída, privacidade, suporte iPhone, criptografia, origem de links, expiração, contador e duplicação.
- Testes existentes de métricas preservados.

**Ainda pendente:** uma conta autorizada para validação autenticada completa, a aplicação na Hostinger e o teste físico de entrega no iPhone/Android. Não houve alteração nem criação de uma conta sua para esse teste.
