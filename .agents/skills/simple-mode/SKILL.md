---
name: simple-mode
description: Fluxo curto do orquestrador para tarefas simples - PRD simples na propria tarefa JSON, implementacao direta e revisao apenas se o diff passar do limite. Use quando a tarefa for classificada como simples (ajuste localizado, texto, config trivial, bug obvio).
---

# Skill: simple-mode

## Descrição precisa
Modo simples do orquestrador (`arkhe`): troca a pipeline por três passos (PRD simples → implementação → revisão condicional). O PRD simples é a **própria tarefa JSON**, sem arquivo de spec, diário ou ADR.

## Condições de acionamento
- Tarefa classificada como `simples` (`.arkhe/protocol.md` §2): ajuste visual localizado, texto, config trivial, bug óbvio, sem impacto em contratos, dados ou segurança.
- Nunca para autenticação, autorização, pagamentos, dados pessoais, migração de dados, integrações externas ou mudança de contrato/API: nesses casos use a pipeline normal.

## Objetivo
Entregar o pequeno sem cerimônia: o mínimo de leitura, de arquivos gerados e de tokens, mantendo critério de aceite e evidência de teste.

## Entradas necessárias
- Pedido do usuário e `docs/arkhe/state.md`.
- Apenas os arquivos que a mudança toca (localize por busca, não leia módulos inteiros).

## Procedimento
1. **PRD simples (orquestrador):** crie `docs/arkhe/tasks/ARK-XXX.json` com `complexity: "simples"`, `spec_ref: null` e só o essencial:
   - `summary`: o problema e o resultado esperado, em 1–2 frases;
   - `acceptance_criteria`: no máximo 3 critérios verificáveis;
   - `affected_modules`: os arquivos prováveis.
   Se surgir dúvida real, faça **uma** pergunta curta (`.arkhe/conversation-rules.md` §3); se ela mostrar que a tarefa não é simples, reclassifique e saia deste modo.
2. **Implementação (implementador):** siga `implementation` dentro do escopo do PRD e rode os testes que cobrem os arquivos alterados (ou a verificação manual possível). Em `bugfix`, se o projeto tiver testes automatizados, adicione um teste de regressão que falhe sem a correção (`tdd`). Registre o status real em `validation`.
3. **Revisão condicional (revisor):** acione `review` se o diff passar de `limits.simple_review_max_lines` linhas alteradas ou `limits.simple_review_max_files` arquivos (`.arkhe/config.json`), se tocar núcleo compartilhado (configuração global, persistência base, middleware, utilitários usados por vários módulos) ou algo listado como proibido acima. Fora desses casos, registre `auto-revisão sequencial`.
4. **Fechamento:** mova a tarefa para `concluido` com as transições reais e atualize em `docs/arkhe/state.md` uma linha com o que mudou e o ponto de retomada.

## Resultado esperado
- Uma tarefa JSON curta, a mudança aplicada e o status de validação honesto; revisão registrada quando o tamanho exigir.

## Critérios de conclusão
- Todos os critérios de aceite do PRD verificados com evidência ou marcados `Não testado` com o motivo.
- Diff restrito aos `affected_modules` (ou a tarefa foi atualizada explicando o desvio).
- Revisão feita quando o limite foi ultrapassado.

## Restrições
- Não crie spec em `docs/arkhe/specs/`, entrada em `journal/` nem ADR neste modo.
- Não refatore fora do escopo; se o diff crescer além do limite por necessidade real, a tarefa deixa de ser simples: reclassifique como `moderada`.
- Não pule testes existentes que cubram os arquivos alterados.
