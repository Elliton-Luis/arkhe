---
name: spec-driven
description: Transforma intencoes humanas em especificacoes verificaveis (docs/arkhe/specs/), separando requisitos explicitos, decisoes delegadas e inferencias, com contratos e criterios de aceitacao.
---

# Skill: spec-driven

## Descrição precisa
Converte intenções e resultados de descoberta em especificações concisas, testáveis e rastreáveis em `docs/arkhe/specs/`.

## Condições de acionamento
- Tarefas classificadas como `moderada` ou `critica`.
- Criação de novo projeto, nova funcionalidade, mudança de contrato/API ou regra de negócio com casos de borda.

## Objetivo
Garantir que implementação, testes e revisão trabalhem sobre critérios verificáveis e sem requisitos inventados silenciosamente.

## Entradas necessárias
- Intenção do usuário e respostas de descoberta (`grill-me` ou `painel.html`).
- `docs/arkhe/project.md`, `docs/arkhe/decisions.md` e contratos existentes nos módulos afetados.

## Procedimento
1. Dimensione a profundidade: use especificação curta (1 página) para tarefas `moderadas` e completa para tarefas `criticas`.
2. Crie ou atualize `docs/arkhe/specs/<numero>-<slug>.md` usando `.arkhe/templates/spec.md` e vincule `spec_ref` na tarefa `docs/arkhe/tasks/ARK-XXX.json`.
3. Separe explicitamente em três blocos:
   - **Requisitos explícitos do usuário** (imutáveis sem nova autorização).
   - **Decisões delegadas ao agente** e **inferências adotadas** (justificadas e sem conflitar com o explícito).
   - **Fora de escopo** (o que não será construído).
4. Defina **comportamentos numerados** com o resultado exato (código/status, erro, efeito) e uma lista **"Nunca:"** com afirmações negativas testáveis. Explicite o que **não** vale em condições abertas (ex.: "ativo", "válido") e verifique: *"sobra algo solto ou abre brecha?"*.
5. Liste no contrato funções/módulos já existentes que **devem ser reaproveitados** (após busca no repositório) para evitar duplicação.
6. Escreva critérios de aceitação binários (passa/falha) que orientarão as skills `tdd` e `review`. Em tarefa `critica` com regra de negócio nova, se houver subagentes, considere revisão independente do contrato antes de testar.

## Resultado esperado
- Arquivo de especificação claro em `docs/arkhe/specs/` referenciado pela(s) tarefa(s) correspondente(s) no estado `pronto`.

## Critérios de conclusão
- Todo requisito essencial possui critério de aceitação verificável.
- Nenhuma inferência do agente está misturada como se fosse ordem explícita do usuário.
- Casos de falha relevantes estão previstos.

## Restrições
- Não gere especificações extensas para tarefas `simples` (basta `acceptance_criteria` direto no `ARK-XXX.json`).
- Não prescreva detalhes internos de implementação onde apenas o contrato comportamental importa.
