'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { ThumbsDown, ThumbsUp } from 'lucide-react';
import type { PublicComment } from '@/lib/blog/feedback-store';

const dateFormat = new Intl.DateTimeFormat('pt-BR', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'America/Sao_Paulo',
});

const FIELD =
  'w-full rounded-2xl bg-[#f7f3ef] px-4 py-3 text-base text-brand ring-1 ring-brand/15 outline-none placeholder:text-brand/50 focus:ring-2 focus:ring-secondary';
const VOTE =
  'inline-flex min-h-11 items-center gap-2 rounded-full bg-[#f7f3ef] px-5 text-sm font-semibold text-brand ring-1 ring-brand/10 transition hover:bg-brand hover:text-accent disabled:opacity-50';

/** Avisa o Google Tag Manager. Nunca enviar aqui o nome nem o texto do leitor. */
function track(event: string, data: Record<string, string> = {}) {
  const w = window as Window & { dataLayer?: object[] };
  (w.dataLayer ??= []).push({ event, ...data });
}

async function send(payload: object): Promise<void> {
  const res = await fetch('/api/blog/feedback', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (res.ok) return;
  throw new Error(
    res.status === 429
      ? 'Você já enviou várias vezes. Tente de novo mais tarde.'
      : 'Não conseguimos registrar agora. Tente de novo em instantes.',
  );
}

type CommentPage = { comments: PublicComment[]; total: number; next: number | null };

async function fetchPage(slug: string, offset: number, signal?: AbortSignal): Promise<CommentPage> {
  const res = await fetch(`/api/blog/feedback?slug=${encodeURIComponent(slug)}&offset=${offset}`, { signal });
  if (!res.ok) throw new Error('Comentarios indisponiveis');
  return res.json();
}

const message = (error: unknown) =>
  error instanceof TypeError ? 'Sem conexão. Tente de novo.' : (error as Error).message;

/**
 * Participacao do leitor: "este artigo ajudou?" e comentarios. O comentario so
 * aparece depois de aprovado no painel. Se o banco nao responder, a area inteira
 * fica escondida, em vez de convidar a pessoa a escrever algo que se perderia.
 */
export function ArticleFeedback({ slug, whatsappUrl }: { slug: string; whatsappUrl: string }) {
  const storageKey = `blog-voto-${slug}`;
  const [comments, setComments] = useState<PublicComment[] | null>(null);
  const [total, setTotal] = useState(0);
  const [next, setNext] = useState<number | null>(null);
  const [more, setMore] = useState<'idle' | 'loading' | 'error'>('idle');
  const [own, setOwn] = useState<{ name: string; comment: string } | null>(null);
  const listEnd = useRef<HTMLDivElement>(null);
  const [vote, setVote] = useState<'sim' | 'nao' | null>(null);
  const [voteError, setVoteError] = useState('');
  const [voting, setVoting] = useState(false);
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent'>('idle');
  const [commentError, setCommentError] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    fetchPage(slug, 0, controller.signal)
      .then((page) => {
        setComments(page.comments);
        setTotal(page.total);
        setNext(page.next);
      })
      .catch(() => {});
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved === 'sim' || saved === 'nao') setVote(saved);
    } catch {
      // Armazenamento bloqueado: a pessoa so ve os botoes de novo.
    }
    return () => controller.abort();
  }, [slug, storageKey]);

  // Link com #comentarios: a area so existe depois da busca, entao rola aqui.
  const ready = comments !== null;
  useEffect(() => {
    if (ready && window.location.hash === '#comentarios') document.getElementById('comentarios')?.scrollIntoView();
  }, [ready]);

  const loadMore = useCallback(async () => {
    if (next === null) return;
    setMore('loading');
    try {
      const page = await fetchPage(slug, next);
      // Um comentario aprovado no meio da leitura desloca as paginas: evita repetir.
      setComments((current) => {
        const seen = new Set(current?.map((c) => c.id));
        return [...(current ?? []), ...page.comments.filter((c) => !seen.has(c.id))];
      });
      setTotal(page.total);
      setNext(page.next);
      setMore('idle');
    } catch {
      setMore('error');
    }
  }, [slug, next]);

  // Lista infinita: chegando perto do fim, busca a proxima pagina.
  useEffect(() => {
    const element = listEnd.current;
    if (!element || next === null || more !== 'idle') return;
    const observer = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) void loadMore();
    }, { rootMargin: '200px' });
    observer.observe(element);
    return () => observer.disconnect();
  }, [loadMore, next, more]);

  async function handleVote(next: 'sim' | 'nao') {
    setVoting(true);
    setVoteError('');
    try {
      await send({ slug, helpful: next === 'sim' });
      setVote(next);
      track('artigo_voto', { voto: next });
      try {
        localStorage.setItem(storageKey, next);
      } catch {}
    } catch (error) {
      setVoteError(message(error));
    } finally {
      setVoting(false);
    }
  }

  async function handleComment(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const name = String(data.get('nome') ?? '').trim();
    const comment = String(data.get('comentario') ?? '').trim();
    if (name.length < 2) return setCommentError('Escreva seu nome.');
    if (comment.length < 3) return setCommentError('Escreva seu comentário.');
    setStatus('sending');
    setCommentError('');
    try {
      await send({ slug, name, comment, website: data.get('website') });
      setStatus('sent');
      setOwn({ name, comment });
      track('artigo_comentario');
    } catch (error) {
      setStatus('idle');
      setCommentError(message(error));
    }
  }

  if (comments === null) return null;

  return (
    <>
      <section aria-labelledby="ajudou" className="mt-10 rounded-3xl bg-white p-6 ring-1 ring-brand/[0.06] sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 id="ajudou" className="font-sans text-xl font-semibold tracking-tight text-brand">
            Este artigo ajudou você?
          </h2>
          {vote === null && (
            <div className="flex gap-2">
              <button type="button" disabled={voting} onClick={() => void handleVote('sim')} className={VOTE}>
                <ThumbsUp className="size-4" aria-hidden /> Sim
              </button>
              <button type="button" disabled={voting} onClick={() => void handleVote('nao')} className={VOTE}>
                <ThumbsDown className="size-4" aria-hidden /> Não
              </button>
            </div>
          )}
          <p role="status" className="text-sm text-brand/75 empty:hidden">
            {vote === 'sim' && 'Obrigada pelo retorno!'}
            {vote === 'nao' && 'Obrigada pelo retorno! Conte nos comentários o que faltou.'}
          </p>
        </div>
        {voteError && (
          <p role="alert" className="mt-3 text-sm font-medium text-primary">
            {voteError}
          </p>
        )}
      </section>

      <section aria-labelledby="comentarios" className="mt-6 rounded-3xl bg-white p-6 ring-1 ring-brand/[0.06] sm:p-8">
        <h2 id="comentarios" className="scroll-mt-32 font-sans text-xl font-semibold tracking-tight text-brand">
          Comentários{total > 0 && ` (${total})`}
        </h2>

        {status === 'sent' ? (
          <p role="status" className="mt-5 text-[15px] leading-relaxed text-brand/80">
            <strong className="font-semibold text-brand">Comentário recebido, obrigada!</strong> Ele aparece aqui
            depois que o escritório aprovar.
          </p>
        ) : (
          <form onSubmit={(event) => void handleComment(event)} noValidate className="mt-5">
            <label htmlFor="nome" className="text-sm font-semibold text-brand">
              Seu nome
            </label>
            <input
              id="nome"
              name="nome"
              type="text"
              aria-label="Seu nome"
              placeholder="Como quer aparecer nos comentários?"
              autoComplete="given-name"
              maxLength={60}
              className={`mt-2 ${FIELD}`}
            />
            <label htmlFor="comentario" className="mt-4 block text-sm font-semibold text-brand">
              Seu comentário
            </label>
            <textarea
              id="comentario"
              name="comentario"
              maxLength={1000}
              rows={4}
              aria-describedby="comentario-ajuda comentario-erro"
              placeholder="O que você achou do artigo?"
              className={`mt-2 ${FIELD}`}
            />
            <p id="comentario-ajuda" className="mt-2 text-sm leading-relaxed text-brand/75">
              Seu nome e seu comentário ficam públicos depois de aprovados. Não escreva telefones, nomes de empresas
              nem detalhes do seu caso.
            </p>
            {/* Armadilha para robos: fora da tela e fora da navegacao por teclado. */}
            <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden className="absolute -left-[9999px]" />
            <p id="comentario-erro" role="alert" className="mt-2 text-sm font-medium text-primary empty:hidden">
              {commentError}
            </p>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
              <button
                type="submit"
                disabled={status === 'sending'}
                className="min-h-11 rounded-full bg-brand px-6 text-sm font-semibold text-accent transition hover:bg-primary disabled:opacity-60"
              >
                {status === 'sending' ? 'Enviando…' : 'Enviar comentário'}
              </button>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm font-medium text-brand underline underline-offset-4 hover:text-primary"
              >
                É sobre o seu caso? Fale no WhatsApp
              </a>
            </div>
          </form>
        )}

        <div className="mt-8 border-t border-brand/10 pt-6">
          {own && (
            <div className="mb-5 rounded-2xl border border-dashed border-brand/30 px-4 py-3">
              <p className="text-sm text-brand/75">
                <strong className="font-semibold break-words text-brand">{own.name}</strong> · Aguardando aprovação, só
                você está vendo
              </p>
              <p className="mt-1 text-[15px] leading-relaxed break-words whitespace-pre-wrap text-brand/90">
                {own.comment}
              </p>
            </div>
          )}
          {comments.length > 0 ? (
            <ul className="mt-5 divide-y divide-brand/10">
              {comments.map((c) => (
                <li key={c.id} className="py-5 first:pt-0">
                  <p className="flex flex-wrap items-baseline gap-x-2 text-sm text-brand/75">
                    <strong className="font-semibold break-words text-brand">{c.name}</strong>
                    <time dateTime={c.created_at}>{dateFormat.format(new Date(c.created_at))}</time>
                  </p>
                  <p className="mt-1 text-[15px] leading-relaxed break-words whitespace-pre-wrap text-brand/90">
                    {c.comment}
                  </p>
                  {c.reply && (
                    <div className="mt-3 rounded-2xl bg-[#ecdccb] px-4 py-3">
                      <p className="text-sm font-semibold text-brand">Resposta do escritório</p>
                      <p className="mt-1 text-[15px] leading-relaxed break-words whitespace-pre-wrap text-brand/90">
                        {c.reply}
                      </p>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          ) : (
            !own && <p className="text-[15px] text-brand/75">Seja a primeira pessoa a comentar.</p>
          )}

          <div ref={listEnd} role="status" className="text-center text-sm text-brand/75">
            {more === 'loading' && <p className="py-4">Carregando mais comentários…</p>}
            {comments.length > 0 && next === null && (
              <p className="border-t border-brand/10 pt-5">Você chegou ao fim dos comentários.</p>
            )}
          </div>
          {more === 'error' && (
            <p role="alert" className="py-4 text-center text-sm text-brand">
              Não foi possível carregar mais.{' '}
              <button type="button" onClick={() => void loadMore()} className="min-h-11 font-semibold underline underline-offset-4">
                Tentar de novo
              </button>
            </p>
          )}
        </div>
      </section>
    </>
  );
}
