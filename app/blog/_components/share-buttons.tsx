import { CopyLinkButton } from './copy-link-button';
import { FacebookIcon, LinkedInIcon, WhatsAppIcon, XIcon } from './brand-icons';

const BUTTON =
  'flex size-11 items-center justify-center rounded-full bg-white text-brand ring-1 ring-brand/10 transition hover:bg-brand hover:text-accent';

/**
 * Links simples de compartilhamento: nenhum script das redes e carregado, entao
 * o leitor nao e rastreado so por abrir o artigo.
 */
export function ShareButtons({ title, url }: { title: string; url: string }) {
  const u = encodeURIComponent(url);
  const t = encodeURIComponent(title);
  const networks = [
    { name: 'WhatsApp', href: `https://wa.me/?text=${encodeURIComponent(`${title}\n${url}`)}`, Icon: WhatsAppIcon },
    { name: 'Facebook', href: `https://www.facebook.com/sharer/sharer.php?u=${u}`, Icon: FacebookIcon },
    { name: 'LinkedIn', href: `https://www.linkedin.com/sharing/share-offsite/?url=${u}`, Icon: LinkedInIcon },
    { name: 'X', href: `https://x.com/intent/post?text=${t}&url=${u}`, Icon: XIcon },
  ];

  return (
    <div role="group" aria-label="Compartilhar artigo" className="flex flex-wrap items-center gap-2">
      {networks.map(({ name, href, Icon }) => (
        <a
          key={name}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Compartilhar no ${name}`}
          title={`Compartilhar no ${name}`}
          className={BUTTON}
        >
          <Icon className="size-[18px]" />
        </a>
      ))}
      <CopyLinkButton url={url} className={BUTTON} />
    </div>
  );
}
