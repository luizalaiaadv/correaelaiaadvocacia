import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ChevronRight, MessageCircle } from 'lucide-react';
import { AUTHORS } from '@/lib/blog/authors';
import { POSTS } from '@/lib/blog/posts';
import {
  SITE_URL,
  WHATSAPP_URL,
  formatDate,
  getPost,
  headings,
  postsByAuthor,
  readingMinutes,
} from '@/lib/blog/utils';
import { AUTHOR_TONE, AuthorMark } from '../_components/author-mark';
import { PostBody } from '../_components/post-body';

type Props = { params: Promise<{ slug: string }> };

// Todos os artigos sao gerados no build; slug desconhecido vira 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return POSTS.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = getPost((await params).slug);
  if (!post) return {};
  const author = AUTHORS[post.author];
  const url = `${SITE_URL}/blog/${post.slug}`;

  return {
    title: post.title,
    description: post.description,
    keywords: post.tags,
    authors: [{ name: author.name }],
    // Canonical proprio: o herdado do layout raiz apontaria para a home.
    alternates: { canonical: url },
    openGraph: {
      type: 'article',
      url,
      title: post.title,
      description: post.description,
      siteName: 'Correa & Laia Advocacia',
      locale: 'pt_BR',
      publishedTime: post.date,
      authors: [author.name],
      tags: post.tags,
    },
    twitter: { card: 'summary', title: post.title, description: post.description },
  };
}

export default async function BlogPostPage({ params }: Props) {
  const post = getPost((await params).slug);
  if (!post) notFound();

  const author = AUTHORS[post.author];
  const tone = AUTHOR_TONE[post.author];
  const toc = headings(post);
  const minutes = readingMinutes(post);
  const related = postsByAuthor(post.author).filter((p) => p.slug !== post.slug);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    description: post.description,
    datePublished: post.date,
    dateModified: post.date,
    inLanguage: 'pt-BR',
    keywords: post.tags.join(', '),
    mainEntityOfPage: `${SITE_URL}/blog/${post.slug}`,
    author: { '@type': 'Person', name: author.name, jobTitle: author.role },
    publisher: {
      '@type': 'LegalService',
      name: 'Correa & Laia Advocacia',
      logo: { '@type': 'ImageObject', url: `${SITE_URL}/logo.webp` },
    },
  };

  return (
    <article>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <header className="border-b border-brand/10">
        <div className="mx-auto max-w-6xl px-4 pt-10 pb-10 sm:px-6">
          <nav aria-label="Navegação estrutural" className="flex items-center gap-1.5 text-xs text-brand/55">
            <Link href="/blog" className="transition hover:text-primary">
              Blog
            </Link>
            <ChevronRight className="size-3" aria-hidden />
            <Link href={`/blog#${author.anchor}`} className="transition hover:text-primary">
              {author.area}
            </Link>
          </nav>

          <div className="max-w-3xl">
            <div className={`mt-8 h-1 w-12 ${tone.rule}`} aria-hidden />
            <h1 className="mt-5 text-3xl leading-[1.15] font-semibold text-brand sm:text-4xl">{post.title}</h1>
            <p className="mt-5 text-lg leading-relaxed text-brand/70">{post.description}</p>

            <div className="mt-8 flex items-center gap-3">
              <AuthorMark author={author} size="md" />
              <div className="text-sm">
                <p className="font-semibold text-brand">{author.name}</p>
                <p className="text-brand/55">
                  <time dateTime={post.date}>{formatDate(post.date)}</time> · {minutes} min de leitura
                </p>
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-6xl gap-12 px-4 py-12 sm:px-6 lg:grid-cols-[minmax(0,1fr)_260px]">
        <div className="max-w-[68ch]">
          <PostBody blocks={post.body} />

          <p className="mt-12 rounded-lg border border-brand/10 bg-white px-5 py-4 text-sm leading-relaxed text-brand/60">
            Este conteúdo é informativo e não substitui a análise individual do seu caso. As regras
            podem mudar e cada situação tem particularidades.
          </p>

          {/* Autora */}
          <section aria-label="Sobre a autora" className="mt-10 flex gap-4 border-t border-brand/10 pt-8">
            <AuthorMark author={author} size="lg" />
            <div>
              <p className="text-[11px] font-semibold tracking-[0.2em] text-secondary uppercase">Escrito por</p>
              <p className="mt-1 font-display text-lg font-semibold text-brand">{author.name}</p>
              <p className="mt-2 text-[15px] leading-relaxed text-brand/70">{author.bio}</p>
            </div>
          </section>

          {/* Contato: sóbrio, sem promessa de resultado (Provimento 205/2021). */}
          <section className="mt-10 rounded-2xl bg-brand px-6 py-8 text-accent sm:px-8">
            <h2 className="text-xl leading-snug font-semibold">Ficou com alguma dúvida sobre o seu caso?</h2>
            <p className="mt-2 text-[15px] leading-relaxed text-accent/80">
              Converse com o escritório. Atendimento online ou presencial, em Belo Horizonte.
            </p>
            <a
              href={WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-accent px-5 py-3 text-sm font-semibold text-brand transition hover:bg-white"
            >
              <MessageCircle className="size-4" aria-hidden />
              Falar com o escritório
            </a>
          </section>
        </div>

        <aside className="hidden lg:block">
          <div className="sticky top-24 space-y-8">
            {toc.length > 0 && (
              <nav aria-label="Neste artigo">
                <p className="text-[11px] font-semibold tracking-[0.2em] text-secondary uppercase">Neste artigo</p>
                <ol className="mt-4 space-y-2.5 border-l border-brand/15">
                  {toc.map((item) => (
                    <li key={item.id}>
                      <a
                        href={`#${item.id}`}
                        className="-ml-px block border-l-2 border-transparent pl-4 text-sm leading-snug text-brand/65 transition hover:border-primary hover:text-primary"
                      >
                        {item.text}
                      </a>
                    </li>
                  ))}
                </ol>
              </nav>
            )}
          </div>
        </aside>
      </div>

      {related.length > 0 && (
        <section aria-labelledby="leia-tambem" className="border-t border-brand/10 bg-white">
          <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
            <h2 id="leia-tambem" className="text-xl font-semibold text-brand">
              Mais de {author.name}
            </h2>
            <ul className="mt-6 grid gap-px overflow-hidden rounded-xl border border-brand/10 bg-brand/10 md:grid-cols-2">
              {related.map((p) => (
                <li key={p.slug} className="bg-white">
                  <Link href={`/blog/${p.slug}`} className="group block h-full p-6">
                    <p className="font-sans text-base leading-snug font-semibold text-brand transition group-hover:text-primary">
                      {p.title}
                    </p>
                    <p className="mt-2 text-xs text-brand/50">{readingMinutes(p)} min de leitura</p>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
    </article>
  );
}
