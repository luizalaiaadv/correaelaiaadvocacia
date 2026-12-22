// Liga o GA4 ao painel: guarda a chave da conta de servico no .env.local e testa o acesso.
// Uso: node scripts/ga4-configurar.mjs <ID da propriedade> "<caminho do arquivo .json>"
// Nunca mostra a chave na tela.
import { createSign } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';

const [propertyId, file] = process.argv.slice(2);
const stop = (message) => {
  console.error(message);
  process.exit(1);
};
if (!/^\d+$/.test(propertyId ?? '') || !file) {
  stop('Uso: node scripts/ga4-configurar.mjs 123456789 "C:\\caminho\\chave.json"\n(o ID da propriedade so tem numeros; nao e o G-...)');
}

let key;
try {
  key = JSON.parse(readFileSync(file, 'utf8'));
} catch {
  stop('Nao consegui ler o arquivo .json. Confira o caminho.');
}
if (!key.client_email || !key.private_key) stop('Este .json nao e uma chave de conta de servico.');

const now = Math.floor(Date.now() / 1000);
const encode = (value) => Buffer.from(JSON.stringify(value)).toString('base64url');
const unsigned = `${encode({ alg: 'RS256', typ: 'JWT' })}.${encode({
  iss: key.client_email,
  scope: 'https://www.googleapis.com/auth/analytics.readonly',
  aud: 'https://oauth2.googleapis.com/token',
  iat: now,
  exp: now + 3600,
})}`;
const assertion = `${unsigned}.${createSign('RSA-SHA256').update(unsigned).sign(key.private_key, 'base64url')}`;
const auth = await fetch('https://oauth2.googleapis.com/token', {
  method: 'POST',
  body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion }),
}).then((r) => r.json());
if (!auth.access_token) stop(`O Google recusou a chave: ${auth.error ?? 'erro desconhecido'}`);

const res = await fetch(`https://analyticsdata.googleapis.com/v1beta/properties/${propertyId}:runReport`, {
  method: 'POST',
  headers: { Authorization: `Bearer ${auth.access_token}`, 'Content-Type': 'application/json' },
  body: JSON.stringify({
    dateRanges: [{ startDate: '28daysAgo', endDate: 'today' }],
    metrics: [{ name: 'activeUsers' }],
  }),
});
const json = await res.json();
if (!res.ok) {
  stop(
    `O Analytics recusou o acesso: ${json.error?.message ?? res.status}\n` +
      `Confira se a API "Google Analytics Data API" esta ativada e se ${key.client_email} e Leitor da propriedade.`,
  );
}

const env = readFileSync('.env.local', 'utf8')
  .split(/\r?\n/)
  .filter((line) => !/^\s*GA4_(PROPERTY_ID|CREDENTIALS)\s*=/.test(line));
while (env.at(-1) === '') env.pop();
env.push(
  `GA4_PROPERTY_ID=${propertyId}`,
  `GA4_CREDENTIALS=${Buffer.from(JSON.stringify({ client_email: key.client_email, private_key: key.private_key })).toString('base64')}`,
  '',
);
writeFileSync('.env.local', env.join('\n'));
console.log(`Tudo certo! Usuarios nos ultimos 28 dias: ${json.rows?.[0]?.metricValues?.[0]?.value ?? 0}`);
console.log('GA4_PROPERTY_ID e GA4_CREDENTIALS estao no .env.local. Copie os dois para a Vercel e apague o .json.');
