# Métricas do Google Analytics na aba Blog

O painel lê o GA4 com uma autorização **só de leitura** da sua conta Google. Não usa chave de conta de serviço:
o Google bloqueia essas chaves por segurança, e não é preciso desativar o bloqueio.

1. Abra a [API do Analytics](https://console.cloud.google.com/apis/library/analyticsdata.googleapis.com?project=598458289387)
   e clique em **Ativar**. Se já aparecer "Gerenciar", está ativada.
2. No Google Analytics → **Administrador → Detalhes da propriedade**, copie o **ID da propriedade** (só números;
   não é o `G-...`). É a propriedade do `G-NEYYG9QZWX`.
3. Na pasta do projeto, rode, trocando o número:

   ```
   node scripts/ga4-configurar.mjs 123456789
   ```

   O navegador abre: entre com a conta que acessa o Analytics e clique em **Permitir**.
4. Copie `GA4_PROPERTY_ID` e `GA4_REFRESH_TOKEN` do `.env.local` para a Vercel (**Settings → Environment
   Variables**, Production; marque a segunda como Sensitive) e faça um novo deploy.

`GA4_REFRESH_TOKEN` funciona como senha: não envie por chat. Para cancelar o acesso, remova o app em
[myaccount.google.com/permissions](https://myaccount.google.com/permissions) (o Google Ads usa o mesmo app e também
pararia).

Os números ficam guardados por 10 minutos no servidor. O GA4 pode levar de 24 a 48 horas para fechar os dados de um dia.
