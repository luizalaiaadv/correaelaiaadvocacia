import { after, NextResponse } from 'next/server';
import { SITE_URL } from '@/lib/blog/utils';
import { notifyTelegram } from '@/lib/telegram';
import { addComment, addVote, listApproved } from '@/lib/blog/feedback-store';
import { getPost } from '@/lib/blog/utils';

// Sem `force-dynamic` de proposito: ele desligaria o cache de listApproved. A rota
// ja e dinamica por ler a URL do pedido.

const PAGE_SIZE = 10;
const MAX_NAME = 60;
const MIN_COMMENT = 3;
const MAX_COMMENT = 1000;

// Freio simples contra envio em massa. Fica so na memoria da instancia: o IP
// nunca e gravado nem registrado em log.
const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 10;
const hits = new Map<string, { count: number; resetAt: number }>();

function tooMany(ip: string): boolean {
  const now = Date.now();
  if (hits.size > 5000) hits.clear();
  const entry = hits.get(ip);
  if (!entry || entry.resetAt < now) {
    hits.set(ip, { count: 1, resetAt: now + WINDOW_MS });
    return false;
  }
  entry.count += 1;
  return entry.count > MAX_PER_WINDOW;
}

/** Comentarios aprovados do artigo. Se o banco cair, o site esconde a area de participacao. */
export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const slug = params.get('slug') ?? '';
  const offset = Number(params.get('offset') ?? 0);
  if (!getPost(slug) || !Number.isInteger(offset) || offset < 0 || offset > 10_000 || offset % PAGE_SIZE !== 0) return NextResponse.json({ error: 'Artigo invalido.' }, { status: 400 });
  try {
    const { comments, total } = await listApproved(slug, offset, PAGE_SIZE);
    const next = offset + comments.length;
    return NextResponse.json(
      { comments, total, next: comments.length > 0 && next < total ? next : null },
      { headers: { 'Cache-Control': 'no-store' } },
    );
  } catch (error) {
    console.warn('[api/blog/feedback] banco indisponivel:', error instanceof Error ? error.message : error);
    return NextResponse.json({ error: 'Comentarios indisponiveis.' }, { status: 502, headers: { 'Cache-Control': 'no-store' } });
  }
}

/** Rota publica (leitor do blog): recebe um voto OU um comentario. */
export async function POST(request: Request) {
  // So aceita envio feito a partir do proprio site.
  const site = request.headers.get('sec-fetch-site');
  if (site && site !== 'same-origin') {
    return NextResponse.json({ error: 'Origem nao permitida.' }, { status: 403 });
  }

  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  const slug = typeof body?.slug === 'string' ? body.slug : '';
  const post = getPost(slug);
  if (!body || !post) {
    return NextResponse.json({ error: 'Artigo invalido.' }, { status: 400 });
  }

  // Campo invisivel para pessoas: se veio preenchido, e robo. Finge sucesso.
  if (body.website) return NextResponse.json({ ok: true });

  const isVote = typeof body.helpful === 'boolean';
  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const comment = typeof body.comment === 'string' ? body.comment.trim() : '';
  if (!isVote) {
    if (name.length < 2 || name.length > MAX_NAME) {
      return NextResponse.json({ error: 'Nome invalido.' }, { status: 400 });
    }
    if (comment.length < MIN_COMMENT || comment.length > MAX_COMMENT) {
      return NextResponse.json({ error: 'Comentario muito curto ou muito longo.' }, { status: 400 });
    }
  }

  const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'desconhecido';
  if (tooMany(ip)) {
    return NextResponse.json({ error: 'Muitos envios. Tente novamente mais tarde.' }, { status: 429 });
  }

  try {
    if (isVote) await addVote(slug, body.helpful as boolean);
    else {
      await addComment(slug, name, comment);
      // Depois da resposta: o leitor nao espera pelo Telegram.
      after(() =>
        notifyTelegram(`💬 Novo comentário no blog\n\n${name}:\n${comment}\n\nArtigo: ${post.title}`, [
          { text: 'Aprovar ou responder', url: `${SITE_URL}/dashboard/blog` },
          { text: 'Ver artigo', url: `${SITE_URL}/blog/${slug}#comentarios` },
        ]),
      );
    }
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.warn('[api/blog/feedback] banco indisponivel:', error instanceof Error ? error.message : error);
    return NextResponse.json({ error: 'Nao foi possivel registrar agora.' }, { status: 502 });
  }
}
