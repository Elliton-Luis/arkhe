---
name: tasks
description: Cria e organiza as tarefas Kanban em docs/arkhe/tasks (tarefa única ou mãe com filhas, ordem por depends_on, fechamento da mãe pelas filhas); use ao planejar uma feature, quebrar um pedido grande ou criar/atualizar qualquer ARK-XXX.json.
---

# tasks

Cada entrega com estado, histórico e um único responsável, sem listas que possam divergir. Formato, estados e transições: `.arkhe/schemas/tasks.md`.

## Faça
1. Liste os IDs existentes em `docs/arkhe/tasks/` (só os nomes) e leia o pedido, `state.md` e a spec/PRD, se houver.
2. Escolha a forma:
   - **Tarefa única** (`ARK-012`): tarefa `simples` ou entrega que um papel faz de uma vez. Sem mãe nem filhas.
   - **Mãe com filhas:** feature com mais de uma entrega ou mais de um papel.
3. Mãe (`ARK-012`, `parent: null`): objetivo em `summary`, critérios de aceite da feature, `spec_ref`.
4. Filhas (`ARK-012-01`, `ARK-012-02`…, `parent: "ARK-012"`): uma responsabilidade e um papel cada (`.arkhe/protocol.md` §3), testável sozinha, com critérios próprios; ordene por `depends_on` (filhas independentes podem correr em paralelo). Cada filha é o escopo de uma sessão.
5. Passos miúdos da mesma filha vão no `checklist` opcional (`[{ "item": "...", "done": false }]`), sem estado. Se o passo precisa de estado ou de outro papel, é filha.
6. Feche a mãe na sessão da última filha: só vai para `concluido` com todas as filhas `concluido` ou `cancelado` e os critérios da feature verificados. Filha `bloqueado` bloqueia a mãe só se nenhuma outra puder avançar.
7. Rode `node scripts/sync-arkhe.mjs` (se houver Node) e corrija os avisos: filha órfã, neta, ID fora do padrão, dependência inexistente, mãe concluída com filha aberta.

## Não faça
- Não liste as filhas na mãe: a ligação é só o `parent` da filha.
- Não crie neta, mãe com uma filha só, filha para o que cabe num item de checklist, nem mãe para tarefa simples.
- Não reabra tarefa `concluido` para reorganizar a árvore.

## Pronto quando
- Árvore com no máximo 2 níveis; toda filha aponta para mãe existente e começa com o ID dela.
- `depends_on` só aponta para tarefas existentes.
- Estado da mãe coerente com as filhas e sem avisos do `sync-arkhe.mjs`.
