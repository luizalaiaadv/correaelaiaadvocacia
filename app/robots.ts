import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/blog/utils';

/** Blog liberado para buscadores; painel e APIs privadas, fora. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: '*', allow: '/', disallow: ['/dash-ads', '/dashboard', '/api/'] }],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
