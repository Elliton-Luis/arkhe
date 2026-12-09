---
name: grill-me
description: Resolve ambiguidades, lacunas e contradições de requisitos com perguntas calibradas, uma por vez e com recomendação; use em pedido vago ou contraditório, projeto novo com decisões pendentes ou quando o usuário pedir para estressar uma ideia.
---

# grill-me

Alinhar as decisões essenciais antes de escrever código errado. Inspirada em `mattpocock/skills` e `JuliusBrussee/skills` (ver `NOTICE.md`). Como perguntar e pedir decisão: `.arkhe/conversation-rules.md` §2–3.

## Faça
1. Inspecione repositório, `docs/arkhe/project.md` e `decisions.md` antes; pergunte só o que eles não respondem.
2. Priorize dúvidas que mudam escopo, dados, segurança, contratos ou a experiência central.
3. Faça uma pergunta por vez (ou um grupo por assunto no início da etapa), no vocabulário do usuário.
4. Usuário delegou ("decida por você"): decida proporcionalmente e registre como inferência em `decisions.md`.
5. Consolide respostas em `project.md`, `decisions.md` ou na spec da tarefa.

## Não faça
- Não despeje listas de perguntas abertas.
- Não interrogue sobre detalhe cosmético ou decisão fácil de reverter.
- Não contradiga restrição explícita já dada pelo usuário.

## Pronto quando
- Nenhuma contradição ou lacuna bloqueante para a tarefa atual.
- Respostas e delegações registradas.
