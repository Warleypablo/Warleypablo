<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/header-dark.svg">
  <img src="assets/header-light.svg" alt="Warley Silva. Engenharia de software: produto, dados e IA aplicada à gestão. Mais de 900 pull requests mergeados em 2026, mais de 7.800 commits nos três produtos, 3 produtos em produção." width="100%">
</picture>

Desenvolvo, do banco de dados à tela, os sistemas que a [Turbo Partners](https://turbopartners.com.br) usa para vender, operar, cobrar e decidir. São três produtos em produção. Os repositórios são privados, então esta página descreve a arquitetura de cada um, o que eu construí neles e as decisões técnicas por trás.

| Produto | O que é | Base técnica | Minha participação |
| :-- | :-- | :-- | :-- |
| [**Synapse**](#synapse) | Plataforma de gestão da empresa: CRM, Operação, Financeiro, Growth e painéis de diretoria | React, Node.js, PostgreSQL, Google Cloud | 354 PRs mergeados |
| [**Creator Academy**](#creator-academy) | Assinatura para creators de conteúdo, com checkout próprio e área para marcas | TanStack Start, Cloudflare Workers, Supabase | 210 PRs mergeados, autor principal |
| [**Córtex**](#córtex) | Geração anterior do Synapse: hub de dados, relatórios e financeiro | React, Express, PostgreSQL, Python | 340 PRs mergeados, autor principal |

<sub>Números do histórico dos repositórios em 05/12/2026.</sub>

## Synapse

Aplicação única que concentra o CRM, a Operação, o Financeiro, o Growth, o Jurídico, a gestão de pessoas e os painéis de diretoria. É um monólito modular: cada módulo tem telas, regras e schema de banco próprios, e os módulos só se encontram nos dados.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/synapse-dark.svg">
  <img src="assets/synapse-light.svg" alt="Arquitetura do Synapse: aplicação web em React, assistentes de IA por MCP e sites com pixel próprio falam com uma API em Node.js e Express, sobre PostgreSQL com um schema por módulo e integrações com plataformas de mídia, ClickUp, Asaas, Google e Claude." width="100%">
</picture>

| Camada | A plataforma |
| :-- | :-- |
| Interface | React 18, TypeScript, Vite, Zustand, ECharts |
| API | Node.js, Express, Zod, Drizzle ORM |
| Dados | PostgreSQL no Cloud SQL, 10 schemas, mais de 500 migrações em SQL |
| IA | Claude API e um servidor próprio de Model Context Protocol |
| Entrega | Docker e Cloud Build; a imagem validada em homologação é a mesma que vai para produção |
| Testes | 1.872 arquivos de teste |

### O que eu construí

Painel do CEO, gestão da Operação, Growth, Receita, parte do CRM e o conector de IA: 354 dos 2.146 PRs do repositório.

**Conector MCP com o limite de acesso no banco.** Servidor MCP por Streamable HTTP, com OAuth e login Google, que deixa o Claude e o ChatGPT consultarem os dados da empresa. A mesma URL atende três perfis e o e-mail do login decide qual. Cada perfil consulta por um papel próprio do PostgreSQL, somente leitura, então o que a pessoa enxerga é um limite do banco e não uma checagem no código. Colunas de segredo ficam fora do `GRANT`, as consultas rodam em transação `READ ONLY` com teto de tempo e de linhas, e o acesso é reconferido contra as permissões do aplicativo a cada minuto. Para os indicadores oficiais, as ferramentas devolvem o número calculado pela mesma regra da tela, em vez de deixar o modelo improvisar o SQL.

**Capacity da operação e motor de atribuição.** Calcula quanto da capacidade de cada pessoa e de cada equipe está tomada, em pontos ponderados pelo plano do cliente, e sugere o responsável por uma conta nova. As regras são funções puras com teste. Os pesos e limites saíram do código e viraram uma configuração versionada, gravada só por acréscimo, com concorrência otimista (quem salva sobre uma versão antiga recebe `409`) e uma simulação que mostra o antes e o depois de cada equipe sem gravar nada.

**Painéis de diretoria conferidos com o Financeiro.** Resultado em caixa e em competência, fluxo de caixa projetado, inadimplência e contribuição por squad com margem após impostos, após comercial e final. Antes de fechar, cada indicador foi comparado com o módulo Financeiro: 51 comparações, 36 idênticas ao centavo e 15 diferenças explicadas e documentadas, todas de regra e nenhuma de conta.

Também no Synapse:

- **Churn e reporte da operação:** importação diária dos pedidos de cancelamento do ClickUp, LT e LTV dos clientes perdidos e um reporte que compara o mês com o mesmo trecho do mês anterior.
- **Growth:** Orçado × Realizado com o investimento de Meta Ads, Google Ads e TikTok Ads lido das plataformas, células auditáveis (cada número abre os registros que o compõem) e sincronização diária do Instagram orgânico.
- **Receita:** uma régua única define o que é venda ganha, e todos os painéis leem dela.
- **CRM:** social selling com a conversa da DM do Instagram no card, comissões por competência com extrato do vendedor e presença do Google Meet marcando o no-show.

## Creator Academy

Produto de assinatura para creators de conteúdo, com aulas e campanhas pagas por marcas. Tem dois lados: a área de membros da creator e a área da marca, que contrata, abre campanhas e seleciona creators.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/creator-academy-dark.svg">
  <img src="assets/creator-academy-light.svg" alt="Arquitetura da Creator Academy: creators, marcas, compradores e equipe usam uma aplicação TanStack Start em Cloudflare Workers, com agente de atendimento, régua de cobrança e um Worker isolado para o campo do cartão, sobre Supabase e integrações com Asaas, Claude, Resend, Meta e o Synapse." width="100%">
</picture>

| Camada | A plataforma |
| :-- | :-- |
| Aplicação | TanStack Start (React 19, SSR e rotas de API), TypeScript, Tailwind CSS, Radix UI |
| Execução | Cloudflare Workers, com limite de requisições por rota |
| Dados | Supabase: PostgreSQL com Row Level Security, Auth e Storage |
| Pagamentos | Asaas: cartão recorrente, Pix Automático e subcontas |
| IA | Claude API no atendimento e no assistente do checkout |
| Entrega | Três ambientes com banco próprio, mais de 25 flags de funcionalidade, GitHub Actions |
| Testes | 259 arquivos de teste; o deploy para se faltar migração, segredo ou variável |

### O que eu construí

Pagamentos, atendimento com IA e a área das marcas: 210 dos 495 PRs do repositório.

**Agente de atendimento com identidade verificada.** Um laço de ferramentas com o Claude, rodando no próprio Worker, que resolve sozinho os pedidos de acesso à conta e encaminha para uma pessoa o que nenhuma ferramenta resolve. O desenho parte de que o modelo não decide identidade. O histórico fica no servidor, o código de verificação é digitado num campo fora do chat e validado sem passar pelo modelo, e nenhuma ferramenta aceita um identificador de conta escrito pelo modelo: só uma referência devolvida por uma leitura anterior e reconferida no servidor. Cada turno tem teto de chamadas e de tempo, e toda ação executada fica registrada com os eventos que gerou.

**Checkout próprio com o cartão isolado.** Checkout de assinatura sobre o Asaas, com cartão recorrente, Pix Automático, cupons com duração e ofertas editáveis para teste de preço. O campo do cartão é um iframe servido por um Worker separado, sem dependências, sem log e sem banco: o número do cartão só existe em memória durante a requisição. A página de pagamento tem inventário de scripts e CSP com relatório e alerta de alteração (requisitos 6.4.3 e 11.6.1 do PCI DSS), e a conversão é enviada à Meta pelo servidor.

**Régua de cobrança de 30 dias.** Quando uma renovação é recusada, o sistema abre um caso e conduz a sequência de avisos até o pagamento, o cancelamento ou o encerramento. O calendário muda conforme o meio de pagamento e a plataforma de origem da assinatura, há intervalo mínimo entre contatos e cada passo tem a própria flag. Entrou em produção como todo o resto: primeiro desligada, depois em ensaio na homologação, e só então enviando.

Também na Creator Academy:

- **Área das marcas:** checkout B2B com Pix Automático e cupons, e abertura da subconta no Asaas pela própria tela, com envio de documentos.
- **Cancelamento e retenção:** pedido de cancelamento e reembolso pelo perfil, com questionário e oferta para ficar. Reativação de quem saiu por falha de pagamento e downgrade de plano estão implementados atrás de flag.
- **Vigia de segurança:** um Worker separado acompanha papéis de equipe, contas novas e sessões. Ele não entra no banco: lê um resumo de formato fixo, e é só isso que um segredo vazado alcançaria.

## Córtex

A plataforma de gestão anterior ao Synapse e a origem das regras que ele herdou. Reúne num PostgreSQL os dados que estavam espalhados em seis sistemas e entrega relatórios, financeiro e acompanhamento da operação sobre essa base.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/cortex-dark.svg">
  <img src="assets/cortex-light.svg" alt="Arquitetura do Córtex: dados do Conta Azul, ClickUp, Bitrix24, Inhire, Meta Ads e Google Ads são carregados em PostgreSQL, com um schema por fonte, um modelo do aplicativo e uma camada de views de leitura, e servem uma aplicação em React e Express com relatório mensal, financeiro, operação, comercial e painéis de diretoria." width="100%">
</picture>

### O que eu construí

Autor principal: 340 dos 504 PRs e mais de 5.300 commits.

- **Hub de dados:** financeiro (Conta Azul), operação (ClickUp), comercial (Bitrix24), pessoas (Inhire) e mídia (Meta Ads e Google Ads) carregados em PostgreSQL, com um schema por fonte, o modelo do aplicativo e uma camada de views para os painéis. O CNPJ do cliente liga o financeiro à operação.
- **Relatório mensal automático:** a apresentação de resultados da empresa montada direto do banco, com churn, NRR, cross-sell e ranking por squad.
- **Financeiro e operação:** fluxo de caixa, inadimplência e cobrança, churn, capacity e reporte por squad. As réguas de churn e de receita nasceram aqui e foram levadas para o Synapse.
- **Escala:** cerca de 300 páginas, 190 arquivos de rota e 148 arquivos de teste.

## Como eu entrego

- **Novidade nasce desligada.** Flag por funcionalidade, ensaio em homologação e só então produção.
- **Número só fecha conferido contra a fonte.** Financeiro, CRM e operação precisam contar a mesma história, e a diferença que sobra fica escrita.
- **Regra de negócio em função pura, com teste.** Tela e rota só leem o resultado.
- **Um assunto por PR,** com título que diz o que muda para quem usa.
- **IA no produto e no processo:** agentes e MCP no que entrego, Claude Code no desenvolvimento.

## Stack

| Área | Tecnologias |
| :-- | :-- |
| Linguagens | TypeScript, SQL, Python |
| Interface | React, TanStack Start, Vite, Zustand, Tailwind CSS, Radix UI, ECharts |
| Servidor | Node.js, Express, Cloudflare Workers, Zod, Drizzle ORM |
| Dados | PostgreSQL (Cloud SQL e Supabase), Row Level Security, modelagem e migrações em SQL |
| IA | Claude API, uso de ferramentas, Model Context Protocol |
| Infraestrutura | Google Cloud, Cloudflare, Docker, GitHub Actions |
| Integrações | Asaas, Meta Ads e Conversions API, Google Ads, TikTok Ads, GA4, Instagram, ClickUp, Conta Azul |

## Projetos pessoais

| Projeto | O que é | Stack |
| :-- | :-- | :-- |
| [elo-saude](https://github.com/Warleypablo/elo-saude) | Acompanhamento remoto de saúde de idosos por smartwatch: backend, simulador de relógio e aplicativo do tutor. | TypeScript |
| [sec-analyzer](https://github.com/Warleypablo/sec-analyzer) | Analisador de segurança para aplicações web com Supabase: varre headers, storage, funções e bundle e gera o relatório com apoio do Claude. | Node.js |
| [auto-report](https://github.com/Warleypablo/auto-report) | Relatórios de desempenho de clientes em Google Slides, a partir de planilhas e conectores de mídia (Meta Ads, Google Ads, GA4). | Python |
| [newsistem](https://github.com/Warleypablo/newsistem) | Integração entre ClickUp e Conta Azul, com um chat que responde perguntas sobre contas a receber. | Python, Flask |
