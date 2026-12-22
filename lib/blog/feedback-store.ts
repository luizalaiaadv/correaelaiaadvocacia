/**
 * Participacao dos leitores nos artigos (Supabase): voto "ajudou?" e
 * comentarios, que so aparecem no site depois de aprovados no painel. So no servidor, com a chave secreta — as tabelas tem RLS ligado e
 * nenhuma policy, como contacted_leads. Nao guarda contato nem IP.
 * SQL das tabelas em docs/BLOG-PARTICIPACAO.md.
 */

export type PublicComment = { id: string; name: string; comment: string; reply: string | null; created_at: string };
export type ArticleComment = PublicComment & { slug: string; approved: boolean };
export type VoteCount = { yes: number; no: number };

async function request(path: string, init: RequestInit = {}): Promise<Response> {
  const raw = process.env.SUPABASE_URL ?? process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY ?? process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!raw || !key) throw new Error('SUPABASE_URL ou SUPABASE_SECRET_KEY ausente.');
  const base = raw.replace(/\/rest\/v1\/?$/, '').replace(/\/+$/, '');

  const response = await fetch(`${base}/rest/v1/${path}`, {
    ...init,
    headers: {
      apikey: key,
      Authorization: `Bearer ${key}`,
      'Content-Type': 'application/json',
      ...init.headers,
    },
    cache: 'no-store',
    signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) {
    throw new Error(`Supabase respondeu ${response.status}: ${(await response.text()).slice(0, 200)}`);
  }
  return response;
}

const insert = (table: string, row: object) =>
  request(table, { method: 'POST', headers: { Prefer: 'return=minimal' }, body: JSON.stringify(row) });

export async function addVote(slug: string, helpful: boolean): Promise<void> {
  await insert('article_votes', { slug, helpful });
}

/** Entra sempre como pendente: quem aprova e o escritorio, no painel. */
export async function addComment(slug: string, name: string, comment: string): Promise<void> {
  await insert('article_comments', { slug, name, comment });
}

export async function listApproved(slug: string): Promise<PublicComment[]> {
  const res = await request(
    `article_comments?slug=eq.${encodeURIComponent(slug)}&approved=is.true&select=id,name,comment,reply,created_at&order=created_at.asc&limit=200`,
  );
  return res.json();
}

/** Para o painel: pendentes primeiro, depois os mais recentes. */
export async function listAllComments(): Promise<ArticleComment[]> {
  const res = await request(
    'article_comments?select=id,slug,name,comment,reply,approved,created_at&order=approved.asc,created_at.desc&limit=300',
  );
  return res.json();
}

export async function updateComment(id: string, changes: { approved?: boolean; reply?: string | null }): Promise<void> {
  await request(`article_comments?id=eq.${encodeURIComponent(id)}`, {
    method: 'PATCH',
    headers: { Prefer: 'return=minimal' },
    body: JSON.stringify(changes),
  });
}

export async function deleteComment(id: string): Promise<void> {
  await request(`article_comments?id=eq.${encodeURIComponent(id)}`, { method: 'DELETE' });
}

/** Conta no banco (sem baixar as linhas), entao nao esbarra no limite de 1000 por consulta. */
async function countVotes(slug: string, helpful: boolean): Promise<number> {
  const res = await request(`article_votes?slug=eq.${encodeURIComponent(slug)}&helpful=is.${helpful}&select=id&limit=1`, {
    headers: { Prefer: 'count=exact' },
  });
  return Number(res.headers.get('content-range')?.split('/')[1]) || 0;
}

export async function voteCount(slug: string): Promise<VoteCount> {
  const [yes, no] = await Promise.all([countVotes(slug, true), countVotes(slug, false)]);
  return { yes, no };
}

/** Leitura minima diaria (cron): o plano gratis pausa o banco parado ha ~7 dias. */
export async function keepDatabaseAwake(): Promise<void> {
  await request('article_votes?select=id&limit=1');
}
