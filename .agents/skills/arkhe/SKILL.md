---
name: arkhe
description: Orquestra o processo Arkhe: abre ou localiza a tarefa, classifica o risco, escolhe só as etapas e skills necessárias, conduz a pipeline e fecha a entrega; use no início de todo pedido, na retomada e no fechamento.
---

# arkhe

Transformar o pedido em entrega validada e rastreável, com fluxo proporcional ao risco.

## Faça
1. Execute o ritual de `.arkhe/protocol.md` §1: intenção, `docs/arkhe/state.md`, `docs/arkhe/project.md`, tarefa `ARK-XXX`. Ambiguidade que muda escopo, dados ou segurança: `grill-me` antes de planejar.
2. Crie ou localize a tarefa pela skill `tasks` e classifique (`simples`, `moderada`, `critica`; protocol §2). `simples` segue `simple-mode`; as demais seguem a tabela abaixo, com os papéis de protocol §3.
3. Carregue só a skill da etapa ativa (`.agents/skills/<nome>/SKILL.md`).
4. A cada mudança de estado, anexe uma transição em `transitions` com `timestamp` do relógio real do sistema, `from`, `to` e `reason` (`.arkhe/schemas/tasks.md`).
5. Falhou em Testes, Revisão, Segurança ou Validação: aplique a regra de retorno abaixo. Se já há subagente na tarefa, reutilize-o.
6. Feche: preencha `validation` (`status`, `evidence`, `tests_passed`/`tests_total` da saída real do runner), atualize `state.md` com o ponto exato de retomada e a documentação afetada (`documentation`), rode `node scripts/sync-arkhe.mjs` se houver Node e cumpra protocol §6. O trabalho fica na branch da tarefa (protocol §5).
7. Uma sessão = um `ARK-XXX`. Recomende `/clear` só em `concluido` ou `bloqueado` (protocol §4).

## Pipeline
| Etapa | Quando | Sai quando | Skill |
| :--- | :--- | :--- | :--- |
| Descoberta | Sempre | Escopo claro; dúvidas bloqueantes resolvidas ou delegadas | `arkhe`, `grill-me` |
| Especificação | `moderada`/`critica` ou requisito novo/ambíguo | Spec verificável em `docs/arkhe/specs/`; com UI, `docs/design.md` existe | `spec-driven`, `frontend-design` |
| Planejamento | Mudança estrutural, projeto novo, vários módulos | Tarefas criadas e ordenadas; ADR se houve decisão estrutural | `architecture`, `tasks` |
| Implementação | Toda mudança de código/config | Código aderente ao contrato, sem refatoração fora do escopo | `implementation`, `debugging` |
| Testes | Regra de negócio, cálculo, bug, auth, dados, fluxo crítico | Testes da tarefa rodados e verdes, sem asserção enfraquecida | `tdd` |
| Revisão | `moderada`/`critica`; `simples` acima do limite | Nenhum achado bloqueante, feita por outro agente | `review` |
| Simplificação | Sob demanda: revisor pediu ou complexidade acidental evidente | Complexidade removida, testes e contratos intactos | `simplifier` |
| Segurança | `critica`, entrada externa, rede, arquivos, auth, PII, deploy | Riscos bloqueantes mitigados ou reportados | `security` |
| Validação | Sempre | Critérios de aceite com status honesto | `arkhe` |
| Documentação | Mudança estrutural, contrato, novo módulo/fluxo, marco | `docs/` e `state.md` coerentes com o código | `documentation` |

**Retorno:** falhou, volte só à etapa responsável (defeito de código: `validacao` → `implementacao`; requisito contraditório: `especificacao`). No máximo `limits.max_review_cycles` (3) ciclos para a mesma falha; depois, `bloqueado` com a evidência e pergunte ao humano.

## Não faça
- Não carregue todas as skills nem pule etapas obrigatórias da classificação.
- Não invente timestamps nem resultados; não calcule métricas (o painel as deriva das transições).
- Não chame de revisão a leitura do próprio autor: sem outro agente, registre `sem revisão`.

## Pronto quando
- Critérios de aceite verificados, cada validação com `Testado e aprovado`, `Testado e reprovado`, `Não testado` ou `Não aplicável`.
- Toda mudança de estado tem transição com timestamp real.
- `state.md` tem o ponto de retomada e a documentação afetada está atualizada.
