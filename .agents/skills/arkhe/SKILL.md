---
name: arkhe
description: Orquestrador central do processo Arkhe. Separa tarefas em JSON, classifica risco (simples, moderada, critica), seleciona skills sob demanda e governa transicoes Kanban e metricas reais.
---

# Skill: arkhe

## Descrição precisa
Orquestrador central de engenharia orientada por IA. Governa o ciclo de vida das tarefas em `docs/arkhe/tasks/`, classifica a complexidade e seleciona apenas as skills e etapas proporcionais ao risco.

## Condições de acionamento
- Início de qualquer pedido do usuário (com ou sem prompt gerado pelo `painel.html`).
- Retomada de desenvolvimento, mudança de escopo ou fechamento de entrega.

## Objetivo
Transformar a intenção humana em software validado, documentado e rastreável, sem burocracia em tarefas simples e sem atalhos perigosos em tarefas críticas.

## Entradas necessárias
- Pedido ou prompt do usuário.
- `.arkhe/protocol.md`, `docs/arkhe/state.md` e `docs/arkhe/project.md`.
- Tarefas existentes em `docs/arkhe/tasks/` (quando houver).

## Procedimento
1. Leia `docs/arkhe/state.md` e `docs/arkhe/project.md` (carregamento progressivo; não leia todo o `journal/`).
2. Verifique ambiguidades bloqueantes: se existirem, acione `grill-me` antes de planejar código.
3. **Separe as tarefas antes do fluxo:** crie ou localize `docs/arkhe/tasks/ARK-XXX.json` seguindo `.arkhe/schemas/tasks.md`. Obtenha o horário real do relógio do sistema operacional.
4. Classifique cada tarefa em `simples`, `moderada` ou `critica` conforme a Seção 2 de `.arkhe/protocol.md`. Crie e quebre tarefas pela skill `tasks` (tarefa única ou mãe com filhas). Tarefa `simples` segue a skill `simple-mode`; as demais, a pipeline com os papéis da Seção 6.
5. Carregue **somente** os arquivos `.agents/skills/<skill>/SKILL.md` exigidos pelas etapas ativas da tarefa.
6. Atualize o estado Kanban da tarefa (`backlog` → `especificacao` → `pronto` → `implementacao` → `validacao` → `concluido`, ou `bloqueado`/`cancelado`) registrando cada transição com `timestamp` real, `reason` e `agent`.
7. Se uma validação/revisão falhar, retorne apenas à etapa responsável (ex.: `validacao` → `implementacao`) respeitando o limite máximo de 3 ciclos (`config.json`). Se houver subagente ativo na tarefa, reutilize-o em vez de abrir um novo.
8. Ao concluir: registre métricas reais na tarefa e em `docs/arkhe/metrics/summary.json`, atualize `docs/arkhe/state.md` com o **ponto exato de retomada**, documentação afetada e `.arkhe/snapshot.js` (se `scripts/sync-arkhe.mjs` puder ser executado).
9. **Uma sessão = uma tarefa:** Conduza um único `ARK-XXX` (tarefa única ou uma filha) até `concluido` (ou `bloqueado`) na mesma sessão; só então recomende `/clear` (ou novo chat) antes da próxima, para não acumular contexto morto nem reler a entrada no meio.

## Resultado esperado
- Tarefa executada com fluxo proporcional, transições Kanban auditáveis, validações honestas e memória sincronizada.

## Critérios de conclusão
- Todos os critérios de aceitação da tarefa `ARK-XXX.json` atendidos.
- Status de validação classificado explicitamente (`Testado e aprovado`, `Testado e reprovado`, `Não testado` ou `Não aplicável`).
- `docs/arkhe/state.md` e documentos estruturais afetados atualizados.

## Restrições
- Nunca invente timestamps, contagens de tokens ou resultados de testes.
- Nunca carregue todas as 16 skills simultaneamente sem necessidade.
- Nunca faça commits, pushes, deploys ou exclusões destrutivas sem autorização explícita.
