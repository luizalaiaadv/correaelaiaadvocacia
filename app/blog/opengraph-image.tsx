import { Scale } from 'lucide-react';
import { OG_SIZE, renderOgImage } from './_components/og-image';

export const alt = 'Blog Correa & Laia Advocacia: seus direitos, sem juridiquês';
export const size = OG_SIZE;
export const contentType = 'image/png';

export default function Image() {
  return renderOgImage({
    title: 'Seus direitos, sem juridiquês.',
    label: 'Blog',
    footer: 'correaelaiaadvocacia.com',
    tone: ['#a86b52', '#5e3322'],
    icon: Scale,
  });
}
