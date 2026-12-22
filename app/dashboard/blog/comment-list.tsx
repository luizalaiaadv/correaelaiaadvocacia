'use client';

import { useState } from 'react';
import { Check, EyeOff, Trash2 } from 'lucide-react';
import type { ArticleComment } from '@/lib/blog/feedback-store';
import { useSessionKeepAlive } from '../use-session-keepalive';

const dateFormat = new Intl.DateTimeFormat('pt-BR', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  timeZone: 'America/Sao_Paulo',
});

const BUTTON =
  'glass-soft inline-flex min-h-10 items-center gap-2 px-3 text-sm text-white/80 transition hover:text-white disabled:opacity-50';

export function CommentList({ initial, titles }: { initial: ArticleComment[]; titles: Record<string, string> }) {
  useSessionKeepAlive();
  const [comments, setComments] = useState(initial);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState('');
  const pending = comments.filter((c) => !c.approved).length;

  async function call(id: string, url: string, init: RequestInit): Promise<boolean> {
    setBusy(id);
    setError('');
    const res = await fetch(url, init).catch(() => null);
    setBusy(null);
    if (res?.ok) return true;
    setError(res?.status === 401 ? 'Sua sessão expirou. Entre de novo.' : 'Não foi possível salvar. Tente de novo.');
    return false;
  }

  async function update(id: string, changes: { approved?: boolean; reply?: string }) {
    const ok = await call(id, '/api/blog/moderation', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, ...changes }),
    });
    if (ok) setComments((list) => list.map((c) => (c.id === id ? { ...c, ...changes } : c)));
  }

  async function remove(id: string) {
    if (!window.confirm('Excluir este comentário? Não dá para desfazer.')) return;
    if (await call(id, `/api/blog/moderation?id=${id}`, { method: 'DELETE' })) {
      setComments((list) => list.filter((c) => c.id !== id));
    }
  }

  return (
    <section className="glass-panel mt-8 p-6">
      <h2 className="font-sans text-lg font-semibold">
        Comentários
        {pending > 0 && (
          <span className="ml-3 rounded-full bg-accent px-2.5 py-1 text-xs text-[#0f1020]">
            {pending} para aprovar
          </span>
        )}
      </h2>
      {error && (
        <p role="alert" className="mt-3 text-sm text-red-300">
          {error}
        </p>
      )}
      {comments.length === 0 ? (
        <p className="mt-4 text-sm text-white/70">Nenhum comentário recebido ainda.</p>
      ) : (
        <ul className="mt-4 divide-y divide-white/10">
          {comments.map((c) => (
            <li key={c.id} className="py-5">
              <p className="text-sm">
                <strong className="font-semibold break-words">{c.name}</strong>{' '}
                <span className={c.approved ? 'text-emerald-300' : 'text-amber-300'}>
                  · {c.approved ? 'No site' : 'Aguardando aprovação'}
                </span>
              </p>
              <p className="mt-1 text-[15px] leading-relaxed break-words whitespace-pre-wrap">{c.comment}</p>
              <p className="mt-2 text-xs text-white/60">
                {dateFormat.format(new Date(c.created_at))} · {titles[c.slug] ?? c.slug}
              </p>

              <form
                className="mt-3"
                onSubmit={(event) => {
                  event.preventDefault();
                  void update(c.id, { reply: String(new FormData(event.currentTarget).get('reply') ?? '').trim() });
                }}
              >
                <textarea
                  name="reply"
                  aria-label={`Resposta do escritório para ${c.name}`}
                  defaultValue={c.reply ?? ''}
                  maxLength={1000}
                  rows={2}
                  placeholder="Resposta do escritório (opcional)"
                  className="w-full rounded-lg border border-white/15 bg-black/20 px-3 py-2 text-base text-white outline-none placeholder:text-white/50 focus:border-accent"
                />
                <div className="mt-2 flex flex-wrap gap-2">
                  <button type="button" disabled={busy === c.id} onClick={() => void update(c.id, { approved: !c.approved })} className={BUTTON}>
                    {c.approved ? <EyeOff className="size-4" aria-hidden /> : <Check className="size-4" aria-hidden />}
                    {c.approved ? 'Tirar do site' : 'Aprovar'}
                  </button>
                  <button type="submit" disabled={busy === c.id} className={BUTTON}>
                    Salvar resposta
                  </button>
                  <button type="button" disabled={busy === c.id} onClick={() => void remove(c.id)} className={BUTTON}>
                    <Trash2 className="size-4" aria-hidden /> Excluir
                  </button>
                </div>
              </form>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
