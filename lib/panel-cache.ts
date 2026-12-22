import { revalidateTag, unstable_cache } from 'next/cache';

const PANEL_TAG = 'painel-metricas';

/**
 * Cache do Next.js para as metricas do painel, compartilhado entre as instancias.
 * A faixa de tempo entra na chave: passado o prazo, a busca e refeita, em vez de
 * mostrar o numero velho uma ultima vez (que e o padrao do unstable_cache).
 * A rota que usa isto nao pode ter `force-dynamic`, que desliga o cache.
 */
export function panelCache<Args extends unknown[], Result>(
  name: string,
  seconds: number,
  load: (...args: Args) => Promise<Result>,
): (...args: Args) => Promise<Result> {
  const cached = unstable_cache((_slot: number, ...args: Args) => load(...args), [name], {
    tags: [PANEL_TAG],
    revalidate: seconds,
  });
  return (...args) => cached(Math.floor(Date.now() / (seconds * 1000)), ...args);
}

/** Botao Atualizar do painel (`fresh=1`): descarta o que estava guardado. */
export function refreshPanelIfAsked(params: URLSearchParams): void {
  if (params.get('fresh') === '1') revalidateTag(PANEL_TAG, { expire: 0 });
}
