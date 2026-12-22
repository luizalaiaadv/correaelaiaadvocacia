'use client';

import { useEffect, useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { AUTHOR_ORDER, AUTHORS } from '@/lib/blog/authors';
import type { AuthorId, Post } from '@/lib/blog/types';
import { FeaturedPost, PostCard } from './post-card';

type Filter = 'todos' | AuthorId;

const norm = (s: string) => s.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();

/**
 * Filtro por editoria + busca + destaque + grade. A pagina segue estatica: o
 * primeiro render e sempre "Todos" (igual ao HTML do build) e o ?editoria= do
 * link do cabecalho so e aplicado depois de montar, sem erro de hidratacao.
 */
export function BlogExplorer({ posts }: { posts: Post[] }) {
  const [filter, setFilter] = useState<Filter>('todos');
  const [query, setQuery] = useState('');

  useEffect(() => {
    const fromUrl = () => {
      const anchor = new URLSearchParams(window.location.search).get('editoria');
      const id = AUTHOR_ORDER.find((a) => AUTHORS[a].anchor === anchor);
      setFilter(id ?? 'todos');
    };
    fromUrl();
    window.addEventListener('popstate', fromUrl);
    return () => window.removeEventListener('popstate', fromUrl);
  }, []);

  const choose = (next: Filter) => {
    setFilter(next);
    const url = next === 'todos' ? '/blog' : `/blog?editoria=${AUTHORS[next].anchor}`;
    window.history.replaceState(null, '', url);
  };

  const visible = useMemo(() => {
    const q = norm(query.trim());
    return posts.filter(
      (p) =>
        (filter === 'todos' || p.author === filter) &&
        (!q || norm(`${p.title} ${p.description} ${p.tags.join(' ')}`).includes(q)),
    );
  }, [posts, filter, query]);

  const showFeatured = filter === 'todos' && !query.trim() && visible.length > 0;
  const [featured, ...rest] = visible;
  const grid = showFeatured ? rest : visible;

  const chip = (active: boolean) =>
    `rounded-full px-4 py-2 text-sm font-medium transition ${
      active ? 'bg-brand text-accent' : 'bg-white text-brand/75 ring-1 ring-brand/10 hover:ring-brand/30'
    }`;

  return (
    <>
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div role="group" aria-label="Filtrar por editoria" className="flex flex-wrap gap-2">
          <button type="button" aria-pressed={filter === 'todos'} onClick={() => choose('todos')} className={chip(filter === 'todos')}>
            Todos
          </button>
          {AUTHOR_ORDER.map((id) => (
            <button key={id} type="button" aria-pressed={filter === id} onClick={() => choose(id)} className={chip(filter === id)}>
              {AUTHORS[id].area}
            </button>
          ))}
        </div>
        <label className="relative block md:w-72">
          <span className="sr-only">Buscar artigos</span>
          <Search className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-brand/40" aria-hidden />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar artigos"
            className="w-full rounded-full bg-white py-2.5 pr-4 pl-11 text-sm text-brand ring-1 ring-brand/10 outline-none placeholder:text-brand/40 focus:ring-2 focus:ring-secondary/50"
          />
        </label>
      </div>

      {showFeatured && (
        <div className="mt-10">
          <FeaturedPost post={featured} />
        </div>
      )}

      {grid.length > 0 ? (
        <ul className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {grid.map((post) => (
            <li key={post.slug}>
              <PostCard post={post} />
            </li>
          ))}
        </ul>
      ) : (
        !showFeatured && (
          <p className="mt-16 rounded-3xl bg-white px-6 py-12 text-center text-brand/60 ring-1 ring-brand/[0.06]">
            Nenhum artigo encontrado. Tente outra palavra.
          </p>
        )
      )}
    </>
  );
}
