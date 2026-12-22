import { ArrowUpRight } from 'lucide-react';
import { INSTAGRAM } from '@/lib/blog/utils';
import { InstagramIcon } from './brand-icons';

export function InstagramCard() {
  return (
    <a
      href={INSTAGRAM.url}
      target="_blank"
      rel="noopener noreferrer"
      className="group mt-6 flex items-center gap-4 rounded-3xl bg-[#ecdccb] p-6 text-brand transition hover:bg-[#e6d2bd]"
    >
      <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-brand text-accent">
        <InstagramIcon className="size-6" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm text-brand/75">Siga o escritório no Instagram</span>
        <span className="block font-semibold tracking-tight break-words">@{INSTAGRAM.handle}</span>
      </span>
      <ArrowUpRight className="size-5 shrink-0 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden />
    </a>
  );
}
