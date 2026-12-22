import type { Metadata } from 'next';
import Link from 'next/link';
import { Chrome, Newspaper } from 'lucide-react';
import { tabClass } from '@/app/_ads/config';
import { type ArticleComment, type VoteCount, listAllComments, voteCount } from '@/lib/blog/feedback-store';
import { POSTS } from '@/lib/blog/posts';
import { CommentList } from './comment-list';

export const metadata: Metadata = {
  title: 'Participação no blog | Correa & Laia Advocacia',
  robots: { index: false, follow: false },
};

// Sempre os dados do momento; protegida pela senha do painel (proxy.ts).
export const dynamic = 'force-dynamic';

export default async function BlogFeedbackPage() {
  let comments: ArticleComment[] = [];
  let votes: VoteCount[] = [];
  let failed = false;
  try {
    [comments, votes] = await Promise.all([
      listAllComments(),
      Promise.all(POSTS.map((post) => voteCount(post.slug))),
    ]);
  } catch (error) {
    failed = true;
    console.warn('[dashboard/blog] banco indisponivel:', error instanceof Error ? error.message : error);
  }

  const titles = Object.fromEntries(POSTS.map((post) => [post.slug, post.title]));

  return (
    <div className="relative min-h-screen text-white">
      <div aria-hidden className="fixed inset-0 -z-10">
        <div className="absolute inset-0 bg-[url('/texture-bg.webp')] bg-cover bg-center" />
        <div className="absolute inset-0 bg-gradient-to-b from-[#16101a]/85 via-[#121016]/80 to-[#0a0910]/90" />
      </div>

      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <nav aria-label="Painel" className="glass-panel flex gap-1 rounded-xl p-1">
          <Link href="/dash-ads" className={tabClass(false)}>
            <Chrome className="size-4" aria-hidden /> Google
          </Link>
          <Link href="/dashboard/blog" aria-current="page" className={tabClass(true)}>
            <Newspaper className="size-4" aria-hidden /> Blog
          </Link>
        </nav>
        <h1 className="mt-6 font-display text-3xl text-accent">Participação no blog</h1>

        {failed ? (
          <p role="alert" className="glass-panel mt-8 p-6 text-sm leading-relaxed text-white/80">
            O banco de dados não respondeu. Confira no Supabase se o projeto está pausado e se as tabelas de
            docs/BLOG-PARTICIPACAO.md foram criadas.
          </p>
        ) : (
          <>
            <CommentList initial={comments} titles={titles} />

            <section className="glass-panel mt-8 p-6">
              <h2 className="font-sans text-lg font-semibold">Este artigo ajudou?</h2>
              <ul className="mt-4 divide-y divide-white/10">
                {POSTS.map((post, index) => {
                  const { yes, no } = votes[index];
                  const total = yes + no;
                  return (
                    <li key={post.slug} className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1 py-3 text-sm">
                      <span className="min-w-0 flex-1 basis-64">{post.title}</span>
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
    </div>
  );
}
