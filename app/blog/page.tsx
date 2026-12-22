import type { Metadata } from 'next';
import { SITE_URL, sortedPosts } from '@/lib/blog/utils';
import { TypebotChat } from './_components/article-chat';
import { BlogExplorer } from './_components/blog-explorer';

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
  // Proprio, senao herda titulo e foto da landing antiga. A imagem vem do
  // opengraph-image.tsx desta pasta.
  twitter: { card: 'summary_large_image', title: 'Blog | Correa & Laia Advocacia', description: DESCRIPTION },
  keywords: ['Direito do Trabalho', 'Direito de Família', 'Inventário', 'Holding familiar', 'Contratos', 'Advogada em Belo Horizonte'],
};

export default function BlogIndexPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 pt-16 pb-24 sm:px-6 sm:pt-20">
      <section className="grid gap-8 border-b border-brand/10 pb-12 md:grid-cols-[1.4fr_1fr] md:items-end">
        <div>
          <p className="flex items-center gap-2 text-sm text-brand/60">
            <span className="size-2 rounded-full bg-secondary" aria-hidden />
            Conteúdo informativo, escrito pelas advogadas do escritório
          </p>
          <h1 className="mt-6 font-sans text-5xl leading-[1.02] font-semibold tracking-[-0.035em] text-brand sm:text-6xl">
            Seus direitos,
            <br />
            sem juridiquês.
          </h1>
        </div>
        <p className="text-lg leading-relaxed text-brand/65 md:pb-2">
          Direito do Trabalho, Família, Sucessões e Patrimônio explicados com clareza — para você
          entender o seu caso antes de tomar qualquer decisão.
        </p>
      </section>

      <div className="mt-10">
        <BlogExplorer posts={sortedPosts()} />
      </div>

      <TypebotChat />
    </div>
  );
}
