# AGENTS.md — Ponto de Entrada Arkhe V1

Este projeto utiliza o **Arkhe V1** (scaffolding de engenharia de software orientada por IA).

## 0. Layout

- **Core** (`<projeto>/arkhe/`, ignorado pelo Git, atualizado com `git pull`): protocolo, regras, skills e painel. Os caminhos `.arkhe/` e `.agents/skills/` deste arquivo são **relativos à pasta do Arkhe**. Nunca grave dados do projeto no core.
- **Memória do projeto** (`docs/arkhe/` na raiz do projeto, **versionada** junto com o código): `state.md`, `project.md`, `decisions.md`, `tasks/`, `specs/` e `journal/` (só marcos). Criada pelo instalador a partir de `.arkhe/seed/`; modelos em `.arkhe/templates/` e schemas em `.arkhe/schemas/`.
- **Documentação do projeto** (`docs/` na raiz do projeto): arquitetura, fluxos, módulos e diagramas (modelos em `docs/` da pasta do Arkhe).
- **Não leia `painel.html` nem `panel/`**: são a interface humana, não instrução para o agente.

## 1. Como Operar Neste Repositório (Carregamento Progressivo)

**Leia só o que esta tabela manda, quando ela manda.** Nunca leia o repositório inteiro, o histórico inteiro ou todas as skills.

| Quando | Leia |
| :--- | :--- |
| Início da sessão (uma vez) | `.arkhe/protocol.md`, `docs/arkhe/state.md` e a tarefa ativa em `docs/arkhe/tasks/ARK-XXX.json` (crie-a antes do fluxo; formato em `.arkhe/schemas/tasks.md`). |
| Feature nova ou contexto desconhecido | `docs/arkhe/project.md`. |
| Especificação e planejamento | `docs/arkhe/specs/` e `docs/arkhe/decisions.md` (só os trechos da feature). |
| Escrever ou revisar código | `.arkhe/code-rules.md` e só os arquivos dos módulos afetados. |
| Perguntar, explicar ou pedir decisão | `.arkhe/conversation-rules.md` (a primeira explicação de cada assunto segue o ASD-STE100, §1). |
| Cada etapa da pipeline | **somente** a skill da etapa em `.agents/skills/<nome>/SKILL.md`. |

**Uma sessão = uma tarefa** (um `ARK-XXX`: tarefa única ou uma filha). Não encerre a sessão nem peça `/clear` no meio da tarefa: o custo de leitura acima é pago uma vez e reaproveitado até ela chegar a `concluido` (ou `bloqueado`). Só então atualize `docs/arkhe/state.md` com o ponto de retomada e recomende `/clear` antes da próxima. Se o contexto encher antes, salve o ponto de retomada no `state.md` primeiro.

## 2. Catálogo Canônico de Skills (`.agents/skills/`)

A única fonte de verdade das skills é `.agents/skills/<nome>/SKILL.md`:

- `arkhe` — Orquestrador central: classificação (`simples | moderada | critica`), as 10 etapas da pipeline e a regra de retorno.
- `tasks` — Criação e quebra de tarefas: tarefa única ou mãe com filhas (uma filha por responsabilidade e papel), `depends_on`, checklist e fechamento da mãe.
- `simple-mode` — Modo simples do orquestrador: PRD simples na tarefa JSON, implementação direta e revisor (outro agente) só acima do limite de tamanho.
- `grill-me` — Investigação de ambiguidades (1 pergunta por vez + recomendação).
- `spec-driven` — Especificações verificáveis em `docs/arkhe/specs/` (explícito vs. delegado vs. inferido).
- `frontend-design` — Spec de design da interface (`design.md` gerado em `docs_dir`: tokens, componentes e estados, layout, acessibilidade); só em tarefas com UI.
- `architecture` — Estrutura proporcional e registro de decisões em `docs/arkhe/decisions.md`.
- `implementation` — Alterações incrementais fiéis aos contratos, sem refatoração fora do escopo.
- `tdd` — Testes orientados a comportamento, contratos e regressão.
- `debugging` — Reprodução, evidências e isolamento de causa raiz antes de editar código.
- `review` — Auditoria por gravidade com evidências, feita por outro agente (reprovação retorna a tarefa para `implementacao`).
- `simplifier` — Remoção de complexidade acidental preservando comportamento e testes.
- `security` — Análise da superfície de ataque real sem promessas falsas de segurança absoluta.
- `documentation` — Sincronização de `docs/`, diagramas `.excalidraw`, `state.md` e `journal/` (só marcos).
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
- Nunca armazene segredos/credenciais no core nem em `docs/arkhe/` e nunca execute `commit`, `push`, merge, deploy ou operações destrutivas sem autorização explícita.
- Com Git, trabalhe num branch por entrega (`feat/ARK-XXX-...`), nunca direto no principal e nunca com force push (`.arkhe/protocol.md` §5).
- Revisão só vale feita por outro agente; o próprio autor registra `sem revisão` (`.arkhe/protocol.md` §3).
- Código (identificadores, comentários, arquivos) e mensagens de commit sempre em **inglês**, salvo pedido expresso do usuário (`.arkhe/code-rules.md` §3).
- Nunca adicione `Co-Authored-By` ou outra atribuição a IA em commits, PRs ou merges (`.arkhe/protocol.md` §5).
