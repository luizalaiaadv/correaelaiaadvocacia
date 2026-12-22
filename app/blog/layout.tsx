import type { Metadata } from 'next';
import { Footer } from '@/app/components/footer';
import { SITE_URL } from '@/lib/blog/utils';
import { BlogHeader } from './_components/blog-header';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'Blog | Correa & Laia Advocacia',
    template: '%s | Blog Correa & Laia',
  },
  // O blog e publico e indexavel (o painel /dash-ads e que fica fora do Google).
  robots: {
    index: true,
    follow: true,
    // Libera a imagem grande do artigo nos resultados do Google e no Discover.
    googleBot: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1 },
  },
  icons: { icon: '/icon-192.png', apple: '/apple-touch-icon.png' },
};

export default function BlogLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-[#f7f3ef] selection:bg-primary/20 selection:text-brand">
      <BlogHeader />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}
