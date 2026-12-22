import Link from 'next/link';
import { ArrowUpRight, Clock } from 'lucide-react';
import { AUTHORS } from '@/lib/blog/authors';
import type { Post } from '@/lib/blog/types';
import { formatDate, formatDateShort, readingMinutes } from '@/lib/blog/utils';
import { PostCover } from './post-cover';

/** Selo da editoria (pilula), usado nos cards e no topo do artigo. */
export function AreaPill({ post }: { post: Post }) {
  return (
    <span className="inline-flex rounded-full bg-[#ecdccb] px-3 py-1 text-xs font-semibold text-brand">
      {AUTHORS[post.author].area}
    </span>
  );
}

export function PostMeta({ post, className = '', compact = false }: { post: Post; className?: string; compact?: boolean }) {
  return (
    <p className={`flex items-center gap-3 text-[13px] whitespace-nowrap text-brand/55 ${className}`}>
      <time dateTime={post.date}>{compact ? formatDateShort(post.date) : formatDate(post.date)}</time>
      <span className="inline-flex items-center gap-1">
        <Clock className="size-3.5" aria-hidden />
        {readingMinutes(post)} min{compact ? '' : ' de leitura'}
      </span>
    </p>
  );
}

/** Card da grade: capa, editoria, titulo, resumo e data. */
export function PostCard({ post }: { post: Post }) {
  return (
    <Link
      href={`/blog/${post.slug}`}
      className="group flex h-full flex-col rounded-[28px] bg-white p-3 shadow-[0_1px_2px_rgba(100,72,54,0.06)] ring-1 ring-brand/[0.06] transition hover:-translate-y-0.5 hover:shadow-[0_18px_40px_-18px_rgba(100,72,54,0.35)]"
    >
      <PostCover post={post} className="aspect-[16/10]" />
      <div className="flex flex-1 flex-col px-3 pt-5 pb-3">
        <p className="text-[13px] font-medium text-secondary">{AUTHORS[post.author].area}</p>
        <h3 className="mt-2 font-sans text-xl leading-snug font-semibold tracking-tight text-brand transition group-hover:text-primary">
          {post.title}
        </h3>
        <p className="mt-3 line-clamp-2 text-[15px] leading-relaxed text-brand/60">{post.description}</p>
        <div className="mt-auto flex items-center justify-between pt-6">
          <PostMeta post={post} compact />
          <ArrowUpRight className="size-4 text-brand/40 transition group-hover:text-primary" aria-hidden />
        </div>
      </div>
    </Link>
  );
}

/** Artigo em destaque: capa grande a esquerda, texto a direita. */
export function FeaturedPost({ post }: { post: Post }) {
  return (
    <Link
      href={`/blog/${post.slug}`}
      className="group grid gap-6 rounded-[32px] bg-white p-3 shadow-[0_1px_2px_rgba(100,72,54,0.06)] ring-1 ring-brand/[0.06] transition hover:shadow-[0_24px_50px_-24px_rgba(100,72,54,0.35)] md:grid-cols-[1.15fr_1fr] md:items-center"
    >
      <PostCover post={post} large className="aspect-[16/10] md:aspect-[4/3]" />
      <div className="px-4 pb-5 md:px-6 md:pb-0">
        <AreaPill post={post} />
        <h2 className="mt-5 font-sans text-3xl leading-[1.12] font-semibold tracking-[-0.025em] text-brand transition group-hover:text-primary lg:text-[2.6rem]">
          {post.title}
        </h2>
        <p className="mt-4 text-base leading-relaxed text-brand/65">{post.description}</p>
        <PostMeta post={post} className="mt-8" />
      </div>
    </Link>
  );
}
