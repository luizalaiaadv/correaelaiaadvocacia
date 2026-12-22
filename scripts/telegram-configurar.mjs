// Descobre o TELEGRAM_CHAT_ID, grava no .env.local e manda uma mensagem de teste.
// Uso: node scripts/telegram-configurar.mjs   (o token nunca aparece na tela)
import { readFileSync, writeFileSync } from 'node:fs';

const FILE = '.env.local';
const env = readFileSync(FILE, 'utf8');
const token = env.match(/^TELEGRAM_BOT_TOKEN=["']?([^"'\r\n]+)/m)?.[1]?.trim();
const stop = (message) => {
  console.error(message);
  process.exit(1);
};
if (!token) stop('Falta a linha TELEGRAM_BOT_TOKEN=... no .env.local.');

const call = async (method, body) => {
  const res = await fetch(`https://api.telegram.org/bot${token}/${method}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body ?? {}),
    signal: AbortSignal.timeout(15000),
  }).catch(() => stop('Sem resposta do Telegram. Confira a internet.'));
  const json = await res.json();
  if (!json.ok) stop(`O Telegram recusou (${method}): ${json.description}`);
  return json.result;
};

const bot = await call('getMe');
const chats = new Map();
for (const update of await call('getUpdates')) {
  const chat = (update.message ?? update.my_chat_member)?.chat;
  if (chat) chats.set(String(chat.id), chat.title ?? chat.first_name ?? 'conversa');
}
if (chats.size === 0) stop(`Abra o robô @${bot.username} no Telegram, toque em Iniciar, mande "oi" e rode de novo.`);

const wanted = process.argv[2];
if (chats.size > 1 && !wanted) {
  console.log('Mais de uma conversa. Rode de novo com o número da que deve receber:');
  for (const [id, name] of chats) console.log(`  ${id}  ${name}`);
  process.exit(1);
}
const id = wanted ?? [...chats.keys()][0];
if (!chats.has(id)) stop('Esse número não está entre as conversas do robô.');

const line = `TELEGRAM_CHAT_ID=${id}`;
writeFileSync(
  FILE,
  /^TELEGRAM_CHAT_ID=.*$/m.test(env) ? env.replace(/^TELEGRAM_CHAT_ID=.*$/m, line) : `${env.replace(/\s*$/, '')}\n${line}\n`,
);
await call('sendMessage', { chat_id: id, text: 'Tudo certo! Os comentários novos do blog vão chegar aqui.' });
console.log(`Pronto: ${chats.get(id)} vai receber os avisos. TELEGRAM_CHAT_ID=${id} gravado no .env.local.`);
