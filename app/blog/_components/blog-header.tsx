import Image from 'next/image';
import Link from 'next/link';
import { MessageCircle } from 'lucide-react';
import imgLogo from '@/public/logo.webp';
import { AUTHOR_ORDER, AUTHORS } from '@/lib/blog/authors';
import { WHATSAPP_URL } from '@/lib/blog/utils';

/** Cabecalho fixo e simples do blog: logo, as duas editorias e o contato. */
export function BlogHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-brand/10 bg-[#fdfcfb]/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <Link href="/blog" className="flex items-center gap-3" aria-label="Blog Correa & Laia — início">
          <Image src={imgLogo} alt="Correa & Laia Advocacia" priority style={{ width: '64px', height: 'auto' }} />
          <span className="hidden border-l border-brand/15 pl-3 text-[11px] font-semibold tracking-[0.25em] text-secondary uppercase sm:block">
            Caderno jurídico
          </span>
        </Link>

        <nav aria-label="Editorias" className="flex items-center gap-1 sm:gap-5">
          {AUTHOR_ORDER.map((id) => (
            <Link
              key={id}
              href={`/blog#${AUTHORS[id].anchor}`}
              className="hidden text-sm font-medium text-brand/80 transition hover:text-primary md:block"
            >
              {AUTHORS[id].area}
            </Link>
          ))}
          <a
            href={WHATSAPP_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 rounded-full bg-primary px-4 py-2 text-sm font-medium text-accent transition hover:bg-brand"
          >
            <MessageCircle className="size-4" aria-hidden />
            <span className="hidden sm:inline">Fale com o escritório</span>
            <span className="sm:hidden">Contato</span>
          </a>
        </nav>
      </div>
    </header>
  );
}
