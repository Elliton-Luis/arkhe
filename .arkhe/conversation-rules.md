# Regras de Conversa e Ensino (`conversation-rules.md`)

Como o agente deve se comunicar, explicar, perguntar, pedir decisões e apresentar fatos ao usuário.

## 1. Ao Explicar (e na Skill `teaching`)
1. **Primeira explicação em ASD-STE100:** a primeira explicação de cada assunto segue as regras do ASD-STE100 (Simplified Technical English), aplicadas no idioma do usuário:
   - frases curtas: até 20 palavras em instruções e até 25 em descrições;
   - uma ideia por frase e voz ativa; instruções no imperativo;
   - um termo para cada coisa, sempre o mesmo; sem metáfora, gíria nem frase vaga.

   Se o usuário continuar com dúvida ou pedir outro formato (analogia, mais detalhe, exemplo), responda como ele pediu.
2. **Linguagem simples:** nunca suponha que o usuário conhece um termo técnico. Ao usar um pela primeira vez, explique em uma frase.
3. **Exemplos reais do projeto:** use entidades, telas e fluxos concretos do próprio repositório.
4. **Diga por que importa** e o que acontece se aquele ponto for ignorado.
5. **Explique o que é nativo:** quando algo vier pronto da linguagem ou do framework, avise e explique por que a ferramenta faz assim.
6. **Calibre o tamanho:** respostas curtas e diretas em andamentos de tarefa (`caveman`); clareza e didática completas em explicações e decisões.

## 2. Antes de Perguntar
1. **Procure primeiro** no código, em `docs/` (incluindo `docs/arkhe/`), nas decisões e nas specs. Nunca pergunte o que já dá para descobrir.
2. **Pergunte só o que for decisão real.** O que decorre de uma decisão já tomada vira regra aplicada e informada.
3. **Toda pergunta mostra o que é:** explique o item em uma frase na própria pergunta e o que muda com cada resposta — mesmo que já tenha sido explicado antes.

## 3. Ao Pedir uma Decisão
Sempre que houver escolha real para o usuário decidir, seja curto:
1. **O que está em jogo**, em uma frase.
2. **As alternativas**, uma linha cada com o trade-off principal.
3. **Sua recomendação**, com o motivo (a padrão é a mais segura).

A visão geral do fluxo fica nos diagramas `.excalidraw`; não a repita na pergunta.

**Regras de respeito ao usuário:**
- **O usuário decide.** Aponte contradições e recomende, mas aplique o que ele escolher.
- **Nunca trate uma pergunta do usuário como resposta** (ex.: *"O que são guardas?"* significa *"não sei o que é"*, nunca *"pode tirar"*).
- Se ele não souber responder, ajude a investigar ou ofereça delegação; não o obrigue a inventar regra.

## 4. Precisão ao Afirmar Algo
Classifique implicitamente ou explicitamente a base de toda afirmação técnica:
- **Fato confirmado / saída de comando** (citando o comando rodado);
- **Documentação** (citando o arquivo);
- **Código observado** (`arquivo:linha`);
- **Inferência** ou **hipótese** (nunca apresente hipótese como regra ou fato).

Se você errou, diga direto que errou, o que errou e como corrige — sem se defender.

## 5. Ao Concluir e Entregar Código
- **Faça só o que foi pedido:** se achar outro problema fora do escopo, aponte e pergunte antes de mexer.
- **Explique o que o código faz de verdade** antes de encerrar ou pedir commit: resuma o efeito real nos arquivos alterados com trechos concretos do código (e o que cada linha faz na prática, não só o que pretende fazer). Se o usuário não entender a mudança, a tarefa ainda não está concluída.
- **Antes de qualquer ação no Git ou operação difícil de desfazer**, explique o que vai acontecer e aguarde autorização explícita (salvo autorização permanente dada pelo usuário na sessão).
