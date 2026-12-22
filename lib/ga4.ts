/**
 * Metricas do blog no Google Analytics 4 (Data API). So no servidor, so leitura.
 * Usa uma conta de servico com acesso de Leitor na propriedade; o acesso do Google
 * Ads nao serve, porque foi autorizado apenas para anuncios.
 * Configuracao em docs/GA4-PAINEL.md.
 */
import { createSign } from 'node:crypto';
import { resolveAdsRange, type DateRange, type PeriodId } from '@/app/dashboard/lead-utils';
import { POSTS } from '@/lib/blog/posts';
import { panelCache } from '@/lib/panel-cache';

export class Ga4ConfigError extends Error {}

export type BlogAnalytics = {
  totals: {
    users: number;
    newUsers: number;
    views: number;
    sessions: number;
    engagementRate: number;
    secondsPerUser: number;
  };
  events: { whatsapp: number; leads: number; shares: number; instagram: number };
  series: { key: string; views: number }[];
  pages: { path: string; title: string; views: number; users: number; secondsPerUser: number }[];
  sources: { name: string; sessions: number }[];
  devices: { name: string; users: number }[];
  cities: { name: string; users: number }[];
};

const CACHE_SECONDS = 600;
let token: { value: string; expiresAt: number } | null = null;

function readConfig() {
  const propertyId = process.env.GA4_PROPERTY_ID?.trim();
  const encoded = process.env.GA4_CREDENTIALS?.trim();
  if (!propertyId || !encoded) throw new Ga4ConfigError('GA4_PROPERTY_ID ou GA4_CREDENTIALS ausente.');
  try {
    // JSON da conta de servico em base64: cabe numa linha so, sem quebrar na Vercel.
    const json = JSON.parse(Buffer.from(encoded, 'base64').toString('utf8'));
    if (!json.client_email || !json.private_key) throw new Error();
    return { propertyId, email: json.client_email as string, privateKey: json.private_key as string };
  } catch {
    throw new Ga4ConfigError('GA4_CREDENTIALS invalida.');
  }
}

async function accessToken(email: string, privateKey: string): Promise<string> {
  if (token && token.expiresAt > Date.now() + 60_000) return token.value;
  const now = Math.floor(Date.now() / 1000);
  const encode = (value: object) => Buffer.from(JSON.stringify(value)).toString('base64url');
  const unsigned = `${encode({ alg: 'RS256', typ: 'JWT' })}.${encode({
    iss: email,
    scope: 'https://www.googleapis.com/auth/analytics.readonly',
    aud: 'https://oauth2.googleapis.com/token',
    iat: now,
    exp: now + 3600,
  })}`;
  const signature = createSign('RSA-SHA256').update(unsigned).sign(privateKey, 'base64url');
  const res = await fetch(process.env.GA4_TOKEN_URL ?? 'https://oauth2.googleapis.com/token', {
    method: 'POST',
    body: new URLSearchParams({
      grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
      assertion: `${unsigned}.${signature}`,
    }),
    cache: 'no-store',
    signal: AbortSignal.timeout(8000),
  });
  const json = (await res.json().catch(() => ({}))) as { access_token?: string; expires_in?: number; error?: string };
  if (!res.ok || !json.access_token) throw new Error(`Google recusou a conta de servico: ${json.error ?? res.status}`);
  token = { value: json.access_token, expiresAt: Date.now() + (json.expires_in ?? 3600) * 1000 };
  return token.value;
}

type Row = { dimensionValues?: { value: string }[]; metricValues?: { value: string }[] };
const names = (list: string[]) => list.map((name) => ({ name }));
const dim = (row: Row, i = 0) => row.dimensionValues?.[i]?.value ?? '';
const num = (row: Row | undefined, i = 0) => Number(row?.metricValues?.[i]?.value ?? 0) || 0;

/** Nomes de origem do Google em portugues claro. */
const CHANNELS: Record<string, string> = {
  'Organic Search': 'Busca do Google e outros',
  'Paid Search': 'Anúncio na busca',
  'Organic Social': 'Redes sociais',
  'Paid Social': 'Anúncio em rede social',
  Direct: 'Direto (digitou ou abriu o link)',
  Referral: 'Link em outro site',
  Email: 'E-mail',
  'Cross-network': 'Anúncio (várias redes)',
  Display: 'Anúncio em banner',
  Unassigned: 'Não identificada',
};
const DEVICES: Record<string, string> = { mobile: 'Celular', desktop: 'Computador', tablet: 'Tablet' };
const known = (value: string) => (value && value !== '(not set)' ? value : 'Não identificada');

function titleOf(path: string): string {
  if (path === '/blog' || path === '/blog/') return 'Página inicial do blog';
  const slug = path.replace(/^\/blog\//, '').replace(/\/$/, '');
  return POSTS.find((post) => post.slug === slug)?.title ?? path;
}

export function fetchBlogAnalytics(period: PeriodId, custom?: DateRange): Promise<BlogAnalytics> {
  return loadBlogAnalytics(resolveAdsRange(period, custom));
}

const loadBlogAnalytics = panelCache('ga4-blog', CACHE_SECONDS, async ({ since, until }: DateRange): Promise<BlogAnalytics> => {
  const { propertyId, email, privateKey } = readConfig();

  const dateRanges = [{ startDate: since, endDate: until }];
  // So o blog publico: fora o painel e as demais paginas do site.
  const onBlog = { filter: { fieldName: 'pagePath', stringFilter: { matchType: 'BEGINS_WITH', value: '/blog' } } };
  const report = (dimensions: string[], metrics: string[], extra: object = {}) => ({
    dateRanges,
    dimensions: names(dimensions),
    metrics: names(metrics),
    dimensionFilter: onBlog,
    ...extra,
  });
  const top = (metricName: string, limit: number) => ({ orderBys: [{ metric: { metricName }, desc: true }], limit });
  const interactions = ['contato_whatsapp', 'generate_lead', 'share', 'clique_instagram'];

  const bearer = await accessToken(email, privateKey);
  const run = async (requests: object[]): Promise<Row[][]> => {
    const base = process.env.GA4_API_URL ?? 'https://analyticsdata.googleapis.com';
    const res = await fetch(`${base}/v1beta/properties/${propertyId}:batchRunReports`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${bearer}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ requests }),
      cache: 'no-store',
      signal: AbortSignal.timeout(12_000),
    });
    const json = (await res.json().catch(() => ({}))) as {
      reports?: { rows?: Row[] }[];
      error?: { status?: string; message?: string };
    };
    if (!res.ok) throw new Error(`GA4 ${res.status}: ${json.error?.status ?? ''} ${json.error?.message ?? ''}`.slice(0, 300));
    return requests.map((_, i) => json.reports?.[i]?.rows ?? []);
  };

  // A API aceita ate 5 relatorios por chamada.
  const [[totals, daily, pages, sources, events], [devices, cities]] = await Promise.all([
    run([
      report([], ['activeUsers', 'newUsers', 'screenPageViews', 'sessions', 'engagementRate', 'userEngagementDuration']),
      report(['date'], ['screenPageViews'], { orderBys: [{ dimension: { dimensionName: 'date' } }] }),
      report(['pagePath'], ['screenPageViews', 'activeUsers', 'userEngagementDuration'], top('screenPageViews', 10)),
      report(['sessionDefaultChannelGroup'], ['sessions'], top('sessions', 6)),
      report(['eventName'], ['eventCount'], {
        dimensionFilter: {
          andGroup: {
            expressions: [onBlog, { filter: { fieldName: 'eventName', inListFilter: { values: interactions } } }],
          },
        },
      }),
    ]),
    run([
      report(['deviceCategory'], ['activeUsers'], top('activeUsers', 4)),
      report(['city'], ['activeUsers'], top('activeUsers', 6)),
    ]),
  ]);

  const perUser = (seconds: number, users: number) => (users > 0 ? seconds / users : 0);
  const count = (name: string) => num(events.find((row) => dim(row) === name));
  return {
    totals: {
      users: num(totals[0], 0),
      newUsers: num(totals[0], 1),
      views: num(totals[0], 2),
      sessions: num(totals[0], 3),
      engagementRate: num(totals[0], 4),
      secondsPerUser: perUser(num(totals[0], 5), num(totals[0], 0)),
    },
    events: {
      whatsapp: count('contato_whatsapp'),
      leads: count('generate_lead'),
      shares: count('share'),
      instagram: count('clique_instagram'),
    },
    series: daily.map((row) => ({
      key: dim(row).replace(/^(\d{4})(\d{2})(\d{2})$/, '$1-$2-$3'),
      views: num(row),
    })),
    pages: pages.map((row) => ({
      path: dim(row),
      title: titleOf(dim(row)),
      views: num(row, 0),
      users: num(row, 1),
      secondsPerUser: perUser(num(row, 2), num(row, 1)),
    })),
    sources: sources.map((row) => ({ name: CHANNELS[dim(row)] ?? known(dim(row)), sessions: num(row) })),
    devices: devices.map((row) => ({ name: DEVICES[dim(row)] ?? known(dim(row)), users: num(row) })),
    cities: cities.map((row) => ({ name: known(dim(row)), users: num(row) })),
  };
});
