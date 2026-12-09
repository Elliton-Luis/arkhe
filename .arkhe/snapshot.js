window.ARKHE_SNAPSHOT = {
 "source_label": "Snapshot (.arkhe/snapshot.js)",
 "project_name": "Projeto Arkhe",
 "state_md": "# Estado Atual do Projeto (`state.md`)\n\n> **Regra:** Este arquivo deve permanecer compacto (máximo ~60 linhas). Ele deve ser suficiente para qualquer agente retomar o trabalho sem reler `docs/arkhe/journal/`.\n\n- **Última atualização:** 2026-12-07\n- **Fase atual:** Projeto pronto para inicialização (ou adoção em repositório existente)\n- **Tarefa ativa:** `ARK-001` (`backlog` — Inicialização e definição do escopo do projeto)\n- **Saúde da build / testes:** `Não aplicável` (nenhum código de aplicação gerado ainda)\n\n## Resumo Executivo do Momento\nO scaffolding **Arkhe V1** está instalado e operacional. Ainda não há código de domínio da aplicação do usuário configurado neste diretório.\n\n## Próximos Passos Recomendados\n1. Abrir `painel.html` no navegador (em **Início**, escolher *Criar um novo projeto* ou *Entender o projeto*) **ou** conversar diretamente com o agente informando a intenção inicial.\n2. Preencher `docs/arkhe/project.md`, registrar decisões iniciais em `docs/arkhe/decisions.md` e decompor o primeiro fluxo em `docs/arkhe/tasks/`.\n\n## Bloqueios ou Pendências Humanas\n- Nenhum bloqueio técnico. Aguardando intenção inicial do usuário.\n\n## Pontos de Entrada Atuais\n- `AGENTS.md`: Instruções centrais para qualquer agente de IA.\n- `painel.html`: Painel offline com **Início** (assistente de prompts) e **Meu projeto** (Resumo, Tarefas, Documentos e Histórico).\n- `docs/`: Documentação viva do projeto; `docs/arkhe/`: memória do processo (este arquivo, decisões, tarefas).\n- `arkhe/.arkhe/protocol.md`: Protocolo completo de desenvolvimento.\n",
 "project_md": "# Contexto do Projeto\n\n> Preencha este arquivo ao iniciar ou adotar um projeto com o Arkhe (via `painel.html` ou diretamente com o agente). Mantenha-o enxuto: ele descreve **o que o projeto é**, não o histórico diário.\n\n## Identificação\n- **Nome:** [A definir]\n- **Ideia principal:** [A definir]\n- **Status do ciclo de vida:** Inicialização (`scaffolding` pronto)\n\n## Problema e Público\n- **Problema resolvido:** [A definir]\n- **Público-alvo:** [A definir]\n\n## Escopo Essencial\n- [A definir na descoberta ou no modo \"Criar um novo projeto\" do painel]\n\n## Escopo Desejável (Não bloqueante para V1)\n- [Opcional]\n\n## Fora de Escopo (O que explicitamente NÃO deve fazer)\n- [Restrições negativas explícitas do usuário]\n\n## Restrições e Preferências Técnicas\n- **Plataformas de execução:** [Definido / Delegado ao agente]\n- **Stack / Tecnologias obrigatórias:** [Nenhuma imposta pelo Arkhe]\n- **Tecnologias proibidas:** [Nenhuma por padrão]\n- **Autenticação / Persistência / Pagamentos / Dados pessoais:** [A definir]\n- **Ambiente de publicação:** [A definir]\n\n## Invariantes (Comportamentos que não podem falhar)\n- [Listar garantias críticas do sistema]\n\n## Critérios Globais de Sucesso\n- [Como saberemos que a entrega atingiu o objetivo]\n",
 "decisions_md": "# Registro de Decisões (`decisions.md`)\n\n> Registre aqui decisões arquiteturais, técnicas e de produto relevantes — inclusive **decisões delegadas ao agente** que foram inferidas. Nunca contradiga requisitos explícitos do usuário.\n\n## Formato Padrão\n\n```markdown\n### ADR-XXX: [Título curto da decisão]\n- **Data:** YYYY-MM-DD\n- **Origem:** [Definido pelo usuário | Delegado ao agente (inferência) | Restrição externa]\n- **Status:** [Aceita | Substituída por ADR-YYY]\n- **Contexto:** [Qual problema ou escolha precisava ser resolvido]\n- **Decisão:** [O que foi escolhido objetivamente]\n- **Justificativa e Trade-offs:** [Por que esta opção e o que deixamos de ganhar]\n- **Arquivos / Módulos afetados:** [Caminhos relevantes]\n```\n\n---\n\n### ADR-000: Adoção do Scaffolding Arkhe V1\n- **Data:** 2026-12-06\n- **Origem:** Definido pelo usuário\n- **Status:** Aceita\n- **Contexto:** Necessidade de conduzir o desenvolvimento assistido por IA com previsibilidade, memória persistente, tarefas rastreáveis em JSON e baixo desperdício de tokens, sem acoplar o software final a nenhum framework ou plataforma.\n- **Decisão:** Manter o core do Arkhe em `arkhe/` (ignorado pelo Git) e a memória do projeto (estado, decisões, tarefas Kanban, specs, diário e métricas) em `docs/arkhe/`, versionada junto com o código; `arkhe/.agents/skills/` é a fonte única das skills.\n- **Justificativa e Trade-offs:** Mantém zero dependências de runtime na aplicação desenvolvida e total portabilidade entre agentes (Codex, Claude Code, Cursor, OpenCode, Gemini CLI, Antigravity) e sistemas operacionais.\n- **Arquivos / Módulos afetados:** `AGENTS.md`, `docs/arkhe/`, `arkhe/`.\n",
 "tasks": [
  {
   "id": "ARK-001",
   "parent": null,
   "title": "Definir escopo inicial do projeto",
   "summary": "Capturar intenção humana, preencher docs/arkhe/project.md, registrar decisões iniciais e decompor as primeiras tarefas de implementação.",
   "type": "discovery",
   "complexity": "moderada",
   "priority": "alta",
   "state": "backlog",
   "depends_on": [],
   "spec_ref": null,
   "affected_modules": [
    "docs/arkhe/project.md",
    "docs/arkhe/decisions.md",
    "docs/arkhe/state.md"
   ],
   "acceptance_criteria": [
    "Objetivo, problema e público-alvo registrados em docs/arkhe/project.md",
    "Decisões definidas pelo usuário separadas das decisões delegadas ao agente",
    "Próximas tarefas criadas em docs/arkhe/tasks/ antes do início da implementação"
   ],
   "validation": {
    "status": "Não aplicável",
    "evidence": "Tarefa inicial aguardando definição do projeto pelo usuário."
   },
   "created_at": "2026-12-06T23:35:00-03:00",
   "updated_at": "2026-12-06T23:35:00-03:00",
   "transitions": [
    {
     "timestamp": "2026-12-06T23:35:00-03:00",
     "from": null,
     "to": "backlog",
     "reason": "Scaffolding Arkhe V1 inicializado",
     "agent": "arkhe-scaffolding"
    }
   ],
   "metrics": {
    "elapsed_seconds": 0,
    "active_seconds": 0,
    "blocked_seconds": 0,
    "stage_seconds": {
     "especificacao": 0,
     "implementacao": 0,
     "validacao": 0
    },
    "review_cycles": 0,
    "first_pass_approved": null,
    "regressions_count": 0,
    "reopened_count": 0,
    "tests_passed": 0,
    "tests_total": 0,
    "tokens_used": null,
    "human_interventions": 0
   }
  }
 ],
 "docs": {
  "docs/arkhe/decisions.md": "# Registro de Decisões (`decisions.md`)\n\n> Registre aqui decisões arquiteturais, técnicas e de produto relevantes — inclusive **decisões delegadas ao agente** que foram inferidas. Nunca contradiga requisitos explícitos do usuário.\n\n## Formato Padrão\n\n```markdown\n### ADR-XXX: [Título curto da decisão]\n- **Data:** YYYY-MM-DD\n- **Origem:** [Definido pelo usuário | Delegado ao agente (inferência) | Restrição externa]\n- **Status:** [Aceita | Substituída por ADR-YYY]\n- **Contexto:** [Qual problema ou escolha precisava ser resolvido]\n- **Decisão:** [O que foi escolhido objetivamente]\n- **Justificativa e Trade-offs:** [Por que esta opção e o que deixamos de ganhar]\n- **Arquivos / Módulos afetados:** [Caminhos relevantes]\n```\n\n---\n\n### ADR-000: Adoção do Scaffolding Arkhe V1\n- **Data:** 2026-12-06\n- **Origem:** Definido pelo usuário\n- **Status:** Aceita\n- **Contexto:** Necessidade de conduzir o desenvolvimento assistido por IA com previsibilidade, memória persistente, tarefas rastreáveis em JSON e baixo desperdício de tokens, sem acoplar o software final a nenhum framework ou plataforma.\n- **Decisão:** Manter o core do Arkhe em `arkhe/` (ignorado pelo Git) e a memória do projeto (estado, decisões, tarefas Kanban, specs, diário e métricas) em `docs/arkhe/`, versionada junto com o código; `arkhe/.agents/skills/` é a fonte única das skills.\n- **Justificativa e Trade-offs:** Mantém zero dependências de runtime na aplicação desenvolvida e total portabilidade entre agentes (Codex, Claude Code, Cursor, OpenCode, Gemini CLI, Antigravity) e sistemas operacionais.\n- **Arquivos / Módulos afetados:** `AGENTS.md`, `docs/arkhe/`, `arkhe/`.\n",
  "docs/architecture.md": "# Visão Geral da Arquitetura\n\n> **Nota para o agente:** Atualize este documento com evidências reais do repositório assim que a arquitetura da aplicação do usuário for definida ou alterada.\n\n## 1. Resumo Arquitetural\n- **Estilo adotado:** [A definir conforme requisitos — ex.: Monólito modular / CLI / SPA estática / API REST]\n- **Diagrama principal:** [`docs/diagrams/arkhe-architecture.excalidraw`](./diagrams/arkhe-architecture.excalidraw) (substitua ou complemente com `system-architecture.excalidraw` do projeto desenvolvido)\n- **Decisões de referência:** [`docs/arkhe/decisions.md`](./arkhe/decisions.md)\n\n## 2. Mapa de Responsabilidades dos Módulos\n\n| Módulo / Caminho | Responsabilidade Principal | Entradas / Contratos | Não Faz (Fronteira) |\n| :--- | :--- | :--- | :--- |\n| `painel.html` | Interface offline (**Início** e **Meu projeto**) e motor determinístico de prompts Arkhe | Memória `docs/arkhe/` e formulários do usuário | Não executa IA nem backend |\n| `docs/arkhe/` | Memória versionada do projeto: estado, decisões, tarefas Kanban JSON, specs e métricas | Leitura/escrita por agentes e humanos | Não é dependência de runtime da aplicação |\n| `.agents/skills/` | 16 procedimentos especializados carregados sob demanda | Acionadas conforme risco da tarefa | Não impõem stack ao software do usuário |\n\n*(Adicione abaixo os módulos de código-fonte da aplicação assim que forem criados.)*\n\n## 3. Comunicação entre Componentes\n- Descreva protocolos internos (chamadas diretas de função, eventos, HTTP/JSON, filas, IPC) e como erros atravessam as fronteiras entre módulos.\n\n## 4. Pontos de Entrada\n- **Scaffolding / Painel:** `painel.html` (via navegador `file://`) e `AGENTS.md` (via agente de IA).\n- **Aplicação do usuário:** `[A preencher com o caminho real — ex.: src/main.ts, app.py, index.html]`.\n\n## 5. Dependências Internas e Externas\n\n### Dependências do Scaffolding Arkhe\n- **Runtime:** Zero dependências externas.\n\n### Dependências da Aplicação Desenvolvida\n| Pacote / Serviço | Versão | Finalidade | Crítica? |\n| :--- | :--- | :--- | :--- |\n| `[A preencher]` | `-` | `-` | `-` |\n\n## 6. Instruções de Execução\n```bash\n# Painel Arkhe (sem instalação):\n# Abra painel.html diretamente no navegador (duplo clique ou file://)\n\n# Aplicação do projeto (atualizar quando definida):\n# [comando real de execução]\n```\n\n## 7. Instruções de Testes\n```bash\n# Testes e validação estrutural do Arkhe V1 (zero dependências externas, Node stdlib):\nnode tests/run-tests.mjs\n\n\n# Testes da aplicação do projeto (atualizar quando definidos):\n# [comando real de testes]\n```\n",
  "docs/contributing.md": "# Guia de Contribuição (Humanos e Agentes)\n\n## 1. Princípio Fundamental\nQualquer alteração relevante começa pela intenção e termina com código validado e documentação sincronizada.\n\n## 2. Fluxo para Humanos\n1. **Usando o Painel (`painel.html`):**\n   - Abra `painel.html` no navegador (funciona offline via `file://`).\n   - Use **Meu projeto** (Resumo e Tarefas) para inspecionar o estado atual (pelo menu `⋯` → *Carregar pasta do projeto…* ou pelo snapshot `.arkhe/snapshot.js`).\n   - Use a tela **Início** para gerar um prompt enxuto passo a passo e cole no seu agente preferido.\n2. **Sem o Painel (Direto no Agente ou Editor):**\n   - Basta pedir ao agente em linguagem natural. Se ele ler `AGENTS.md`, aplicará `.arkhe/protocol.md` automaticamente.\n\n## 3. Fluxo Obrigatório para Agentes\n1. Leia `docs/arkhe/state.md` antes de agir.\n2. Crie ou atualize a tarefa `docs/arkhe/tasks/ARK-XXX.json` com timestamps reais do sistema operacional.\n3. Siga somente as etapas proporcionais à complexidade (`simples`, `moderada` ou `critica`).\n4. Nunca marque uma tarefa como `concluido` sem registrar evidências reais de validação (`Testado e aprovado`, `Testado e reprovado`, `Não testado` ou `Não aplicável`) e atualizar os arquivos afetados em `docs/`.\n5. Nunca faça commits, pushes ou deploys sem pedido explícito do usuário.\n",
  "docs/data-model.md": "# Modelo Lógico de Dados\n\n> Caso o projeto não utilize persistência estruturada, registre aqui explicitamente: `Não aplicável a este projeto (sem persistência de domínio)` e explique onde o estado efêmero reside.\n\n## 1. Visão Geral de Persistência\n- **Mecanismo / Armazenamento:** `[A definir — ex.: SQLite, PostgreSQL, arquivos JSON locais, IndexedDB, Não aplicável]`\n- **Tratamento de dados pessoais (LGPD/PII):** `[A definir — listar campos sensíveis, retenção e proteção]`\n\n## 2. Entidades Principais\n\n### Entidade: `[NomeDaEntidade]`\n- **Arquivo / Schema no código:** `[caminho/real]`\n- **Ciclo de vida / Estados:** `[ex.: rascunho -> ativo -> arquivado]`\n\n| Atributo | Tipo Lógico | Obrigatório | Regra / Invariante |\n| :--- | :--- | :--- | :--- |\n| `id` | Identificador único | Sim | Imutável após criação |\n\n## 3. Relacionamentos e Integridade\n- Descreva cardinalidades (`1:1`, `1:N`, `N:M`), chaves estrangeiras e comportamento de exclusão/cascata.\n",
  "docs/diagrams/README.md": "# Diagramas Editáveis (`.excalidraw`)\n\nOs diagramas do projeto utilizam o formato aberto JSON do **Excalidraw** (`.excalidraw`). Eles podem ser visualizados diretamente na aba **Documentation** do `painel.html` (offline) ou editados em qualquer instância local/web do Excalidraw e extensões de editor (VS Code / Cursor Excalidraw extension).\n\n## Quando Criar ou Atualizar Diagramas\n\nGere diagramas **somente quando agregarem clareza real** ao projeto:\n- `system-architecture.excalidraw` — Arquitetura geral e fronteiras externas.\n- `data-model.excalidraw` — Modelo lógico de dados (quando houver múltiplas entidades relacionadas).\n- `flow-<nome>.excalidraw` — Fluxos de funcionalidades críticas ou assíncronas.\n- `module-deps.excalidraw` — Grafo de dependências entre módulos (em sistemas modulares médios/grandes).\n- `lifecycle-<entidade>.excalidraw` — Máquinas de estado / ciclos de vida importantes.\n\n> **Regra:** Nunca crie arquivos `.excalidraw` vazios ou fictícios apenas para preencher diretório.\n\n## Contrato JSON Mínimo Válido para Agentes\n\nPara economizar tokens e evitar desalinhamento visual ao gerar `.excalidraw`:\n1. Use grade espaçada (múltiplos de `20px`; distância mínima de `60px` a `100px` entre caixas).\n2. Dimensione a largura (`width`) das caixas proporcionalmente ao texto (`~9px` por caractere + `32px` de margem interna).\n3. Use elementos `rectangle`, `ellipse` ou `diamond` para nós, elementos `text` centralizados nas coordenadas da caixa e elementos `arrow` com `points: [[0, 0], [dx, dy]]` ligando as bordas exatas.\n4. Estrutura raiz obrigatória:\n   ```json\n   {\n     \"type\": \"excalidraw\",\n     \"version\": 2,\n     \"source\": \"https://excalidraw.com\",\n     \"elements\": [],\n     \"appState\": { \"viewBackgroundColor\": \"#ffffff\", \"gridSize\": 20 },\n     \"files\": {}\n   }\n   ```\n",
  "docs/flows/_template.md": "# Fluxo: [Nome da Funcionalidade ou Caso de Uso]\n\n- **Ponto de entrada:** `[Arquivo / Rota / Ação de UI]`\n- **Módulos envolvidos:** `[Módulo A -> Módulo B -> Persistência]`\n- **Especificação de origem:** `[docs/arkhe/specs/XXX.md]`\n\n## Passo a Passo Real\n1. **Gatilho:** `[Como o fluxo inicia]`\n2. **Validação:** `[Regras verificadas na entrada]`\n3. **Processamento:** `[Transformações e regras de negócio executadas]`\n4. **Persistência / Efeitos:** `[O que muda no estado ou sistemas externos]`\n5. **Resposta:** `[O que o usuário ou chamador recebe]`\n\n## Caminhos de Exceção\n- **Caso `[erro X]`:** `[Comportamento exato e código/mensagem retornada]`\n",
  "docs/index.md": "# Índice da Documentação Viva (`docs/`)\n\n> Esta documentação é mantida viva pelo agente durante o desenvolvimento (via skill `documentation`). Uma mudança estrutural somente está concluída quando os documentos afetados aqui estão sincronizados com o código real.\n\n## Navegação Rápida\n\n1. **[Visão Geral da Arquitetura e Operação](./architecture.md)**\n   - Arquitetura, mapa de responsabilidades, comunicação entre componentes, pontos de entrada, dependências, execução e testes.\n2. **[Modelo Lógico de Dados](./data-model.md)**\n   - Entidades, relacionamentos, invariantes de persistência e dados sensíveis (quando aplicável).\n3. **[Módulos do Sistema (`modules/`)](./modules/_template.md)**\n   - Contratos, responsabilidades e fronteiras de cada módulo relevante.\n4. **[Fluxos de Funcionalidades (`flows/`)](./flows/_template.md)**\n   - Passo a passo de casos de uso importantes ponta a ponta.\n5. **[Diagramas Editáveis (`diagrams/`)](./diagrams/README.md)**\n   - Diagrama real do scaffolding: [`arkhe-architecture.excalidraw`](./diagrams/arkhe-architecture.excalidraw).\n6. **[Decisões Arquiteturais (`docs/arkhe/decisions.md`)](./arkhe/decisions.md)**\n   - Histórico de escolhas técnicas, inferências delegadas e trade-offs.\n7. **[Guia de Contribuição](./contributing.md)**\n   - Como humanos e agentes colaboram neste repositório.\n8. **[Limitações sem Sistema de Arquivos](./limitations-no-fs.md)**\n   - Regras de uso com assistentes restritos a chat web.\n",
  "docs/limitations-no-fs.md": "# Limitações de Agentes sem Acesso ao Sistema de Arquivos\n\nO Arkhe V1 foi projetado prioritariamente para agentes com leitura e escrita local no repositório (como **Codex**, **Claude Code**, **Cursor**, **OpenCode**, **Gemini CLI** e **Antigravity**), mas também pode ser utilizado parcialmente com assistentes baseados apenas em chat web (ChatGPT Web, Claude Web, Gemini Web) desde que as limitações abaixo sejam respeitadas.\n\n## O que muda sem acesso direto ao disco\n\n| Capacidade | Agente com Sistema de Arquivos | Agente Apenas em Chat Web |\n| :--- | :--- | :--- |\n| Descoberta de `AGENTS.md` e `docs/arkhe/` | Automática / leitura sob demanda | O humano precisa anexar `protocol.md`, `state.md` e a skill pertinente |\n| Criação e transição de `docs/arkhe/tasks/*.json` | Direta no disco com relógio do SO | O agente gera o bloco JSON e o humano salva; **timestamps não vêm do SO local** (`timestamp: null` ou preenchido pelo humano) |\n| Execução real de testes (`tdd`) | Executada e comprovada no terminal | **Impossível comprovar execução** — toda validação deve ser marcada como `Não testado` até que o humano rode localmente |\n| Revisão e depuração (`review`, `debugging`) | Inspeciona todos os módulos afetados | Limitada estritamente aos trechos colados pelo usuário (risco maior de regressão em arquivos omitidos) |\n| Atualização de `.arkhe/snapshot.js` | Automática via `scripts/sync-arkhe.mjs` | Manual pelo usuário (ou leitura direta da pasta via botão \"Abrir pasta\" no `painel.html`) |\n\n## Fluxo Recomendado para Chat Web\n1. Use a tela **Início** do `painel.html` para gerar o prompt estruturado.\n2. Anexe `.arkhe/protocol.md`, `docs/arkhe/state.md` e apenas a skill principal da tarefa.\n3. Ao final da resposta, peça ao assistente o conteúdo atualizado de `docs/arkhe/state.md` e da tarefa `docs/arkhe/tasks/ARK-XXX.json` para salvar na pasta do projeto.\n4. Execute os testes localmente antes de marcar a tarefa como `concluido`.\n",
  "docs/modules/_template.md": "# Módulo: [Nome do Módulo]\n\n- **Caminho no código:** `[src/modulo/...]`\n- **Responsabilidade única:** `[Em uma frase, o que este módulo governa]`\n\n## Contratos Públicos (Entradas e Saídas)\n- `[Função / Endpoint / Evento]` — recebe `[X]`, retorna/produz `[Y]`, falha quando `[Z]`.\n\n## Dependências\n- **Internas:** `[Outros módulos consumidos]`\n- **Externas:** `[Bibliotecas ou APIs externas]`\n\n## Invariantes e Regras Críticas\n- `[O que nunca pode ser quebrado neste módulo]`\n\n## Testes Relacionados\n- `[tests/modulo.test.*]`\n"
 },
 "diagrams": {
  "docs/diagrams/arkhe-architecture.excalidraw": {
   "type": "excalidraw",
   "version": 2,
   "source": "https://excalidraw.com",
   "elements": [
    {
     "id": "title-main",
     "type": "text",
     "x": 240,
     "y": 30,
     "width": 560,
     "height": 35,
     "angle": 0,
     "strokeColor": "#1e1e1e",
     "backgroundColor": "transparent",
     "fillStyle": "solid",
     "strokeWidth": 2,
     "strokeStyle": "solid",
     "roughness": 0,
     "opacity": 100,
     "groupIds": [],
     "roundness": null,
     "seed": 101,
     "version": 1,
     "versionNonce": 1001,
     "isDeleted": false,
     "boundElements": null,
     "updated": 1733538000000,
     "link": null,
     "locked": false,
     "text": "ARKHE V1 — Arquitetura das 3 Camadas e Pipeline Kanban",
     "fontSize": 20,
     "fontFamily": 3,
     "textAlign": "center",
     "verticalAlign": "middle",
     "baseline": 22
    },
    {
     "id": "layer1-box",
     "type": "rectangle",
     "x": 60,
     "y": 100,
     "width": 260,
     "height": 270,
     "angle": 0,
     "strokeColor": "#1e3a8a",
     "backgroundColor": "#dbeafe",
     "fillStyle": "solid",
     "strokeWidth": 2,
     "strokeStyle": "solid",
     "roughness": 0,
     "opacity": 100,
     "groupIds": [],
     "roundness": {
      "type": 3
     },
     "seed": 102,
     "version": 1,
     "versionNonce": 1002,
     "isDeleted": false,
     "boundElements": [
      {
       "id": "arrow-l1-l2",
       "type": "arrow"
      }
     ],
     "updated": 1733538000000,
     "link": null,
     "locked": false
    },
    {
     "id": "layer1-text",
     "type": "text",
     "x": 80,
     "y": 118,
     "width": 220,
     "height": 180,
     "angle": 0,
     "strokeColor": "#1e3a8a",
     "backgroundColor": "transparent",
     "fillStyle": "solid",
     "strokeWidth": 1,
     "strokeStyle": "solid",
     "roughness": 0,
     "opacity": 100,
     "groupIds": [],
     "roundness": null,
     "seed": 103,
     "version": 1,
     "versionNonce": 1003,
     "isDeleted": false,
     "boundElements": null,
     "updated": 1733538000000,
     "link": null,
     "locked": false,
     "text": "1. Intenção Humana\n(painel.html — offline)\n\n• Overview & Métricas\n• Kanban de Tarefas\n• Documentation Viewer\n• Playground (6 Modos)\n• Timeline Cronológica",
     "fontSize": 15,
     "fontFamily": 3,
     "textAlign": "left",
     "verticalAlign": "top",
     "baseline": 15
    },
    {
     "id": "layer2-box",
     "type": "rectangle",
     "x": 390,
     "y": 100,
     "width": 270,
     "height": 270,
     "angle": 0,
     "strokeColor": "#065f46",
     "backgroundColor": "#d1fae5",
     "fillStyle": "solid",
     "strokeWidth": 2,
     "strokeStyle": "solid",
     "roughness": 0,
     "opacity": 100,
     "groupIds": [],
     "roundness": {
      "type": 3
     },
     "seed": 104,
     "version": 1,
     "versionNonce": 1004,
     "isDeleted": false,
     "boundElements": [
      {
       "id": "arrow-l1-l2",
       "type": "arrow"
      },
      {
       "id": "arrow-l2-l3",
       "type": "arrow"
      },
      {
       "id": "arrow-l2-pipe",
       "type": "arrow"
      }
     ],
     "updated": 1733538000000,
     "link": null,
     "locked": false
    },
    {
     "id": "layer2-text",
     "type": "text",
     "x": 410,
     "y": 118,
     "width": 230,
     "height": 240,
     "angle": 0,
     "strokeColor": "#065f46",
     "backgroundColor": "transparent",
     "fillStyle": "solid",
     "strokeWidth": 1,
     "strokeStyle": "solid",
     "roughness": 0,
     "opacity": 100,
     "groupIds": [],
     "roundness": null,
     "seed": 105,
     "version": 1,
     "versionNonce": 1005,
     "isDeleted": false,
     "boundElements": null,
     "updated": 1733538000000,
     "link": null,
     "locked": false,
     "text": "2. Protocolo & 16 Skills\n(AGENTS.md + .agents/skills/)\n\n• arkhe / tasks\n• simple-mode / grill-me\n• spec-driven / architecture\n• frontend-design / caveman\n• implementation / tdd\n• debugging / review\n• simplifier / security\n• documentation / teaching",
     "fontSize": 15,
     "fontFamily": 3,
     "textAlign": "left",
     "verticalAlign": "top",
     "baseline": 15
    },
    {
     "id": "layer3-box",
     "type": "rectangle",
     "x": 730,
     "y": 100,
     "width": 260,
     "height": 270,
     "angle": 0,
     "strokeColor": "#7c2d12",
     "backgroundColor": "#ffedd5",
     "fillStyle": "solid",
     "strokeWidth": 2,
     "strokeStyle": "solid",
     "roughness": 0,
     "opacity": 100,
     "groupIds": [],
     "roundness": {
      "type": 3
     },
     "seed": 106,
     "version": 1,
     "versionNonce": 1006,
     "isDeleted": false,
     "boundElements": [
      {
       "id": "arrow-l2-l3",
       "type": "arrow"
      }
     ],
     "updated": 1733538000000,
     "link": null,
     "locked": false
    },
    {
     "id": "layer3-text",
     "type": "text",
     "x": 750,
     "y": 118,
     "width": 220,
     "height": 180,
     "angle": 0,
     "strokeColor": "#7c2d12",
     "backgroundColor": "transparent",
     "fillStyle": "solid",
     "strokeWidth": 1,
     "strokeStyle": "solid",
     "roughness": 0,
     "opacity": 100,
     "groupIds": [],
     "roundness": null,
     "seed": 107,
     "version": 1,
     "versionNonce": 1007,
     "isDeleted": false,
     "boundElements": null,
     "updated": 1733538000000,
     "link": null,
     "locked": false,
     "text": "3. Memória Viva (docs/arkhe/)\n(Versionada no Git)\n\n• state.md & project.md\n• tasks/ARK-XXX.json\n• decisions.md & specs/\n• metrics/summary.json\n• journal/ & docs/",
     "fontSize": 15,
     "fontFamily": 3,
     "textAlign": "left",
     "verticalAlign": "top",
     "baseline": 15
    },
    {
     "id": "arrow-l1-l2",
     "type": "arrow",
     "x": 320,
     "y": 235,
     "width": 70,
     "height": 0,
     "angle": 0,
     "strokeColor": "#374151",
     "backgroundColor": "transparent",
     "fillStyle": "solid",
     "strokeWidth": 2,
     "strokeStyle": "solid",
     "roughness": 0,
     "opacity": 100,
     "groupIds": [],
     "roundness": {
      "type": 2
     },
     "seed": 108,
     "version": 1,
     "versionNonce": 1008,
     "isDeleted": false,
     "boundElements": null,
     "updated": 1733538000000,
     "link": null,
     "locked": false,
     "points": [
      [
       0,
       0
      ],
      [
       70,
       0
      ]
     ],
     "startBinding": {
      "elementId": "layer1-box",
      "focus": 0,
      "gap": 4
     },
     "endBinding": {
      "elementId": "layer2-box",
      "focus": 0,
      "gap": 4
     },
     "startArrowhead": null,
     "endArrowhead": "arrow"
    },
    {
     "id": "arrow-l2-l3",
     "type": "arrow",
     "x": 660,
     "y": 235,
     "width": 70,
     "height": 0,
     "angle": 0,
     "strokeColor": "#374151",
     "backgroundColor": "transparent",
     "fillStyle": "solid",
     "strokeWidth": 2,
     "strokeStyle": "solid",
     "roughness": 0,
     "opacity": 100,
     "groupIds": [],
     "roundness": {
      "type": 2
     },
     "seed": 109,
     "version": 1,
     "versionNonce": 1009,
     "isDeleted": false,
     "boundElements": null,
     "updated": 1733538000000,
     "link": null,
     "locked": false,
     "points": [
      [
       0,
       0
      ],
      [
       70,
       0
      ]
     ],
     "startBinding": {
      "elementId": "layer2-box",
      "focus": 0,
      "gap": 4
     },
     "endBinding": {
      "elementId": "layer3-box",
      "focus": 0,
      "gap": 4
     },
     "startArrowhead": "arrow",
     "endArrowhead": "arrow"
    },
    {
     "id": "pipe-box",
     "type": "rectangle",
     "x": 60,
     "y": 440,
     "width": 930,
     "height": 110,
     "angle": 0,
     "strokeColor": "#374151",
     "backgroundColor": "#f3f4f6",
     "fillStyle": "solid",
     "strokeWidth": 2,
     "strokeStyle": "solid",
     "roughness": 0,
     "opacity": 100,
     "groupIds": [],
     "roundness": {
      "type": 3
     },
     "seed": 110,
     "version": 1,
     "versionNonce": 1010,
     "isDeleted": false,
     "boundElements": [
      {
       "id": "arrow-l2-pipe",
       "type": "arrow"
      }
     ],
     "updated": 1733538000000,
     "link": null,
     "locked": false
    },
    {
     "id": "pipe-text",
     "type": "text",
     "x": 85,
     "y": 460,
     "width": 880,
     "height": 75,
     "angle": 0,
     "strokeColor": "#111827",
     "backgroundColor": "transparent",
     "fillStyle": "solid",
     "strokeWidth": 1,
     "strokeStyle": "solid",
     "roughness": 0,
     "opacity": 100,
     "groupIds": [],
     "roundness": null,
     "seed": 111,
     "version": 1,
     "versionNonce": 1011,
     "isDeleted": false,
     "boundElements": null,
     "updated": 1733538000000,
     "link": null,
     "locked": false,
     "text": "Kanban Integrado à Pipeline (Proporcional: Simples | Moderada | Crítica)\nBacklog  →  Especificação  →  Pronto  →  Implementação  ⇄  Validação (TDD / Review / Security)  →  Concluído\n[ Estados auxiliares: Bloqueado (máx. 3 ciclos de revisão) | Cancelado ]",
     "fontSize": 15,
     "fontFamily": 3,
     "textAlign": "center",
     "verticalAlign": "middle",
     "baseline": 15
    },
    {
     "id": "arrow-l2-pipe",
     "type": "arrow",
     "x": 525,
     "y": 370,
     "width": 0,
     "height": 70,
     "angle": 0,
     "strokeColor": "#374151",
     "backgroundColor": "transparent",
     "fillStyle": "solid",
     "strokeWidth": 2,
     "strokeStyle": "solid",
     "roughness": 0,
     "opacity": 100,
     "groupIds": [],
     "roundness": {
      "type": 2
     },
     "seed": 112,
     "version": 1,
     "versionNonce": 1012,
     "isDeleted": false,
     "boundElements": null,
     "updated": 1733538000000,
     "link": null,
     "locked": false,
     "points": [
      [
       0,
       0
      ],
      [
       0,
       70
      ]
     ],
     "startBinding": {
      "elementId": "layer2-box",
      "focus": 0,
      "gap": 4
     },
     "endBinding": {
      "elementId": "pipe-box",
      "focus": 0,
      "gap": 4
     },
     "startArrowhead": null,
     "endArrowhead": "arrow"
    }
   ],
   "appState": {
    "gridSize": 20,
    "viewBackgroundColor": "#ffffff"
   },
   "files": {}
  }
 },
 "journal": {}
};
