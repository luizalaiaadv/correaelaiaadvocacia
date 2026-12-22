import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import { AUTHORS } from '@/lib/blog/authors';
import { POSTS } from '@/lib/blog/posts';
import {
  SITE_URL,
  WHATSAPP_URL,
  articleWhatsappUrl,
  getPost,
  headings,
  postsByAuthor,
  sortedPosts,
} from '@/lib/blog/utils';
import { ArticleChat } from '../_components/article-chat';
import { ArticleFeedback } from '../_components/article-feedback';
import { AuthorMark } from '../_components/author-mark';
import { InstagramCard } from '../_components/instagram-card';
import { AreaPill, PostCard, PostMeta } from '../_components/post-card';
import { PostBody } from '../_components/post-body';
import { PostCover } from '../_components/post-cover';
import { ShareButtons } from '../_components/share-buttons';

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
    twitter: { card: 'summary_large_image', title: post.title, description: post.description },
  };
}

export default async function BlogPostPage({ params }: Props) {
  const post = getPost((await params).slug);
  if (!post) notFound();

  const author = AUTHORS[post.author];
  const url = `${SITE_URL}/blog/${post.slug}`;
  const whatsappUrl = articleWhatsappUrl(post);
  const toc = headings(post);
  // Ate 3 sugestoes: primeiro da mesma editoria, depois as demais.
  const related = [
    ...postsByAuthor(post.author),
    ...sortedPosts().filter((p) => p.author !== post.author),
  ]
    .filter((p) => p.slug !== post.slug)
    .slice(0, 3);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    description: post.description,
    image: `${SITE_URL}/blog/${post.slug}/opengraph-image`,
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

      <header className="mx-auto max-w-6xl px-4 pt-14 sm:px-6 sm:pt-16">
        <Link href="/blog" className="inline-flex items-center gap-2 text-sm text-brand/60 transition hover:text-primary">
          <ArrowLeft className="size-4" aria-hidden />
          Blog
        </Link>

        <div className="mt-8 flex flex-wrap items-center gap-x-4 gap-y-2">
          <AreaPill post={post} />
          <PostMeta post={post} />
        </div>
        <h1 className="mt-6 max-w-4xl font-sans text-4xl leading-[1.08] font-semibold tracking-[-0.03em] text-brand sm:text-5xl">
          {post.title}
        </h1>
        <p className="mt-6 max-w-3xl text-lg leading-relaxed text-brand/65">{post.description}</p>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <AuthorMark author={author} size="md" />
            <div className="text-sm leading-tight">
              <p className="font-semibold text-brand">{author.name}</p>
              <p className="mt-1 text-brand/55">{author.role}</p>
            </div>
          </div>
          <ShareButtons title={post.title} url={url} />
        </div>

        <PostCover post={post} large className="mt-10 aspect-[16/9] sm:aspect-[21/9]" />
      </header>

      <div className="mx-auto grid max-w-6xl gap-12 px-4 py-14 sm:px-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="max-w-[68ch]">
          <PostBody blocks={post.body} />

          <p className="mt-12 rounded-2xl bg-white px-5 py-4 text-sm leading-relaxed text-brand/60 ring-1 ring-brand/[0.06]">
            Este conteúdo é informativo e não substitui a análise individual do seu caso. As regras
            podem mudar e cada situação tem particularidades.
          </p>

          <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-y border-brand/10 py-6">
            <p className="font-semibold tracking-tight text-brand">Compartilhe este artigo</p>
            <ShareButtons title={post.title} url={url} />
          </div>

          <ArticleFeedback key={post.slug} slug={post.slug} whatsappUrl={whatsappUrl} />

          {/* Autora */}
          <section aria-label="Sobre a autora" className="mt-10 flex gap-4 rounded-3xl bg-white p-6 ring-1 ring-brand/[0.06]">
            <AuthorMark author={author} size="lg" />
            <div>
              <p className="text-[13px] font-medium text-secondary">Escrito por</p>
              <p className="mt-1 font-sans text-lg font-semibold tracking-tight text-brand">{author.name}</p>
              <p className="mt-2 text-[15px] leading-relaxed text-brand/65">{author.bio}</p>
            </div>
          </section>

          <InstagramCard />
        </div>

        <aside className="lg:block">
          <div className="space-y-6 lg:sticky lg:top-28">
            {/* Contato: sobrio, sem promessa de resultado (Provimento 205/2021). */}
            <section className="rounded-[28px] bg-brand p-7 text-accent">
              <p className="text-[13px] text-accent/60">Fale com o escritório</p>
              <h2 className="mt-3 font-sans text-2xl leading-snug font-semibold tracking-tight">
                Ficou com alguma dúvida sobre o seu caso?
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-accent/70">
                Atendimento online ou presencial, em Belo Horizonte.
              </p>
              <a
                href={WHATSAPP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-6 inline-flex items-center gap-3 rounded-full bg-[#ecdccb] py-2 pr-2 pl-5 text-sm font-semibold text-brand transition hover:bg-white"
              >
                Conversar no WhatsApp
                <span className="flex size-8 items-center justify-center rounded-full bg-brand text-accent">
                  <ArrowUpRight className="size-4" aria-hidden />
                </span>
              </a>
            </section>

            {toc.length > 0 && (
              <nav aria-label="Neste artigo" className="hidden rounded-[28px] bg-white p-7 ring-1 ring-brand/[0.06] lg:block">
                <p className="text-[13px] font-medium text-secondary">Neste artigo</p>
                <ol className="mt-4 space-y-3">
                  {toc.map((item) => (
                    <li key={item.id}>
                      <a href={`#${item.id}`} className="block text-sm leading-snug text-brand/65 transition hover:text-primary">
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
        <section aria-labelledby="continue-lendo" className="mx-auto max-w-6xl px-4 pb-24 sm:px-6">
          <h2 id="continue-lendo" className="font-sans text-3xl font-semibold tracking-tight text-brand">
            Continue lendo
          </h2>
          <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((p) => (
              <li key={p.slug}>
                <PostCard post={p} />
              </li>
            ))}
          </ul>
        </section>
      )}

      <ArticleChat author={post.author} whatsappUrl={whatsappUrl} />
    </article>
  );
}
