/* Empty-project snapshot and the filled demo project shown offline. */
const DEFAULT_EMPTY_SNAPSHOT = {
  source_label: "Estado inicial (docs/arkhe/)",
  project_name: "Projeto Arkhe (Aguardando Inicialização)",
  state_md: "# Estado Atual do Projeto\n\n- **Fase atual:** Pronto para inicialização\n- **Tarefa ativa:** `ARK-001` (`backlog`)\n\nPara ver o seu projeto aqui, use o menu **⋯ → Carregar pasta do projeto…** ou rode `node arkhe/scripts/sync-arkhe.mjs` e recarregue a página. Para começar, escolha uma opção em **Início**.",
  project_md: "# Contexto do Projeto\n\nNenhum projeto específico foi preenchido ainda em `docs/arkhe/project.md`.",
  decisions_md: "# Registro de Decisões\n\n### ADR-000: Adoção do Scaffolding Arkhe V1\n- **Data:** 2026-12-06\n- **Origem:** Definido pelo usuário\n- **Status:** Aceita\n- **Decisão:** Utilizar `docs/arkhe/` para memória, tarefas Kanban e documentação viva.",
  tasks: [
    {
      id: "ARK-001",
      title: "Definir escopo inicial do projeto",
      summary: "Capturar intenção humana, preencher docs/arkhe/project.md e separar primeiras tarefas.",
      type: "discovery",
      complexity: "moderada",
      priority: "alta",
      state: "backlog",
      depends_on: [],
      spec_ref: null,
      affected_modules: ["docs/arkhe/project.md", "docs/arkhe/decisions.md"],
      acceptance_criteria: ["Objetivo registrado em docs/arkhe/project.md", "Decisões explícitas separadas das delegadas"],
      validation: { status: "Não aplicável", evidence: "Aguardando início." },
      created_at: "2026-12-06T23:35:00-03:00",
      updated_at: "2026-12-06T23:35:00-03:00",
      transitions: [
        { timestamp: "2026-12-06T23:35:00-03:00", from: null, to: "backlog", reason: "Scaffolding inicializado", agent: "arkhe-scaffolding" }
      ]
    }
  ],
  docs: {
    "docs/index.md": "# Documentação Viva\n\nUse **Carregar pasta do projeto** ou mantenha `.arkhe/snapshot.js` atualizado para visualizar todos os documentos e diagramas `.excalidraw` do repositório."
  },
  diagrams: {},
  journal: {}
};

const DEMO_SNAPSHOT = {
  source_label: "Modo Demonstração (Projeto Exemplo: ContaClara)",
  /* Frozen "now" for metrics, so open tasks do not keep accruing time in the demo. */
  metrics_now: "2026-12-06T18:40:00-03:00",
  project_name: "ContaClara — Controle de Recibos para Autônomos",
  state_md: "# Estado Atual — ContaClara\n\n- **Última atualização:** 2026-12-06T18:40:00-03:00\n- **Fase atual:** Implementação do módulo de exportação CSV (`ARK-003`)\n- **Saúde dos testes:** `Testado e aprovado` (18/18 testes unitários passando)\n\n## Resumo Executivo\nMotor de cálculo de impostos e persistência SQLite concluídos (`ARK-001`, `ARK-002`). Exportação CSV em validação; integração PIX aguardando definição de chave pelo usuário (`ARK-004` bloqueada).",
  project_md: "# ContaClara\n\n- **Ideia principal:** Aplicativo local para autônomos emitirem recibos e acompanharem limite mensal do MEI.\n- **Público-alvo:** Prestadores de serviço sem conhecimento contábil.\n- **Não deve fazer:** Não armazenar senhas bancárias nem enviar dados para nuvem de terceiros.",
  decisions_md: "# Decisões — ContaClara\n\n### ADR-001: Persistência Local em SQLite\n- **Data:** 2026-12-05\n- **Origem:** Delegado ao agente (inferência)\n- **Status:** Aceita\n- **Decisão:** Usar SQLite nativo em arquivo único `dados.db` para garantir funcionamento 100% offline e backup por cópia simples.\n\n### ADR-002: Valores Monetários em Centavos Inteiros\n- **Data:** 2026-12-05\n- **Origem:** Delegado ao agente (inferência)\n- **Status:** Aceita\n- **Decisão:** Armazenar e calcular moedas como inteiros em centavos para eliminar erros de ponto flutuante IEEE-754.",
  tasks: [
    {
      id: "ARK-001",
      title: "Implementar cálculo de recibos e alerta de teto MEI",
      summary: "Regras de cálculo em centavos inteiros com alerta ao atingir 80% e 100% do limite anual proporcional.",
      type: "feature", complexity: "critica", priority: "alta", state: "concluido",
      depends_on: [], spec_ref: "docs/arkhe/specs/001-calculo-mei.md",
      affected_modules: ["src/domain/calculator.js", "tests/calculator.test.js"],
      acceptance_criteria: ["Zero erro de arredondamento em centavos", "Alerta disparado exatamente em >= 80%"],
      validation: { status: "Testado e aprovado", evidence: "node --test tests/calculator.test.js (12/12 aprovados)", tests_passed: 12, tests_total: 12, review: "subagente" },
      created_at: "2026-12-05T14:00:00-03:00", updated_at: "2026-12-05T15:10:00-03:00",
      transitions: [
        { timestamp: "2026-12-05T14:00:00-03:00", from: null, to: "especificacao", reason: "Início da especificação crítica", agent: "codex" },
        { timestamp: "2026-12-05T14:20:00-03:00", from: "especificacao", to: "implementacao", reason: "Spec 001 aprovada", agent: "codex" },
        { timestamp: "2026-12-05T14:55:00-03:00", from: "implementacao", to: "validacao", reason: "Testes TDD criados", agent: "codex" },
        { timestamp: "2026-12-05T15:10:00-03:00", from: "validacao", to: "concluido", reason: "Aprovado na 1ª revisão sem ressalvas", agent: "codex" }
      ]
    },
    {
      id: "ARK-002",
      title: "Criar repositório SQLite de recibos emitidos",
      summary: "Persistência transacional em arquivo único com migração inicial idempotente.",
      type: "feature", complexity: "moderada", priority: "alta", state: "concluido",
      depends_on: ["ARK-001"], spec_ref: "docs/arkhe/specs/002-persistencia.md",
      affected_modules: ["src/db/sqlite.js", "tests/sqlite.test.js"],
      acceptance_criteria: ["Escrita atômica", "Listagem por mês de competência"],
      validation: { status: "Testado e aprovado", evidence: "node --test tests/sqlite.test.js (6/6 aprovados)", tests_passed: 6, tests_total: 6, review: "sessão nova" },
      created_at: "2026-12-05T16:00:00-03:00", updated_at: "2026-12-05T17:30:00-03:00",
      transitions: [
        { timestamp: "2026-12-05T16:00:00-03:00", from: null, to: "pronto", reason: "Dependência ARK-001 concluída", agent: "claude-code" },
        { timestamp: "2026-12-05T16:10:00-03:00", from: "pronto", to: "implementacao", reason: "Início da persistência", agent: "claude-code" },
        { timestamp: "2026-12-05T16:50:00-03:00", from: "implementacao", to: "validacao", reason: "Submetido para revisão", agent: "claude-code" },
        { timestamp: "2026-12-05T17:05:00-03:00", from: "validacao", to: "implementacao", reason: "Revisão detectou falta de escape em filtro textual", agent: "claude-code" },
        { timestamp: "2026-12-05T17:30:00-03:00", from: "implementacao", to: "concluido", reason: "Query parametrizada validada", agent: "claude-code" }
      ]
    },
    {
      id: "ARK-003",
      title: "Exportar relatório mensal em CSV compatível com Excel PT-BR",
      summary: "Gerar CSV UTF-8 com BOM e separador ponto e vírgula para contabilidade.",
      type: "feature", complexity: "simples", priority: "media", state: "validacao",
      depends_on: ["ARK-002"], spec_ref: null,
      affected_modules: ["src/export/csv.js"],
      acceptance_criteria: ["Separador ';' e escape de fórmulas CSV Injection (=, +, -, @)"],
      validation: { status: "Não testado", evidence: "Aguardando execução do teste de segurança CSV Injection." },
      created_at: "2026-12-06T17:40:00-03:00", updated_at: "2026-12-06T18:25:00-03:00",
      transitions: [
        { timestamp: "2026-12-06T17:40:00-03:00", from: null, to: "implementacao", reason: "Fluxo simples iniciado", agent: "antigravity" },
        { timestamp: "2026-12-06T18:25:00-03:00", from: "implementacao", to: "validacao", reason: "Verificando mitigação CSV injection", agent: "antigravity" }
      ]
    },
    {
      id: "ARK-004",
      title: "Gerar payload QR Code PIX estático no recibo",
      summary: "Montar payload EMV BR Code offline sem API bancária.",
      type: "feature", complexity: "moderada", priority: "media", state: "bloqueado",
      depends_on: ["ARK-001"], spec_ref: null,
      affected_modules: ["src/pix/brcode.js"],
      acceptance_criteria: ["CRC16-CCITT válido conforme manual BACEN"],
      validation: { status: "Não aplicável", evidence: "Bloqueada aguardando resposta humana." },
      created_at: "2026-12-06T18:00:00-03:00", updated_at: "2026-12-06T18:35:00-03:00",
      transitions: [
        { timestamp: "2026-12-06T18:00:00-03:00", from: null, to: "especificacao", reason: "Levantamento de campos PIX", agent: "antigravity" },
        { timestamp: "2026-12-06T18:35:00-03:00", from: "especificacao", to: "bloqueado", reason: "Aguardando usuário confirmar se aceita múltiplas chaves PIX por perfil", agent: "antigravity" }
      ]
    }
  ],
  docs: {
    "docs/architecture.md": "# Arquitetura — ContaClara\n\nMonólito local em Node.js sem dependências de runtime externas (`node:sqlite` + UI HTML local).\n\n## Módulos\n- `src/domain/calculator.js` — Regras fiscais e cálculo em centavos.\n- `src/db/sqlite.js` — Persistência atômica.\n- `src/export/csv.js` — Exportação contábil segura.",
    "docs/arkhe/specs/001-calculo-mei.md": "# Spec 001 — Cálculo de Recibos e Teto MEI\n\n## Requisitos Explícitos\n- Alertar o autônomo antes de estourar o limite anual.\n\n## Decisões Delegadas\n- Uso de centavos inteiros (`ADR-002`)."
  },
  diagrams: {
    "docs/diagrams/contaclara-flow.excalidraw": {
      type: "excalidraw", version: 2, source: "https://excalidraw.com",
      elements: [
        { id: "b1", type: "rectangle", x: 50, y: 70, width: 200, height: 80, strokeColor: "#1e3a8a", backgroundColor: "#dbeafe", strokeWidth: 2 },
        { id: "t1", type: "text", x: 70, y: 92, width: 160, height: 40, text: "Recibo Emitido\n(Entrada Usuário)", fontSize: 15, strokeColor: "#1e3a8a", textAlign: "center" },
        { id: "b2", type: "rectangle", x: 320, y: 70, width: 220, height: 80, strokeColor: "#065f46", backgroundColor: "#d1fae5", strokeWidth: 2 },
        { id: "t2", type: "text", x: 340, y: 92, width: 180, height: 40, text: "Calculator (Centavos)\n& Alerta Teto MEI", fontSize: 15, strokeColor: "#065f46", textAlign: "center" },
        { id: "b3", type: "rectangle", x: 610, y: 70, width: 190, height: 80, strokeColor: "#7c2d12", backgroundColor: "#ffedd5", strokeWidth: 2 },
        { id: "t3", type: "text", x: 630, y: 92, width: 150, height: 40, text: "SQLite Local\n(dados.db)", fontSize: 15, strokeColor: "#7c2d12", textAlign: "center" },
        { id: "a1", type: "arrow", x: 250, y: 110, points: [[0, 0], [70, 0]], strokeColor: "#374151", strokeWidth: 2 },
        { id: "a2", type: "arrow", x: 540, y: 110, points: [[0, 0], [70, 0]], strokeColor: "#374151", strokeWidth: 2 }
      ],
      appState: { viewBackgroundColor: "#ffffff" }, files: {}
    }
  },
  journal: {
    "docs/arkhe/journal/2026-12-05-fundacao.md": "# 2026-12-05 — Motor de cálculo e SQLite concluídos\n\n- **Tarefas:** `ARK-001`, `ARK-002`\n- **O que mudou:** Implementado cálculo em centavos e repositório SQLite parametrizado após 1 ciclo de revisão.\n- **Validações:** `Testado e aprovado` (18/18 testes)."
  }
};
