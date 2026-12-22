# Participação dos leitores no blog

No fim de cada artigo: **"Este artigo ajudou você?"** (Sim/Não) e **comentários**.
Todo comentário entra como pendente e só aparece no site depois de aprovado em
`/dashboard/blog` (senha do painel), onde o escritório também responde e exclui.
Guardamos só o nome e o texto: nenhum contato nem IP.

Se o banco estiver fora do ar, essa área some dos artigos em vez de mostrar erro.

## 1. Reativar o Supabase

Se o projeto estiver **Paused** no painel do Supabase, clique em **Restore** e aguarde ficar ativo.

## 2. Criar as tabelas

No Supabase → **SQL Editor** → cole e rode:

```sql
create table if not exists public.article_votes (
  id         uuid primary key default gen_random_uuid(),
  slug       text not null check (char_length(slug) <= 200),
  helpful    boolean not null,
  created_at timestamptz not null default now()
);
create index if not exists article_votes_slug_idx on public.article_votes (slug, helpful);

create table if not exists public.article_comments (
  id         uuid primary key default gen_random_uuid(),
  slug       text not null check (char_length(slug) <= 200),
  name       text not null check (char_length(name) between 2 and 60),
  comment    text not null check (char_length(comment) between 3 and 1000),
  reply      text check (char_length(reply) <= 1000),
  approved   boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists article_comments_slug_idx on public.article_comments (slug, approved, created_at);

-- Ninguém acessa com a chave pública; só o servidor, com a chave secreta.
alter table public.article_votes enable row level security;
alter table public.article_comments enable row level security;
```

## 3. Pausa automática

O plano grátis pausa o banco após cerca de 7 dias sem uso. O cron diário
(`/api/push/check-balance`) agora faz uma leitura por dia para evitar isso. Ele só
roda se `CRON_SECRET` estiver cadastrado na Vercel (ver `PUSH-SALDO.md`).

## Aviso no Telegram a cada comentário

1. No Telegram, abra **@BotFather** (selo azul), mande `/newbot` e siga as perguntas. Ele devolve um **token**.
2. No `.env.local`, acrescente `TELEGRAM_BOT_TOKEN=` com o token colado depois do `=`. Não mande o token em conversa nenhuma.
3. Abra o robô criado, toque em **Iniciar** e mande "oi". Para receber em grupo, adicione o robô ao grupo.
4. Rode `node scripts/telegram-configurar.mjs`. Ele grava o `TELEGRAM_CHAT_ID` e manda um teste.
5. Na Vercel → **Settings → Environment Variables**, crie `TELEGRAM_BOT_TOKEN` e `TELEGRAM_CHAT_ID` e faça um novo deploy.

Se o token vazar, mande `/revoke` ao @BotFather e troque nos dois lugares.
