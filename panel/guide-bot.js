/* Offline guide bot: deterministic decision tree answered by numbers (no DOM, testable). */
const ArkheGuideBot = (function () {
  const NODES = {
    root: {
      text: "Olá! Sou o guia rápido do Arkhe (offline).\nResponda apenas com o número da opção ou clique nela:",
      options: [
        { num: "1", label: "Não sei qual modo escolher agora", next: "triage" },
        { num: "2", label: "Como começar um projeto do zero", next: "new_proj" },
        { num: "3", label: "Como instalar num projeto existente", next: "install" },
        { num: "4", label: "Como usar no meu agente (Claude, Cursor, Codex...)", next: "agents" },
        { num: "5", label: "Onde vejo tarefas, progresso e docs?", next: "project_view" },
        { num: "6", label: "Dúvidas rápidas (preço, internet, privacidade)", next: "faq" }
      ]
    },
    triage: {
      text: "O que melhor descreve o que você quer fazer agora?",
      options: [
        { num: "1", label: "Criar um software novo do zero", next: "triage_new" },
        { num: "2", label: "Adicionar ou mudar algo no projeto", next: "triage_feat" },
        { num: "3", label: "Corrigir um erro ou bug", next: "triage_bug" },
        { num: "4", label: "Só entender o código sem alterar nada", next: "triage_teach" },
        { num: "5", label: "Revisar tudo antes de publicar", next: "triage_checkup" },
        { num: "6", label: "Continuar de onde parei ontem", next: "triage_resume" },
        { num: "0", label: "Voltar ao menu", next: "root" }
      ]
    },
    triage_new: {
      text: "Use o modo «Criar um novo projeto». Só Nome e Ideia são obrigatórios; o resto você pode pular ou deixar o agente decidir.",
      options: [
        { num: "1", label: "Abrir «Criar um novo projeto» agora", next: "triage_new", action: { type: "open_mode", mode: "novo_projeto" } },
        { num: "0", label: "Voltar", next: "triage" }
      ]
    },
    triage_feat: {
      text: "Use «Criar ou modificar uma funcionalidade». Você descreve a mudança e o que não pode quebrar.",
      options: [
        { num: "1", label: "Abrir «Criar ou modificar funcionalidade» agora", next: "triage_feat", action: { type: "open_mode", mode: "funcionalidade" } },
        { num: "0", label: "Voltar", next: "triage" }
      ]
    },
    triage_bug: {
      text: "Use «Corrigir um problema». O agente reproduz o erro e acha a causa raiz antes de editar o código.",
      options: [
        { num: "1", label: "Abrir «Corrigir um problema» agora", next: "triage_bug", action: { type: "open_mode", mode: "bugfix" } },
        { num: "0", label: "Voltar", next: "triage" }
      ]
    },
    triage_teach: {
      text: "Use «Entender o projeto». O agente entra em modo somente leitura e explica no seu nível técnico.",
      options: [
        { num: "1", label: "Abrir «Entender o projeto» agora", next: "triage_teach", action: { type: "open_mode", mode: "entender" } },
        { num: "0", label: "Voltar", next: "triage" }
      ]
    },
    triage_checkup: {
      text: "Use «Check-up antes de publicar». Ele audita testes, segurança, contratos e documentação.",
      options: [
        { num: "1", label: "Abrir «Check-up antes de publicar» agora", next: "triage_checkup", action: { type: "open_mode", mode: "checkup" } },
        { num: "0", label: "Voltar", next: "triage" }
      ]
    },
    triage_resume: {
      text: "Use «Retomar o desenvolvimento». O agente lê docs/arkhe/state.md e continua da próxima tarefa pronta.",
      options: [
        { num: "1", label: "Abrir «Retomar o desenvolvimento» agora", next: "triage_resume", action: { type: "open_mode", mode: "retomar" } },
        { num: "0", label: "Voltar", next: "triage" }
      ]
    },
    new_proj: {
      text: "Para começar do zero, clique em «Criar um novo projeto». Só Nome e Ideia principal são obrigatórios.",
      options: [
        { num: "1", label: "Não sei programar, consigo usar mesmo?", next: "new_nontech" },
        { num: "2", label: "Começar agora («Criar um novo projeto»)", next: "new_proj", action: { type: "open_mode", mode: "novo_projeto" } },
        { num: "0", label: "Voltar ao menu", next: "root" }
      ]
    },
    new_nontech: {
      text: "Sim! Em cada pergunta opcional aparece o botão «Deixe o agente decidir», e na etapa técnica há um atalho único para delegar tudo. O agente escolhe o mais simples e registra em decisions.md.",
      options: [
        { num: "1", label: "Começar agora («Criar um novo projeto»)", next: "new_nontech", action: { type: "open_mode", mode: "novo_projeto" } },
        { num: "0", label: "Voltar", next: "new_proj" }
      ]
    },
    install: {
      text: "O Arkhe fica numa subpasta (ex: meu-projeto/arkhe) ignorada pelo Git, sem misturar com seu código. Qual seu sistema?",
      options: [
        { num: "1", label: "Linux, macOS, WSL ou Git Bash (Windows)", next: "install_sh" },
        { num: "2", label: "Windows sem Git Bash", next: "install_win" },
        { num: "3", label: "O que acontece depois de instalar?", next: "install_next" },
        { num: "0", label: "Voltar ao menu", next: "root" }
      ]
    },
    install_sh: {
      text: "Na raiz do seu repositório Git, rode:\ngit clone https://github.com/Elliton-Luis/arkhe.git arkhe\nsh arkhe/install.sh\n\nNo Windows (PowerShell ou CMD), use «arkhe\\install.cmd» no lugar do sh. Depois abra arkhe/painel.html no navegador.",
      options: [
        { num: "1", label: "O que o install.sh cria?", next: "install_next" },
        { num: "0", label: "Voltar", next: "install" }
      ]
    },
    install_win: {
      text: "Clone o Arkhe na pasta «arkhe» do seu projeto e rode, no PowerShell ou no CMD:\narkhe\\install.cmd\n\nEle usa o sh que já vem com o Git for Windows, sem instalar nada novo.",
      options: [
        { num: "0", label: "Voltar", next: "install" }
      ]
    },
    install_next: {
      text: "O instalador adiciona «arkhe/» ao .gitignore, cria o arquivo de entrada da sua IA (ex.: AGENTS.md) na raiz e cria «docs/arkhe/» com a memória do projeto (estado, decisões, tarefas), versionada junto com o seu código. Para atualizar o Arkhe depois, basta «git pull» dentro de «arkhe/».",
      options: [
        { num: "0", label: "Voltar", next: "install" }
      ]
    },
    agents: {
      text: "Qual ferramenta de IA você vai usar com o Arkhe?",
      options: [
        { num: "1", label: "Claude Code", next: "agent_claude" },
        { num: "2", label: "Cursor", next: "agent_cursor" },
        { num: "3", label: "Codex, Gemini CLI, OpenCode ou Antigravity", next: "agent_std" },
        { num: "4", label: "Chat na web (ChatGPT / Claude / Gemini)", next: "agent_web" },
        { num: "0", label: "Voltar ao menu", next: "root" }
      ]
    },
    agent_claude: {
      text: "Rode «sh arkhe/install.sh --ai claude» (no Windows: «arkhe\\install.cmd --ai claude»). Ele cria CLAUDE.md na raiz e copia as skills para .claude/skills/, habilitando os comandos /skill. Rode de novo após atualizar o Arkhe.",
      options: [
        { num: "0", label: "Voltar", next: "agents" }
      ]
    },
    agent_cursor: {
      text: "O Cursor lê o AGENTS.md da raiz. Você também pode copiar «arkhe/.cursor/rules/arkhe.mdc» para «.cursor/rules/» na raiz do projeto.",
      options: [
        { num: "0", label: "Voltar", next: "agents" }
      ]
    },
    agent_std: {
      text: "Eles leem o AGENTS.md da raiz automaticamente. Basta colar o prompt gerado pelo painel ou pedir: «Siga o AGENTS.md e retome o projeto».",
      options: [
        { num: "0", label: "Voltar", next: "agents" }
      ]
    },
    agent_web: {
      text: "Sem acesso ao disco, você precisa colar/anexar no chat os arquivos «.arkhe/protocol.md», «docs/arkhe/state.md» e a skill da tarefa. Testes nunca devem ser marcados como aprovados sem rodar localmente.",
      options: [
        { num: "0", label: "Voltar", next: "agents" }
      ]
    },
    project_view: {
      text: "Na aba «Meu projeto» (no topo) você acompanha Resumo, Tarefas, Documentos e Histórico.",
      options: [
        { num: "1", label: "Como carregar meus arquivos aqui no navegador?", next: "proj_load" },
        { num: "2", label: "Ver um exemplo preenchido agora", next: "project_view", action: { type: "open_demo" } },
        { num: "3", label: "Abrir pasta do projeto agora", next: "project_view", action: { type: "open_folder" } },
        { num: "0", label: "Voltar ao menu", next: "root" }
      ]
    },
    proj_load: {
      text: "Há duas formas:\n1) Menu «⋯» (canto superior direito) → «Carregar pasta do projeto…»\n2) No terminal: «node arkhe/scripts/sync-arkhe.mjs» e recarregue esta página.",
      options: [
        { num: "1", label: "Abrir pasta do projeto agora", next: "proj_load", action: { type: "open_folder" } },
        { num: "0", label: "Voltar", next: "project_view" }
      ]
    },
    faq: {
      text: "Escolha uma dúvida:",
      options: [
        { num: "1", label: "O Arkhe é uma IA ou cobra por uso?", next: "faq_free" },
        { num: "2", label: "Funciona sem internet? Envia meus dados?", next: "faq_offline" },
        { num: "3", label: "Ele vira dependência do meu aplicativo?", next: "faq_runtime" },
        { num: "4", label: "Como gastar bem menos tokens nas sessões?", next: "faq_tokens" },
        { num: "0", label: "Voltar ao menu", next: "root" }
      ]
    },
    faq_free: {
      text: "Não é uma IA e é gratuito (licença MIT). Ele organiza seu pedido e guia a IA que você já usa (Claude, Codex, Cursor, Gemini etc.) para gastar menos tokens e errar menos.",
      options: [
        { num: "0", label: "Voltar", next: "faq" }
      ]
    },
    faq_offline: {
      text: "Sim, 100% offline. Zero backend, zero telemetria, zero requisições externas. Tudo fica na pasta do seu projeto.",
      options: [
        { num: "0", label: "Voltar", next: "faq" }
      ]
    },
    faq_runtime: {
      text: "Não. O Arkhe é só uma pasta de processo e documentação; o código do seu aplicativo não depende dele para rodar.",
      options: [
        { num: "0", label: "Voltar", next: "faq" }
      ]
    },
    faq_tokens: {
      text: "Regra de ouro: uma sessão por tarefa. Deixe o agente terminar a tarefa no mesmo chat; quando ela estiver concluída, dê /clear (ou abra um chat novo) e use o modo «Retomar o desenvolvimento». Assim a leitura inicial é paga uma vez e você não arrasta histórico morto. Além disso, o agente lê só state.md, a tarefa atual e os testes dela.",
      options: [
        { num: "1", label: "Abrir «Retomar o desenvolvimento» agora", next: "faq_tokens", action: { type: "open_mode", mode: "retomar" } },
        { num: "0", label: "Voltar", next: "faq" }
      ]
    }
  };

  function createSession() {
    const rootNode = NODES.root;
    return {
      nodeId: "root",
      historyStack: [],
      messages: [{ from: "bot", text: rootNode.text, options: rootNode.options }]
    };
  }

  function step(session, rawInput) {
    const clean = String(rawInput == null ? "" : rawInput).trim();
    if (!clean) return { session: session, action: null };

    const curNode = NODES[session.nodeId] || NODES.root;
    const lower = clean.toLowerCase();
    session.messages.push({ from: "user", text: clean });

    if (lower === "m" || lower === "menu") {
      session.nodeId = "root";
      session.historyStack = [];
      session.messages.push({ from: "bot", text: NODES.root.text, options: NODES.root.options });
      return { session: session, action: null };
    }

    const matched = curNode.options.find(function (o) { return o.num === lower; });
    if (!matched) {
      if (lower === "0") {
        const prevId = session.historyStack.pop() || "root";
        session.nodeId = prevId;
        const prevNode = NODES[prevId];
        session.messages.push({ from: "bot", text: prevNode.text, options: prevNode.options });
        return { session: session, action: null };
      }
      const validNums = curNode.options.map(function (o) { return o.num; }).join(", ");
      session.messages.push({
        from: "bot",
        text: "Digite apenas um número válido (" + validNums + ") ou «m» para voltar ao menu.",
        options: curNode.options
      });
      return { session: session, action: null };
    }

    if (matched.action) {
      const actLabel = matched.label;
      session.messages.push({
        from: "bot",
        text: "Pronto! Executando: «" + actLabel + "».",
        options: curNode.options
      });
      return { session: session, action: matched.action };
    }

    if (matched.num === "0") {
      session.historyStack.pop();
    } else if (matched.next !== session.nodeId) {
      session.historyStack.push(session.nodeId);
    }

    session.nodeId = matched.next;
    const nextNode = NODES[matched.next] || NODES.root;
    session.messages.push({ from: "bot", text: nextNode.text, options: nextNode.options });
    return { session: session, action: null };
  }

  return {
    NODES: NODES,
    createSession: createSession,
    step: step
  };
})();

if (typeof globalThis !== "undefined") {
  globalThis.ArkheGuideBot = ArkheGuideBot;
}
