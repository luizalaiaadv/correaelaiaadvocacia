import type { MetadataRoute } from 'next';
import { POSTS } from '@/lib/blog/posts';
import { SITE_URL } from '@/lib/blog/utils';

/** So conteudo publico entra aqui; o painel (/dash-ads) fica de fora. */
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: `${SITE_URL}/blog`, changeFrequency: 'weekly', priority: 0.8 },
    ...POSTS.map((post) => ({
      url: `${SITE_URL}/blog/${post.slug}`,
      lastModified: post.date,
      changeFrequency: 'monthly' as const,
      priority: 0.7,
    })),
  ];
}
