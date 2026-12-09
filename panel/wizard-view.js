/* ---------- home and step-by-step wizard ---------- */
function condActive(f, ans) {
  return (f.conditionalOn || []).some(function (id) {
    const d = ans[id];
    return d && d.state === "definido" && (d.value || "").trim() !== "" && !/sem login|sem salvar|não há cobrança/i.test(d.value);
  });
}
function wizardItems() {
  const mode = app.formState.mode;
  const ans = app.formState.answers[mode];
  const fields = E.getFieldsForMode(mode);
  if (mode !== "novo_projeto") return fields.map(function (f) { return { kind: "field", f: f }; });
  const items = [];
  fields.filter(function (f) { return f.step < 4; }).forEach(function (f) {
    if (f.conditionalOn && !condActive(f, ans)) return;
    items.push({ kind: "field", f: f });
  });
  items.push({ kind: "gate" });
  if (app.techGate === "informar") {
    fields.filter(function (f) { return f.step === 4; }).forEach(function (f) { items.push({ kind: "field", f: f }); });
  }
  return items;
}
function entry(f) { return app.formState.answers[app.formState.mode][f.id]; }

function renderHome() {
  return '<section class="hero anim" style="--i:0"><span class="hero-badge">Engenharia de software guiada por IA</span><h1>O que você quer fazer agora?</h1><p>Poucas perguntas, uma de cada vez, e o prompt sai pronto para o seu agente.</p></section>' +
    '<div class="modes">' + MODE_CARDS.map(function (m, i) {
      return '<button type="button" class="mode anim' + (i === 0 ? " featured" : "") + '" style="--i:' + (i + 1) + '" data-action="mode" data-mode="' + m[0] + '"><span class="mode-head"><span class="mode-ico">' + icon(m[0]) + '</span><span class="mode-title">' + esc(m[1]) + '</span></span><span class="mode-desc">' + esc(m[2]) + '</span></button>';
    }).join("") + "</div>";
}

function renderWizard() {
  const items = wizardItems();
  if (app.idx >= items.length) app.idx = items.length - 1;
  if (app.idx < 0) app.idx = 0;
  const item = items[app.idx];
  const mode = app.formState.mode;
  const pct = Math.round(((app.idx + 1) / items.length) * 100);
  const last = app.idx === items.length - 1;
  const h = ['<div class="narrow"><div class="wiz-meta anim" style="--i:0"><span>' + esc(E.MODE_META[mode].title) + "</span><span>Pergunta " + (app.idx + 1) + " de " + items.length + "</span></div>" +
    '<div class="progress" role="progressbar" aria-label="Progresso" aria-valuenow="' + pct + '" aria-valuemin="0" aria-valuemax="100"><i style="width:' + (app.lastPct || 0) + '%" data-to="' + pct + '"></i></div><div class="qcard anim" style="--i:1">'];

  if (item.kind === "gate") {
    h.push('<div class="eyebrow">Técnico</div><h1 class="q-title">Você tem preferências técnicas?</h1>');
    h.push('<p class="q-hint">Linguagem, banco de dados, arquitetura, desempenho, onde publicar… Se não souber, tudo bem: o agente escolhe o mais simples e registra o que decidiu.</p>');
    h.push('<div class="options"><button type="button" class="option" data-action="gate-delegar"><strong>Não, deixe o agente decidir</strong><br><span class="muted">Recomendado para quem não é técnico</span></button>');
    h.push('<button type="button" class="option" data-action="gate-informar"><strong>Sim, quero informar</strong><br><span class="muted">Mais algumas perguntas rápidas</span></button></div>');
    h.push('<div class="actions"><button type="button" class="btn btn-quiet" data-action="prev">← Voltar</button></div></div></div>');
    return h.join("");
  }

  const f = item.f;
  const en = entry(f);
  const withChips = mode === "novo_projeto" && !f.required;
  const st = f.required ? "definido" : en.state;
  const eyebrow = mode === "novo_projeto" ? SECTIONS[f.step] : E.MODE_META[mode].title;
  h.push('<div class="eyebrow">' + esc(eyebrow) + '</div><h1 class="q-title"><label for="in">' + esc(f.label) + "</label></h1>");
  if (f.hint) h.push('<p class="q-hint">' + esc(f.hint) + "</p>"); else h.push('<p class="q-hint"></p>');

  if (st === "definido") {
    if (f.type === "select") {
      h.push('<div class="options">' + f.options.filter(Boolean).map(function (o) {
        return '<button type="button" class="option" data-action="pick" data-v="' + esc(o) + '" aria-pressed="' + (en.value === o) + '">' + esc(o) + "</button>";
      }).join("") + "</div>");
    } else if (f.type === "textarea") {
      h.push('<textarea id="in" class="textarea" data-field="' + esc(f.id) + '" placeholder="' + esc(f.placeholder || "") + '">' + esc(en.value) + "</textarea>");
    } else {
      h.push('<input id="in" type="text" class="input" data-field="' + esc(f.id) + '" value="' + esc(en.value) + '" placeholder="' + esc(f.placeholder || "") + '">');
    }
  } else {
    const msg = { delegado: "O agente vai decidir isto e registrar a escolha em decisions.md.", nao_aplicavel: "Isto não será implementado.", pendente: "O agente vai perguntar sobre isto antes de começar." }[st];
    h.push('<div class="note">' + esc(msg) + "</div>");
  }

  if (withChips) {
    h.push('<div class="chips" role="group" aria-label="Como tratar esta informação">' + STATE_CHIPS.map(function (c) {
      return '<button type="button" class="chip" data-action="chip" data-state="' + c[0] + '" aria-pressed="' + (st === c[0]) + '">' + c[1] + "</button>";
    }).join("") + "</div>");
  }

  const canNext = !f.required || (en.value || "").trim() !== "";
  h.push('<div class="actions"><button type="button" class="btn btn-quiet" data-action="prev">← ' + (app.idx === 0 ? "Início" : "Voltar") + "</button>");
  h.push('<span class="grow"><button type="button" class="link" data-action="review">Ver prompt agora</button></span>');
  if (!f.required) h.push('<button type="button" class="btn btn-quiet" data-action="next">Pular</button>');
  h.push('<button type="button" class="btn btn-primary" id="btnNext" data-action="next"' + (canNext ? "" : " disabled") + ">" + (last ? "Ver prompt" : "Continuar") + "</button></div></div></div>");
  return h.join("");
}

/* ---------- prompt review ---------- */
function currentPrompt() {
  const r = E.composePrompt(app.formState);
  return { text: app.manual !== null ? app.manual : r.prompt, warnings: r.warnings, generated: r.prompt };
}
function renderReview() {
  const p = currentPrompt();
  const h = ['<div class="narrow"><div class="anim" style="--i:0;margin:40px 0 18px"><div class="eyebrow">Pronto</div><h1 class="q-title">Seu prompt está pronto</h1><p class="q-hint">Copie e cole no seu agente (Claude Code, Codex, Cursor, Gemini CLI, Antigravity…).</p></div>'];
  p.warnings.forEach(function (w) {
    h.push('<div class="alert' + (w.level === "contradiction" ? " bad" : "") + '">' + esc(w.message) + "</div>");
  });
  h.push('<label class="sr-only" for="promptOut">Prompt gerado</label><textarea id="promptOut" class="prompt anim" style="--i:1" ' + (app.manual !== null ? "" : "readonly") + ' spellcheck="false">' + esc(p.text) + "</textarea>");
  h.push('<div class="row between" style="margin-top:14px"><span class="muted mono" id="pStats">' + p.text.length + " caracteres · ~" + Math.ceil(p.text.length / 4) + ' tokens</span>');
  h.push('<div class="row"><button type="button" class="btn" data-action="back-wizard">← Ajustar respostas</button><button type="button" class="btn btn-primary" data-action="copy">Copiar prompt</button></div></div>');
  h.push('<details class="more"><summary>Mais opções</summary>');
  h.push('<div class="row"><label><input type="checkbox" id="chkManual" data-action="manual"' + (app.manual !== null ? " checked" : "") + '> Editar o texto manualmente</label>' + (app.manual !== null ? '<button type="button" class="btn btn-sm" data-action="restore">Restaurar texto gerado</button>' : "") + "</div>");
  h.push('<div class="row"><button type="button" class="btn btn-sm" data-action="dl-md">Baixar .md</button><button type="button" class="btn btn-sm" data-action="dl-txt">Baixar .txt</button><button type="button" class="btn btn-sm" data-action="save-hist">Salvar no histórico</button></div>');
  h.push('<div class="row"><button type="button" class="btn btn-sm" data-action="export">Exportar respostas (JSON)</button><button type="button" class="btn btn-sm" data-action="import">Importar respostas</button></div>');
  h.push('<div class="row"><label><input type="checkbox" data-action="persist"' + (app.persist ? " checked" : "") + "> Lembrar minhas respostas neste navegador</label></div>");
  h.push('<div class="hist">' + (app.history.length ? "<strong>Histórico</strong>" + app.history.map(function (it, i) {
    return '<div class="hist-item"><span>' + esc(it.label) + ' <span class="muted mono">' + esc(it.saved_at) + '</span></span><button type="button" class="btn btn-sm" data-action="load-hist" data-i="' + i + '">Carregar</button></div>';
  }).join("") + '<div style="margin-top:8px"><button type="button" class="link" data-action="clear-hist">Limpar histórico</button></div>' : '<span class="muted">Nenhum prompt salvo ainda.</span>') + "</div>");
  h.push("</details></div>");
  return h.join("");
}
