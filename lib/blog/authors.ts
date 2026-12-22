import type { Author, AuthorId } from './types';

/** Curriculos iguais aos ja publicados no site do escritorio. */
export const AUTHORS: Record<AuthorId, Author> = {
  'luiza-laia': {
    id: 'luiza-laia',
    name: 'Dra. Luiza Laia',
    initials: 'LL',
    role: 'Advogada trabalhista',
    area: 'Direito do Trabalho',
    anchor: 'trabalhista',
    bio: 'Graduada em Direito pela PUC Minas e pós-graduada em Direito Processual Trabalhista pela ESA/OAB. Atua na defesa dos direitos de trabalhadores, com uma advocacia próxima e artesanal.',
  },
  'luiza-correa': {
    id: 'luiza-correa',
    name: 'Dra. Luiza Corrêa',
    initials: 'LC',
    role: 'Advogada civilista',
    area: 'Família, Sucessões e Patrimônio',
    anchor: 'familia-e-patrimonio',
    bio: 'Graduada em Direito pela Universidade Salgado de Oliveira e pós-graduanda em Holding e Proteção Patrimonial — Família e Empresa. Atua em Direito Civil, com foco em contratos e sucessões.',
  },
};

export const AUTHOR_ORDER: AuthorId[] = ['luiza-laia', 'luiza-correa'];
