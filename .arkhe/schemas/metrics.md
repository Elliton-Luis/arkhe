# Métricas Nativas (`docs/arkhe/metrics/`)

O Arkhe coleta métricas objetivas de processo diretamente dos arquivos `docs/arkhe/tasks/*.json` e as consolida em `docs/arkhe/metrics/summary.json`.

## Catálogo de Métricas

| Métrica | Campo | Finalidade | Regra de Coleta |
| :--- | :--- | :--- | :--- |
| Tempo por tarefa (decorrido) | `elapsed_seconds` | Avaliar lead time | Diferença real no relógio do sistema entre entrada em execução e conclusão. |
| Tempo por tarefa (efetivo) | `active_seconds` | Avaliar esforço real | Soma apenas dos intervalos de trabalho ativo (exclui pausas offline e bloqueios). |
| Tempo por etapa | `stage_seconds` | Identificar gargalos | Segundos acumulados em `especificacao`, `implementacao` e `validacao`. |
| Tempo bloqueado | `blocked_seconds` | Medir atrito/dependências | Segundos em estado `bloqueado`. |
| Ciclos de revisão | `review_cycles` | Medir retrabalho | Incrementado a cada retorno de `validacao` para `implementacao`. |
| Aprovação na 1ª revisão | `first_pass_approved` | Medir precisão | `true` se concluída com `review_cycles === 0` após passar por `validacao`. |
| Regressões | `regressions_count` | Medir estabilidade | Falhas em funcionalidades existentes causadas por nova alteração. |
| Tarefas reabertas | `reopened_count` | Medir qualidade da entrega | Transições saindo de `concluido` de volta para execução. |
| Testes aprovados | `tests_passed` / `tests_total` | Acompanhar validação | Contagem real obtida do runner de testes do projeto. |
| Tokens consumidos | `tokens_used` | Avaliar eficiência | Preencher **apenas** quando reportado pela ferramenta/agente; senão `null`. |
| Intervenções humanas | `human_interventions` | Avaliar autonomia | Pausas para esclarecimento bloqueante, desbloqueio ou decisão crítica. |

> **Integridade:** Nunca estime ou invente horários nem contagens de tokens. Quando um dado não estiver disponível objetivamente, mantenha `null`.
