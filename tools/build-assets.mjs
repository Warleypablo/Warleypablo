// Gera os SVGs do perfil (cabeçalho e diagramas de arquitetura) nos temas claro e escuro.
// Uso: node build.mjs <pasta de saída>
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const OUT = process.argv[2];
if (!OUT) throw new Error('informe a pasta de saída');
mkdirSync(OUT, { recursive: true });

const THEMES = {
  light: { text: '#1f2328', muted: '#59636e', line: '#d1d9e0', surface: '#f6f8fa', inner: '#ffffff', accent: '#0969da', accentSoft: '#ddf4ff' },
  dark: { text: '#f0f6fc', muted: '#9198a1', line: '#3d444d', surface: '#151b23', inner: '#0d1117', accent: '#4493f8', accentSoft: '#121d2f' },
};

const SANS = `-apple-system, BlinkMacSystemFont, 'Segoe UI', 'Noto Sans', Helvetica, Arial, sans-serif`;
const MONO = `ui-monospace, SFMono-Regular, 'SF Mono', Menlo, Consolas, 'Liberation Mono', monospace`;

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function svg(w, h, label, body, t) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="${esc(label)}">
  <style>
    text { font-family: ${SANS}; fill: ${t.text}; }
    .m { fill: ${t.muted}; }
    .a { fill: ${t.accent}; }
    .k { font-family: ${MONO}; font-size: 10.5px; letter-spacing: .08em; fill: ${t.muted}; }
    .t { font-size: 13.5px; font-weight: 600; }
    .s { font-size: 11.5px; fill: ${t.muted}; }
    .c { font-family: ${MONO}; font-size: 11.5px; }
    .i { font-size: 12.5px; }
  </style>
  <defs>
    <marker id="ah" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M0 .8 L7 4 L0 7.2 Z" fill="${t.muted}"/>
    </marker>
  </defs>
${body}
</svg>
`;
}

// Peças -----------------------------------------------------------------
const R = (x, y, w, h, fill, stroke, rx = 6) =>
  `  <rect x="${x + 0.5}" y="${y + 0.5}" width="${w - 1}" height="${h - 1}" rx="${rx}" fill="${fill}" stroke="${stroke}"/>`;
const T = (x, y, cls, s, anchor) =>
  `  <text x="${x}" y="${y}" class="${cls}"${anchor ? ` text-anchor="${anchor}"` : ''}>${esc(s)}</text>`;

/** Caixa com título e até duas linhas de apoio, centralizadas. */
function box(t, x, y, w, h, title, lines = [], { accent = false, fill } = {}) {
  const cx = x + w / 2;
  const total = 15 + lines.length * 15;
  let ty = y + (h - total) / 2 + 13;
  const out = [R(x, y, w, h, fill ?? t.inner, accent ? t.accent : t.line)];
  out.push(T(cx, ty, 't', title, 'middle'));
  for (const l of lines) {
    ty += 15.5;
    out.push(T(cx, ty, 's', l, 'middle'));
  }
  return out.join('\n');
}

/** Camada: moldura com rótulo em caixa alta no canto. */
function layer(t, x, y, w, h, label) {
  return [R(x, y, w, h, t.surface, t.line, 8), T(x + 14, y + 21, 'k', label.toUpperCase())].join('\n');
}

function chip(t, x, y, w, label, { accent = false } = {}) {
  return [
    R(x, y, w, 24, accent ? t.accentSoft : t.inner, accent ? t.accent : t.line, 4),
    T(x + w / 2, y + 16, 'c', label, 'middle'),
  ].join('\n');
}

const arrow = (t, x1, y1, x2, y2, both = false) =>
  `  <path d="M${x1} ${y1} L${x2} ${y2}" stroke="${t.muted}" stroke-width="1.2" fill="none" marker-end="url(#ah)"${both ? ' marker-start="url(#ah)"' : ''}/>`;

/** Coluna lateral com lista de itens. */
function sideList(t, x, y, w, h, label, items) {
  const out = [layer(t, x, y, w, h, label)];
  let ty = y + 48;
  for (const [name, note] of items) {
    out.push(T(x + 14, ty, 'i', name));
    if (note) out.push(T(x + 14, ty + 14.5, 's', note));
    ty += note ? 37 : 24;
  }
  return out.join('\n');
}

// Cabeçalho --------------------------------------------------------------
function header(t) {
  const W = 880;
  const cols = [
    ['900+', 'pull requests mergeados em 2026'],
    ['7.800+', 'commits nos três produtos'],
    ['3', 'produtos em produção'],
  ];
  const b = [];
  b.push(`  <rect x="0" y="6" width="4" height="62" rx="2" fill="${t.accent}"/>`);
  b.push(`  <text x="22" y="36" style="font-size:34px;font-weight:650;letter-spacing:-.02em">Warley Silva</text>`);
  b.push(`  <text x="22" y="64" class="m" style="font-size:16.5px">Engenharia de software · produto, dados e IA aplicada à gestão</text>`);
  b.push(`  <path d="M0 96.5 H${W}" stroke="${t.line}"/>`);
  cols.forEach(([n, l], i) => {
    const x = i * 293;
    b.push(`  <text x="${x}" y="134" style="font-size:27px;font-weight:650;letter-spacing:-.01em">${esc(n)}</text>`);
    b.push(`  <text x="${x}" y="156" class="m" style="font-size:13px">${esc(l)}</text>`);
  });
  b.push(`  <path d="M0 176.5 H${W}" stroke="${t.line}"/>`);
  return svg(W, 178, 'Warley Silva. Engenharia de software: produto, dados e IA aplicada à gestão. Mais de 900 pull requests mergeados em 2026, mais de 7.800 commits nos três produtos, 3 produtos em produção.', b.join('\n'), t);
}

// Synapse ------------------------------------------------------------------
function synapse(t) {
  const W = 880, MAIN = 640, SX = 664, SW = 216;
  const b = [];
  // clientes
  b.push(T(0, 12, 'k', 'QUEM USA'));
  const aw = 205, ay = 22, ah = 56;
  const A = [
    ['Aplicação web', ['React · 11 módulos']],
    ['Assistentes de IA', ['Claude e ChatGPT, por MCP']],
    ['Sites e landing pages', ['pixel próprio · formulários']],
  ];
  A.forEach(([title, lines], i) => b.push(box(t, i * (aw + 12.5), ay, aw, ah, title, lines)));
  // API
  const by = 112, bh = 122;
  b.push(layer(t, 0, by, MAIN, bh, 'API · Node.js + Express + TypeScript'));
  const iw = 145, iy = by + 36, ih = 70;
  const B = [
    ['REST', ['validação com Zod', 'login Google'], false],
    ['Conector MCP', ['HTTP com OAuth', 'perfil pelo login'], true],
    ['Rotinas agendadas', ['sincronização diária', 'uma execução por vez'], false],
    ['Ingestão', ['eventos do pixel', 'webhooks e leads'], false],
  ];
  B.forEach(([title, lines, accent], i) => b.push(box(t, 14 + i * (iw + 10.6), iy, iw, ih, title, lines, { accent })));
  // setas clientes -> api
  [102.5, 320, 537.5].forEach((x) => b.push(arrow(t, x, ay + ah + 3, x, by - 4)));
  // banco
  const cy = 268, ch = 112;
  b.push(layer(t, 0, cy, MAIN, ch, 'PostgreSQL · um schema por módulo'));
  const schemas = ['core', 'crm', 'ops', 'fin', 'gg', 'growth', 'jur', 'infra', 'portal', 'mcp'];
  const cw = 53, gap = 8.7;
  schemas.forEach((s, i) => b.push(chip(t, 14 + i * (cw + gap), cy + 36, cw, s, { accent: s === 'mcp' })));
  b.push(T(14, cy + 82, 's', 'Papéis somente leitura por perfil do conector, com colunas de segredo fora do alcance.'));
  b.push(T(14, cy + 98, 's', 'Migrações em SQL reaplicável, com registro do que entrou em cada banco.'));
  b.push(arrow(t, 320, by + bh + 3, 320, cy - 4, true));
  // integrações
  b.push(sideList(t, SX, ay, SW, cy + ch - ay, 'Integrações', [
    ['Meta, Google e TikTok Ads', 'investimento e leads'],
    ['Instagram', 'orgânico e conversas de DM'],
    ['ClickUp', 'churn e operação'],
    ['Asaas', 'cobrança e recebimentos'],
    ['Google Calendar e Meet', 'reuniões e presença'],
    ['WhatsApp Cloud API', 'mensagens e disparos'],
    ['Claude API', 'resumo e extração de conversas'],
    ['ZapSign', 'assinatura de contratos'],
  ]));
  b.push(arrow(t, MAIN + 3, by + bh / 2, SX - 4, by + bh / 2, true));
  return svg(W, cy + ch + 14, 'Arquitetura do Synapse: aplicação web em React, assistentes de IA por MCP e sites com pixel próprio falam com uma API em Node.js e Express, sobre PostgreSQL com um schema por módulo e integrações com plataformas de mídia, ClickUp, Asaas, Google e Claude.', b.join('\n'), t);
}

// Creator Academy ----------------------------------------------------------
function academy(t) {
  const W = 880, MAIN = 640, SX = 664, SW = 216;
  const b = [];
  b.push(T(0, 12, 'k', 'QUEM USA'));
  const aw = 151, ay = 22, ah = 56;
  const A = [
    ['Creators', ['área de membros']],
    ['Marcas', ['campanhas com creators']],
    ['Compradores', ['checkout']],
    ['Equipe', ['atendimento e painel']],
  ];
  A.forEach(([title, lines], i) => b.push(box(t, i * (aw + 12), ay, aw, ah, title, lines)));
  const by = 112, bh = 122;
  b.push(layer(t, 0, by, MAIN, bh, 'Cloudflare Workers · TanStack Start + TypeScript'));
  const iw = 145, iy = by + 36, ih = 70;
  const B = [
    ['Aplicação', ['SSR e rotas de API', 'no mesmo Worker'], false],
    ['Atendimento com IA', ['laço de ferramentas', 'identidade verificada'], true],
    ['Cobrança', ['régua de 30 dias', 'cada passo com flag'], true],
    ['Campo do cartão', ['Worker isolado', 'sem log, sem banco'], true],
  ];
  B.forEach(([title, lines, accent], i) => b.push(box(t, 14 + i * (iw + 10.6), iy, iw, ih, title, lines, { accent })));
  [75.5, 238.5, 401.5, 564.5].forEach((x) => b.push(arrow(t, x, ay + ah + 3, x, by - 4)));
  const cy = 268, ch = 112;
  b.push(layer(t, 0, cy, MAIN, ch, 'Supabase'));
  const chips = [['PostgreSQL', 96], ['Row Level Security', 150], ['Auth', 56], ['Storage', 76]];
  let cx = 14;
  for (const [label, w] of chips) {
    b.push(chip(t, cx, cy + 36, w, label));
    cx += w + 9;
  }
  b.push(T(14, cy + 82, 's', 'Três ambientes (laboratório, homologação e produção), cada um com o próprio banco.'));
  b.push(T(14, cy + 98, 's', 'Migração passa por ensaio antes de aplicar; o deploy para se faltar migração ou segredo.'));
  b.push(arrow(t, 320, by + bh + 3, 320, cy - 4, true));
  b.push(sideList(t, SX, ay, SW, cy + ch - ay, 'Integrações', [
    ['Asaas', 'cartão e Pix Automático'],
    ['Claude API', 'atendimento e assistentes'],
    ['Resend', 'e-mail transacional'],
    ['Cloudflare Turnstile', 'antirrobô no checkout'],
    ['Meta Conversions API', 'conversão enviada pelo servidor'],
    ['Instagram e TikTok', 'perfil e métricas da creator'],
    ['Synapse', 'venda entra no CRM da empresa'],
  ]));
  b.push(arrow(t, MAIN + 3, by + bh / 2, SX - 4, by + bh / 2, true));
  return svg(W, cy + ch + 14, 'Arquitetura da Creator Academy: creators, marcas, compradores e equipe usam uma aplicação TanStack Start em Cloudflare Workers, com agente de atendimento, régua de cobrança e um Worker isolado para o campo do cartão, sobre Supabase e integrações com Asaas, Claude, Resend, WhatsApp, Meta e o Synapse.', b.join('\n'), t);
}

// Córtex -------------------------------------------------------------------
function cortex(t) {
  const W = 880;
  const b = [];
  b.push(T(0, 12, 'k', 'FONTES'));
  const src = [
    ['Conta Azul', 'financeiro'],
    ['ClickUp', 'operação e contratos'],
    ['Bitrix24', 'comercial'],
    ['Inhire', 'pessoas'],
    ['Meta Ads', 'mídia'],
    ['Google Ads', 'mídia'],
  ];
  const sw = 137, sy = 22, sh = 52, sg = 11.6;
  src.forEach(([title, sub], i) => b.push(box(t, i * (sw + sg), sy, sw, sh, title, [sub])));
  const by = 108, bh = 106;
  b.push(layer(t, 0, by, W, bh, 'PostgreSQL · extração e carga em Python'));
  b.push(chip(t, 14, by + 38, 252, 'um schema por fonte'));
  b.push(arrow(t, 272, by + 50, 300, by + 50));
  b.push(chip(t, 306, by + 38, 252, 'cortex_core (modelo do app)', { accent: true }));
  b.push(arrow(t, 564, by + 50, 592, by + 50));
  b.push(chip(t, 598, by + 38, 268, 'gold_views (leitura dos painéis)'));
  b.push(T(14, by + 86, 's', 'O CNPJ do cliente liga o financeiro à operação: é o que permite cruzar receita, inadimplência, churn e saúde da conta.'));
  src.forEach((_, i) => {
    const x = i * (sw + sg) + sw / 2;
    b.push(arrow(t, x, sy + sh + 3, x, by - 4));
  });
  const cy = 248, ch = 114;
  b.push(layer(t, 0, cy, W, ch, 'Aplicação · React + Express + Drizzle'));
  const apps = [
    ['Relatório mensal', ['apresentação gerada', 'direto dos dados']],
    ['Financeiro', ['fluxo de caixa', 'inadimplência e cobrança']],
    ['Operação', ['churn, capacity', 'e reporte por squad']],
    ['Comercial e Growth', ['CRM de Instagram', 'metas e cross-sell']],
    ['Diretoria', ['painéis de CEO e COO', 'relatório a investidores']],
  ];
  const pw = 162, pg = 10.5;
  apps.forEach(([title, lines], i) => b.push(box(t, 14 + i * (pw + pg), cy + 34, pw, 66, title, lines)));
  b.push(arrow(t, W / 2, by + bh + 3, W / 2, cy - 4));
  return svg(W, cy + ch + 14, 'Arquitetura do Córtex: dados do Conta Azul, ClickUp, Bitrix24, Inhire, Meta Ads e Google Ads são carregados em PostgreSQL, com um schema por fonte, um modelo do aplicativo e uma camada de views de leitura, e servem uma aplicação em React e Express com relatório mensal, financeiro, operação, comercial e painéis de diretoria.', b.join('\n'), t);
}

const FIGS = { header, synapse, 'creator-academy': academy, cortex };
for (const [name, fn] of Object.entries(FIGS)) {
  for (const [theme, t] of Object.entries(THEMES)) {
    writeFileSync(join(OUT, `${name}-${theme}.svg`), fn(t));
  }
}
console.log('ok', Object.keys(FIGS).length * 2, 'arquivos em', OUT);
