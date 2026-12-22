'use client';

import dynamic from 'next/dynamic';
import type { AuthorId } from '@/lib/blog/types';
import { WhatsAppIcon } from './brand-icons';

const Bubble = dynamic(() => import('@typebot.io/react').then((m) => m.Bubble), { ssr: false });

const OFFICE_TYPEBOT = 'correaelaiaadvocacia';

/** Typebot do escritorio em botao flutuante (pagina inicial do blog e artigos). */
export function TypebotChat({ typebot = OFFICE_TYPEBOT }: { typebot?: string }) {
  return (
    <Bubble
      typebot={typebot}
      apiHost="https://typebot.io"
      theme={{ button: { backgroundColor: '#644836', size: 'large' } }}
    />
  );
}

/**
 * Chat flutuante do artigo. O Typebot do escritorio se apresenta como
 * "especializado em causas trabalhistas", entao so entra nos artigos da Dra.
 * Luiza Laia; os da Dra. Luiza Correa abrem conversa no WhatsApp com o tema.
 * Se um dia houver um bot de Familia/Patrimonio, basta incluir aqui.
 */
const TYPEBOTS: Partial<Record<AuthorId, string>> = { 'luiza-laia': OFFICE_TYPEBOT };

export function ArticleChat({ author, whatsappUrl }: { author: AuthorId; whatsappUrl: string }) {
  const typebot = TYPEBOTS[author];

  if (typebot) return <TypebotChat typebot={typebot} />;

  return (
    <a
      href={whatsappUrl}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Conversar com o escritório no WhatsApp"
      className="fixed right-5 bottom-5 z-40 flex size-16 items-center justify-center rounded-full bg-brand text-accent shadow-lg shadow-brand/30 transition hover:scale-105 hover:bg-primary"
    >
      <WhatsAppIcon className="size-8" />
    </a>
  );
}
