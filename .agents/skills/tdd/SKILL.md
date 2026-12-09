---
name: tdd
description: Projeta e roda testes de comportamento e contrato, com regressão obrigatória para bugs e sem enfraquecer asserções; use em regra de negócio, cálculo, parsing, auth, persistência, invariantes críticas, correção de bug e tarefas moderadas ou críticas.
---

# tdd

Dar evidência repetível de que os critérios de aceite valem e não regridem. O que este papel lê e não lê: `.arkhe/protocol.md` §3.

## Faça
1. Parta dos critérios de aceite da tarefa, da spec e do ferramental de testes do projeto (ou da stdlib, se não houver).
2. Escreva os testes pelo comportamento observável: um teste prova uma coisa, nome `test_<o_que>_<quando>_<resultado>`, blocos Prepara → Executa → Confere, sem `if`/laço escondido e com valores esperados literais (não importe constantes da produção).
3. Cubra: limites dos dois lados (`n` e `n+1`), vazios (`""`, `null`, `[]`), recusa conferindo que nada mudou, negativo junto do positivo e isolamento entre usuários/tenants quando aplicável.
4. Bug: teste determinístico que falha antes da correção e passa depois.
5. Rode só os testes da tarefa durante o trabalho; a suíte inteira só no fechamento ou se tocar núcleo compartilhado (protocol §4).
6. Com ferramenta de mutação configurada, em regra crítica, isolamento ou segurança: mate sobreviventes adicionando testes.
7. Preencha `validation` com `status`, `evidence` (comando rodado) e `tests_passed`/`tests_total` copiados da saída real do runner.

## Não faça
- Não apague, pule nem enfraqueça asserção válida para passar.
- Não teste mock que só espelha a implementação.
- Não declare teste aprovado sem tê-lo executado.

## Pronto quando
- Critérios de aceite críticos cobertos por teste automatizado executado.
- Nenhum teste pré-existente quebrado.
- `validation` com `Testado e aprovado` e o comando, ou `Não testado` com o motivo.
