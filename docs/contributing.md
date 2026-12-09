# Guia de Contribuição (Humanos e Agentes)

## 1. Princípio Fundamental
Qualquer alteração relevante começa pela intenção e termina com código validado e documentação sincronizada.

## 2. Fluxo para Humanos
1. **Usando o Painel (`painel.html`):**
   - Abra `painel.html` no navegador (funciona offline via `file://`).
   - Use **Meu projeto** (Resumo e Tarefas) para inspecionar o estado atual (pelo menu `⋯` → *Carregar pasta do projeto…* ou pelo snapshot `.arkhe/snapshot.js`).
   - Use a tela **Início** para gerar um prompt enxuto passo a passo e cole no seu agente preferido.
2. **Sem o Painel (Direto no Agente ou Editor):**
   - Basta pedir ao agente em linguagem natural. Se ele ler `AGENTS.md`, aplicará `.arkhe/protocol.md` automaticamente.

## 3. Fluxo Obrigatório para Agentes
1. Leia `docs/arkhe/state.md` antes de agir.
2. Crie ou atualize a tarefa `docs/arkhe/tasks/ARK-XXX.json` com timestamps reais do sistema operacional.
3. Siga somente as etapas proporcionais à complexidade (`simples`, `moderada` ou `critica`).
4. Nunca marque uma tarefa como `concluido` sem registrar evidências reais de validação (`Testado e aprovado`, `Testado e reprovado`, `Não testado` ou `Não aplicável`) e atualizar os arquivos afetados em `docs/`.
5. Nunca faça commits, pushes ou deploys sem pedido explícito do usuário.
