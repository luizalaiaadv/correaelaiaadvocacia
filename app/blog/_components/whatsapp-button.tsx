'use client';

import { useEffect, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { cn } from '@/lib/utils';

const TURN_MS = 1200;

/** Botao do card lateral: a seta se move de leve e, no clique, gira 90 graus e volta. */
export function WhatsappButton({ href }: { href: string }) {
  const [turned, setTurned] = useState(false);

  useEffect(() => {
    if (!turned) return;
    const timer = setTimeout(() => setTurned(false), TURN_MS);
    return () => clearTimeout(timer);
  }, [turned]);

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      onClick={() => setTurned(true)}
      className="mt-6 inline-flex items-center gap-3 rounded-full bg-[#ecdccb] py-2 pr-2 pl-5 text-sm font-semibold text-brand transition hover:bg-white"
    >
      Conversar no WhatsApp
      <span
        className={cn(
          'flex size-8 shrink-0 items-center justify-center rounded-full bg-brand text-accent transition-transform duration-300 ease-out motion-reduce:transition-none',
          turned && 'rotate-90',
        )}
      >
        <ArrowUpRight className={cn('size-4', !turned && 'animate-arrow-nudge')} aria-hidden />
      </span>
    </a>
  );
}
