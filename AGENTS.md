# AGENTS.md — Ponto de Entrada Arkhe V1

Este projeto utiliza o **Arkhe V1** (scaffolding de engenharia de software orientada por IA).

## 0. Layout

O Arkhe vive numa pasta própria dentro do projeto do usuário (ex.: `<projeto>/arkhe/`, ignorada pelo Git; instalada por `install.sh`). Os caminhos `.arkhe/` e `.agents/skills/` deste arquivo são **relativos à pasta do Arkhe**. A documentação do projeto (`docs/` e diagramas) é escrita **fora** dela, na raiz do projeto (`docs_dir` em `.arkhe/config.json`; modelos em `docs/` da pasta do Arkhe).

## 1. Como Operar Neste Repositório (Carregamento Progressivo)

**Nunca leia o repositório inteiro nem todo o histórico de uma vez.** Antes de implementar qualquer alteração:

1. Leia `.arkhe/protocol.md` (regras normativas do processo, pipeline, Kanban e métricas).
2. Leia `.arkhe/state.md` e `.arkhe/project.md` (estado atual compacto e contexto).
3. Consulte `.arkhe/code-rules.md` (ao escrever/revisar código) e `.arkhe/conversation-rules.md` (ao explicar, perguntar ou pedir decisões).
4. Separe ou localize a(s) tarefa(s) em `.arkhe/tasks/ARK-XXX.json` **antes** de iniciar o fluxo (ver `.arkhe/tasks/SCHEMA.md`).
5. Consulte `.arkhe/decisions.md`, `.arkhe/specs/` e apenas os arquivos dos módulos afetados.
6. Carregue **somente** as skills pertinentes em `.agents/skills/<nome>/SKILL.md`.

## 2. Catálogo Canônico de Skills (`.agents/skills/`)

A única fonte de verdade das skills é `.agents/skills/<nome>/SKILL.md`:

- `arkhe` — Orquestrador central, separação de tarefas Kanban, classificação (`simples | moderada | critica`) e métricas.
- `grill-me` — Investigação de ambiguidades (1 pergunta por vez + recomendação).
- `spec-driven` — Especificações verificáveis em `.arkhe/specs/` (explícito vs. delegado vs. inferido).
- `architecture` — Estrutura proporcional e registro de decisões em `.arkhe/decisions.md`.
- `implementation` — Alterações incrementais fiéis aos contratos, sem refatoração fora do escopo.
- `tdd` — Testes orientados a comportamento, contratos e regressão.
- `debugging` — Reprodução, evidências e isolamento de causa raiz antes de editar código.
- `review` — Auditoria por gravidade com evidências (reprovação retorna a tarefa para `implementacao`).
- `simplifier` — Remoção de complexidade acidental preservando comportamento e testes.
- `security` — Análise da superfície de ataque real sem promessas falsas de segurança absoluta.
- `documentation` — Sincronização de `docs/`, diagramas `.excalidraw`, `state.md` e `journal/`.
- `teaching` — Ensino interativo sob demanda baseado no código real (somente leitura).
- `caveman` — Comunicação e resumos concisos sem perda de precisão técnica.

## 3. Compatibilidade e Adaptação por Agente

- **Antigravity, Codex, Gemini CLI e OpenCode:** descobrem `AGENTS.md` e `.agents/skills/*/SKILL.md` diretamente.
- **Claude Code:** lê `CLAUDE.md` na raiz, mas busca skills nativas em `.claude/skills/`. Se você for o **Claude Code**, leia as skills diretamente em `.agents/skills/<skill>/SKILL.md` sob demanda **ou**, quando o usuário desejar comandos `/skill` nativos no Claude Code, clone/sincronize `.agents/skills/` para `.claude/skills/` (ex.: `node scripts/sync-arkhe.mjs --sync-claude` ou cópia direta de pasta), mantendo sempre `.agents/skills/` como fonte única de verdade.
- **Cursor:** lê `AGENTS.md` e `.cursor/rules/arkhe.mdc`. Consulte `.agents/skills/<skill>/SKILL.md` diretamente sob demanda (ou espelhe a partir de `AGENTS.md`/`.agents/skills/` caso configure comandos locais do Cursor).
- **Agentes sem acesso ao sistema de arquivos (chat web):** consulte `docs/limitations-no-fs.md`.

## 4. Regras Inegociáveis

- Obtenha timestamps do **relógio real do sistema operacional** (nunca invente horários, tokens ou saídas de testes).
- Diferencie validações em: `Testado e aprovado`, `Testado e reprovado`, `Não testado` ou `Não aplicável`.
- Nunca armazene segredos/credenciais em `.arkhe/` e nunca execute `commit`, `push`, deploy ou operações destrutivas sem autorização explícita.
