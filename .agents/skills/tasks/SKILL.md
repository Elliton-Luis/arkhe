---
name: tasks
description: Cria e organiza as tarefas Kanban em docs/arkhe/tasks - decide entre tarefa unica e tarefa mae com filhas, quebra por responsabilidade e por papel, ordena com depends_on e fecha a mae pelas filhas. Use ao planejar uma feature, quebrar um pedido grande ou criar/atualizar qualquer ARK-XXX.json.
---

# Skill: tasks

## Descrição precisa
Padroniza como o orquestrador cria e quebra tarefas em `docs/arkhe/tasks/` (formato em `.arkhe/schemas/tasks.md`). Uma feature vira uma **tarefa mãe** com **filhas**; um ajuste pequeno vira uma **tarefa única**. Passos miúdos dentro de uma filha ficam no `checklist`, sem estado próprio.

## Condições de acionamento
- Início de uma feature, de um pedido com mais de uma entrega ou de um plano de arquitetura.
- Criação, quebra, reordenação ou fechamento de qualquer `ARK-XXX.json`.
- Não reabra tarefas `concluido` para reorganizar a árvore.

## Objetivo
Cada entrega ter estado, histórico e métricas próprios e um único responsável, sem arquivos sobrando nem listas que possam divergir.

## Entradas necessárias
- Pedido do usuário, `docs/arkhe/state.md` e a spec ou PRD da feature, quando houver.
- IDs existentes em `docs/arkhe/tasks/` (liste os nomes; não abra todos os arquivos).

## Procedimento
1. **Escolha a forma:**
   - **Tarefa única** (`ARK-012`): tarefa `simples` (`simple-mode`) ou entrega que um único papel faz de uma vez. Nunca tem mãe nem filhas.
   - **Mãe com filhas:** feature com mais de uma entrega ou mais de um papel. A mãe é a feature; cada filha é uma tarefa e o escopo de uma sessão ("uma sessão = uma tarefa").
2. **Crie a mãe** (`ARK-012`, `parent: null`): objetivo em `summary`, critérios de aceite **da feature**, `spec_ref` da spec ou PRD. A mãe não lista as filhas; a ligação é só o `parent` de cada filha.
3. **Quebre em filhas** (`ARK-012-01`, `ARK-012-02`…, `parent: "ARK-012"`):
   - uma filha = **uma responsabilidade** e **um papel** (Designer, Implementador, Tester…; `.arkhe/protocol.md` §6);
   - cada filha é **testável sozinha**, com seus próprios critérios de aceite;
   - ordem pelo `depends_on` (ex.: a tela depende da API); filhas sem dependência entre si podem correr em paralelo.
4. **Checklist opcional:** passos pequenos da mesma filha (`[{ "item": "...", "done": false }]`), sem estado, histórico ou métricas. Se um passo precisar de estado ou de outro papel, ele é uma filha.
5. **Fechamento:** a mãe é fechada na sessão da última filha; ela só vai para `concluido` quando todas as filhas estiverem `concluido` ou `cancelado` e os critérios da feature forem verificados. Filha `bloqueado` deixa a mãe em `bloqueado` apenas se nenhuma outra filha puder avançar.
6. Rode `node scripts/sync-arkhe.mjs` quando houver Node: ele avisa filha órfã, neta, ID fora do padrão, dependência inexistente e mãe concluída com filha aberta.

## Resultado esperado
- Árvore de no máximo 2 níveis em `docs/arkhe/tasks/`, com IDs que se agrupam sozinhos na listagem e cada entrega atribuída a um papel.

## Critérios de conclusão
- Toda filha aponta para uma mãe existente e começa com o ID dela (`ARK-012-NN`).
- Nenhuma neta (filha de filha) e nenhuma tarefa simples com mãe.
- `depends_on` aponta só para tarefas existentes.
- Estado da mãe coerente com as filhas.

## Restrições
- Não crie filha para o que cabe num item de checklist, nem mãe com uma filha só (use tarefa única).
- Não duplique a lista de filhas na mãe.
- Timestamps e transições seguem `.arkhe/schemas/tasks.md` (relógio real, nunca inventado).
