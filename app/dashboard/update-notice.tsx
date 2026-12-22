'use client';

import { useEffect, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { APP_BUILD_ID } from '@/lib/app-version';

const CHECK_MS = 5 * 60 * 1000;

/**
 * Painel aberto (ou app instalado) segue com o codigo antigo ate recarregar. Este
 * aviso aparece quando sai uma versao nova. Nao recarrega sozinho para nao apagar
 * uma resposta que esteja sendo escrita.
 */
export default function UpdateNotice() {
  const [outdated, setOutdated] = useState(false);

  useEffect(() => {
    const check = async () => {
      if (document.visibilityState !== 'visible') return;
      try {
        const res = await fetch('/api/version', { cache: 'no-store' });
        if (res.ok) setOutdated(((await res.json()) as { id: string }).id !== APP_BUILD_ID);
      } catch {
        // Sem rede: tenta de novo na proxima.
      }
    };
    void check();
    const timer = setInterval(check, CHECK_MS);
    document.addEventListener('visibilitychange', check);
    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', check);
    };
  }, []);

  if (!outdated) return null;
  return (
    <div
      role="status"
      className="fixed inset-x-4 bottom-4 z-50 mx-auto flex max-w-md items-center justify-between gap-4 rounded-xl border border-white/20 bg-[#1d171c] p-4 text-sm text-white shadow-2xl"
    >
      <span>Saiu uma versão nova do painel.</span>
      <button
        type="button"
        onClick={() => window.location.reload()}
        className="flex shrink-0 items-center gap-2 rounded-lg bg-accent px-4 py-2 font-medium text-[#0f1020]"
      >
        <RefreshCw className="size-4" aria-hidden /> Atualizar
      </button>
    </div>
  );
}
