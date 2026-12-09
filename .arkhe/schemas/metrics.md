# Métricas (calculadas, nunca escritas à mão)

O painel calcula as métricas a partir de `transitions` e `validation` de cada tarefa em `docs/arkhe/tasks/`. O agente não grava métricas: só registra cada transição com o horário real e preenche `validation`.

| Métrica | Como é calculada |
| :--- | :--- |
| Tempo em cada estado | Diferença entre o horário de uma transição e o da seguinte. O estado atual conta até agora. |
| Tempo em trabalho | Soma do tempo em `especificacao`, `implementacao` e `validacao`. |
| Tempo bloqueado | Soma do tempo em `bloqueado`. |
| Lead time | Da primeira saída de `backlog` até a última entrada em `concluido`. |
| Ciclos de revisão | Quantas transições `validacao` → `implementacao`. |
| Aprovada na 1ª revisão | Tarefa concluída que passou por `validacao` sem nenhum ciclo de revisão. |
| Reaberturas | Transições saindo de `concluido`. |
| Bloqueios | Entradas em `bloqueado` (aproxima as intervenções humanas). |
| Testes | `validation.tests_passed` / `validation.tests_total`. |
| Revisão independente | Tarefas com `validation.review` igual a `subagente` ou `sessão nova`. |

## Limites de precisão
- **É tempo de relógio, não de esforço.** Uma tarefa que fica em `implementacao` durante a noite soma a noite. Para números úteis, mude o estado quando o trabalho realmente parar (ex.: `bloqueado` ao esperar o usuário).
- **Depende de transições completas.** Transição esquecida ou com `timestamp: null` gera intervalo errado ou ausente; o painel ignora intervalos negativos ou sem horário.
- **Tokens e regressões não são medidos.** O agente não sabe o próprio consumo de tokens com precisão, e regressão exige julgamento; esses números saíram para não exibir dado inventado.
