---
name: spec-driven
description: Transforma a intenção do usuário em especificação verificável em docs/arkhe/specs/, separando o explícito, o delegado e o inferido, com contratos e critérios de aceite; use em tarefa moderada ou crítica, feature nova, mudança de contrato/API ou regra de negócio com casos de borda.
---

# spec-driven

Dar a implementação, testes e revisão critérios verificáveis, sem requisito inventado em silêncio.

## Faça
1. Leia a intenção, as respostas da descoberta (`grill-me`), `docs/arkhe/project.md`, `decisions.md` e os contratos dos módulos afetados.
2. Dimensione: 1 página para `moderada`, completa para `critica`.
3. Crie ou atualize `docs/arkhe/specs/<numero>-<slug>.md` a partir de `.arkhe/templates/spec.md` e preencha `spec_ref` na tarefa.
4. Separe em blocos: **requisitos explícitos** (só mudam com nova autorização), **decisões delegadas e inferências** (justificadas, sem conflitar com o explícito) e **fora de escopo**.
5. Numere os comportamentos com o resultado exato (status, erro, efeito) e uma lista **"Nunca:"** de negativas testáveis. Em condições abertas ("ativo", "válido"), diga o que não vale e pergunte: sobra algo solto ou abre brecha?
6. Liste as funções/módulos existentes que devem ser reaproveitados (após busca).
7. Escreva critérios de aceite binários para `tdd` e `review`. Em tarefa `critica` com regra nova e subagentes disponíveis, considere revisão independente do contrato antes de testar.

## Não faça
- Não escreva spec para tarefa `simples`: os critérios ficam no `ARK-XXX.json`.
- Não prescreva implementação interna onde só o contrato importa.

## Pronto quando
- Todo requisito essencial tem critério de aceite verificável e os casos de falha relevantes estão previstos.
- Nenhuma inferência aparece como ordem do usuário.
- A tarefa aponta a spec em `spec_ref`.
