'use client';

import dynamic from 'next/dynamic';

const Bubble = dynamic(() => import('@typebot.io/react').then((m) => m.Bubble), { ssr: false });

const OFFICE_TYPEBOT = 'correaelaiaadvocacia';

/**
 * Avisa o Google Tag Manager, uma vez por visita: o chat repete o fim da conversa
 * se a pagina for recarregada. Nunca enviar aqui as respostas da pessoa.
 */
function trackOnce(event: 'typebot_inicio' | 'lead_typebot') {
  const w = window as Window & { dataLayer?: { event?: string }[] };
  const dataLayer = (w.dataLayer ??= []);
  if (dataLayer.some((item) => item?.event === event)) return;
  try {
    if (sessionStorage.getItem(`gtm-${event}`)) return;
    sessionStorage.setItem(`gtm-${event}`, '1');
  } catch {
    // Armazenamento bloqueado: vale so a checagem do dataLayer acima.
  }
  dataLayer.push({ event });
}

/** Typebot do escritorio em botao flutuante, na pagina inicial do blog e em todos os artigos. */
export function TypebotChat() {
  return (
    <Bubble
      typebot={OFFICE_TYPEBOT}
      apiHost="https://typebot.io"
      theme={{ button: { backgroundColor: '#644836', size: 'large' } }}
      onAnswer={() => trackOnce('typebot_inicio')}
      onEnd={() => trackOnce('lead_typebot')}
    />
  );
}
