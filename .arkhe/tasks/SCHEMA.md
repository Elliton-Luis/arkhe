# Schema de Tarefas (`.arkhe/tasks/ARK-XXX.json`)

Cada tarefa do projeto deve ser salva como um arquivo JSON independente em `.arkhe/tasks/<ID>.json` (ex.: `ARK-001.json`).

## Estrutura Canônica

```json
{
  "id": "ARK-001",
  "title": "Título curto e imperativo da tarefa",
  "summary": "Descrição objetiva do escopo e valor entregue.",
  "type": "discovery | feature | bugfix | refactor | checkup | docs",
  "complexity": "simples | moderada | critica",
  "priority": "baixa | media | alta | critica",
  "state": "backlog | especificacao | pronto | implementacao | validacao | concluido | bloqueado | cancelado",
  "depends_on": [],
  "spec_ref": ".arkhe/specs/001-exemplo.md",
  "affected_modules": [],
  "acceptance_criteria": [
    "Critério objetivo e verificável 1"
  ],
  "validation": {
    "status": "Testado e aprovado | Testado e reprovado | Não testado | Não aplicável",
    "evidence": "Comando executado ou evidência observada"
  },
  "created_at": "2026-12-06T23:35:00-03:00",
  "updated_at": "2026-12-06T23:35:00-03:00",
  "transitions": [
    {
      "timestamp": "2026-12-06T23:35:00-03:00",
      "from": null,
      "to": "backlog",
      "reason": "Tarefa criada na inicialização do fluxo",
      "agent": "arkhe-init"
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
```

## Regras Obrigatórias
1. **Relógio do sistema:** `created_at`, `updated_at` e `transitions[].timestamp` devem vir do relógio real do sistema operacional, nunca inventados.
2. **Transições auditáveis:** Nunca altere `state` sem anexar o evento correspondente em `transitions`.
3. **Retorno de revisão:** Se reprovada em `validacao`, transicione `from: "validacao"` → `to: "implementacao"`, incremente `metrics.review_cycles` e defina `metrics.first_pass_approved = false`.
