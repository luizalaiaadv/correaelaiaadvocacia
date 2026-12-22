// Liga o GA4 ao painel: abre o navegador para voce autorizar (so leitura), guarda a
// autorizacao no .env.local e testa o acesso. Nunca mostra segredos na tela.
// Uso: node scripts/ga4-configurar.mjs <ID da propriedade, so numeros>
import { spawn } from 'node:child_process';
import { createHash, randomBytes } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';

const SCOPE = 'https://www.googleapis.com/auth/analytics.readonly';
const stop = (message) => {
  console.error(`\n${message}`);
  process.exit(1);
};

const propertyId = process.argv[2] ?? '';
if (!/^\d+$/.test(propertyId)) {
  stop('Uso: node scripts/ga4-configurar.mjs 123456789\n(o ID da propriedade so tem numeros; nao e o G-...)');
}

const readEnv = (name) =>
  readFileSync('.env.local', 'utf8')
    .match(new RegExp(`^\\s*${name}\\s*=(.*)$`, 'm'))?.[1]
    .trim()
    .replace(/^(['"])(.*)\1$/, '$2');
const saveEnv = (name, value) => {
  const lines = readFileSync('.env.local', 'utf8')
    .split(/\r?\n/)
    .filter((line) => !new RegExp(`^\\s*${name}\\s*=`).test(line));
  while (lines.at(-1) === '') lines.pop();
  writeFileSync('.env.local', [...lines, `${name}=${value}`, ''].join('\n'));
};

const clientId = readEnv('GOOGLE_ADS_CLIENT_ID');
const clientSecret = readEnv('GOOGLE_ADS_CLIENT_SECRET');
if (!clientId || !clientSecret) stop('Faltam GOOGLE_ADS_CLIENT_ID e GOOGLE_ADS_CLIENT_SECRET no .env.local.');

const askToken = (fields) =>
  fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    body: new URLSearchParams({ client_id: clientId, client_secret: clientSecret, ...fields }),
  }).then((r) => r.json());

/** Login no navegador, com retorno para este computador (127.0.0.1). */
async function authorize() {
  const state = randomBytes(24).toString('base64url');
  const verifier = randomBytes(48).toString('base64url');
  const server = createServer();
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const redirect = `http://127.0.0.1:${server.address().port}`;
  const url = `https://accounts.google.com/o/oauth2/v2/auth?${new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirect,
    response_type: 'code',
    scope: SCOPE,
    access_type: 'offline',
    prompt: 'consent',
    state,
    code_challenge: createHash('sha256').update(verifier).digest('base64url'),
    code_challenge_method: 'S256',
  })}`;
  console.log('Abrindo o navegador. Entre com a conta Google que acessa o Analytics e clique em Permitir.');
  console.log(`Se nao abrir, copie este endereco:\n${url}\n`);
  if (process.platform === 'win32') spawn('rundll32', ['url.dll,FileProtocolHandler', url], { stdio: 'ignore' });

  const code = await new Promise((resolve) => {
    const timer = setTimeout(() => stop('Passaram 5 minutos sem autorizacao. Rode de novo.'), 300_000);
    server.on('request', (req, res) => {
      const params = new URL(req.url, redirect).searchParams;
      if (params.get('state') !== state) return res.writeHead(404).end();
      const ok = params.has('code');
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', Connection: 'close' });
      res.end(ok ? 'Pronto! Pode fechar esta aba e voltar ao terminal.' : 'Autorização cancelada. Volte ao terminal.', () => {
        clearTimeout(timer);
        if (!ok) stop(`Autorizacao nao concluida: ${params.get('error')}`);
        resolve(params.get('code'));
      });
    });
  });
  server.close();
  const json = await askToken({ grant_type: 'authorization_code', code, redirect_uri: redirect, code_verifier: verifier });
  if (!json.refresh_token) stop(`O Google nao liberou o acesso: ${json.error ?? 'sem autorizacao permanente'}`);
  // Na tela do Google da para desmarcar a permissao; sem ela, nada funciona.
  if (!json.scope?.includes(SCOPE)) stop('A permissao do Google Analytics ficou desmarcada. Rode de novo e marque a caixa.');
  saveEnv('GA4_REFRESH_TOKEN', json.refresh_token);
  return json.access_token;
}

// Ja autorizado numa tentativa anterior? Entao nao pede login de novo.
const saved = readEnv('GA4_REFRESH_TOKEN');
const access =
  (saved && (await askToken({ grant_type: 'refresh_token', refresh_token: saved })).access_token) || (await authorize());

const res = await fetch(`https://analyticsdata.googleapis.com/v1beta/properties/${propertyId}:runReport`, {
  method: 'POST',
  headers: { Authorization: `Bearer ${access}`, 'Content-Type': 'application/json' },
  body: JSON.stringify({ dateRanges: [{ startDate: '28daysAgo', endDate: 'today' }], metrics: [{ name: 'activeUsers' }] }),
});
const json = await res.json();
if (!res.ok) {
  const message = json.error?.message ?? String(res.status);
  if (/disabled|has not been used/i.test(message)) {
    stop(
      'Falta ativar a API do Analytics. Abra este endereco, clique em Ativar, espere 2 minutos e rode de novo:\n' +
        `https://console.cloud.google.com/apis/library/analyticsdata.googleapis.com?project=${clientId.split('-')[0]}`,
    );
  }
  if (res.status === 403) {
    stop(
      `Esta conta Google nao acessa a propriedade ${propertyId}. Confira o numero. Se for outra conta, apague a linha\n` +
        'GA4_REFRESH_TOKEN do .env.local e rode de novo.',
    );
  }
  stop(`O Analytics respondeu: ${message}`);
}
saveEnv('GA4_PROPERTY_ID', propertyId);
console.log(`\nTudo certo! Usuarios nos ultimos 28 dias: ${json.rows?.[0]?.metricValues?.[0]?.value ?? 0}`);
console.log('GA4_PROPERTY_ID e GA4_REFRESH_TOKEN estao no .env.local. Copie os dois para a Vercel.');
process.exit(0);
