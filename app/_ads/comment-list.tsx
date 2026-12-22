'use client';

import { useState } from 'react';
import { Check, ExternalLink, EyeOff, Save, Trash2 } from 'lucide-react';
import { pickAutoReply } from '@/lib/blog/auto-replies';
import type { ArticleComment } from '@/lib/blog/feedback-store';

const dateFormat = new Intl.DateTimeFormat('pt-BR', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  timeZone: 'America/Sao_Paulo',
});

const BUTTON =
  'inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-lg border px-4 text-sm font-medium transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-50';
const PLAIN = `${BUTTON} border-white/15 bg-white/[0.06] text-white/90 hover:bg-white/15 hover:text-white`;
const STRONG = `${BUTTON} border-accent bg-accent text-[#0f1020] hover:bg-white`;
const DANGER = `${BUTTON} border-red-400/50 bg-red-500/20 text-red-100 hover:bg-red-500/40`;

type Changes = { approved?: boolean; reply?: string };
type Action = 'visibility' | 'reply' | 'delete';

async function request(url: string, init: RequestInit): Promise<string | null> {
  const res = await fetch(url, init).catch(() => null);
  if (res?.ok) return null;
  if (res?.status === 401) return 'Sua sessão expirou. Atualize a página e entre de novo.';
  return 'Não foi possível salvar. Confira a internet e tente de novo.';
}

function CommentItem({
  comment: c,
  title,
  onChange,
  onRemove,
}: {
  comment: ArticleComment;
  title: string;
  onChange: (changes: Changes) => void;
  onRemove: () => void;
}) {
  const [reply, setReply] = useState(c.reply ?? '');
  const [busy, setBusy] = useState<Action | null>(null);
  const [confirming, setConfirming] = useState(false);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const text = reply.trim();
  const unsaved = text !== (c.reply ?? '');

  async function run(action: Action, url: string, init: RequestInit): Promise<boolean> {
    setBusy(action);
    setNotice('');
    setError('');
    const failure = await request(url, init);
    setBusy(null);
    if (failure) setError(failure);
    return failure === null;
  }

  async function update(action: Action, changes: Changes, done: string): Promise<boolean> {
    const ok = await run(action, '/api/blog/moderation', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: c.id, ...changes }),
    });
    if (!ok) return false;
    onChange(changes);
    setNotice(done);
    return true;
  }

  function saveReply() {
    const done = !text
      ? 'Resposta removida.'
      : c.approved
        ? 'Resposta salva. Já aparece no artigo.'
        : 'Resposta salva. Aparece no artigo quando você aprovar o comentário.';
    void update('reply', { reply: text }, done);
  }

  async function toggleVisibility() {
    if (c.approved) {
      await update('visibility', { approved: false }, 'Comentário fora do site.');
      return;
    }
    // Leva junto a resposta digitada; com o campo vazio, vai uma das respostas prontas.
    const sent = text || pickAutoReply();
    const done = text
      ? 'Comentário aprovado. Já aparece no artigo.'
      : 'Comentário aprovado com resposta automática. Se quiser, edite o texto e salve.';
    if (await update('visibility', { approved: true, reply: sent }, done)) setReply(sent);
  }

  async function remove() {
    if (await run('delete', `/api/blog/moderation?id=${c.id}`, { method: 'DELETE' })) onRemove();
  }

  return (
    <li className="py-5">
      <p className="text-sm">
        <strong className="font-semibold break-words">{c.name}</strong>{' '}
        <span className={c.approved ? 'text-emerald-300' : 'text-amber-300'}>
          · {c.approved ? 'No site' : 'Aguardando aprovação'}
        </span>
      </p>
      <p className="mt-1 text-[15px] leading-relaxed break-words whitespace-pre-wrap">{c.comment}</p>
      <p className="mt-2 text-xs text-white/60">
        {dateFormat.format(new Date(c.created_at))} ·{' '}
        <a
          href={`/blog/${c.slug}#comentarios`}
          target="_blank"
          rel="noopener noreferrer"
          className="underline underline-offset-2 hover:text-white"
        >
          {title}
          <ExternalLink className="ml-1 inline size-3" aria-label="(abre em outra aba)" />
        </a>
      </p>

      <textarea
        aria-label={`Resposta do escritório para ${c.name}`}
        value={reply}
        onChange={(event) => {
          setReply(event.target.value);
          setNotice('');
        }}
        maxLength={1000}
        rows={2}
        placeholder={
          c.approved ? 'Resposta do escritório (opcional)' : 'Escreva a resposta ou deixe vazio para enviar uma automática'
        }
        className="mt-3 w-full rounded-lg border border-white/15 bg-black/20 px-3 py-2 text-base text-white outline-none placeholder:text-white/50 focus:border-accent"
      />

      {confirming ? (
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <p className="mr-1 text-sm">Excluir de vez? Não dá para desfazer.</p>
          <button type="button" disabled={busy !== null} onClick={() => void remove()} className={DANGER}>
            <Trash2 className="size-4" aria-hidden /> {busy === 'delete' ? 'Excluindo…' : 'Sim, excluir'}
          </button>
          <button type="button" disabled={busy !== null} onClick={() => setConfirming(false)} className={PLAIN}>
            Cancelar
          </button>
        </div>
      ) : (
        <div className="mt-2 flex flex-wrap gap-2">
          <button type="button" disabled={busy !== null} onClick={() => void toggleVisibility()} className={c.approved ? PLAIN : STRONG}>
            {c.approved ? <EyeOff className="size-4" aria-hidden /> : <Check className="size-4" aria-hidden />}
            {busy === 'visibility' ? 'Salvando…' : c.approved ? 'Tirar do site' : 'Aprovar'}
          </button>
          <button
            type="button"
            disabled={busy !== null || !unsaved}
            onClick={saveReply}
            className={unsaved && c.approved ? STRONG : PLAIN}
          >
            {!unsaved && c.reply ? <Check className="size-4" aria-hidden /> : <Save className="size-4" aria-hidden />}
            {busy === 'reply' ? 'Salvando…' : !unsaved && c.reply ? 'Resposta salva' : 'Salvar resposta'}
          </button>
          <button type="button" disabled={busy !== null} onClick={() => setConfirming(true)} className={PLAIN}>
            <Trash2 className="size-4" aria-hidden /> Excluir
          </button>
        </div>
      )}

      <p role="status" className="mt-3 text-sm text-emerald-300 empty:hidden">
        {notice}
      </p>
      <p role="alert" className="mt-3 text-sm text-red-300 empty:hidden">
        {error}
      </p>
    </li>
  );
}

export function CommentList({ initial, titles }: { initial: ArticleComment[]; titles: Record<string, string> }) {
  const [comments, setComments] = useState(initial);
  const pending = comments.filter((c) => !c.approved).length;

  return (
    <section className="glass-panel p-6">
      <h2 className="font-sans text-lg font-semibold">
        Comentários
        {pending > 0 && (
          <span className="ml-3 rounded-full bg-accent px-2.5 py-1 text-xs text-[#0f1020]">{pending} para aprovar</span>
        )}
      </h2>
      {comments.length === 0 ? (
        <p className="mt-4 text-sm text-white/70">Nenhum comentário por aqui.</p>
      ) : (
        <ul className="mt-4 divide-y divide-white/10">
          {comments.map((c) => (
            <CommentItem
              key={c.id}
              comment={c}
              title={titles[c.slug] ?? c.slug}
              onChange={(changes) =>
                setComments((list) => list.map((item) => (item.id === c.id ? { ...item, ...changes } : item)))
              }
              onRemove={() => setComments((list) => list.filter((item) => item.id !== c.id))}
            />
          ))}
        </ul>
      )}
    </section>
  );
}
