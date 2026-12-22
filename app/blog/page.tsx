import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import imgLuizas from '@/public/luizas.webp';
import { AUTHOR_ORDER, AUTHORS } from '@/lib/blog/authors';
import { SITE_URL, formatDate, postsByAuthor, readingMinutes, sortedPosts } from '@/lib/blog/utils';
import { AUTHOR_TONE, AuthorMark } from './_components/author-mark';

const DESCRIPTION =
  'Artigos de Direito do Trabalho, Família, Sucessões e Patrimônio escritos pelas advogadas do Correa & Laia Advocacia, em Belo Horizonte.';

export const metadata: Metadata = {
  title: { absolute: 'Blog | Correa & Laia Advocacia' },
  description: DESCRIPTION,
  // Sem isto o canonical herdado do layout raiz apontaria para a home.
  alternates: { canonical: `${SITE_URL}/blog` },
  openGraph: {
    type: 'website',
    url: `${SITE_URL}/blog`,
    title: 'Blog | Correa & Laia Advocacia',
    description: DESCRIPTION,
    siteName: 'Correa & Laia Advocacia',
    locale: 'pt_BR',
  },
};

export default function BlogIndexPage() {
  const total = sortedPosts().length;

  return (
    <>
      {/* Masthead: cara de caderno jurídico, não de vitrine de cards. */}
      <section className="border-b border-brand/10">
        <div className="mx-auto grid max-w-6xl items-end gap-10 px-4 pt-14 pb-12 sm:px-6 md:grid-cols-[1fr_auto]">
          <div>
            <p className="text-[11px] font-semibold tracking-[0.3em] text-secondary uppercase">
              Caderno jurídico · Correa & Laia Advocacia
            </p>
            <h1 className="mt-4 max-w-3xl text-4xl leading-[1.1] font-semibold text-brand sm:text-5xl">
              O Direito explicado com clareza
            </h1>
            <p className="mt-5 max-w-2xl text-lg leading-relaxed text-brand/75">
              Conteúdos escritos pelas nossas advogadas para você entender seus direitos antes de
              tomar qualquer decisão — no trabalho, na família e no patrimônio.
            </p>
            <p className="mt-6 text-sm text-brand/55">
              {total} artigos em {AUTHOR_ORDER.length} editorias
            </p>
          </div>

          <figure className="hidden md:block">
            <Image
              src={imgLuizas}
              alt="Dra. Luiza Laia e Dra. Luiza Corrêa"
              priority
              className="h-64 w-auto rounded-t-full border border-brand/10 object-cover shadow-lg shadow-brand/10"
            />
            <figcaption className="mt-3 text-center text-[11px] tracking-wide text-brand/55">
              Dra. Luiza Laia e Dra. Luiza Corrêa
            </figcaption>
          </figure>
        </div>
      </section>

      {/* Uma coluna por advogada, lado a lado — como as editorias de um jornal. */}
      <div className="mx-auto grid max-w-6xl gap-x-12 gap-y-16 px-4 py-14 sm:px-6 lg:grid-cols-2">
        {AUTHOR_ORDER.map((id) => {
          const author = AUTHORS[id];
          const tone = AUTHOR_TONE[id];
          const posts = postsByAuthor(id);

          return (
            <section key={id} id={author.anchor} aria-labelledby={`${author.anchor}-titulo`} className="scroll-mt-24">
              <div className={`h-1 w-16 ${tone.rule}`} aria-hidden />
              <div className="mt-6 flex items-start gap-4">
                <AuthorMark author={author} size="lg" />
                <div>
                  <h2 id={`${author.anchor}-titulo`} className="text-2xl leading-tight font-semibold text-brand">
                    {author.area}
                  </h2>
                  <p className={`mt-1 text-sm font-semibold ${tone.text}`}>por {author.name}</p>
                </div>
              </div>
              <p className="mt-4 text-[15px] leading-relaxed text-brand/70">{author.bio}</p>

              <ol className="mt-8 divide-y divide-brand/10 border-y border-brand/10">
                {posts.map((post, index) => (
                  <li key={post.slug}>
                    <Link href={`/blog/${post.slug}`} className="group flex gap-5 py-6">
                      <span
                        aria-hidden
                        className={`font-display text-3xl leading-none font-semibold opacity-40 transition group-hover:opacity-100 ${tone.text}`}
                      >
                        {String(index + 1).padStart(2, '0')}
                      </span>
                      <div className="min-w-0 flex-1">
                        <h3 className="font-sans text-lg leading-snug font-semibold text-brand transition group-hover:text-primary">
                          {post.title}
                        </h3>
                        <p className="mt-2 text-[15px] leading-relaxed text-brand/65">{post.description}</p>
                        <p className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-brand/50">
                          <time dateTime={post.date}>{formatDate(post.date)}</time>
                          <span aria-hidden>·</span>
                          <span>{readingMinutes(post)} min de leitura</span>
                          <ArrowUpRight
                            className="ml-auto size-4 text-primary opacity-0 transition group-hover:opacity-100"
                            aria-hidden
                          />
                        </p>
                      </div>
                    </Link>
                  </li>
                ))}
              </ol>
            </section>
          );
        })}
      </div>
    </>
  );
}
