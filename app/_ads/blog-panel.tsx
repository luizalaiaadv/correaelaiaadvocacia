'use client';

import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import type { ArticleComment, VoteCount } from '@/lib/blog/feedback-store';
import BlogAnalyticsSection from './blog-analytics';
import { CommentList } from './comment-list';

type ArticleVotes = VoteCount & { slug: string; title: string };
type BlogData = { comments: ArticleComment[]; articles: ArticleVotes[] };

/** Corpo da aba Blog: metricas do GA4, comentarios para moderar e o voto "Este artigo ajudou?". */
export default function BlogPanel({
  reloadNonce,
  onLoadingChange,
}: {
  reloadNonce: number;
  onLoadingChange: (loading: boolean) => void;
}) {
  const router = useRouter();
  const [data, setData] = useState<BlogData | null>(null);
  // Remonta a lista a cada carga: ela guarda as edicoes em estado proprio.
  const [version, setVersion] = useState(0);
  const [failed, setFailed] = useState(false);

  const load = useCallback(async () => {
    try {
      const res = await fetch('/api/blog/moderation', { cache: 'no-store' });
      if (res.status === 401) {
        router.replace('/dash-ads/login?volta=blog');
        return;
      }
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      setData((await res.json()) as BlogData);
      setVersion((v) => v + 1);
      setFailed(false);
    } catch {
      setFailed(true);
    }
  }, [router]);

  useEffect(() => {
    void load();
  }, [load, reloadNonce]);

  return (
    <div className="space-y-6">
      <BlogAnalyticsSection reloadNonce={reloadNonce} onLoadingChange={onLoadingChange} />

      {failed && (
        <p role="alert" className="glass-panel p-6 text-sm leading-relaxed text-white/80">
          Não foi possível carregar os comentários. Clique em Atualizar. Se continuar, confira no Supabase se o projeto
          está pausado.
        </p>
      )}

      {!data && !failed && (
        <div role="status" aria-label="Carregando comentários" className="glass-panel space-y-4 p-6">
          <div className="h-6 w-40 animate-pulse rounded bg-white/10" />
          <div className="h-32 animate-pulse rounded-lg bg-white/5" />
        </div>
      )}

      {data && (
        <>
          <CommentList
            key={version}
            initial={data.comments}
            titles={Object.fromEntries(data.articles.map((a) => [a.slug, a.title]))}
          />

          <section className="glass-panel p-6">
            <h2 className="font-sans text-lg font-semibold">Este artigo ajudou?</h2>
            <ul className="mt-4 divide-y divide-white/10">
              {data.articles.map(({ slug, title, yes, no }) => {
                const total = yes + no;
                return (
                  <li key={slug} className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1 py-3 text-sm">
                    <span className="min-w-0 flex-1 basis-64">{title}</span>
                    <span className="text-white/70 tabular-nums">
                      {total === 0
                        ? 'Sem votos ainda'
                        : `${Math.round((yes / total) * 100)}% sim · ${total} ${total === 1 ? 'voto' : 'votos'}`}
                    </span>
                  </li>
                );
              })}
            </ul>
          </section>
        </>
      )}
    </div>
  );
}
