/**
 * Modelo de conteudo do blog. O corpo do artigo e uma lista de blocos tipados
 * (nao Markdown cru): assim nao entra parser nem dependencia nova, e o
 * TypeScript acusa qualquer bloco mal formado no build.
 */

export type AuthorId = 'luiza-laia' | 'luiza-correa';

export type Author = {
  id: AuthorId;
  name: string;
  /** Iniciais do monograma (nao ha foto individual no projeto). */
  initials: string;
  role: string;
  /** Rotulo curto da area, usado como "editoria" do caderno. */
  area: string;
  /** Ancora da coluna na pagina inicial do blog. */
  anchor: string;
  bio: string;
};

/**
 * Blocos do corpo. Em `text`/`items`, trechos entre **asteriscos duplos** viram
 * negrito — e a unica marcacao inline suportada.
 */
export type Block =
  | { type: 'p'; text: string }
  | { type: 'h2'; text: string }
  | { type: 'h3'; text: string }
  | { type: 'ul'; items: string[] }
  | { type: 'ol'; items: string[] }
  /** Destaque "atencao" no meio do texto. */
  | { type: 'note'; title?: string; text: string };

export type Post = {
  slug: string;
  title: string;
  /** Linha fina: aparece sob o titulo, nos cards e na meta description. */
  description: string;
  author: AuthorId;
  /** YYYY-MM-DD. */
  date: string;
  tags: string[];
  body: Block[];
};
