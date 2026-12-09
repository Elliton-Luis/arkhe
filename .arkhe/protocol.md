# Protocolo Arkhe V1

**Versão:** 1.0.0
**Filosofia:** Vibe coding na experiência. Engenharia de software no processo.

Este protocolo define como agentes de IA operam neste repositório. É a única fonte normativa do processo.

---

## 1. Ritual Pré-Implementação (Obrigatório)

Antes de escrever ou alterar qualquer código de produção, execute na ordem:

1. **Identificar a intenção** real do usuário (o problema a resolver, não só o comando literal).
2. **Consultar o estado compacto** lendo `docs/arkhe/state.md` e `docs/arkhe/project.md` (não leia o diário inteiro).
3. **Separar ou localizar a tarefa** em `docs/arkhe/tasks/ARK-XXX.json`. Toda execução deve estar associada a pelo menos uma tarefa JSON versionável antes do início do fluxo. Siga a skill `tasks`: ajuste pequeno vira tarefa única; feature com mais de uma entrega vira tarefa mãe (`ARK-012`) com filhas (`ARK-012-01`, `ARK-012-02`...), uma por responsabilidade e papel.
4. **Identificar módulos afetados** inspecionando apenas os diretórios e pontos de entrada pertinentes.
5. **Consultar decisões e especificações** relacionadas em `docs/arkhe/decisions.md` e `docs/arkhe/specs/`.
6. **Classificar complexidade e risco** da tarefa (`simples`, `moderada` ou `critica`).
7. **Selecionar somente as skills necessárias** em `.agents/skills/<nome>/SKILL.md`.
8. **Determinar critérios objetivos de conclusão** e executar **apenas o fluxo proporcional**.

---

## 2. Classificação e Fluxo Proporcional

Não transforme alterações simples em cerimônia burocrática.

| Nível | Quando aplicar | Etapas obrigatórias da pipeline |
| :--- | :--- | :--- |
| **Simples** | Ajuste visual localizado, texto, config trivial, bug óbvio de 1 arquivo sem impacto em contratos ou segurança. | **Modo simples** (`simple-mode`): PRD simples na tarefa JSON → Implementação → Validação localizada → Revisão só se o diff passar do limite de `config.json` → Atualizar tarefa/`state.md`. |
| **Moderada** | Nova funcionalidade contida, refatoração interna, bug com causa não óbvia, alteração em API interna ou persistência simples. | Descoberta → Especificação enxuta → Planejamento → Implementação → Testes → Revisão → Simplificação (se aplicável) → Validação → Documentação afetada. |
| **Crítica** | Novo projeto, autenticação/autorização, pagamentos, dados pessoais (LGPD), migração de dados, arquitetura central, integrações externas sensíveis. | Pipeline completa (todas as 10 etapas aplicáveis, com segurança e testes rigorosos). |

---

## 3. Pipeline de 10 Etapas

Fluxo máximo:
`Descoberta → Especificação → Planejamento → Implementação → Testes → Revisão → Simplificação → Segurança → Validação → Documentação`

| Etapa | Acionamento | Condição de Entrada | Condição de Saída | Skill Principal |
| :--- | :--- | :--- | :--- | :--- |
| **1. Descoberta** | Sempre; acione entrevista se houver ambiguidade material. | Intenção recebida + leitura de `state.md`. | Escopo claro, dúvidas bloqueantes resolvidas ou delegadas explicitamente. | `arkhe`, `grill-me` |
| **2. Especificação** | Tarefas `moderadas`/`criticas` ou requisitos novos/ambíguos. | Escopo compreendido. | Especificação verificável em `docs/arkhe/specs/` diferenciando explícito vs. delegado vs. inferido; com interface, `docs/design.md` existente. | `spec-driven`, `frontend-design` (só com UI) |
| **3. Planejamento** | Mudança estrutural, novo projeto ou múltiplos módulos/tarefas. | Especificação ou requisitos claros. | Tarefas `docs/arkhe/tasks/ARK-XXX.json` criadas/ordenadas + ADR em `decisions.md` se houver decisão estrutural. | `architecture` |
| **4. Implementação** | Toda tarefa que altera código/configuração. | Tarefa no estado `pronto` → movida para `implementacao`. | Código incremental aderente aos contratos, sem refatoração fora do escopo. | `implementation`, `debugging` |
| **5. Testes** | Regras de negócio, cálculos, bugs (regressão), auth, dados, fluxos críticos. | Contratos definidos (antes ou junto da implementação via TDD). | Testes automatizados executados e aprovados sem enfraquecer asserções. | `tdd` |
| **6. Revisão** | Tarefas `moderadas` e `criticas`. | Tarefa movida para `validacao`. | Verificação contra spec/contratos sem falhas bloqueantes. | `review` |
| **7. Simplificação** | Código novo extenso, abstrações adicionadas ou duplicação detectada. | Implementação funcional e testada. | Complexidade acidental removida preservando 100% dos testes e contratos. | `simplifier` |
| **8. Segurança** | Tarefas `criticas`, entrada de usuário, rede, arquivos, auth, PII, deploy. | Código candidato à entrega. | Superfície de ataque analisada; riscos bloqueantes mitigados ou reportados. | `security` |
| **9. Validação** | Sempre. | Etapas anteriores aplicáveis concluídas. | Critérios de aceitação verificados com status explícito de teste. | `arkhe` |
| **10. Documentação** | Mudança estrutural, novo módulo/fluxo, alteração de contrato, encerramento. | Validação aprovada. | `docs/` afetados, `state.md`, `journal/` (se relevante), métricas e tarefa atualizados. | `documentation` |

### Regra de Retorno e Limite Anti-Loop
- **Retorno direcionado:** Se Testes, Revisão, Segurança ou Validação falharem, retorne **apenas à etapa responsável pela falha** (ex.: falha de código na Revisão retorna a tarefa de `validacao` para `implementacao`; falha de requisito contraditório retorna para `especificacao`). Nunca reinicie toda a pipeline sem necessidade.
- **Teto de ciclos:** Máximo de **3 ciclos de revisão/correção** para a mesma falha (`config.json -> max_review_cycles`). Se persistir após 3 tentativas, marque a tarefa como `bloqueado`, registre as evidências objetivas da falha e solicite intervenção humana.

---

## 4. Kanban e Ciclo de Vida de Tarefas (`docs/arkhe/tasks/`)

Cada tarefa é um arquivo JSON independente (`docs/arkhe/tasks/ARK-XXX.json`), legível por humanos e agentes, sem banco de dados.

### Estados Permitidos
- `backlog`: Tarefa identificada, ainda não especificada/planejada.
- `especificacao`: Em levantamento de requisitos e critérios de aceitação.
- `pronto`: Requisitos suficientes e dependências (`depends_on`) concluídas.
- `implementacao`: Agente executando alterações e testes locais.
- `validacao`: Em execução de testes finais, revisão e análise de segurança pertinentes.
- `concluido`: Todos os critérios de aceitação, validações e documentação afetada satisfeitos.
- `bloqueado`: Impedida por dependência externa, dúvida humana ou limite de ciclos atingido.
- `cancelado`: Descartada por mudança de escopo (preservar arquivo com motivo).

### Regras de Transição
1. Toda mudança de estado **deve** adicionar um item ao array `transitions` da tarefa contendo: `timestamp` (ISO-8601), `from`, `to`, `reason` e `agent` (quando identificável).
2. Tarefa reprovada na revisão retorna de `validacao` para `implementacao`, incrementando `metrics.review_cycles`.
3. Tarefa `concluido` que precisar de correção posterior ao fechamento incrementa `metrics.reopened_count`.

---

## 5. Métricas Nativas e Relógio Real (`docs/arkhe/metrics/`)

- **Proibido inventar horários:** Obtenha sempre o horário real do relógio do sistema operacional (ex.: `date -Iseconds` no Linux/macOS ou `Get-Date -Format o` no Windows). Se o ambiente não tiver acesso ao relógio do sistema, registre `null` no timestamp e documente a limitação.
- **Tempo decorrido vs. tempo efetivo:** Diferencie `elapsed_seconds` (intervalo total entre início e fim no relógio) de `active_seconds` (soma das janelas efetivas de trabalho ativo na tarefa, descontando pausas entre sessões e tempo em `bloqueado`).
- **Métricas rastreadas por tarefa e consolidadas em `docs/arkhe/metrics/summary.json`:**
  - Tempo por tarefa (`elapsed_seconds`, `active_seconds`) e tempo por etapa (`stage_seconds`).
  - Tempo bloqueado (`blocked_seconds`).
  - Ciclos de revisão (`review_cycles`) e aprovação na primeira revisão (`first_pass_approved`).
  - Regressões introduzidas/detectadas (`regressions_count`) e tarefas reabertas (`reopened_count`).
  - Testes executados/aprovados (`tests_passed`, `tests_total`).
  - Tokens consumidos (`tokens_used`: registrar **somente** quando a ferramenta hospedeira fornecer o dado real; caso contrário, `null`).
  - Intervenções humanas solicitadas (`human_interventions`).

---

## 6. Papéis e Subagentes

Cada papel carrega só as próprias skills, para não misturar roteiros (ex.: contexto de interface não polui o de backend).

| Papel | Responsabilidade | Skills |
| :--- | :--- | :--- |
| **Orquestrador** | Sessão principal: classifica, decide o fluxo, conversa com o usuário, cria tarefas e fecha a feature. | `arkhe`, `tasks`, `simple-mode`, `grill-me`, `spec-driven`, `architecture`, `documentation` |
| **Implementador** | Escreve o código fora da interface. | `implementation`, `debugging` |
| **Designer** | Define `design.md` e implementa a interface. | `frontend-design`, `implementation` |
| **Tester** | Escreve os testes a partir da spec/PRD. | `tdd` |
| **Revisor** | Aponta falhas por gravidade; não edita. | `review` |
| **Simplificador** | Remove complexidade acidental sob demanda. | `simplifier` |
| **Segurança** | Analisa a superfície de ataque real. | `security` |

`teaching` e `caveman` servem a qualquer papel. Sem subagentes, o orquestrador assume os papéis em sequência, carregando a skill de cada etapa.

- Utilize subagentes apenas quando a plataforma suportar e houver ganho real (investigação paralela ampla, revisão independente sem viés do autor, auditoria de segurança dedicada).
- **Proibido** usar subagentes para tarefas `simples`.
- **Proibido** permitir escrita concorrente de múltiplos subagentes nos mesmos arquivos.
- Envie a cada subagente **apenas o contexto mínimo** de sua responsabilidade, exigindo resumo objetivo no retorno.
- **Ciclo de vida na mesma tarefa:** Quando um subagente já trabalhou na tarefa atual, envie correções para o **mesmo** subagente (reaproveitando o contexto já carregado) em vez de criar um novo; encerre-os ao concluir a tarefa. Subagente de outra tarefa não é retomado.
- **Separação cega (quando houver subagentes em tarefas `criticas`/`moderadas`):** Quem escreve os testes não lê o código novo da tarefa; quem implementa não abre nem altera os testes (apenas roda e lê a saída do terminal); quem revisa vê código e testes, mas não edita nada (apenas aponta).
- Se a plataforma não suportar subagentes, execute sequencialmente. **Nunca declare que houve "revisão independente" se a revisão foi feita na mesma sessão pelo próprio agente implementador** (registre como `auto-revisão sequencial`).

---

## 7. Economia de Tokens

1. **Carregamento progressivo e leitura cirúrgica:** Leia primeiro `state.md` → tarefa `ARK-XXX.json` → `specs/` e `decisions.md` pertinentes → apenas os trechos necessários via `grep`/busca e faixas de linhas (`SKILL.md` sob demanda).
2. **Nunca** leia o repositório inteiro, arquivos grandes inteiros sem precisar, todas as skills de uma vez ou todo o diretório `docs/arkhe/journal/`.
3. **Uma sessão = uma tarefa:** Cada sessão cuida de um único `ARK-XXX` (tarefa única ou uma filha). Não encerre a sessão nem recomende `/clear` no meio da tarefa, para não pagar de novo a leitura de entrada (`AGENTS.md` §1). Ao chegar a `concluido` (ou `bloqueado`), atualize `docs/arkhe/state.md` com o **ponto exato de retomada** e recomende `/clear` (ou nova sessão) antes da próxima tarefa, evitando arrastar histórico morto. Se o contexto encher antes, salve o ponto de retomada no `state.md` primeiro.
4. **Escopo mínimo de testes:** Durante implementação e revisão, rode **apenas os testes da tarefa** (módulos afetados). Rode a suíte inteira apenas uma vez no fechamento ou quando a tarefa tocar núcleo compartilhado (autenticação, autorização, middleware, persistência base, configuração global). Nunca rode duas suítes ao mesmo tempo.
5. **Simplificador só sob demanda:** Acione `simplifier` apenas quando o revisor pedir ou houver complexidade acidental evidente no diff.
6. Aplique comunicação objetiva (use a skill `caveman` quando apropriado), sem omitir contratos, testes críticos, alertas de segurança ou explicações pedidas pelo usuário.

---

## 8. Integridade do Desenvolvimento e Critérios de Conclusão

Escrever código **não** conclui uma tarefa. Uma tarefa só vai para `concluido` quando:
1. Atende aos requisitos explícitos e respeita restrições/decisões delegadas registradas.
2. Preserva comportamentos existentes não relacionados.
3. Registra o status honesto de cada validação usando exclusivamente uma das quatro categorias:
   - `Testado e aprovado` (com comando/evidência real executada)
   - `Testado e reprovado` (com erro observado)
   - `Não testado` (explicando o motivo)
   - `Não aplicável`
4. Não possui falhas bloqueantes abertas.
5. Atualiza a documentação viva afetada em `docs/` (mudança estrutural sem doc atualizada está incompleta), `decisions.md` (se houve decisão relevante), `state.md` e, se o marco for relevante, cria entrada enxuta em `docs/arkhe/journal/`.
6. Explica ao usuário **o que o código faz de verdade** nos arquivos alterados (conforme `.arkhe/conversation-rules.md`) e respeita os padrões de `.arkhe/code-rules.md`.
7. Quando o Node estiver disponível no ambiente, rode `scripts/sync-arkhe.mjs` para atualizar `.arkhe/snapshot.js` (arquivo local, fora do Git) e manter o `painel.html` sincronizado. Se ele avisar que as skills em `.claude/skills/` estão desatualizadas, informe o usuário.

### Operações Proibidas sem Autorização Explícita
- Nunca invente saídas de testes, builds, linters, métricas ou auditorias.
- Nunca armazene senhas, chaves de API, tokens ou dados pessoais reais no core do Arkhe nem em `docs/arkhe/` (versionada e compartilhada).
- Nunca execute `git commit`, `git push`, deploy, exclusão destrutiva ou chamadas externas mutáveis sem autorização explícita do usuário. Mensagens de commit são escritas em inglês, salvo pedido expresso do usuário.
