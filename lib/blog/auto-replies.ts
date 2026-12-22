/**
 * Respostas prontas, enviadas ao aprovar um comentario sem resposta escrita.
 * Sao neutras de proposito: servem para elogio, duvida ou critica, sem orientar
 * sobre o caso nem prometer resultado (Provimento 205/2021 da OAB).
 */
export const AUTO_REPLIES = [
  'Muito obrigada pelo comentário! Estamos fazendo o máximo para entregar mais informações para vocês.',
  'Obrigada por participar! A opinião de vocês nos ajuda a escolher os próximos temas do blog.',
  'Agradecemos a sua leitura e o seu comentário! Em breve teremos novos conteúdos por aqui.',
  'Que bom ter você por aqui! Obrigada por dedicar um tempinho para comentar.',
  'Obrigada pela mensagem! Seguimos trabalhando para explicar o Direito de um jeito simples e claro.',
];

let last = -1;

/** Sorteia uma resposta, sem repetir a anterior. */
export function pickAutoReply(): string {
  let index = Math.floor(Math.random() * AUTO_REPLIES.length);
  if (index === last) index = (index + 1) % AUTO_REPLIES.length;
  last = index;
  return AUTO_REPLIES[index];
}
