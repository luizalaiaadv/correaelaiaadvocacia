#!/usr/bin/env node
/**
 * Relatorio mensal ESTATICO de Google Ads para a Dra. Luiza Laia.
 *
 * Uso:
 *   node scripts/relatorio-google-ads.mjs              -> mes anterior (padrao do agendamento do dia 1)
 *   node scripts/relatorio-google-ads.mjs --mes 2026-11
 *
 * Gera relatorios/google-ads-AAAA-MM.html (pasta fora do git: tem dados de
 * investimento da cliente e o repositorio ja foi publico). A pagina e um arquivo
 * unico, sem JavaScript, que abre em qualquer navegador e imprime em PDF.
 *
 * Mesmas metricas da aba Google do painel /dash-ads, mais a comparacao com o
 * mes anterior. Credenciais lidas do .env.local (nunca impressas).
 */
import { readFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
dotenv.config({ path: join(ROOT, '.env.local'), quiet: true });

const API = 'https://googleads.googleapis.com/v25';
const TZ = 'America/Sao_Paulo';

// ---------------------------------------------------------------- periodo
function monthArg() {
  const i = process.argv.indexOf('--mes');
  if (i !== -1) {
    const v = process.argv[i + 1];
    if (!/^\d{4}-\d{2}$/.test(v ?? '')) throw new Error('Use --mes AAAA-MM (ex.: --mes 2026-11).');
    return v;
  }
  // Mes anterior ao "hoje" de Sao Paulo.
  const [y, m] = new Intl.DateTimeFormat('en-CA', { timeZone: TZ, year: 'numeric', month: '2-digit' })
    .format(new Date())
    .split('-')
    .map(Number);
  const prev = new Date(Date.UTC(y, m - 2, 1));
  return `${prev.getUTCFullYear()}-${String(prev.getUTCMonth() + 1).padStart(2, '0')}`;
}

function monthRange(ym) {
  const [y, m] = ym.split('-').map(Number);
  const days = new Date(Date.UTC(y, m, 0)).getUTCDate();
  return { since: `${ym}-01`, until: `${ym}-${String(days).padStart(2, '0')}`, days, y, m };
}

function previousMonth(ym) {
  const [y, m] = ym.split('-').map(Number);
  const d = new Date(Date.UTC(y, m - 2, 1));
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`;
}

// ---------------------------------------------------------------- google ads
function env(name, optional = false) {
  const v = process.env[name];
  if (!v && !optional) throw new Error(`Variavel ausente no .env.local: ${name}`);
  return v ?? '';
}

async function accessToken() {
  const body = new URLSearchParams({
    client_id: env('GOOGLE_ADS_CLIENT_ID'),
    client_secret: env('GOOGLE_ADS_CLIENT_SECRET'),
    refresh_token: env('GOOGLE_ADS_REFRESH_TOKEN'),
    grant_type: 'refresh_token',
  });
  const r = await fetch('https://oauth2.googleapis.com/token', { method: 'POST', body });
  const j = await r.json();
  if (!j.access_token) throw new Error(`Google OAuth falhou (${r.status}).`);
  return j.access_token;
}

async function gaql(token, query) {
  const customer = env('GOOGLE_ADS_CUSTOMER_ID').replace(/-/g, '');
  const login = env('GOOGLE_ADS_LOGIN_CUSTOMER_ID', true).replace(/-/g, '');
  const headers = {
    Authorization: `Bearer ${token}`,
    'developer-token': env('GOOGLE_ADS_DEVELOPER_TOKEN'),
    'Content-Type': 'application/json',
  };
  if (login) headers['login-customer-id'] = login;
  const r = await fetch(`${API}/customers/${customer}/googleAds:searchStream`, {
    method: 'POST',
    headers,
    body: JSON.stringify({ query }),
  });
  const j = await r.json();
  if (!r.ok) throw new Error(`Google Ads API ${r.status}: ${JSON.stringify(j).slice(0, 300)}`);
  return (Array.isArray(j) ? j : [j]).flatMap((b) => b.results ?? []);
}

const micros = (v) => (v ? Number(v) / 1e6 : 0);
const int = (v) => (v ? Number(v) : 0);

function sumRows(rows) {
  return rows.reduce(
    (a, r) => ({
      spend: a.spend + micros(r.metrics?.costMicros),
      impressions: a.impressions + int(r.metrics?.impressions),
      clicks: a.clicks + int(r.metrics?.clicks),
      conversions: a.conversions + (r.metrics?.conversions ?? 0),
    }),
    { spend: 0, impressions: 0, clicks: 0, conversions: 0 },
  );
}

function derive(t) {
  return {
    ...t,
    ctr: t.impressions > 0 ? t.clicks / t.impressions : null,
    cpc: t.clicks > 0 ? t.spend / t.clicks : null,
    cpa: t.conversions > 0 ? t.spend / t.conversions : null,
  };
}

// ---------------------------------------------------------------- formatacao
const brl = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
const intf = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 0 });
const dec1 = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 1 });
const pct = (v) => `${(v * 100).toLocaleString('pt-BR', { maximumFractionDigits: 2 })}%`;
const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const ddmm = (iso) => `${iso.slice(8, 10)}/${iso.slice(5, 7)}`;

/** Variacao vs mes anterior. `better`: 'up' (mais e melhor), 'down' (menos e melhor) ou 'neutral'. */
function delta(cur, prev, better) {
  if (cur == null || prev == null || prev === 0) return '<span class="delta muted">sem base de comparação</span>';
  const d = (cur - prev) / prev;
  const arrow = d > 0 ? '▲' : d < 0 ? '▼' : '■';
  const good = better === 'neutral' || Math.abs(d) < 0.005 ? 'muted' : (d > 0) === (better === 'up') ? 'good' : 'bad';
  return `<span class="delta ${good}">${arrow} ${dec1.format(Math.abs(d) * 100)}% vs. mês anterior</span>`;
}

// ---------------------------------------------------------------- html
function chartSvg(series) {
  const W = 920, H = 220, padB = 24, padT = 22;
  const max = Math.max(1, ...series.map((p) => p.spend));
  const bw = W / series.length;
  const bars = series
    .map((p, i) => {
      const h = Math.max(p.spend > 0 ? 3 : 1, ((H - padB - padT) * p.spend) / max);
      const x = i * bw + bw * 0.18;
      const y = H - padB - h;
      const day = Number(p.date.slice(8, 10));
      const label = day === 1 || day % 5 === 0 ? `<text x="${x + bw * 0.32}" y="${H - 6}" class="axis">${day}</text>` : '';
      return `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${(bw * 0.64).toFixed(1)}" height="${h.toFixed(1)}" rx="2" class="${p.spend > 0 ? 'bar' : 'bar-zero'}"><title>${ddmm(p.date)}: ${brl.format(p.spend)}</title></rect>${label}`;
    })
    .join('');
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Investimento por dia" class="chart">${bars}</svg>`;
}

function render(data) {
  const { ym, range, cur, prev, series, campaigns, balance, generatedAt, accountName } = data;
  const mes = MESES[range.m - 1];
  const mesNome = `${mes[0].toUpperCase()}${mes.slice(1)} de ${range.y}`;
  const activeDays = series.filter((p) => p.spend > 0).length;

  const kpis = [
    { label: 'Investimento', value: brl.format(cur.spend), d: delta(cur.spend, prev.spend, 'neutral'), hint: 'Quanto foi gasto nos anúncios no mês.', c: 'amber' },
    { label: 'Impressões', value: intf.format(cur.impressions), d: delta(cur.impressions, prev.impressions, 'up'), hint: 'Quantas vezes os anúncios apareceram no Google.', c: 'sky' },
    { label: 'Cliques', value: intf.format(cur.clicks), d: delta(cur.clicks, prev.clicks, 'up'), hint: 'Quantas vezes clicaram nos anúncios.', c: 'rose' },
    { label: 'CTR', value: cur.ctr == null ? '—' : pct(cur.ctr), d: delta(cur.ctr, prev.ctr, 'up'), hint: 'De cada 100 pessoas que viram, quantas clicaram.', c: 'emerald' },
    { label: 'CPC médio', value: cur.cpc == null ? '—' : brl.format(cur.cpc), d: delta(cur.cpc, prev.cpc, 'down'), hint: 'Quanto custou, em média, cada clique.', c: 'orange' },
    { label: 'Conversões', value: dec1.format(cur.conversions), d: delta(cur.conversions, prev.conversions, 'up'), hint: 'Contatos registrados a partir do anúncio (ex.: clique no WhatsApp do site).', c: 'blue' },
    { label: 'Custo/conversão', value: cur.cpa == null ? '—' : brl.format(cur.cpa), d: delta(cur.cpa, prev.cpa, 'down'), hint: 'Quanto custou, em média, cada contato.', c: 'pink' },
  ];

  const kpiHtml = kpis
    .map(
      (k) => `<article class="card ${k.c}"><h3>${k.label}</h3><p class="value">${k.value}</p>${k.d}<p class="hint">${k.hint}</p></article>`,
    )
    .join('');

  const campRows = campaigns.length
    ? campaigns
        .map((c) => {
          const cpa = c.conversions > 0 ? brl.format(c.spend / c.conversions) : '—';
          const status = c.status === 'ENABLED' ? '<span class="pill on">ativa</span>' : '<span class="pill off">pausada</span>';
          return `<tr><td class="name">${esc(c.name)} ${status}</td><td>${brl.format(c.spend)}</td><td>${intf.format(c.clicks)}</td><td>${dec1.format(c.conversions)}</td><td>${cpa}</td></tr>`;
        })
        .join('')
    : '<tr><td colspan="5" class="empty">Nenhuma campanha com investimento no mês.</td></tr>';

  const balanceHtml = balance
    ? `<p class="balance ${balance.remaining < 100 ? 'low' : ''}"><strong>Saldo da conta em ${esc(generatedAt.slice(0, 5))}:</strong> ${brl.format(balance.remaining)} <span>· orçamento da conta</span></p>`
    : '';

  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>Relatório Google Ads · ${esc(mesNome)}</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Cinzel:wght@500;600;700&family=Montserrat:wght@400;500;600;700&display=swap" rel="stylesheet">
<style>
  :root {
    --bg: #120d12; --panel: rgba(255,255,255,.06); --line: rgba(255,255,255,.12);
    --text: #f5f5dc; --muted: rgba(245,245,220,.55); --copper: #a86b52; --green: #1a9e5b;
    --amber: #fbbf24; --sky: #38bdf8; --rose: #fb7185; --emerald: #34d399; --orange: #fb923c; --blue: #60a5fa; --pink: #f472b6;
  }
  * { box-sizing: border-box; margin: 0; }
  /* Cor solida no html + degrade sem repetir: no PDF a pagina 2 nao ganha faixa de outra cor. */
  html { background: #0c090e; }
  body { background: radial-gradient(1200px 600px at 80% -10%, #3a2219 0%, transparent 60%), linear-gradient(180deg, #1a1016, #0c090e); background-repeat: no-repeat; color: var(--text); font-family: Montserrat, system-ui, sans-serif; line-height: 1.5; padding: 32px 16px 48px; }
  .wrap { max-width: 1040px; margin: 0 auto; }
  header.top { display: flex; align-items: center; justify-content: space-between; gap: 24px; flex-wrap: wrap; padding-bottom: 24px; border-bottom: 1px solid var(--line); }
  .brand { display: flex; align-items: center; gap: 18px; }
  .brand img { width: 110px; height: auto; }
  .brand .t { border-left: 1px solid var(--line); padding-left: 18px; }
  .eyebrow { font-size: 11px; letter-spacing: .22em; text-transform: uppercase; color: var(--copper); font-weight: 600; }
  h1 { font-family: Cinzel, serif; font-weight: 600; font-size: 30px; line-height: 1.15; margin-top: 4px; display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
  .badge { font-family: Montserrat, sans-serif; font-size: 10px; letter-spacing: .12em; text-transform: uppercase; padding: 3px 9px; border-radius: 999px; border: 1px solid rgba(26,158,91,.45); background: rgba(26,158,91,.18); color: #5fce87; }
  .period { text-align: right; }
  .period .big { font-family: Cinzel, serif; font-size: 20px; }
  .period .small { font-size: 12px; color: var(--muted); }
  .summary { margin: 28px 0 8px; font-size: 15px; color: rgba(245,245,220,.8); max-width: 760px; }
  .balance { margin-top: 14px; display: inline-block; font-size: 13px; padding: 8px 14px; border-radius: 10px; border: 1px solid rgba(52,211,153,.35); background: rgba(52,211,153,.1); color: #a7f3d0; }
  .balance.low { border-color: rgba(248,113,113,.45); background: rgba(248,113,113,.12); color: #fecaca; }
  .balance span { opacity: .7; }
  .grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 14px; margin-top: 24px; }
  .card { position: relative; overflow: hidden; background: var(--panel); border: 1px solid var(--line); border-radius: 16px; padding: 18px 18px 16px 22px; }
  .card::before { content: ""; position: absolute; left: 0; top: 16px; bottom: 16px; width: 4px; border-radius: 0 4px 4px 0; background: var(--c); }
  .card::after { content: ""; position: absolute; inset: 0 0 auto 0; height: 1px; background: linear-gradient(90deg, transparent, var(--c), transparent); opacity: .8; }
  .card h3 { font-size: 11px; letter-spacing: .15em; text-transform: uppercase; color: var(--muted); font-weight: 600; }
  .card .value { font-family: Cinzel, serif; font-size: 26px; margin-top: 10px; line-height: 1.1; }
  .delta { display: block; font-size: 11px; margin-top: 6px; font-weight: 600; }
  .delta.good { color: #6ee7b7; } .delta.bad { color: #fda4af; } .delta.muted { color: var(--muted); font-weight: 500; }
  .card .hint { font-size: 11px; color: var(--muted); margin-top: 10px; padding-top: 8px; border-top: 1px solid var(--line); line-height: 1.45; }
  .amber { --c: var(--amber); } .sky { --c: var(--sky); } .rose { --c: var(--rose); } .emerald { --c: var(--emerald); } .orange { --c: var(--orange); } .blue { --c: var(--blue); } .pink { --c: var(--pink); }
  section.panel { background: var(--panel); border: 1px solid var(--line); border-radius: 16px; padding: 20px; margin-top: 18px; }
  section.panel h2 { font-family: Cinzel, serif; font-weight: 600; font-size: 18px; }
  section.panel .sub { font-size: 11px; letter-spacing: .08em; text-transform: uppercase; color: var(--muted); margin-top: 2px; }
  .chart { width: 100%; height: auto; margin-top: 14px; }
  .chart .bar { fill: #1f9d57; } .chart .bar-zero { fill: rgba(255,255,255,.08); }
  .chart .axis { fill: rgba(245,245,220,.45); font-size: 11px; font-family: Montserrat, sans-serif; }
  table { width: 100%; border-collapse: collapse; margin-top: 12px; font-size: 13px; }
  th { text-align: left; font-size: 10px; letter-spacing: .14em; text-transform: uppercase; color: var(--muted); font-weight: 600; padding: 8px 10px; border-bottom: 1px solid var(--line); }
  td { padding: 12px 10px; border-bottom: 1px solid rgba(255,255,255,.06); white-space: nowrap; }
  td.name { white-space: normal; font-weight: 500; }
  td.empty { text-align: center; color: var(--muted); }
  th:not(:first-child), td:not(:first-child) { text-align: right; }
  .pill { font-size: 9px; letter-spacing: .1em; text-transform: uppercase; padding: 2px 7px; border-radius: 999px; margin-left: 6px; vertical-align: middle; }
  .pill.on { background: rgba(52,211,153,.18); color: #6ee7b7; } .pill.off { background: rgba(255,255,255,.08); color: var(--muted); }
  footer { margin-top: 28px; font-size: 11px; color: var(--muted); display: flex; justify-content: space-between; gap: 12px; flex-wrap: wrap; letter-spacing: .04em; }
  @media (max-width: 860px) { .grid { grid-template-columns: repeat(2, 1fr); } .period { text-align: left; } }
  @media (max-width: 420px) { .grid { grid-template-columns: 1fr; } h1 { font-size: 24px; } .table-wrap { overflow-x: auto; } }
  /* PDF em pagina unica: a altura da @page e injetada pelo script com a altura
     medida do conteudo (ver gerarPdf). Mesmo padding da tela para a medida bater. */
  @media print {
    html, body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  }
  /* Layout FIXO do PDF (classe .pdf so na versao do PDF): largura e colunas nao
     dependem do tamanho da janela, entao a altura medida e a impressa batem. */
  html.pdf body { padding: 28px 0 36px; }
  html.pdf .wrap { width: 820px; max-width: none; }
  html.pdf .grid { grid-template-columns: repeat(2, 1fr); }
  html.pdf .period { text-align: right; }
</style>
</head>
<body>
<div class="wrap">
  <header class="top">
    <div class="brand">
      <img src="${data.logo}" alt="Correa &amp; Laia Advocacia">
      <div class="t">
        <p class="eyebrow">Relatório mensal de tráfego pago</p>
        <h1>Google Ads <span class="badge">Google</span></h1>
      </div>
    </div>
    <div class="period">
      <p class="big">${esc(mesNome)}</p>
      <p class="small">${ddmm(range.since)} a ${ddmm(range.until)}/${range.y} · ${esc(accountName)}</p>
    </div>
  </header>

  <p class="summary">No mês, os anúncios receberam <strong>${intf.format(cur.clicks)} cliques</strong> com investimento de <strong>${brl.format(cur.spend)}</strong> e geraram <strong>${dec1.format(cur.conversions)} ${cur.conversions === 1 ? 'conversão' : 'conversões'}</strong>, com veiculação em ${activeDays} de ${range.days} dias.</p>
  ${balanceHtml}

  <div class="grid">${kpiHtml}</div>

  <section class="panel">
    <h2>Investimento por dia</h2>
    <p class="sub">${ddmm(range.since)} a ${ddmm(range.until)} · total ${brl.format(cur.spend)}</p>
    ${chartSvg(series)}
  </section>

  <section class="panel">
    <h2>Campanhas no mês</h2>
    <p class="sub">${campaigns.length} com investimento no período</p>
    <div class="table-wrap">
    <table>
      <thead><tr><th>Campanha</th><th>Investimento</th><th>Cliques</th><th>Conversões</th><th>Custo/conv.</th></tr></thead>
      <tbody>${campRows}</tbody>
    </table>
    </div>
  </section>

  <footer>
    <span>Dados extraídos da API do Google Ads em ${esc(generatedAt)} (horário de Brasília). Valores em reais.</span>
    <span>Correa &amp; Laia Advocacia · relatório ${esc(ym)}</span>
  </footer>
</div>
</body>
</html>`;
}

// ---------------------------------------------------------------- main
const ym = monthArg();
const range = monthRange(ym);
const prevRange = monthRange(previousMonth(ym));
const token = await accessToken();
const between = (r) => `segments.date BETWEEN '${r.since}' AND '${r.until}'`;

const [dailyRows, prevRows, campRows, budgetRows, custRows] = await Promise.all([
  gaql(token, `SELECT segments.date, metrics.cost_micros, metrics.impressions, metrics.clicks, metrics.conversions FROM customer WHERE ${between(range)}`),
  gaql(token, `SELECT metrics.cost_micros, metrics.impressions, metrics.clicks, metrics.conversions FROM customer WHERE ${between(prevRange)}`),
  // Todas as campanhas que gastaram no mes (inclusive as que hoje estao pausadas),
  // para a soma da tabela bater com o total do relatorio.
  gaql(token, `SELECT campaign.name, campaign.status, metrics.cost_micros, metrics.impressions, metrics.clicks, metrics.conversions FROM campaign WHERE ${between(range)} AND metrics.cost_micros > 0`),
  gaql(token, `SELECT account_budget.adjusted_spending_limit_micros, account_budget.amount_served_micros FROM account_budget WHERE account_budget.status = 'APPROVED'`).catch(() => []),
  gaql(token, 'SELECT customer.descriptive_name FROM customer'),
]);

const byDate = new Map(dailyRows.map((r) => [r.segments.date, r]));
const series = Array.from({ length: range.days }, (_, i) => {
  const date = `${ym}-${String(i + 1).padStart(2, '0')}`;
  return { date, spend: micros(byDate.get(date)?.metrics?.costMicros) };
});

const campaigns = campRows
  .map((r) => ({
    name: r.campaign?.name ?? 'Campanha',
    status: r.campaign?.status,
    spend: micros(r.metrics?.costMicros),
    clicks: int(r.metrics?.clicks),
    conversions: r.metrics?.conversions ?? 0,
  }))
  .sort((a, b) => b.spend - a.spend);

const b = budgetRows[0]?.accountBudget;
const balance = b?.adjustedSpendingLimitMicros
  ? { remaining: Math.max(0, micros(b.adjustedSpendingLimitMicros) - micros(b.amountServedMicros)) }
  : null;

const generatedAt = new Intl.DateTimeFormat('pt-BR', {
  timeZone: TZ, day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit',
}).format(new Date());

const logo = `data:image/webp;base64,${readFileSync(join(ROOT, 'public', 'logofooter.webp')).toString('base64')}`;
const cur = derive(sumRows(dailyRows));
const prev = derive(sumRows(prevRows));

const html = render({
  ym, range, cur, prev, series, campaigns, balance, generatedAt, logo,
  accountName: custRows[0]?.customer?.descriptiveName ?? 'Google Ads',
});

const outDir = join(ROOT, 'relatorios');
mkdirSync(outDir, { recursive: true });
const outFile = join(outDir, `google-ads-${ym}.html`);
writeFileSync(outFile, html, 'utf8');

// PDF pronto para enviar, em UMA pagina com a altura exata do relatorio (sem
// cortar em A4). Usa o Edge/Chrome ja instalado (sem dependencia nova); se nenhum
// for encontrado, fica so o HTML.
const { existsSync, unlinkSync } = await import('node:fs');
const { execFileSync } = await import('node:child_process');
const browsers = [
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  '/usr/bin/google-chrome',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
];
const browser = browsers.find((b) => existsSync(b));
const PDF_WIDTH = 900; // px: largura da pagina (conteudo fixo de 820px, ver html.pdf no CSS)
const fileUrl = (f) => `file:///${f.replace(/\\/g, '/')}`;

function gerarPdf() {
  if (!browser) return null;
  const tmp = outFile.replace(/\.html$/, '.medida.html');
  const pdf = outFile.replace(/\.html$/, '.pdf');
  const headless = ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--virtual-time-budget=8000'];
  const pdfHtml = html.replace('<html lang="pt-BR">', '<html lang="pt-BR" class="pdf">');
  try {
    // 1a passada: renderiza na largura do PDF, espera as fontes e escreve a
    // altura total no <title>, que o --dump-dom devolve.
    const medir = `<script>window.addEventListener('load',()=>document.fonts.ready.then(()=>{document.title='ALTURA:'+Math.ceil(document.documentElement.scrollHeight)}))</script>`;
    writeFileSync(tmp, pdfHtml.replace('</head>', `${medir}</head>`), 'utf8');
    const dom = execFileSync(browser, [...headless, '--window-size=1100,1200', '--dump-dom', fileUrl(tmp)], {
      encoding: 'utf8', timeout: 60000, stdio: ['ignore', 'pipe', 'ignore'],
    });
    const altura = Number((dom.match(/ALTURA:(\d+)/) || [])[1]);
    if (!altura) return null;

    // 2a passada: imprime com @page do tamanho exato (folga de 8px evita uma
    // 2a pagina vazia por arredondamento).
    const pagina = `<style>@page{size:${PDF_WIDTH}px ${altura + 8}px;margin:0}</style>`;
    writeFileSync(tmp, pdfHtml.replace('</head>', `${pagina}</head>`), 'utf8');
    execFileSync(browser, [...headless, '--no-pdf-header-footer', `--print-to-pdf=${pdf}`, fileUrl(tmp)], {
      stdio: 'ignore', timeout: 60000,
    });
    return existsSync(pdf) ? pdf : null;
  } catch {
    return null;
  } finally {
    try { unlinkSync(tmp); } catch {}
  }
}
const pdfFile = gerarPdf();

console.log(JSON.stringify({
  arquivo: outFile,
  pdf: pdfFile,
  periodo: `${range.since} a ${range.until}`,
  investimento: Number(cur.spend.toFixed(2)),
  cliques: cur.clicks,
  impressoes: cur.impressions,
  conversoes: cur.conversions,
  custoPorConversao: cur.cpa && Number(cur.cpa.toFixed(2)),
  campanhas: campaigns.length,
  mesAnterior: { investimento: Number(prev.spend.toFixed(2)), cliques: prev.clicks, conversoes: prev.conversions },
}, null, 2));
