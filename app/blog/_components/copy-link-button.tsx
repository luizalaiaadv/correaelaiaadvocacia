'use client';

import { useEffect, useState } from 'react';
import { Check, Link2 } from 'lucide-react';

export function CopyLinkButton({ url, className }: { url: string; className: string }) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(timer);
  }, [copied]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
    } catch {
      // Navegador sem permissao de area de transferencia: mostra o link para copiar a mao.
      window.prompt('Copie o link do artigo:', url);
    }
  };

  return (
    <>
      <button type="button" onClick={copy} aria-label="Copiar link" title="Copiar link" className={className}>
        {copied ? <Check className="size-[18px]" aria-hidden /> : <Link2 className="size-[18px]" aria-hidden />}
      </button>
      <span role="status" className="text-sm text-brand/60">
        {copied && 'Link copiado'}
      </span>
    </>
  );
}
