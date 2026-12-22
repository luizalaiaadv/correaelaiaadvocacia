import type { Block, Post } from './types';
import { POSTS } from './posts';

export const SITE_URL = 'https://www.correaelaiaadvocacia.com';

export const INSTAGRAM = {
  handle: 'correaelaia.advocacia',
  url: 'https://www.instagram.com/correaelaia.advocacia',
};

/** Contato do escritorio (mesmo numero publicado no site). */
export const WHATSAPP_URL =
  'https://wa.me/5531999471983?text=' +
  encodeURIComponent('Olá! Li um artigo no blog e gostaria de tirar uma dúvida.');

/** Mesmo contato, ja dizendo qual artigo a pessoa leu. */
export function articleWhatsappUrl(post: Post): string {
  const text = `Olá! Li o artigo "${post.title}" e gostaria de tirar uma dúvida.`;
  return `https://wa.me/5531999471983?text=${encodeURIComponent(text)}`;
}

const WORDS_PER_MINUTE = 200;

function blockText(block: Block): string {
  if (block.type === 'ul' || block.type === 'ol') return block.items.join(' ');
  return block.type === 'note' ? `${block.title ?? ''} ${block.text}` : block.text;
}

export function readingMinutes(post: Post): number {
  const words = post.body.map(blockText).join(' ').split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / WORDS_PER_MINUTE));
}

/** Ancora estavel a partir do titulo da secao ("Quais verbas?" -> "quais-verbas"). */
export function slugify(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

/** Secoes H2 do artigo, para o indice "Neste artigo". */
export function headings(post: Post): { id: string; text: string }[] {
  return post.body
    .filter((b): b is Extract<Block, { type: 'h2' }> => b.type === 'h2')
    .map((b) => ({ id: slugify(b.text), text: b.text }));
}

const dateFormatter = new Intl.DateTimeFormat('pt-BR', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
});

/** Data fixa (YYYY-MM-DD) formatada em UTC: igual no servidor e no cliente. */
export function formatDate(date: string): string {
  return dateFormatter.format(new Date(`${date}T12:00:00Z`));
}

const shortDateFormatter = new Intl.DateTimeFormat('pt-BR', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
});

/** Data curta para cards ("21 de dez. de 2026"), deterministica como formatDate. */
export function formatDateShort(date: string): string {
  return shortDateFormatter.format(new Date(`${date}T12:00:00Z`));
}

/** Mais recentes primeiro; empate mantem a ordem do arquivo de posts. */
export function sortedPosts(): Post[] {
  return POSTS.map((post, index) => ({ post, index }))
    .sort((a, b) => b.post.date.localeCompare(a.post.date) || a.index - b.index)
    .map(({ post }) => post);
}

export function getPost(slug: string): Post | undefined {
  return POSTS.find((post) => post.slug === slug);
}

export function postsByAuthor(author: Post['author']): Post[] {
  return sortedPosts().filter((post) => post.author === author);
}
