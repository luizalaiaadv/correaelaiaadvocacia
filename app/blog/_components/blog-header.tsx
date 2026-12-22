import Image from 'next/image';
import Link from 'next/link';
import { MessageCircle } from 'lucide-react';
import imgLogo from '@/public/logo.webp';
import { AUTHOR_ORDER, AUTHORS } from '@/lib/blog/authors';
import { WHATSAPP_URL } from '@/lib/blog/utils';

/** Cabecalho flutuante em pilula, com efeito de vidro: logo, editorias e contato. */
export function BlogHeader() {
  return (
    <header className="sticky top-3 z-40 px-3 sm:top-4 sm:px-6">
      {/* Vidro: fundo translucido + desfoque do que passa por tras + borda clara e brilho no topo. */}
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 rounded-full border border-white/70 bg-white/55 py-2 pr-2 pl-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.75),0_10px_30px_-12px_rgba(100,72,54,0.3)] ring-1 ring-brand/[0.06] backdrop-blur-xl backdrop-saturate-150">
        <Link href="/blog" className="flex items-center" aria-label="Blog Correa & Laia — início">
          <Image src={imgLogo} alt="Correa & Laia Advocacia" priority style={{ width: '58px', height: 'auto' }} />
        </Link>

        <nav aria-label="Editorias" className="flex items-center gap-2 sm:gap-6">
          {AUTHOR_ORDER.map((id) => (
            // <a> (navegacao completa) de proposito: o filtro le o ?editoria= ao montar.
            <a
              key={id}
              href={`/blog?editoria=${AUTHORS[id].anchor}`}
              className="hidden text-sm font-medium text-brand/75 transition hover:text-primary lg:block"
            >
              {AUTHORS[id].area}
            </a>
          ))}
          <a
            href={WHATSAPP_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 rounded-full bg-brand px-5 py-2.5 text-sm font-semibold text-accent transition hover:bg-primary"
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
