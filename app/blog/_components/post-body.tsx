import { Fragment } from 'react';
import { Info } from 'lucide-react';
import type { Block } from '@/lib/blog/types';
import { slugify } from '@/lib/blog/utils';

/** Unica marcacao inline aceita: **negrito**. */
function Inline({ text }: { text: string }) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return (
    <>
      {parts.map((part, i) =>
        part.startsWith('**') && part.endsWith('**') ? (
          <strong key={i} className="font-semibold text-brand">
            {part.slice(2, -2)}
          </strong>
        ) : (
          <Fragment key={i}>{part}</Fragment>
        ),
      )}
    </>
  );
}

/**
 * Corpo do artigo. Tipografia propria (sem plugin): medida de leitura ~68
 * caracteres, entrelinha generosa e titulos de secao ancorados para o indice.
 */
export function PostBody({ blocks }: { blocks: Block[] }) {
  return (
    <div className="text-[17px] leading-[1.8] text-brand/90">
      {blocks.map((block, i) => {
        switch (block.type) {
          case 'p':
            return (
              <p key={i} className="mt-5 first:mt-0">
                <Inline text={block.text} />
              </p>
            );
          case 'h2':
            return (
              <h2
                key={i}
                id={slugify(block.text)}
                className="mt-12 scroll-mt-24 border-t border-brand/10 pt-8 text-2xl leading-snug font-semibold text-brand"
              >
                {block.text}
              </h2>
            );
          case 'h3':
            return (
              <h3 key={i} className="mt-8 font-sans text-lg font-semibold text-primary">
                {block.text}
              </h3>
            );
          case 'ul':
          case 'ol': {
            const List = block.type === 'ul' ? 'ul' : 'ol';
            return (
              <List
                key={i}
                className={
                  block.type === 'ul'
                    ? 'mt-5 space-y-2.5 pl-1 [&>li]:relative [&>li]:pl-6 [&>li]:before:absolute [&>li]:before:top-[0.8em] [&>li]:before:left-0 [&>li]:before:h-px [&>li]:before:w-3 [&>li]:before:bg-secondary'
                    : 'mt-5 list-decimal space-y-2.5 pl-6 marker:font-semibold marker:text-secondary'
                }
              >
                {block.items.map((item, j) => (
                  <li key={j}>
                    <Inline text={item} />
                  </li>
                ))}
              </List>
            );
          }
          case 'note':
            return (
              <aside key={i} className="mt-8 flex gap-3 rounded-r-lg border-l-4 border-secondary bg-secondary/[0.07] px-5 py-4">
                <Info className="mt-1 size-4 shrink-0 text-secondary" aria-hidden />
                <div className="text-[15px] leading-relaxed">
                  {block.title && <p className="font-semibold text-brand">{block.title}</p>}
                  <p className={block.title ? 'mt-1' : ''}>
                    <Inline text={block.text} />
                  </p>
                </div>
              </aside>
            );
        }
      })}
    </div>
  );
}
