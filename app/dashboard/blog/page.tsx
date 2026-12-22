import type { Metadata } from 'next';
import AdsDashboard from '@/app/_ads/ads-dashboard';

export const metadata: Metadata = {
  title: 'Participação no blog | Correa & Laia Advocacia',
  robots: { index: false, follow: false },
};

/** Endereco do botao do aviso no Telegram: o mesmo painel, ja na aba Blog. */
export default function BlogFeedbackPage() {
  return <AdsDashboard initialTab="blog" />;
}
