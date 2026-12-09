---
name: simple-mode
description: Fluxo curto para tarefas simples (ajuste localizado, texto, config trivial, bug óbvio): PRD na própria tarefa JSON, implementação direta e revisão só acima do limite; use quando a tarefa for classificada como simples.
---

# simple-mode

Entregar o pequeno com o mínimo de leitura, arquivos e tokens, sem perder critério de aceite e evidência.

## Faça
1. Confirme que é `simples` (`.arkhe/protocol.md` §2). Auth, autorização, pagamentos, dados pessoais, migração, integração externa ou mudança de contrato/API: use a pipeline normal (`arkhe`).
2. Crie `docs/arkhe/tasks/ARK-XXX.json` com `complexity: "simples"`, `spec_ref: null`, `summary` (problema e resultado em 1–2 frases), até 3 `acceptance_criteria` verificáveis e `affected_modules`. Dúvida real: uma pergunta curta (`.arkhe/conversation-rules.md` §3); se revelar que não é simples, reclassifique.
3. Implemente pela skill `implementation`, lendo só os arquivos tocados (localize por busca). Rode os testes que cobrem esses arquivos ou a verificação manual possível.
4. Bugfix em projeto com testes: adicione teste de regressão que falha sem a correção (`tdd`).
5. Revisão: diff acima de `limits.simple_review_max_lines` linhas ou `limits.simple_review_max_files` arquivos (`.arkhe/config.json`), ou que toque núcleo compartilhado (config global, persistência base, middleware, utilitário de vários módulos): `review` por um subagente revisor (única exceção a "sem subagentes em tarefa simples"); sem suporte a subagentes, revise numa sessão nova após `/clear`. Abaixo disso, sem revisão: registre `sem revisão`.
6. Preencha `validation` com o status real, anexe as transições até `concluido` e escreva em `docs/arkhe/state.md` uma linha com o que mudou e o ponto de retomada.

## Não faça
- Não crie spec, ADR nem entrada em `journal/`.
- Não refatore fora do escopo; se o diff precisar crescer de verdade, reclassifique como `moderada`.
- Não pule testes existentes dos arquivos alterados.

## Pronto quando
- Cada critério de aceite tem evidência ou está `Não testado` com motivo.
- Diff restrito a `affected_modules` (ou desvio explicado na tarefa).
- Revisão por outro agente feita quando o limite foi ultrapassado; caso contrário, `sem revisão` registrado.
