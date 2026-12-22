import { Clock3, DoorOpen, FilePen, HardHat, Landmark, Scale, ScrollText, type LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { Post } from '@/lib/blog/types';

/**
 * Capa desenhada de cada artigo. O escritorio nao tem foto por tema, e banco de
 * imagem generico ("martelo de juiz") enfraquece a marca; entao a capa e um
 * bloco na paleta da editoria com o icone do assunto.
 */
export const ICONS: Record<string, LucideIcon> = {
  'rescisao-indireta-quando-o-trabalhador-pode-encerrar-o-contrato': DoorOpen,
  'horas-extras-nao-pagas-como-calcular-e-reaver': Clock3,
  'acidente-de-trabalho-o-que-fazer-e-quais-sao-seus-direitos': HardHat,
  'inventario-em-cartorio-ou-na-justica-qual-caminho-seguir': ScrollText,
  'holding-familiar-o-que-e-e-quando-vale-a-pena': Landmark,
  'contratos-clausulas-que-evitam-conflitos': FilePen,
};

const TONES: Record<Post['author'], string> = {
  // Trabalhista: cobre. Familia e Patrimonio: marrom profundo.
  'luiza-laia': 'from-[#b97a5e] via-secondary to-primary',
  'luiza-correa': 'from-[#7a5a46] via-brand to-[#3d2a1f]',
};

export function PostCover({ post, className, large = false }: { post: Post; className?: string; large?: boolean }) {
  const Icon = ICONS[post.slug] ?? Scale;
  return (
    <div
      aria-hidden
      className={cn('relative isolate overflow-hidden rounded-2xl bg-gradient-to-br', TONES[post.author], className)}
    >
      <div className="absolute inset-0 -z-10 bg-[url('/texture-bg.webp')] bg-cover opacity-[0.12] mix-blend-overlay" />
      {/* Aneis concentricos: profundidade sem depender de foto. */}
      <div className="absolute top-1/2 left-1/2 aspect-square w-[118%] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/10" />
      <div className="absolute top-1/2 left-1/2 aspect-square w-[78%] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/10" />
      <div className="absolute top-1/2 left-1/2 aspect-square w-[40%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/[0.06] ring-1 ring-white/15" />
      <Icon
        strokeWidth={1.1}
        className={cn(
          'absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-accent/90',
          large ? 'size-28 sm:size-32' : 'size-16',
        )}
      />
    </div>
  );
}
