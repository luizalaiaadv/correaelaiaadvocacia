import { ArrowUpRight } from 'lucide-react';

/**
 * Botao do card lateral: com o mouse em cima do botao, a seta gira de ↗ para →
 * (como no video de referencia da cliente). Vale tambem com "menos animacao" no aparelho.
 */
export function WhatsappButton({ href }: { href: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="group mt-6 inline-flex items-center gap-3 rounded-full bg-[#ecdccb] py-2 pr-2 pl-5 text-sm font-semibold text-brand transition hover:bg-white"
    >
      Conversar no WhatsApp
      <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-brand text-accent">
        <ArrowUpRight
          className="size-4 transition-transform duration-300 ease-out group-hover:rotate-45 group-focus-visible:rotate-45"
          aria-hidden
        />
      </span>
    </a>
  );
}
