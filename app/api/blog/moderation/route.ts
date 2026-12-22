import { revalidateTag } from 'next/cache';
import { NextResponse } from 'next/server';
import { COMMENTS_TAG, deleteComment, listAllComments, updateComment, voteCount } from '@/lib/blog/feedback-store';
import { POSTS } from '@/lib/blog/posts';

export const dynamic = 'force-dynamic';

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
const MAX_REPLY = 1000;

function databaseError(error: unknown) {
  console.warn('[api/blog/moderation] banco indisponivel:', error instanceof Error ? error.message : error);
  return NextResponse.json({ error: 'O banco nao respondeu.' }, { status: 502 });
}

/** Tudo o que a aba Blog do painel mostra, sempre com os dados do momento. */
export async function GET() {
  try {
    const [comments, articles] = await Promise.all([
      listAllComments(),
      Promise.all(POSTS.map(async ({ slug, title }) => ({ slug, title, ...(await voteCount(slug)) }))),
    ]);
    return NextResponse.json({ comments, articles }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (error) {
    return databaseError(error);
  }
}

/** Aprova/oculta ou responde um comentario. Exige a senha do painel (matcher em proxy.ts). */
export async function PATCH(request: Request) {
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  const id = typeof body?.id === 'string' ? body.id : '';
  const changes: { approved?: boolean; reply?: string | null } = {};
  if (typeof body?.approved === 'boolean') changes.approved = body.approved;
  if (typeof body?.reply === 'string') changes.reply = body.reply.trim() || null;

  if (!UUID.test(id) || Object.keys(changes).length === 0 || (changes.reply?.length ?? 0) > MAX_REPLY) {
    return NextResponse.json({ error: 'Pedido invalido.' }, { status: 400 });
  }
  try {
    await updateComment(id, changes);
    revalidateTag(COMMENTS_TAG, { expire: 0 }); // vale ja na proxima visita
    return NextResponse.json({ ok: true });
  } catch (error) {
    return databaseError(error);
  }
}

export async function DELETE(request: Request) {
  const id = new URL(request.url).searchParams.get('id') ?? '';
  if (!UUID.test(id)) return NextResponse.json({ error: 'Id invalido.' }, { status: 400 });
  try {
    await deleteComment(id);
    revalidateTag(COMMENTS_TAG, { expire: 0 });
    return NextResponse.json({ ok: true });
  } catch (error) {
    return databaseError(error);
  }
}
