/**
 * Aviso no Telegram do escritorio. So no servidor. O destino e fixo, definido em
 * TELEGRAM_CHAT_ID; sem as variaveis, o aviso fica desligado e nada mais muda.
 * Nunca lanca erro: um aviso que falha nao pode atrapalhar o leitor.
 * Configuracao em docs/BLOG-PARTICIPACAO.md.
 */
export async function notifyTelegram(text: string, button: { label: string; url: string }): Promise<void> {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;
  if (!token || !chatId) return;
  try {
    const res = await fetch(`${process.env.TELEGRAM_API_URL ?? 'https://api.telegram.org'}/bot${token}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      // Sem parse_mode: o texto do leitor vai como texto puro, sem formatacao nem link escondido.
      body: JSON.stringify({
        chat_id: chatId,
        text,
        link_preview_options: { is_disabled: true },
        reply_markup: { inline_keyboard: [[{ text: button.label, url: button.url }]] },
      }),
      cache: 'no-store',
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) {
      const body = (await res.json().catch(() => null)) as { description?: string } | null;
      console.warn('[telegram] aviso nao enviado:', res.status, body?.description ?? '');
    }
  } catch (error) {
    // So o nome do erro: a mensagem poderia conter a URL, que leva o token.
    console.warn('[telegram] aviso nao enviado:', error instanceof Error ? error.name : 'erro');
  }
}
