import { Scale } from 'lucide-react';
import { notFound } from 'next/navigation';
import { AUTHORS } from '@/lib/blog/authors';
import { POSTS } from '@/lib/blog/posts';
import type { AuthorId } from '@/lib/blog/types';
import { getPost } from '@/lib/blog/utils';
import { OG_SIZE, renderOgImage } from '../_components/og-image';
import { ICONS } from '../_components/post-cover';

export const alt = 'Artigo do blog Correa & Laia Advocacia';
export const size = OG_SIZE;
export const contentType = 'image/png';

// Uma imagem por artigo, gerada no build (artigo novo ganha a sua sozinho).
export const dynamicParams = false;
export function generateStaticParams() {
  return POSTS.map((post) => ({ slug: post.slug }));
}

const TONES: Record<AuthorId, [string, string]> = {
  'luiza-laia': ['#a86b52', '#5e3322'],
  'luiza-correa': ['#6f5140', '#35241a'],
};

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const post = getPost((await params).slug);
  if (!post) notFound();
  const author = AUTHORS[post.author];

  return renderOgImage({
    title: post.title,
    label: author.area,
    footer: `Por ${author.name}`,
    tone: TONES[post.author],
    icon: ICONS[post.slug] ?? Scale,
  });
}
