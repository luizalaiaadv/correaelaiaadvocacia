import { cn } from '@/lib/utils';
import type { Author } from '@/lib/blog/types';

/**
 * Monograma da autora (o projeto nao tem foto individual de cada uma). Cada
 * editoria tem um tom proprio dentro da paleta da marca: cobre para o
 * Trabalhista, marrom profundo para Familia e Patrimonio.
 */
export const AUTHOR_TONE: Record<Author['id'], { ring: string; fill: string; text: string; rule: string }> = {
  'luiza-laia': { ring: 'ring-secondary/40', fill: 'bg-secondary', text: 'text-secondary', rule: 'bg-secondary' },
  'luiza-correa': { ring: 'ring-brand/40', fill: 'bg-brand', text: 'text-brand', rule: 'bg-brand' },
};

export function AuthorMark({ author, size = 'md' }: { author: Author; size?: 'sm' | 'md' | 'lg' }) {
  const tone = AUTHOR_TONE[author.id];
  return (
    <span
      aria-hidden
      className={cn(
        'inline-flex shrink-0 items-center justify-center rounded-full font-display font-semibold tracking-wider text-accent ring-4 ring-offset-2 ring-offset-[#fdfcfb]',
        tone.fill,
        tone.ring,
        size === 'sm' && 'size-8 text-[11px] ring-2 ring-offset-1',
        size === 'md' && 'size-11 text-sm',
        size === 'lg' && 'size-16 text-lg',
      )}
    >
      {author.initials}
    </span>
  );
}
