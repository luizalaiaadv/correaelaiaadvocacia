# Métricas do Google Analytics na aba Blog

O painel lê o GA4 com uma **conta de serviço**: um "usuário robô" do Google, só de leitura.

1. Em [console.cloud.google.com](https://console.cloud.google.com), abra ou crie um projeto. Na busca do topo, procure
   **Google Analytics Data API** e clique em **Ativar**.
2. Na busca, abra **Contas de serviço** → **Criar conta de serviço**. Nome: `painel-blog`. Não precisa dar papel nenhum.
3. Clique na conta criada → **Chaves** → **Adicionar chave** → **Criar nova chave** → **JSON**. O arquivo é baixado.
   **Ele funciona como senha:** não envie por chat nem coloque na pasta do projeto.
4. No Google Analytics → **Administrador** → **Gerenciamento de acesso à propriedade** → **+** → **Adicionar usuários**.
   Cole o e-mail da conta de serviço (termina em `gserviceaccount.com`) e escolha **Leitor**.
5. Em **Administrador → Detalhes da propriedade**, copie o **ID da propriedade** (só números; não é o `G-...`).
   É a propriedade do `G-NEYYG9QZWX`.
6. Na pasta do projeto, rode (trocando o número e o caminho):

   ```
   node scripts/ga4-configurar.mjs 123456789 "C:\Users\...\Downloads\chave.json"
   ```

7. Copie `GA4_PROPERTY_ID` e `GA4_CREDENTIALS` do `.env.local` para a Vercel (**Settings → Environment Variables**,
   Production; marque a segunda como Sensitive) e faça um novo deploy. Depois, apague o `.json`.

Os números ficam guardados por 10 minutos no servidor. O GA4 pode levar de 24 a 48 horas para fechar os dados de um dia.
