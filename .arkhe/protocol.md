# Protocolo Arkhe V1

**Versão:** 1.1.0
**Filosofia:** Vibe coding na experiência. Engenharia de software no processo.

Única fonte normativa do processo. Detalhes de consulta ficam fora daqui e são lidos só quando a etapa pede: etapas da pipeline na skill `arkhe`, formato e estados das tarefas em `.arkhe/schemas/tasks.md`, métricas em `.arkhe/schemas/metrics.md`.

---

## 1. Ritual Pré-Implementação

Antes de alterar código de produção, na ordem:

1. **Intenção:** identifique o problema real do usuário, não só o comando literal.
2. **Estado:** leia `docs/arkhe/state.md` (e `docs/arkhe/project.md` se o contexto for novo). Não leia o diário.
3. **Tarefa:** localize ou crie a tarefa em `docs/arkhe/tasks/ARK-XXX.json` seguindo a skill `tasks`. Nenhuma execução sem tarefa.
4. **Escopo:** inspecione só os módulos afetados e as decisões/specs pertinentes (`docs/arkhe/decisions.md`, `docs/arkhe/specs/`).
5. **Classifique** (`simples`, `moderada`, `critica`, §2), carregue só as skills necessárias e defina critérios de conclusão objetivos.

---

## 2. Classificação e Fluxo Proporcional

Não transforme alteração simples em cerimônia.

| Nível | Quando | Fluxo |
| :--- | :--- | :--- |
| **Simples** | Ajuste visual localizado, texto, config trivial, bug óbvio de 1 arquivo sem impacto em contrato ou segurança. | Skill `simple-mode`: PRD na tarefa → implementação → validação localizada → revisão só acima do limite (§3). |
| **Moderada** | Funcionalidade contida, refatoração interna, bug de causa não óbvia, API interna ou persistência simples. | Descoberta → especificação enxuta → planejamento → implementação → testes → revisão → simplificação (se preciso) → validação → documentação. |
| **Crítica** | Novo projeto, autenticação/autorização, pagamentos, dados pessoais (LGPD), migração de dados, arquitetura central, integração externa sensível. | Pipeline completa de 10 etapas, com segurança e testes rigorosos. |

As etapas, suas condições de saída e a regra de retorno (no máximo `limits.max_review_cycles` ciclos, depois `bloqueado`) estão na skill `arkhe`.

---

## 3. Papéis, Leitura e Revisão

Cada papel carrega só as próprias skills e lê só o que a sua linha permite. Esta tabela é a única fonte dessas regras.

| Papel | Faz | Lê | Não lê / não faz | Skills |
| :--- | :--- | :--- | :--- | :--- |
| **Orquestrador** | Classifica, conversa com o usuário, cria tarefas, coordena e fecha. | Estado, tarefa, specs, decisões. | Com subagentes, não escreve código nem testes. | `arkhe`, `tasks`, `simple-mode`, `grill-me`, `spec-driven`, `architecture`, `documentation` |
| **Implementador** | Código fora da interface. | Contrato, regras, módulos afetados. | Não abre nem altera os testes da tarefa; só os roda e lê a saída. | `implementation`, `debugging` |
| **Designer** | `docs/design.md` e a interface. | Contrato, regras, `docs/design.md`. | Idem Implementador. | `frontend-design`, `implementation` |
| **Tester** | Testes a partir da spec/PRD. | Contrato, regras, código pré-existente (só para ligar imports/rotas). | Não lê o código novo da tarefa. | `tdd` |
| **Revisor** | Aponta falhas por gravidade com `arquivo:linha`. | Diff da tarefa (código e testes) e critérios de aceite. | Nunca edita. | `review` |
| **Simplificador** | Remove complexidade acidental, sob demanda, com testes verdes. | Código da tarefa. | Não lê nem altera testes; não muda comportamento nem contrato. | `simplifier` |
| **Segurança** | Analisa a superfície de ataque real. | Diff e pontos de entrada. | Nunca edita. | `security` |

`teaching` e `caveman` servem a qualquer papel. Sem subagentes, o orquestrador assume os papéis em sequência, carregando a skill de cada etapa e respeitando a coluna "Não lê" de cada papel.

**Revisão só vale feita por outro agente.** O autor revisando o próprio código carrega o mesmo viés e não conta como revisão.
- Revisor válido: um subagente revisor ou uma sessão nova (após `/clear`) que lê só o diff e os critérios de aceite.
- Sem revisor, registre `sem revisão` na tarefa. Nunca chame de revisão o que o próprio autor fez.
- Revisão obrigatória: tarefas `moderadas` e `criticas`; no modo simples, só quando o diff passa de `limits.simple_review_max_lines` linhas ou `limits.simple_review_max_files` arquivos, ou toca núcleo compartilhado.

**Subagentes:**
- Use só com ganho real: revisão, investigação paralela ampla, auditoria de segurança.
- Em tarefa `simples`, o único subagente permitido é o revisor do caso acima.
- Nunca dois subagentes escrevendo nos mesmos arquivos.
- Envie a cada um só o contexto mínimo do papel e peça resumo objetivo.
- Correções da mesma tarefa voltam ao mesmo subagente; encerre-os ao concluir a tarefa.

---

## 4. Sessão e Economia de Tokens

1. **Leitura cirúrgica:** `state.md` → tarefa → specs/decisões pertinentes → só os trechos necessários (busca e faixas de linhas). Skills sob demanda, uma por etapa.
2. **Nunca** leia o repositório inteiro, arquivos grandes inteiros sem precisar, todas as skills ou o diário inteiro.
3. **Uma sessão = uma tarefa:** cada sessão cuida de um único `ARK-XXX` (tarefa única ou uma filha). Não encerre nem recomende `/clear` no meio dela. Em `concluido` ou `bloqueado`, grave o ponto exato de retomada em `docs/arkhe/state.md` e recomende `/clear` antes da próxima. Se o contexto encher antes, grave o ponto de retomada primeiro.
4. **Testes no escopo:** durante o trabalho, rode só os testes da tarefa. A suíte inteira roda uma vez no fechamento ou quando a tarefa toca núcleo compartilhado. Nunca duas suítes ao mesmo tempo.
5. **Registros mínimos:** a tarefa guarda transições e validação; as métricas são calculadas pelo painel a partir delas (`.arkhe/schemas/metrics.md`). O diário (`docs/arkhe/journal/`) recebe entrada só em marcos: fim de uma feature (tarefa mãe), decisão importante ou entrega publicada.
6. Comunicação objetiva (skill `caveman`), sem omitir contrato, teste crítico, alerta de segurança ou explicação pedida.

---

## 5. Git e Branches

Quando o projeto usa Git:
1. **Um branch por entrega:** tarefa única ou tarefa mãe ganha um branch criado a partir do branch principal, no formato `<tipo>/ARK-XXX-descricao-curta` (ex.: `feat/ARK-012-cadastro-clientes`, `fix/ARK-020-total-negativo`). As filhas trabalham no branch da mãe.
2. **Nunca** faça commit direto no branch principal.
3. **Commits pequenos**, em inglês, citando o ID (ex.: `ARK-012-02: add customer form validation`).
4. **Sem coautoria de IA:** nunca adicione `Co-Authored-By` (nem outra linha de atribuição a agente ou ferramenta) em commits, PRs ou merges. O autor do commit é o usuário.
5. **Integração por merge request/PR** quando houver remoto, depois de validação e revisão. Nunca force push, nunca reescreva histórico compartilhado, nunca faça merge passando por cima de teste ou revisão reprovados.
6. Branch, commit, push e merge só com autorização do usuário (§6).

---

## 6. Conclusão e Operações Proibidas

Escrever código **não** conclui a tarefa. Ela só vai para `concluido` quando:
1. Atende aos requisitos explícitos e às decisões registradas, sem quebrar comportamento não relacionado.
2. Registra o status honesto de cada validação, usando só: `Testado e aprovado` (com comando real), `Testado e reprovado` (com o erro), `Não testado` (com o motivo) ou `Não aplicável`.
3. Não tem falha bloqueante aberta.
4. Atualiza o que mudou: `docs/` afetados (mudança estrutural sem doc está incompleta), `decisions.md` se houve decisão, `state.md` e o diário só se for marco (§4.5).
5. Explica ao usuário o que o código faz de verdade (`.arkhe/conversation-rules.md`) e segue `.arkhe/code-rules.md`.
6. Roda `scripts/sync-arkhe.mjs` quando houver Node, para atualizar o painel. Se ele avisar que `.claude/skills/` está desatualizado, informe o usuário.

**Proibido sem autorização explícita do usuário:**
- Inventar saídas de testes, builds, linters, métricas, horários ou auditorias. Timestamps vêm do relógio real do sistema (`date -Iseconds` ou `Get-Date -Format o`); sem relógio, registre `null`.
- Guardar senhas, chaves de API, tokens ou dados pessoais reais no core do Arkhe ou em `docs/arkhe/`.
- `git commit`, `git push`, merge, deploy, exclusão destrutiva ou chamadas externas que mudam estado. Mensagens de commit em inglês, salvo pedido expresso do usuário.
