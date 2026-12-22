'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  BadgeInfo,
  ChartColumn,
  Compass,
  Eye,
  Heart,
  Instagram,
  MapPin,
  MessageCircle,
  MessagesSquare,
  Newspaper,
  Share2,
  Smartphone,
  Timer,
  Users,
} from 'lucide-react';
import type { BlogAnalytics } from '@/lib/ga4';
import { type DateRange, type PeriodId } from '../dashboard/lead-utils';
import { useClientNow } from '../dashboard/use-client-now';
import { formatCompact, formatInt, formatPercent } from './ads-utils';
import { BLOG_ACCENT } from './config';
import { DailyChart, METRIC_ACCENTS, Panel, PeriodFilter, StatCard, type Kpi } from './panel-ui';

const formatDuration = (seconds: number) => {
  const total = Math.round(seconds);
  return total < 60 ? `${total}s` : `${Math.floor(total / 60)}min ${String(total % 60).padStart(2, '0')}s`;
};

/** Metricas do Google Analytics 4 na aba Blog, com o mesmo filtro de datas dos anuncios. */
export default function BlogAnalyticsSection({
  reloadNonce,
  onLoadingChange,
}: {
  reloadNonce: number;
  onLoadingChange: (loading: boolean) => void;
}) {
  const router = useRouter();
  const now = useClientNow();
  // "Todo o periodo" (90 dias ate hoje): os demais terminam ontem e o blog e novo.
  const [period, setPeriod] = useState<PeriodId>('all');
  const [custom, setCustom] = useState<DateRange | null>(null);
  const [data, setData] = useState<BlogAnalytics | null>(null);
  const [problem, setProblem] = useState<'config' | 'error' | null>(null);
  const [loading, setLoading] = useState(true);

  // So o clique em Atualizar pede dados novos; trocar de periodo usa o cache.
  const lastNonce = useRef(reloadNonce);

  const load = useCallback(
    async (signal: AbortSignal, fresh: boolean) => {
      setLoading(true);
      onLoadingChange(true);
      try {
        const qs = new URLSearchParams({ period, ...(custom ?? {}) });
        if (fresh) qs.set('fresh', '1');
        const res = await fetch(`/api/blog/analytics?${qs}`, { cache: 'no-store', signal });
        if (res.status === 401) {
          router.replace('/dash-ads/login?volta=blog');
          return;
        }
        const json = await res.json();
        if (signal.aborted) return;
        if (res.ok) setData(json as BlogAnalytics);
        setProblem(res.ok ? null : json.code === 'config_missing' ? 'config' : 'error');
      } catch {
        if (!signal.aborted) setProblem('error');
      } finally {
        // Trocar de periodo cancela a busca anterior; quem encerra e a mais nova.
        if (!signal.aborted) {
          setLoading(false);
          onLoadingChange(false);
        }
      }
    },
    [period, custom, router, onLoadingChange],
  );

  useEffect(() => {
    const controller = new AbortController();
    const fresh = lastNonce.current !== reloadNonce;
    lastNonce.current = reloadNonce;
    void load(controller.signal, fresh);
    return () => controller.abort();
  }, [load, reloadNonce]);

  if (problem === 'config') {
    return (
      <p className="glass-panel flex items-start gap-3 p-5 text-sm leading-relaxed text-white/80">
        <BadgeInfo className="mt-0.5 size-4 shrink-0" aria-hidden />
        As métricas de visitas aparecem aqui quando o Google Analytics for ligado ao painel.
      </p>
    );
  }

  const t = data?.totals;
  const e = data?.events;
  const kpis: Kpi[] = [
    {
      label: 'Leitores',
      value: t ? formatInt(t.users) : null,
      caption: t ? `${formatInt(t.newUsers)} pela primeira vez` : undefined,
      hint: 'Quantas pessoas diferentes visitaram o blog.',
      icon: <Users className="size-4" aria-hidden />,
      accent: METRIC_ACCENTS.amber,
    },
    {
      label: 'Páginas vistas',
      value: t ? formatInt(t.views) : null,
      caption: t ? `em ${formatInt(t.sessions)} ${t.sessions === 1 ? 'visita' : 'visitas'}` : undefined,
      hint: 'Quantas páginas do blog foram abertas.',
      icon: <Eye className="size-4" aria-hidden />,
      accent: METRIC_ACCENTS.sky,
    },
    {
      label: 'Tempo de leitura',
      value: t ? formatDuration(t.secondsPerUser) : null,
      hint: 'Quanto tempo, em média, cada pessoa passou lendo.',
      icon: <Timer className="size-4" aria-hidden />,
      accent: METRIC_ACCENTS.rose,
    },
    {
      label: 'Engajados',
      value: t ? formatPercent(t.engagementRate) : null,
      hint: 'De cada 100 visitas, quantas ficaram 10 segundos ou mais ou abriram outra página.',
      icon: <Heart className="size-4" aria-hidden />,
      accent: METRIC_ACCENTS.emerald,
    },
    {
      label: 'Cliques no WhatsApp',
      value: e ? formatInt(e.whatsapp) : null,
      hint: 'Quantas vezes clicaram para falar com o escritório.',
      icon: <MessageCircle className="size-4" aria-hidden />,
      accent: METRIC_ACCENTS.teal,
    },
    {
      label: 'Leads do chat',
      value: e ? formatInt(e.leads) : null,
      hint: 'Quantas conversas do chat chegaram até o fim.',
      icon: <MessagesSquare className="size-4" aria-hidden />,
      accent: METRIC_ACCENTS.blue,
    },
    {
      label: 'Envios',
      value: e ? formatInt(e.shares) : null,
      hint: 'Quantas vezes um artigo foi compartilhado.',
      icon: <Share2 className="size-4" aria-hidden />,
      accent: METRIC_ACCENTS.pink,
    },
    {
      label: 'Cliques no Instagram',
      value: e ? formatInt(e.instagram) : null,
      hint: 'Quantas vezes abriram o perfil do escritório pelo blog.',
      icon: <Instagram className="size-4" aria-hidden />,
      accent: METRIC_ACCENTS.orange,
    },
  ];

  return (
    <div>
      <PeriodFilter period={period} custom={custom} now={now} onPeriod={setPeriod} onCustom={setCustom} />

      {problem === 'error' ? (
        <p role="alert" className="glass-panel p-5 text-sm text-white/80">
          O Google Analytics não respondeu. Clique em Atualizar para tentar de novo.
        </p>
      ) : (
        <>
          <section aria-label="Resumo do blog" className="mb-5 grid grid-cols-2 gap-4 lg:grid-cols-4">
            {kpis.map((kpi) => (
              <StatCard key={kpi.label} {...kpi} loading={loading} />
            ))}
          </section>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <Panel title="Visualizações / dia" subtitle="Google Analytics" accent={BLOG_ACCENT} icon={<ChartColumn className="size-4" aria-hidden />}>
              <DailyChart
                series={(data?.series ?? []).map(({ key, views }) => ({ key, value: views }))}
                accent={BLOG_ACCENT}
                loading={loading}
                format={(value) => `${formatInt(value)} ${value === 1 ? 'visualização' : 'visualizações'}`}
                formatShort={formatCompact}
                emptyText="Sem visitas no período."
              />
            </Panel>
            <Panel title="Artigos mais lidos" subtitle="Por visualizações" accent={BLOG_ACCENT} icon={<Newspaper className="size-4" aria-hidden />}>
              <RankList
                loading={loading}
                items={(data?.pages ?? []).map((p) => ({
                  key: p.path,
                  name: p.title,
                  value: p.views,
                  detail: `${formatInt(p.users)} ${p.users === 1 ? 'leitor' : 'leitores'} · ${formatDuration(p.secondsPerUser)} de leitura`,
                }))}
              />
            </Panel>
            <Panel title="De onde vieram" subtitle="Visitas por origem" accent={BLOG_ACCENT} icon={<Compass className="size-4" aria-hidden />}>
              <RankList loading={loading} items={(data?.sources ?? []).map((s) => ({ key: s.name, name: s.name, value: s.sessions }))} />
            </Panel>
            <Panel title="Cidade e aparelho" subtitle="Por leitores" accent={BLOG_ACCENT} icon={<MapPin className="size-4" aria-hidden />}>
              <RankList loading={loading} items={(data?.cities ?? []).map((c) => ({ key: c.name, name: c.name, value: c.users }))} />
              {!loading && Boolean(data?.devices.length) && (
                <p className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-white/10 pt-3 text-sm text-white/70">
                  <Smartphone className="size-4" aria-hidden />
                  {data?.devices.map((d) => (
                    <span key={d.name}>
                      {d.name}: <span className="text-accent tabular-nums">{formatInt(d.users)}</span>
                    </span>
                  ))}
                </p>
              )}
            </Panel>
          </div>
        </>
      )}
    </div>
  );
}

function RankList({
  items,
  loading,
}: {
  items: { key: string; name: string; value: number; detail?: string }[];
  loading: boolean;
}) {
  if (loading) return <div className="h-40 animate-pulse rounded-lg bg-white/5" />;
  if (items.length === 0) return <p className="py-12 text-center text-sm text-white/60">Sem visitas no período.</p>;
  const max = Math.max(1, ...items.map((item) => item.value));
  return (
    <ul className="space-y-3">
      {items.map((item) => (
        <li key={item.key} className="text-sm">
          <div className="flex items-baseline justify-between gap-3">
            <span className="min-w-0 break-words">{item.name}</span>
            <span className="shrink-0 text-accent tabular-nums">{formatInt(item.value)}</span>
          </div>
          <div aria-hidden className="mt-1.5 h-1 rounded-full bg-white/10">
            <div className="h-full rounded-full bg-secondary" style={{ width: `${(item.value / max) * 100}%` }} />
          </div>
          {item.detail && <p className="mt-1 text-xs text-white/60">{item.detail}</p>}
        </li>
      ))}
    </ul>
  );
}
