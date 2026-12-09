# Schema de Tarefas (`docs/arkhe/tasks/ARK-XXX.json`)

Uma tarefa por arquivo JSON em `docs/arkhe/tasks/<ID>.json` (ex.: `ARK-001.json`). Para criar ou quebrar tarefas, siga a skill `tasks`.

## Estrutura

```json
{
  "id": "ARK-001",
  "parent": null,
  "title": "Título curto e imperativo",
  "summary": "Escopo e valor entregue.",
  "type": "discovery | feature | bugfix | refactor | checkup | docs",
  "complexity": "simples | moderada | critica",
  "priority": "baixa | media | alta | critica",
  "state": "backlog",
  "depends_on": [],
  "spec_ref": "docs/arkhe/specs/001-exemplo.md",
  "affected_modules": [],
  "acceptance_criteria": ["Critério objetivo e verificável"],
  "checklist": [{ "item": "Passo pequeno sem estado próprio", "done": false }],
  "validation": {
    "status": "Testado e aprovado | Testado e reprovado | Não testado | Não aplicável",
    "evidence": "Comando executado ou evidência observada",
    "tests_passed": null,
    "tests_total": null,
    "review": "subagente | sessão nova | sem revisão"
  },
  "created_at": "2026-12-06T23:35:00-03:00",
  "updated_at": "2026-12-06T23:35:00-03:00",
  "transitions": [
    { "timestamp": "2026-12-06T23:35:00-03:00", "from": null, "to": "backlog", "reason": "Tarefa criada", "agent": "arkhe" }
  ]
}
```

`checklist`, `spec_ref` e `parent` são opcionais. `tests_passed`/`tests_total` vêm da saída real do runner; sem execução, `null`.

## Estados (Kanban)
- `backlog`: identificada, ainda não especificada.
- `especificacao`: levantando requisitos e critérios de aceite.
- `pronto`: requisitos claros e `depends_on` concluídas.
- `implementacao`: código e testes locais em andamento.
- `validacao`: testes finais, revisão e segurança pertinentes.
- `concluido`: critérios, validações e documentação afetada satisfeitos.
- `bloqueado`: dependência externa, dúvida humana ou limite de ciclos atingido.
- `cancelado`: descartada por mudança de escopo (o arquivo fica, com o motivo).

## Regras
1. **Toda mudança de `state` anexa um item em `transitions`** (`timestamp`, `from`, `to`, `reason`, `agent` quando identificável). É dele que o painel calcula todas as métricas; não grave métricas à mão.
2. **Relógio real:** `created_at`, `updated_at` e `transitions[].timestamp` vêm do relógio do sistema; nunca inventados.
3. **Revisão reprovada** é a transição `validacao` → `implementacao` com o motivo. Correção depois de `concluido` é uma transição saindo de `concluido`.
4. **Mãe e filhas (no máximo 2 níveis):** mãe com `parent: null`; filha com `parent` igual ao ID da mãe e ID `<mãe>-NN` (ex.: `ARK-012-01`). A mãe não lista as filhas; filha não tem filhas. O prefixo é sempre `ARK`.
5. **`validation.review`** diz quem revisou: `subagente`, `sessão nova` (após `/clear`) ou `sem revisão`. Revisão feita pelo próprio autor é `sem revisão` (`.arkhe/protocol.md` §3).
