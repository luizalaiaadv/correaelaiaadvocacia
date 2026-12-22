'use client';

/** Pecas visuais comuns as abas do painel (Google, Meta e Blog). */
import { useState } from 'react';
import { CalendarRange } from 'lucide-react';
import { cn } from '@/lib/utils';
import { PERIODS, dayKey, rangeLabel, type DateRange, type PeriodId } from '../dashboard/lead-utils';
import { useScrollFade } from '../dashboard/use-scroll-fade';
import { adsPeriodRangeLabel, formatShortDate } from './ads-utils';
import type { PlatformAccent } from './config';

type Accent = PlatformAccent;

/**
 * Escolha de intervalo de datas, como nos gerenciadores de anuncio. Usa
 * `input[type=date]` nativo: ja abre o calendario do sistema (inclusive no
 * celular), respeita o idioma do aparelho e nao adiciona dependencia nenhuma.
 */
function DateRangePicker({
  value,
  maxDate,
  onApply,
  onClear,
}: {
  value: DateRange | null;
  /** Nao deixa escolher datas no futuro. */
  maxDate: string;
  onApply: (range: DateRange) => void;
  onClear: () => void;
}) {
  const [since, setSince] = useState(value?.since ?? '');
  const [until, setUntil] = useState(value?.until ?? '');
  const ready = Boolean(since && until);

  return (
    <form
      className="glass-panel mt-2 flex flex-wrap items-end gap-3 rounded-xl p-3"
      onSubmit={(event) => {
        event.preventDefault();
        if (ready) onApply({ since, until });
      }}
    >
      <label className="flex flex-col gap-1 text-[11px] tracking-wide text-white/45 uppercase">
        De
        <input
          type="date"
          value={since}
          max={until || maxDate}
          onChange={(event) => setSince(event.target.value)}
          className="rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-sm text-white scheme-dark"
        />
      </label>
      <label className="flex flex-col gap-1 text-[11px] tracking-wide text-white/45 uppercase">
        Ate
        <input
          type="date"
          value={until}
          min={since || undefined}
          max={maxDate}
          onChange={(event) => setUntil(event.target.value)}
          className="rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-sm text-white scheme-dark"
        />
      </label>

      <button
        type="submit"
        disabled={!ready}
        className="rounded-lg bg-accent px-4 py-2 text-sm font-medium text-[#0f1020] transition disabled:cursor-not-allowed disabled:opacity-40"
      >
        Aplicar
      </button>
      {value && (
        <button
          type="button"
          onClick={onClear}
          className="rounded-lg border border-white/15 px-4 py-2 text-sm text-white/60 transition hover:text-white"
        >
          Limpar
        </button>
      )}
    </form>
  );
}

/** Cor de um card: chip do icone, brilho, fio no topo e barra lateral. */
export type CardAccent = { chip: string; glow: string; rule: string; edge: string };

/** Um card de metrica. `hint` explica a metrica em linguagem de cliente. */
export type Kpi = {
  label: string;
  value: string | null;
  caption?: string;
  hint?: string;
  icon: React.ReactNode;
  accent: CardAccent;
};

/**
 * Uma cor por metrica, para diferenciar os cards de relance (antes ficava tudo
 * azul no Meta / tudo verde no Google). Paleta categorica alternando quente/frio
 * para vizinhos contrastarem; a identidade da plataforma fica no badge e nas
 * barras do grafico. Sem roxo.
 */
export const METRIC_ACCENTS: Record<string, CardAccent> = {
  amber: { chip: 'bg-amber-400/30 text-amber-200', glow: 'bg-amber-400/35', rule: 'via-amber-300/90', edge: 'bg-amber-400' },
  sky: { chip: 'bg-sky-400/30 text-sky-200', glow: 'bg-sky-400/35', rule: 'via-sky-300/90', edge: 'bg-sky-400' },
  rose: { chip: 'bg-rose-500/30 text-rose-200', glow: 'bg-rose-500/35', rule: 'via-rose-400/90', edge: 'bg-rose-400' },
  emerald: { chip: 'bg-emerald-500/30 text-emerald-200', glow: 'bg-emerald-500/35', rule: 'via-emerald-400/90', edge: 'bg-emerald-400' },
  orange: { chip: 'bg-orange-400/30 text-orange-200', glow: 'bg-orange-400/35', rule: 'via-orange-300/90', edge: 'bg-orange-400' },
  blue: { chip: 'bg-blue-500/30 text-blue-200', glow: 'bg-blue-500/35', rule: 'via-blue-400/90', edge: 'bg-blue-400' },
  pink: { chip: 'bg-pink-500/30 text-pink-200', glow: 'bg-pink-500/35', rule: 'via-pink-400/90', edge: 'bg-pink-400' },
  teal: { chip: 'bg-teal-400/30 text-teal-200', glow: 'bg-teal-400/35', rule: 'via-teal-300/90', edge: 'bg-teal-400' },
};

function AccentDecor({ accent }: { accent: CardAccent }) {
  return (
    <>
      <div
        aria-hidden
        className={cn(
          'pointer-events-none absolute -top-16 -right-10 size-48 rounded-full blur-3xl',
          accent.glow,
        )}
      />
      <div
        aria-hidden
        className={cn(
          'pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent to-transparent',
          accent.rule,
        )}
      />
      <div
        aria-hidden
        className={cn(
          'pointer-events-none absolute top-4 bottom-4 left-0 w-1 rounded-r-full opacity-80',
          accent.edge,
        )}
      />
    </>
  );
}

export function StatCard({
  label,
  value,
  caption,
  hint,
  icon,
  accent,
  loading,
}: {
  label: string;
  value: string | null;
  caption?: string;
  /** Explicacao em linguagem simples, para a cliente entender a metrica. */
  hint?: string;
  icon: React.ReactNode;
  accent: CardAccent;
  loading: boolean;
}) {
  return (
    <article className="glass-panel relative overflow-hidden p-5">
      <AccentDecor accent={accent} />
      <div className="relative">
        <div className="mb-4 flex items-start justify-between gap-2">
          <h2 className="min-w-0 text-[11px] font-semibold tracking-wide break-words text-white/45 uppercase sm:tracking-[0.15em]">
            {label}
          </h2>
          <span
            className={cn(
              'flex size-8 shrink-0 items-center justify-center rounded-full',
              accent.chip,
            )}
          >
            {icon}
          </span>
        </div>
        {value === null || loading ? (
          <div className="h-8 w-24 animate-pulse rounded bg-white/10" />
        ) : (
          <>
            <p className="font-display text-2xl leading-none text-accent sm:text-3xl">
              {value}
            </p>
            {caption && (
              <p className="mt-1.5 text-[11px] tracking-wide text-white/40 uppercase">
                {caption}
              </p>
            )}
          </>
        )}
        {/* Explicacao da metrica: fica sempre visivel (nao e tooltip) para a
            cliente entender sem precisar passar o mouse — funciona no celular. */}
        {hint && (
          <p className="mt-3 border-t border-white/10 pt-2 text-[11px] leading-snug text-white/45">
            {hint}
          </p>
        )}
      </div>
    </article>
  );
}

export function Panel({
  title,
  subtitle,
  accent,
  icon,
  children,
}: {
  title: string;
  subtitle: string;
  accent: Accent;
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section className="glass-panel relative overflow-hidden p-5">
      <AccentDecor accent={accent} />
      <div className="relative">
        <div className="mb-4 flex items-start justify-between gap-3">
          <div>
            <h2 className="font-display text-lg text-accent">{title}</h2>
            <p className="mt-0.5 text-[11px] tracking-wide text-white/40 uppercase">
              {subtitle}
            </p>
          </div>
          <span
            className={cn(
              'flex size-8 shrink-0 items-center justify-center rounded-full',
              accent.chip,
            )}
          >
            {icon}
          </span>
        </div>
        {children}
      </div>
    </section>
  );
}

/** Barras por dia. Serve para dinheiro (anuncios) e para contagem (visitas do blog). */
export function DailyChart({
  series,
  accent,
  loading,
  format,
  formatShort,
  emptyText,
}: {
  series: { key: string; value: number }[];
  accent: Accent;
  loading: boolean;
  format: (value: number) => string;
  /** Rotulo curto em cima da barra. */
  formatShort: (value: number) => string;
  emptyText: string;
}) {
  if (loading) return <div className="h-40 animate-pulse rounded-lg bg-white/5" />;
  if (series.length === 0) return <p className="py-12 text-center text-sm text-white/40">{emptyText}</p>;

  const max = Math.max(1, ...series.map((p) => p.value));
  const compact = series.length > 7;

  return (
    <div className="flex h-40 items-end gap-1 overflow-hidden sm:gap-1.5">
      {series.map((point) => (
        <div key={point.key} className="group flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1.5">
          <span className="text-[9px] font-medium whitespace-nowrap text-white/45">{formatShort(point.value)}</span>
          {/* A barra mede o espaco que sobra dos rotulos; medindo o total, as altas ficavam iguais. */}
          <div className="flex min-h-0 w-full flex-1 items-end">
            <div
              className={cn('w-full rounded-t transition-all', accent.bar, accent.barHover)}
              style={{ height: `${Math.max(2, (point.value / max) * 100)}%` }}
              title={`${formatShortDate(point.key)}: ${format(point.value)}`}
            />
          </div>
          <span className="max-w-full truncate text-[9px] text-white/30">
            {compact ? point.key.slice(8) : formatShortDate(point.key)}
          </span>
        </div>
      ))}
    </div>
  );
}

/** Barra de periodos + intervalo personalizado, igual em todas as abas do painel. */
export function PeriodFilter({
  period,
  custom,
  now,
  onPeriod,
  onCustom,
}: {
  period: PeriodId;
  custom: DateRange | null;
  /** null ate o relogio do cliente chegar (a pagina e pre-renderizada). */
  now: number | null;
  onPeriod: (period: PeriodId) => void;
  onCustom: (range: DateRange | null) => void;
}) {
  const [showPicker, setShowPicker] = useState(false);
  const periodScroller = useScrollFade<HTMLDivElement>();

  return (
    <div className="mb-5">
      <div className="glass-panel rounded-xl p-1">
        <div
          ref={periodScroller}
          role="tablist"
          aria-label="Filtro de periodo"
          className="scroll-fade-x no-scrollbar flex gap-1 overflow-x-auto"
        >
          {PERIODS.map((item) => (
            <button
              key={item.id}
              role="tab"
              aria-selected={!custom && period === item.id}
              onClick={() => {
                onCustom(null);
                setShowPicker(false);
                onPeriod(item.id);
              }}
              className={cn(
                'shrink-0 rounded-lg px-4 py-2 text-center transition',
                !custom && period === item.id
                  ? 'bg-accent text-[#0f1020]'
                  : 'text-white/55 hover:text-white',
              )}
            >
              <span className="block text-xs font-semibold tracking-wide uppercase">
                {item.label}
              </span>
              <span className="block text-[10px] opacity-70">
                {/* Espaco fixo ate o relogio do cliente chegar: evita pulo de layout. */}
                {now === null ? ' ' : adsPeriodRangeLabel(item.id, now)}
              </span>
            </button>
          ))}

          {/* Intervalo personalizado, como nos gerenciadores de anuncio. */}
          <button
            type="button"
            role="tab"
            aria-selected={Boolean(custom)}
            onClick={() => setShowPicker((open) => !open)}
            className={cn(
              'flex shrink-0 items-center gap-1.5 rounded-lg px-4 py-2 text-center transition',
              custom ? 'bg-accent text-[#0f1020]' : 'text-white/55 hover:text-white',
            )}
          >
            <CalendarRange className="size-3.5" aria-hidden />
            <span>
              <span className="block text-xs font-semibold tracking-wide uppercase">
                Personalizado
              </span>
              <span className="block text-[10px] opacity-70">
                {custom ? rangeLabel(custom) : 'escolher datas'}
              </span>
            </span>
          </button>
        </div>
      </div>

      {showPicker && (
        <DateRangePicker
          value={custom}
          maxDate={dayKey(new Date(now ?? Date.now()))}
          onApply={(next) => {
            onCustom(next);
            setShowPicker(false);
          }}
          onClear={() => {
            onCustom(null);
            setShowPicker(false);
          }}
        />
      )}
    </div>
  );
}
