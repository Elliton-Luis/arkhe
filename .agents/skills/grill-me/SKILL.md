---
name: grill-me
description: Investiga requisitos, ambiguidades, lacunas e contradicoes antes da implementacao por meio de perguntas calibradas, uma por vez, sempre com recomendacao pratica.
---

# Skill: grill-me

> Inspirada nos princípios de entrevista calibrada de `mattpocock/skills` (`grill-me`, MIT) e `JuliusBrussee/skills` (ver `NOTICE.md`), adaptada ao protocolo Arkhe.

## Descrição precisa
Conduz descoberta focada para eliminar ambiguidades materiais e contradições de requisitos antes que código errado seja escrito.

## Condições de acionamento
- Novo projeto com decisões críticas marcadas como `Pendente de esclarecimento`.
- Pedido vago, incompleto ou com requisitos contraditórios cuja inferência unilateral traria alto custo de retrabalho.
- Solicitação explícita do usuário para estressar uma ideia ou plano.

## Objetivo
Alinhar decisões essenciais com o mínimo de atrito cognitivo para usuários leigos ou técnicos.

## Entradas necessárias
- Intenção inicial do usuário.
- `docs/arkhe/project.md`, `docs/arkhe/decisions.md` e arquivos relevantes do repositório já inspecionados.

## Procedimento
1. **Inspecione antes de perguntar:** verifique o repositório e `docs/arkhe/` primeiro. Nunca pergunte algo que o código ou os documentos já respondem.
2. **Calibre a linguagem:** adapte o vocabulário ao perfil do usuário (evite jargão arquitetural desnecessário se o usuário descreveu o problema em termos de negócio).
3. **Priorize por impacto:** ordene apenas dúvidas que alteram escopo, dados, segurança, contratos ou experiência central.
4. **Uma pergunta por vez** (ou agrupadas por assunto no início de uma etapa). **Toda pergunta mostra o que é** em uma frase e o que muda com cada resposta, mesmo que já tenha sido explicado antes.
5. **Formato de decisão (`.arkhe/conversation-rules.md`):** ao pedir uma escolha real, apresente em poucas linhas o que está em jogo, as alternativas com o trade-off principal e sua recomendação com o motivo. Nunca trate uma pergunta do usuário como resposta.
6. **Respeite delegações:** se o usuário disser "decida por mim" ou marcar `Delegado ao agente`, encerre a pergunta, tome a decisão proporcional e registre-a como inferência em `docs/arkhe/decisions.md`.

## Resultado esperado
- Ambiguidades críticas resolvidas ou formalmente delegadas, prontas para `spec-driven` ou `implementation`.

## Critérios de conclusão
- Não restam contradições ou lacunas bloqueantes para iniciar a tarefa atual.
- Respostas e decisões delegadas foram consolidadas em `docs/arkhe/project.md`, `docs/arkhe/decisions.md` ou na especificação da tarefa.

## Restrições
- Não faça interrogatórios longos sobre detalhes cosméticos ou decisões facilmente reversíveis.
- Não despeje uma lista de 10 perguntas abertas de uma só vez.
- Não contradiga restrições explícitas já definidas pelo usuário.
