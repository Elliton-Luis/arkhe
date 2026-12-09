/* Deterministic prompt engine: turns wizard answers into the agent prompt (no DOM, testable). */
const ArkhePromptEngine = (function () {
  const FIELD_STATES = {
    DEFINIDO: "definido",
    DELEGADO: "delegado",
    NAO_APLICAVEL: "nao_aplicavel",
    PENDENTE: "pendente"
  };

  const STATE_LABELS = {
    definido: "Definido pelo usuário",
    delegado: "Delegado ao agente",
    nao_aplicavel: "Não aplicável",
    pendente: "Pendente de esclarecimento"
  };

  const NEW_PROJECT_FIELDS = [
    // Step 1: essence (required: nome, ideia)
    { id: "nome", label: "Nome do projeto", step: 1, required: true, type: "text", placeholder: "Ex.: ContaClara, AgendaLocal, CLI de Backup", hint: "Como este projeto será chamado." },
    { id: "ideia", label: "Ideia principal", step: 1, required: true, type: "textarea", placeholder: "Descreva em poucas frases o que você quer construir.", hint: "O resumo claro do software desejado." },
    { id: "problema", label: "Problema que pretende resolver", step: 1, required: false, type: "textarea", placeholder: "Qual dor real ou tarefa manual isso elimina?", hint: "Ajuda o agente a priorizar o que realmente importa." },
    { id: "publico", label: "Público-alvo", step: 1, required: false, type: "text", placeholder: "Ex.: Uso pessoal, pequenos lojistas, equipe técnica interna", hint: "Quem vai usar no dia a dia." },

    // Step 2: scope and experience
    { id: "func_essenciais", label: "Funcionalidades essenciais (V1)", step: 2, required: false, type: "textarea", placeholder: "Liste o mínimo indispensável para a primeira versão funcionar.", hint: "Uma funcionalidade por linha ou separada por ponto e vírgula." },
    { id: "func_desejaveis", label: "Funcionalidades desejáveis (futuro)", step: 2, required: false, type: "textarea", placeholder: "O que seria bom ter depois, sem travar a V1.", hint: "Evita sobre-engenharia agora mantendo portas abertas." },
    { id: "nao_fazer", label: "O que explicitamente NÃO deve fazer", step: 2, required: false, type: "textarea", placeholder: "Ex.: Não enviar e-mails automáticos; não exigir cadastro para leitura.", hint: "Limites rígidos de escopo." },
    { id: "exp_visual", label: "Experiência visual desejada", step: 2, required: false, type: "text", placeholder: "Ex.: Limpa, direta, alto contraste, uso rápido no celular; ou apenas linha de comando.", hint: "Tom visual e ergonomia esperada." },
    { id: "plataformas", label: "Plataformas de execução", step: 2, required: false, type: "text", placeholder: "Ex.: Navegador Web (desktop e celular), CLI Linux/Windows, App Desktop", hint: "Onde o software vai rodar." },

    // Step 3: data, access and operation
    { id: "autenticacao", label: "Necessidade de autenticação (login)", step: 3, required: false, type: "select", options: ["", "Sem login (acesso livre/local)", "Login simples (usuário único/senha)", "Multi-usuário com perfis/permissões", "SSO / OAuth externo"], hint: "Controle de quem acessa o sistema." },
    { id: "persistencia", label: "Necessidade de persistência (salvar dados)", step: 3, required: false, type: "select", options: ["", "Sem salvar dados permanentes", "Arquivos locais / SQLite / LocalStorage", "Banco de dados compartilhado em servidor"], hint: "Como e onde os dados devem sobreviver após fechar." },
    { id: "pagamentos", label: "Existência de pagamentos", step: 3, required: false, type: "select", options: ["", "Não há cobrança ou pagamentos", "Pagamento único / link externo", "Assinatura recorrente / Checkout integrado"], hint: "Impacta criticidade e segurança." },
    { id: "dados_pessoais", label: "Tratamento de dados pessoais (LGPD/PII)", step: 3, required: false, type: "textarea", placeholder: "Ex.: Coleta nome e e-mail; ou não coleta nenhum dado pessoal.", hint: "Importante quando há login, persistência ou pagamentos.", conditionalOn: ["autenticacao", "persistencia", "pagamentos"] },
    { id: "integracoes", label: "Integrações externas", step: 3, required: false, type: "textarea", placeholder: "Ex.: Webhook, API ViaCEP, envio SMTP, nenhuma integração.", hint: "Serviços de terceiros que serão consumidos." },
    { id: "invariantes", label: "Comportamentos que não podem falhar", step: 3, required: false, type: "textarea", placeholder: "Ex.: Nunca perder lançamentos salvos; nunca cobrar valor duplicado.", hint: "Garantias críticas que exigirão testes rigorosos." },
    { id: "criterios_sucesso", label: "Critérios de sucesso", step: 3, required: false, type: "textarea", placeholder: "Como você vai testar e considerar a versão pronta?", hint: "Define a linha de chegada objetiva." },

    // Step 4: technical preferences (fully delegable by non-technical users)
    { id: "desempenho", label: "Requisitos de desempenho", step: 4, required: false, type: "text", placeholder: "Ex.: Carregar em < 1s para até 5.000 registros locais.", hint: "Deixe delegado se não tiver números específicos." },
    { id: "restricoes_tecnicas", label: "Restrições técnicas", step: 4, required: false, type: "textarea", placeholder: "Ex.: Deve rodar offline; servidor com apenas 512MB RAM.", hint: "Limites reais de infraestrutura ou ambiente." },
    { id: "arquitetura", label: "Preferências arquiteturais", step: 4, required: false, type: "text", placeholder: "Ex.: Monólito simples e modular.", hint: "Se não for técnico, delegue ao agente." },
    { id: "tec_desejadas", label: "Tecnologias desejadas", step: 4, required: false, type: "text", placeholder: "Ex.: Python + SQLite, ou HTML/JS puro, ou TypeScript.", hint: "O Arkhe não impõe tecnologias." },
    { id: "tec_proibidas", label: "Tecnologias proibidas", step: 4, required: false, type: "text", placeholder: "Ex.: Sem Docker, sem frameworks pesados, sem serviços pagos.", hint: "O agente será proibido de usar estes itens." },
    { id: "ambiente_pub", label: "Ambiente de publicação", step: 4, required: false, type: "text", placeholder: "Ex.: Uso local na máquina, GitHub Pages, VPS Linux.", hint: "Onde será disponibilizado." }
  ];

  const OTHER_MODE_FIELDS = {
    funcionalidade: [
      { id: "objetivo_func", label: "O que deve ser criado ou modificado", required: true, type: "textarea", placeholder: "Descreva o comportamento esperado para o usuário." },
      { id: "motivacao", label: "Por que essa mudança é necessária", required: false, type: "text", placeholder: "Qual valor ou necessidade motiva a alteração." },
      { id: "modulos_alvo", label: "Arquivos ou áreas relacionadas (se souber)", required: false, type: "text", placeholder: "Ex.: tela de relatórios, módulo de exportação." },
      { id: "nao_quebrar", label: "Comportamentos existentes que devem ser preservados", required: false, type: "textarea", placeholder: "O que já funciona hoje e não pode mudar." },
      { id: "fora_escopo", label: "O que NÃO faz parte desta tarefa", required: false, type: "text", placeholder: "Evita alterações além do pedido." },
      { id: "aceitacao", label: "Critérios de aceitação", required: false, type: "textarea", placeholder: "Quais cenários comprovam que funcionou?" }
    ],
    bugfix: [
      { id: "sintoma", label: "Qual problema está acontecendo", required: true, type: "textarea", placeholder: "Descreva o erro observado ou cole a mensagem de erro." },
      { id: "esperado", label: "O que deveria acontecer", required: false, type: "textarea", placeholder: "Comportamento correto esperado." },
      { id: "passos_reproducao", label: "Passos para reproduzir", required: false, type: "textarea", placeholder: "1. Abro X  2. Clico em Y  3. Ocorre Z" },
      { id: "frequencia_ambiente", label: "Onde e com que frequência ocorre", required: false, type: "text", placeholder: "Ex.: Sempre no Windows / apenas com arquivo vazio." },
      { id: "impacto", label: "Gravidade / Impacto", required: false, type: "select", options: ["", "Baixo (visual/menor)", "Moderado (fluxo parcial afetado)", "Crítico (perda de dados, travamento ou segurança)"] }
    ],
    entender: [
      { id: "topico", label: "O que você quer entender no projeto", required: true, type: "textarea", placeholder: "Ex.: Visão geral de como tudo se conecta, ou como funciona o fluxo de salvamento." },
      { id: "nivel", label: "Seu nível de familiaridade técnica", required: false, type: "select", options: ["", "Iniciante / Não técnico (explicar sem jargão)", "Intermediário (conheço lógica básica)", "Avançado / Desenvolvedor (foco em arquitetura e contratos)"] },
      { id: "formato_ensino", label: "Preferência de aprendizagem", required: false, type: "select", options: ["", "Explicação direta com mapa dos arquivos", "Passo a passo interativo com perguntas curtas de verificação"] }
    ],
    checkup: [
      { id: "alvo_publicacao", label: "Onde e para quem será publicado", required: true, type: "text", placeholder: "Ex.: Produção pública na web, uso interno da empresa, pacote open-source." },
      { id: "areas_sensiveis", label: "Áreas mais sensíveis a verificar", required: false, type: "textarea", placeholder: "Ex.: Autenticação, dados pessoais, formulários públicos, performance." },
      { id: "restricoes_checkup", label: "Restrições durante o check-up", required: false, type: "text", placeholder: "Ex.: Apenas auditar e listar problemas antes de alterar código; ou já corrigir falhas bloqueantes." }
    ],
    retomar: [
      { id: "foco_retomada", label: "Foco desta sessão (opcional)", required: false, type: "textarea", placeholder: "Deixe em branco para retomar a próxima tarefa prioritária de docs/arkhe/state.md, ou indique uma tarefa ARK-XXX específica." },
      { id: "mudanca_contexto", label: "Alguma decisão mudou desde a última sessão?", required: false, type: "textarea", placeholder: "Ex.: Mudamos o prazo ou descartamos a funcionalidade Y." },
      { id: "limite_sessao", label: "Escopo desejado para agora", required: false, type: "select", options: ["", "Concluir apenas a próxima tarefa pronta", "Revisar estado atual e propor plano antes de codificar", "Avançar na fila de tarefas prontas até o próximo marco"] }
    ]
  };

  // Platforms that imply a graphical interface (triggers the frontend-design skill).
  const UI_PLATFORM_RE = /naveg|web|site|front|interface|\btela|mobile|celular|android|ios\b|desktop|app\b|aplicativo|pwa|dashboard|painel/i;

  const MODE_META = {
    novo_projeto: {
      title: "Criar um novo projeto",
      skills: ["arkhe", "grill-me", "spec-driven", "architecture", "implementation", "tdd", "documentation"],
      refs: ["AGENTS.md", ".arkhe/protocol.md", "docs/arkhe/project.md", "docs/arkhe/state.md", "docs/arkhe/decisions.md", ".arkhe/schemas/tasks.md"]
    },
    funcionalidade: {
      title: "Criar ou modificar uma funcionalidade",
      skills: ["arkhe", "spec-driven", "implementation", "tdd", "review", "simplifier", "documentation"],
      refs: ["AGENTS.md", ".arkhe/protocol.md", "docs/arkhe/state.md", "docs/arkhe/decisions.md", "docs/arkhe/tasks/"]
    },
    bugfix: {
      title: "Corrigir um problema",
      skills: ["arkhe", "debugging", "tdd", "implementation", "review"],
      refs: ["AGENTS.md", ".arkhe/protocol.md", "docs/arkhe/state.md", "docs/arkhe/tasks/"]
    },
    entender: {
      title: "Entender o projeto",
      skills: ["teaching"],
      refs: ["AGENTS.md", "docs/arkhe/project.md", "docs/arkhe/state.md", "docs/arkhe/decisions.md", "docs/index.md"]
    },
    checkup: {
      title: "Realizar um check-up antes da publicação",
      skills: ["arkhe", "review", "security", "tdd", "simplifier", "documentation"],
      refs: ["AGENTS.md", ".arkhe/protocol.md", "docs/arkhe/project.md", "docs/arkhe/state.md", "docs/arkhe/tasks/", "docs/index.md"]
    },
    retomar: {
      title: "Retomar o desenvolvimento",
      skills: ["arkhe", "caveman"],
      refs: ["AGENTS.md", ".arkhe/protocol.md", "docs/arkhe/state.md", "docs/arkhe/tasks/"]
    }
  };

  function createInitialState() {
    const answers = {
      novo_projeto: {},
      funcionalidade: {},
      bugfix: {},
      entender: {},
      checkup: {},
      retomar: {}
    };
    NEW_PROJECT_FIELDS.forEach(function (f) {
      answers.novo_projeto[f.id] = {
        state: f.required ? FIELD_STATES.DEFINIDO : (f.step === 4 ? FIELD_STATES.DELEGADO : FIELD_STATES.DEFINIDO),
        value: ""
      };
    });
    Object.keys(OTHER_MODE_FIELDS).forEach(function (mode) {
      OTHER_MODE_FIELDS[mode].forEach(function (f) {
        answers[mode][f.id] = {
          state: FIELD_STATES.DEFINIDO,
          value: ""
        };
      });
    });
    return {
      version: "1.0.0",
      mode: "novo_projeto",
      step: 1,
      answers: answers
    };
  }

  function normalizeTokenList(text) {
    if (!text || typeof text !== "string") return [];
    return text
      .toLowerCase()
      .split(/[,;\n/]+/)
      .map(function (s) { return s.trim(); })
      .filter(function (s) { return s.length >= 2; });
  }

  function detectContradictions(mode, modeAnswers) {
    const warnings = [];
    if (!modeAnswers) return warnings;

    if (mode === "novo_projeto") {
      const projectName = (modeAnswers.nome && modeAnswers.nome.value || "").trim();
      const mainIdea = (modeAnswers.ideia && modeAnswers.ideia.value || "").trim();
      if (!projectName || !mainIdea) {
        warnings.push({
          level: "missing_required",
          message: "Preencha os campos obrigatórios: Nome do projeto e Ideia principal."
        });
      }

      const des = modeAnswers.tec_desejadas;
      const pro = modeAnswers.tec_proibidas;
      if (des && pro && des.state === FIELD_STATES.DEFINIDO && pro.state === FIELD_STATES.DEFINIDO) {
        const listDes = normalizeTokenList(des.value);
        const listPro = normalizeTokenList(pro.value);
        const overlap = listDes.filter(function (item) {
          return listPro.indexOf(item) !== -1;
        });
        if (overlap.length > 0) {
          warnings.push({
            level: "contradiction",
            message: "Contradição detectada entre tecnologias desejadas e proibidas: " + overlap.join(", ") + "."
          });
        }
      }

      const pers = modeAnswers.persistencia;
      const auth = modeAnswers.autenticacao;
      const pag = modeAnswers.pagamentos;
      const noPersistence = pers && (
        pers.state === FIELD_STATES.NAO_APLICAVEL ||
        (pers.state === FIELD_STATES.DEFINIDO && /sem salvar/i.test(pers.value || ""))
      );
      const hasMultiAuth = auth && auth.state === FIELD_STATES.DEFINIDO && /multi-usu|login simples/i.test(auth.value || "");
      const hasPayments = pag && pag.state === FIELD_STATES.DEFINIDO && /assinatura|pagamento único/i.test(pag.value || "");
      if (noPersistence && (hasMultiAuth || hasPayments)) {
        warnings.push({
          level: "contradiction",
          message: "Possível contradição: Persistência marcada como ausente/não aplicável enquanto Autenticação ou Pagamentos exigem armazenamento."
        });
      }
    } else {
      const fields = OTHER_MODE_FIELDS[mode] || [];
      fields.forEach(function (f) {
        if (f.required) {
          const entry = modeAnswers[f.id];
          if (!entry || !(entry.value || "").trim()) {
            warnings.push({
              level: "missing_required",
              message: "Campo obrigatório pendente: " + f.label + "."
            });
          }
        }
      });
    }
    return warnings;
  }

  function getFieldsForMode(mode) {
    return mode === "novo_projeto" ? NEW_PROJECT_FIELDS : (OTHER_MODE_FIELDS[mode] || []);
  }

  function composePrompt(payload) {
    const mode = (payload && payload.mode) || "novo_projeto";
    const meta = MODE_META[mode] || MODE_META.novo_projeto;
    const fields = getFieldsForMode(mode);
    const modeAnswers = (payload && payload.answers && payload.answers[mode]) || {};
    const warnings = detectContradictions(mode, modeAnswers);

    const definedLines = [];
    const constraintLines = [];
    const delegatedLabels = [];
    const pendingLabels = [];
    const notApplicableLabels = [];

    const constraintFieldIds = {
      nao_fazer: true,
      restricoes_tecnicas: true,
      tec_proibidas: true,
      invariantes: true,
      nao_quebrar: true,
      fora_escopo: true,
      restricoes_checkup: true
    };

    fields.forEach(function (f) {
      const raw = modeAnswers[f.id] || { state: FIELD_STATES.DEFINIDO, value: "" };
      const st = f.required ? FIELD_STATES.DEFINIDO : (raw.state || FIELD_STATES.DEFINIDO);
      const val = (raw.value || "").trim();

      if (st === FIELD_STATES.DEFINIDO) {
        if (!val) {
          if (f.required) {
            definedLines.push("- " + f.label + ": [PREENCHER OBRIGATÓRIO]");
          }
          return; // skip empty optional fields
        }
        if (constraintFieldIds[f.id]) {
          constraintLines.push("- " + f.label + ": " + val);
        } else {
          definedLines.push("- " + f.label + ": " + val);
        }
      } else if (st === FIELD_STATES.DELEGADO) {
        delegatedLabels.push(f.label + (val ? " (nota: " + val + ")" : ""));
      } else if (st === FIELD_STATES.PENDENTE) {
        pendingLabels.push(f.label + (val ? " (" + val + ")" : ""));
      } else if (st === FIELD_STATES.NAO_APLICAVEL) {
        notApplicableLabels.push(f.label);
      }
    });

    const lines = [];
    lines.push("# Intenção Arkhe — " + meta.title);
    lines.push("");
    lines.push("## 1. Entrada do Protocolo");
    if (mode === "entender") {
      lines.push("Opere em modo **somente leitura** seguindo `AGENTS.md` e `.agents/skills/teaching/SKILL.md`. Consulte `docs/arkhe/state.md`, `docs/` e o código real antes de explicar. Não altere arquivos sem autorização explícita.");
    } else {
      lines.push("Aplique o protocolo Arkhe V1 (`AGENTS.md` e `.arkhe/protocol.md`) com carregamento progressivo de contexto (não leia o repositório nem o `journal/` inteiro de uma vez).");
      lines.push("Antes de codificar: consulte `docs/arkhe/state.md`, separe ou atualize a(s) tarefa(s) em `docs/arkhe/tasks/ARK-XXX.json` com horário real do sistema operacional, classifique a complexidade (`simples`, `moderada` ou `critica`) e execute apenas as etapas proporcionais (tarefa `simples` segue a skill `simple-mode`).");
    }

    if (definedLines.length > 0) {
      lines.push("");
      lines.push("## 2. Definições Explícitas do Usuário");
      Array.prototype.push.apply(lines, definedLines);
    } else if (mode === "retomar") {
      lines.push("");
      lines.push("## 2. Diretriz de Retomada");
      lines.push("- Inspecione `docs/arkhe/state.md` e `docs/arkhe/tasks/` para identificar a tarefa ativa ou a próxima tarefa `pronto` de maior prioridade e prossiga.");
    }

    if (constraintLines.length > 0 || notApplicableLabels.length > 0) {
      lines.push("");
      lines.push("## 3. Restrições Explícitas e Limites de Escopo");
      Array.prototype.push.apply(lines, constraintLines);
      if (notApplicableLabels.length > 0) {
        lines.push("- Marcado como Não Aplicável (não implementar): " + notApplicableLabels.join("; ") + ".");
      }
    }

    if (delegatedLabels.length > 0) {
      lines.push("");
      lines.push("## 4. Decisões Delegadas ao Agente");
      lines.push("Decida de forma proporcional e simples os itens abaixo, registrando as inferências relevantes em `docs/arkhe/decisions.md` sem contradizer requisitos explícitos:");
      lines.push("- " + delegatedLabels.join("; ") + ".");
    }

    if (pendingLabels.length > 0) {
      lines.push("");
      lines.push("## 5. Pontos Pendentes de Esclarecimento");
      lines.push("Antes da implementação, utilize `.agents/skills/grill-me/SKILL.md` (uma pergunta por vez, com recomendação) para alinhar:");
      lines.push("- " + pendingLabels.join("; ") + ".");
    }

    const contradictionOnly = warnings.filter(function (w) { return w.level === "contradiction"; });
    if (contradictionOnly.length > 0) {
      lines.push("");
      lines.push("## Alerta de Consistência a Confirmar com o Usuário");
      contradictionOnly.forEach(function (w) {
        lines.push("- " + w.message + " Confirme antes de implementar.");
      });
    }

    lines.push("");
    lines.push("## Arquivos e Skills de Referência (Carregar Sob Demanda)");
    lines.push("- Memória/Protocolo: " + meta.refs.map(function (r) { return "`" + r + "`"; }).join(", "));
    const skillList = meta.skills.slice();
    let uiNote = "";
    if (mode === "novo_projeto" || mode === "funcionalidade") {
      const plat = mode === "novo_projeto" && modeAnswers.plataformas && modeAnswers.plataformas.state !== FIELD_STATES.NAO_APLICAVEL ? (modeAnswers.plataformas.value || "") : "";
      if (UI_PLATFORM_RE.test(plat)) skillList.splice(skillList.indexOf("spec-driven") + 1, 0, "frontend-design");
      else uiNote = " (e `frontend-design` somente se houver interface)";
    }
    lines.push("- Skills candidatas em `.agents/skills/<skill>/SKILL.md`: " + skillList.map(function (s) { return "`" + s + "`"; }).join(", ") + uiNote);

    lines.push("");
    lines.push("## Critérios de Conclusão");
    if (mode === "entender") {
      lines.push("- Explicar com base em evidências e caminhos reais dos arquivos do repositório, adaptando a linguagem ao nível informado e verificando a compreensão.");
    } else if (mode === "checkup") {
      lines.push("- Avaliar testes, aderência às especificações, superfície real de segurança e sincronia de `docs/`.");
      lines.push("- Classificar cada verificação honestamente (`Testado e aprovado`, `Testado e reprovado`, `Não testado` ou `Não aplicável`), sem declarar segurança absoluta inexistente.");
    } else {
      lines.push("- Atender aos requisitos explícitos preservando comportamentos existentes.");
      lines.push("- Registrar status real de validação (`Testado e aprovado`, `Testado e reprovado`, `Não testado` ou `Não aplicável`), cada transição de estado com horário real e quem revisou (`validation.review`; revisão só vale feita por outro agente) na tarefa `docs/arkhe/tasks/ARK-XXX.json`. Não grave métricas: o painel as calcula.");
      lines.push("- Atualizar `docs/arkhe/state.md`, `docs/arkhe/decisions.md` (se houver decisão/inferência) e `docs/` afetados antes de marcar como `concluido`, indicando o ponto exato de retomada. Conduza esta tarefa até o fim nesta sessão e só então recomende `/clear` antes da próxima.");
    }

    return {
      prompt: lines.join("\n"),
      warnings: warnings
    };
  }

  function composeTaskPrompt(task) {
    if (!task || !task.id) return "";
    const lines = [
      "# Execução de Tarefa Kanban — " + task.id + ": " + (task.title || ""),
      "",
      "Siga `AGENTS.md` e `.arkhe/protocol.md`.",
      "1. Leia `docs/arkhe/state.md` e `docs/arkhe/tasks/" + task.id + ".json`.",
      task.spec_ref ? "2. Consulte a especificação vinculada em `" + task.spec_ref + "`." : "2. Verifique `docs/arkhe/decisions.md` e apenas os módulos afetados.",
      "3. Complexidade classificada: `" + (task.complexity || "moderada") + "` | Estado atual: `" + (task.state || "backlog") + "`.",
      "4. Avance a tarefa pelo fluxo proporcional registrando transições com horário real do sistema operacional, validações honestas e atualização de `docs/arkhe/state.md`."
    ];
    if (Array.isArray(task.acceptance_criteria) && task.acceptance_criteria.length > 0) {
      lines.push("");
      lines.push("## Critérios de Aceitação da Tarefa");
      task.acceptance_criteria.forEach(function (c) {
        lines.push("- " + c);
      });
    }
    return lines.join("\n");
  }

  function exportAnswersJSON(state) {
    return JSON.stringify({
      arkhe_export: "answers_v1",
      exported_at: new Date().toISOString(),
      mode: state.mode,
      step: state.step || 1,
      answers: state.answers
    }, null, 2);
  }

  function importAnswersJSON(jsonText) {
    const parsed = JSON.parse(jsonText);
    if (!parsed || typeof parsed !== "object" || !parsed.answers || typeof parsed.answers !== "object") {
      throw new Error("Arquivo JSON inválido: propriedade 'answers' ausente.");
    }
    const clean = createInitialState();
    if (parsed.mode && MODE_META[parsed.mode]) {
      clean.mode = parsed.mode;
    }
    if (typeof parsed.step === "number" && parsed.step >= 1 && parsed.step <= 4) {
      clean.step = parsed.step;
    }
    Object.keys(clean.answers).forEach(function (mode) {
      if (!parsed.answers[mode] || typeof parsed.answers[mode] !== "object") return;
      Object.keys(clean.answers[mode]).forEach(function (fieldId) {
        const incoming = parsed.answers[mode][fieldId];
        if (incoming && typeof incoming === "object") {
          const validState = STATE_LABELS[incoming.state] ? incoming.state : FIELD_STATES.DEFINIDO;
          clean.answers[mode][fieldId] = {
            state: validState,
            value: typeof incoming.value === "string" ? incoming.value : ""
          };
        }
      });
    });
    return clean;
  }

  return {
    FIELD_STATES: FIELD_STATES,
    STATE_LABELS: STATE_LABELS,
    NEW_PROJECT_FIELDS: NEW_PROJECT_FIELDS,
    OTHER_MODE_FIELDS: OTHER_MODE_FIELDS,
    MODE_META: MODE_META,
    createInitialState: createInitialState,
    detectContradictions: detectContradictions,
    getFieldsForMode: getFieldsForMode,
    composePrompt: composePrompt,
    composeTaskPrompt: composeTaskPrompt,
    exportAnswersJSON: exportAnswersJSON,
    importAnswersJSON: importAnswersJSON
  };
})();

if (typeof globalThis !== "undefined") {
  globalThis.ArkhePromptEngine = ArkhePromptEngine;
}
