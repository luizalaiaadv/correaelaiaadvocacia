import { NextResponse } from 'next/server';
import { PERIODS, isDateKey, type DateRange, type PeriodId } from '@/app/dashboard/lead-utils';
import { Ga4ConfigError, fetchBlogAnalytics } from '@/lib/ga4';
import { refreshPanelIfAsked } from '@/lib/panel-cache';

/** Metricas do blog no GA4. Exige a senha do painel (matcher em proxy.ts). */
export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const period: PeriodId = PERIODS.find((p) => p.id === params.get('period'))?.id ?? 'all';
  const since = params.get('since');
  const until = params.get('until');
  const range: DateRange | undefined = isDateKey(since) && isDateKey(until) ? { since, until } : undefined;

  refreshPanelIfAsked(params);
  try {
    return NextResponse.json(await fetchBlogAnalytics(period, range), { headers: { 'Cache-Control': 'no-store' } });
  } catch (error) {
    console.warn('[api/blog/analytics]', error instanceof Error ? error.message : error);
    return error instanceof Ga4ConfigError
      ? NextResponse.json({ error: 'GA4 nao configurado.', code: 'config_missing' }, { status: 503 })
      : NextResponse.json({ error: 'O Google Analytics nao respondeu.' }, { status: 502 });
  }
}
