# Regras de Código (`code-rules.md`)

Diretrizes de engenharia independentes de linguagem ou framework. Aplicam-se a quem planeja, testa, implementa, simplifica e revisa.

## 1. Separação de Papéis (Quando Houver Subagentes)
- **Orquestrador:** analisa, define o contrato/tarefa, coordena e confere. Não escreve código de produção nem testes quando houver subagentes.
- **Testes:** lê contrato + regras + código pré-existente (apenas para ligar imports/rotas); nunca lê o código novo escrito para a tarefa.
- **Implementação:** lê contrato + regras; nunca abre, lê ou altera os testes da tarefa (apenas roda e lê a saída do terminal).
- **Simplificação:** atua sob demanda após testes verdes; nunca lê ou altera testes e nunca muda comportamento ou contratos.
- **Revisão / Segurança:** lê código e testes da tarefa (`git diff`), roda verificações e aponta achados com `arquivo:linha` e gravidade. Nunca edita nada.

## 2. Antes de Criar ou Mudar Algo
1. Confira a estrutura real do projeto (`ls`/busca); nunca suponha o que existe.
2. **Varredura de reaproveitamento (`grep`):** procure se a lógica já existe. Reutilize ou estenda; nunca duplique.
3. Se um ajudante privado de outro módulo for útil aqui, promova-o para público no lugar certo em vez de copiar.

## 3. Nomes e Legibilidade
- **Legibilidade primeiro:** o nome diz o que a peça faz para quem nunca viu o código. Entre curto e claro, escolha o **claro**.
- **Funções:** verbo + o que faz ou produz (ex.: `calcular_total_pedido`, `lowercase_email`).
- **Arquivos:** o assunto por extenso (ex.: `org_chart`, não `chart`).
- **Proibido:** abreviações obscuras, siglas sem explicação, nomes genéricos (`data`, `info`, `helper`, `utils`, `manager`, `records`, `misc`) e nomes iguais com significados diferentes.

## 4. Limites e Estrutura
- **Referência saudável:** arquivos até ~200 linhas e funções até ~40 linhas (fora testes, migrações e configs geradas).
- Passou do limite? Divida extraindo para o módulo/camada certa. Exceção só com justificativa declarada na entrega (nunca "não deu tempo").
- Respeite as camadas do projeto (separação entre entrada/HTTP/UI, regra de negócio, leitura/consulta, validação de formato e persistência).

## 5. Qualidade Obrigatória
- **Retorno antecipado:** recuse entradas inválidas primeiro (guard clauses); evite `if` aninhado profundo.
- **Nada de valor mágico:** números, textos repetidos e chaves viram constantes nomeadas no topo do módulo.
- **Erros explícitos:** use erros/exceções estruturadas da aplicação; nunca engula erro silenciosamente (`catch` vazio) nem exponha stack/detalhes internos ao usuário final.
- **Persistência e concorrência:** múltiplas escritas relacionadas vão na mesma transação; evite consultas dentro de laço (N+1); garanta invariantes críticos também no banco/armazenamento.
- **YAGNI estrito:** escreva apenas o necessário para a tarefa atual. Única exceção: evitar retrabalho conhecido na próxima tarefa, declarado explicitamente na entrega.
- **Comentário é exceção:** se precisa explicar *o que* o código faz, renomeie ou simplifique. Comente apenas o *porquê* não óbvio (decisão registrada, norma, armadilha de biblioteca).
- **Complexidade assintótica:** nunca troque $O(1)$/$O(n)$ por $O(n^2)$ nem introduza gargalo de I/O/memória em nome de estética.

## 6. Formato da Entrega (Curto e Verificável)
1. Arquivos criados, alterados e apagados.
2. O que foi feito em cada item da tarefa.
3. Escolhas delegadas que a tarefa não fixava, com o motivo.
4. Exceções aos limites (se houver), com o motivo.
5. O que foi provado (comandos reais) e o que ficou sem prova / dúvidas.
