# Regras de Código (`code-rules.md`)

Diretrizes de engenharia independentes de linguagem ou framework. Aplicam-se a quem planeja, testa, implementa, simplifica e revisa.

## 1. Papéis
O que cada papel lê, faz e não faz está só em `.arkhe/protocol.md` §3.

## 2. Antes de Criar ou Mudar Algo
1. Confira a estrutura real do projeto (`ls`/busca); nunca suponha o que existe.
2. **Varredura de reaproveitamento (`grep`):** procure se a lógica já existe. Reutilize ou estenda; nunca duplique.
3. Se um ajudante privado de outro módulo for útil aqui, promova-o para público no lugar certo em vez de copiar.

## 3. Princípio nº 1: Legibilidade e Nomes Claros
Vale mesmo que nenhuma pessoa leia o código: **quanto menos a IA precisar inferir ao ler, melhor**. Nome vago obriga a abrir outros arquivos e adivinhar, o que gasta contexto e gera erro. Meta: entender uma função lendo só ela.
- **O nome diz o que a peça faz** para quem nunca viu o código. Entre curto e claro, escolha o **claro**.
- **Funções:** verbo + o que faz ou produz (ex.: `calculate_order_total`, `lowercase_email`).
- **Booleanos** como pergunta (`is_active`, `has_permission`); **unidade no nome** quando houver (`timeout_ms`, `price_cents`).
- **Arquivos:** o assunto por extenso (ex.: `org_chart`, não `chart`).
- **Código sempre em inglês:** identificadores, comentários, nomes de arquivos e mensagens de commit, salvo pedido expresso do usuário. Textos exibidos ao usuário final seguem o idioma do produto; conversa e documentação seguem `language` de `.arkhe/config.json`.
- **Proibido:** abreviações obscuras, siglas sem explicação, nomes genéricos (`data`, `info`, `helper`, `utils`, `manager`, `records`, `misc`) e nomes iguais com significados diferentes.

## 4. Princípio nº 2: Responsabilidade Única (o "S" do SOLID)
- Cada função, classe e arquivo tem **um único motivo para mudar**.
- **Teste do "e":** se a descrição precisa de "e" ("valida **e** salva **e** envia e-mail"), são responsabilidades diferentes: separe.
- Respeite as camadas do projeto (entrada/HTTP/UI, regra de negócio, leitura/consulta, validação de formato e persistência); uma camada não faz o trabalho da outra.
- Responsabilidade única não é fragmentar: várias funções pequenas da mesma responsabilidade ficam juntas no mesmo arquivo.

## 5. Limites de Tamanho (Guia, Não Ordem)
- **Referência:** arquivos até ~500 linhas e funções até ~50 linhas (fora testes, migrações e código/config gerados).
- O limite é **sinal para olhar**, não corte automático: um arquivo de 515 linhas com uma responsabilidade só fica como está. Nunca divida só para bater o número (ex.: `parte1`/`parte2`).
- Passou do guia **e** há mais de uma responsabilidade (§4)? Divida pela responsabilidade, extraindo para o módulo/camada certa.
- Muito acima do guia (ex.: o dobro) sem dividir: declare o motivo na entrega.

## 6. Qualidade Obrigatória
- **Retorno antecipado:** recuse entradas inválidas primeiro (guard clauses); evite `if` aninhado profundo.
- **Nada de valor mágico:** números, textos repetidos e chaves viram constantes nomeadas no topo do módulo.
- **Erros explícitos:** use erros/exceções estruturadas da aplicação; nunca engula erro silenciosamente (`catch` vazio) nem exponha stack/detalhes internos ao usuário final.
- **Persistência e concorrência:** múltiplas escritas relacionadas vão na mesma transação; evite consultas dentro de laço (N+1); garanta invariantes críticos também no banco/armazenamento.
- **YAGNI estrito:** escreva apenas o necessário para a tarefa atual. Única exceção: evitar retrabalho conhecido na próxima tarefa, declarado explicitamente na entrega.
- **Comentário é exceção:** se precisa explicar *o que* o código faz, renomeie ou simplifique. Comente apenas o *porquê* não óbvio (decisão registrada, norma, armadilha de biblioteca).
- **Complexidade assintótica:** nunca troque $O(1)$/$O(n)$ por $O(n^2)$ nem introduza gargalo de I/O/memória em nome de estética.

## 7. Formato da Entrega (Curto e Verificável)
1. Arquivos criados, alterados e apagados.
2. O que foi feito em cada item da tarefa.
3. Escolhas delegadas que a tarefa não fixava, com o motivo.
4. Arquivos ou funções muito acima do guia de tamanho (se houver), com o motivo.
5. O que foi provado (comandos reais) e o que ficou sem prova / dúvidas.
