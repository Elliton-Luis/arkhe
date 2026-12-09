/* ---------- project tabs: summary, tasks, documents, history ---------- */
function renderProject() {
  const snap = app.activeSnapshot;
  const tabs = [["summary", "Resumo"], ["tasks", "Tarefas"], ["docs", "Documentos"], ["history", "Histórico"]];
  const h = ['<div class="page-head anim" style="--i:0"><div><div class="eyebrow">Meu projeto</div><h1 class="page">' + esc(snap.project_name || "Meu projeto") + '</h1><div class="muted" style="font-size:14px">' + esc(snap.source_label || "") + (app.isDemo ? " — exemplo" : "") + "</div></div></div>"];
  h.push('<div class="seg anim" style="--i:0" role="tablist">' + tabs.map(function (t) {
    return '<button type="button" role="tab" data-action="projectTab" data-t="' + t[0] + '" aria-current="' + (app.projectTab === t[0]) + '">' + t[1] + "</button>";
  }).join("") + "</div>");
  h.push({ summary: renderSummaryTab, tasks: renderTasksTab, docs: renderDocsTab, history: renderHistoryTab }[app.projectTab](snap));
  return h.join("");
}

function renderSummaryTab(snap) {
  const m = computeMetricsFromTasks(snap.tasks, metricsNowMs(snap));
  if (m.total === 0) return '<div class="card empty anim" style="--i:1">Nenhuma tarefa ainda.<br>Comece em <button type="button" class="link" data-action="home">Início</button>.</div>';
  const pct = Math.round((m.byState.concluido / m.total) * 100);
  const doing = m.byState.especificacao + m.byState.implementacao + m.byState.validacao;
  const queued = m.byState.pronto + m.byState.backlog;
  const RING_LENGTH = 326.73;
  const ringOffset = (RING_LENGTH * (1 - pct / 100)).toFixed(2);
  const h = [];
  h.push('<section class="card dash-hero anim" style="--i:1"><div class="ring" role="img" aria-label="' + pct + '% das tarefas concluídas"><svg viewBox="0 0 120 120" aria-hidden="true"><defs><linearGradient id="ringGrad" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#a78bfa"/><stop offset="1" stop-color="#7c3aed"/></linearGradient></defs><circle class="track" cx="60" cy="60" r="52" fill="none" stroke-width="10"/><circle class="fill" cx="60" cy="60" r="52" fill="none" stroke-width="10" style="stroke-dashoffset:' + ringOffset + '"/></svg><b>' + pct + "%</b></div>" +
    '<div><div class="eyebrow">Progresso</div><div class="big-progress">' + m.byState.concluido + " de " + m.total + ' tarefas concluídas</div><p class="muted" style="margin:0">' + doing + " em andamento · " + queued + " na fila" + (m.byState.bloqueado ? " · " + m.byState.bloqueado + " bloqueada(s)" : "") + "</p></div></section>");
  const tiles = [["play", "", doing, "em andamento"], ["queue", "muted-t", queued, "na fila"], ["block", "bad", m.byState.bloqueado, "bloqueadas"], ["check", "ok", m.testsPassed + "/" + m.testsTotal, "testes aprovados"]];
  h.push('<div class="tiles">' + tiles.map(function (t, i) {
    return '<div class="tile anim ' + t[1] + '" style="--i:' + (i + 2) + '"><span class="tile-ico">' + icon(t[0]) + "</span><div><b>" + esc(String(t[2])) + "</b><span>" + t[3] + "</span></div></div>";
  }).join("") + "</div>");
  const activeTasks = (snap.tasks || []).filter(function (t) { return ["especificacao", "implementacao", "validacao", "bloqueado"].indexOf(t.state) !== -1; }).slice(0, 5);
  h.push('<div class="dash-grid"><details class="card acc anim" style="--i:6">' + accordionHead("pin", "Onde estamos", markdownPreview(snap.state_md)) + '<div class="md acc-body">' + renderMarkdownSafe(snap.state_md || "_Sem state.md._") + "</div></details>" +
    '<div class="card anim" style="--i:7"><div class="card-title">' + icon("bolt") + "Em andamento agora</div>" +
    (activeTasks.length ? activeTasks.map(function (t) { return taskRow(t); }).join("") : '<p class="muted" style="margin:0 0 8px">Nada em andamento.</p>') +
    '<button type="button" class="btn btn-sm" style="margin-top:6px" data-action="projectTab" data-t="tasks">Abrir o quadro →</button></div></div>');
  const firstReview = m.firstReviewEvaluated > 0 ? Math.round((m.firstReviewApproved / m.firstReviewEvaluated) * 100) + "% (" + m.firstReviewApproved + "/" + m.firstReviewEvaluated + ")" : "—";
  const independentReview = m.reviewRecorded > 0 ? m.independentReviews + " de " + m.reviewRecorded : "—";
  const metricRows = [
    ["Tempo em trabalho (spec + impl + validação)", formatDuration(m.workingSeconds)],
    ["Por etapa (spec / impl / validação)", formatDuration(m.stageSeconds.especificacao) + " / " + formatDuration(m.stageSeconds.implementacao) + " / " + formatDuration(m.stageSeconds.validacao)],
    ["Lead time médio das concluídas", m.averageLeadTimeSeconds === null ? "—" : formatDuration(m.averageLeadTimeSeconds)],
    ["Tempo bloqueado (bloqueios)", formatDuration(m.blockedSeconds) + " (" + m.blockedCount + ")"],
    ["Ciclos de revisão", String(m.reviewCycles)],
    ["Aprovadas na 1ª revisão", firstReview],
    ["Revisão por outro agente", independentReview],
    ["Reaberturas", String(m.reopened)]
  ];
  h.push('<details class="card acc anim" style="--i:8">' + accordionHead("chart", "Métricas do processo") + '<div class="acc-body"><table class="t"><tbody>' +
    metricRows.map(function (row) { return "<tr><td>" + row[0] + '</td><td class="mono">' + esc(row[1]) + "</td></tr>"; }).join("") +
    '</tbody></table><p class="muted" style="font-size:13px;margin:10px 0 0">Calculadas das transições de cada tarefa: é tempo de relógio entre mudanças de estado, não esforço.</p></div></details>');
  return h.join("");
}

function taskRow(t, opts) {
  const s = TASK_STATE[t.state] || [t.state, ""];
  const o = opts || {};
  const note = o.note ? ' <span class="task-note">' + esc(o.note) + "</span>" : "";
  return '<button type="button" class="task' + (o.child ? " child" : "") + '" data-action="open-task" data-id="' + esc(t.id) + '"><span class="mono muted">' + esc(t.id) + '</span><span class="t">' + esc(t.title || "") + note + '</span><span class="pill ' + s[1] + '">' + esc(s[0]) + "</span></button>";
}

const KANBAN_COLUMNS = [
  ["fila", "Na fila", ["pronto", "backlog"]],
  ["andamento", "Em andamento", ["especificacao", "implementacao", "validacao"]],
  ["bloqueadas", "Bloqueadas", ["bloqueado"]],
  ["concluidas", "Concluídas", ["concluido", "cancelado"]]
];
const MAX_STAGGER = 12;
function taskCard(tasks, t, order) {
  const s = TASK_STATE[t.state] || [t.state, ""];
  const children = childrenOf(tasks, t.id);
  const closedCount = children.filter(isClosedTask).length;
  const meta = [];
  if (t.complexity) meta.push('<span class="kc-tag">' + esc(t.complexity) + "</span>");
  if (children.length) meta.push("<span>" + closedCount + "/" + children.length + " filhas concluídas</span>");
  if (t.parent) meta.push("<span>mãe " + esc(t.parent) + " não encontrada</span>");
  const progressBar = children.length ? '<span class="mini-bar"><i style="width:' + Math.round((closedCount / children.length) * 100) + '%"></i></span>' : "";
  const childList = children.length ? '<div class="kc-children">' + children.map(function (c) {
    const cs = TASK_STATE[c.state] || [c.state, ""];
    return '<button type="button" class="kc-child" data-action="open-task" data-id="' + esc(c.id) + '" title="' + esc(cs[0]) + '"><span class="sdot ' + cs[1] + '"></span><span class="mono">' + esc(c.id) + '</span><span class="t">' + esc(c.title || "") + "</span></button>";
  }).join("") + "</div>" : "";
  return '<article class="kcard anim" style="--i:' + Math.min(order, MAX_STAGGER) + '"><button type="button" class="kcard-main" data-action="open-task" data-id="' + esc(t.id) + '"><span class="kc-top"><span class="mono kc-id">' + esc(t.id) + '</span><span class="pill ' + s[1] + '">' + esc(s[0]) + '</span></span><span class="kc-title">' + esc(t.title || "") + "</span>" +
    (meta.length ? '<span class="kc-meta">' + meta.join("") + "</span>" : "") + progressBar + "</button>" + childList + "</article>";
}
function renderTasksTab(snap) {
  const tasks = snap.tasks || [];
  const h = ['<div class="kanban-head anim" style="--i:1"><span class="muted">Cada tarefa é um arquivo em <span class="mono">docs/arkhe/tasks/</span>. As filhas aparecem dentro da mãe.</span><button type="button" class="btn btn-primary btn-sm" data-action="new-task">+ Nova tarefa</button></div>'];
  if (!tasks.length) { h.push('<div class="card empty anim" style="--i:2">Nenhuma tarefa ainda.</div>'); return h.join(""); }
  let order = 2;
  h.push('<div class="kanban">' + KANBAN_COLUMNS.map(function (col) {
    const list = tasks.filter(function (t) { return isTopLevelTask(tasks, t) && col[2].indexOf(t.state || "backlog") !== -1; });
    const cards = list.length ? list.map(function (t) { return taskCard(tasks, t, order++); }).join("") : '<div class="kempty">Nada aqui</div>';
    return '<section class="kcol kcol-' + col[0] + ' anim" style="--i:1" aria-label="' + col[1] + '"><header class="kcol-head"><span class="dot"></span>' + col[1] + '<span class="kcount">' + list.length + '</span></header><div class="kcards">' + cards + "</div></section>";
  }).join("") + "</div>");
  return h.join("");
}

function docMap(snap) {
  const m = Object.assign({}, snap.docs || {});
  if (snap.project_md && !m["docs/arkhe/project.md"]) m["docs/arkhe/project.md"] = snap.project_md;
  if (snap.decisions_md && !m["docs/arkhe/decisions.md"]) m["docs/arkhe/decisions.md"] = snap.decisions_md;
  return m;
}
function renderDocsTab(snap) {
  const docs = docMap(snap);
  const dKeys = Object.keys(docs).sort();
  const gKeys = Object.keys(snap.diagrams || {}).sort();
  const all = dKeys.concat(gKeys);
  if (!all.length) return '<div class="card empty">Nenhum documento ainda. O agente cria a documentação em <span class="mono">docs/</span>.</div>';
  if (!app.selectedDocKey || all.indexOf(app.selectedDocKey) === -1) {
    app.selectedDocKey = dKeys.indexOf("docs/index.md") !== -1 ? "docs/index.md" : all[0];
  }
  /* Groups by the first folder after docs/: "" = docs/ root, "arkhe", "diagrams"... */
  const groups = {};
  all.forEach(function (key) {
    const rel = key.replace(/^docs\//, "");
    const slash = rel.indexOf("/");
    const group = slash === -1 ? "" : rel.slice(0, slash);
    (groups[group] = groups[group] || []).push({ key: key, rel: slash === -1 ? rel : rel.slice(slash + 1) });
  });
  const groupNames = Object.keys(groups).sort(function (a, b) { return a === "" ? -1 : b === "" ? 1 : a.localeCompare(b); });
  const docButton = function (item) {
    const cut = item.rel.lastIndexOf("/");
    const label = cut === -1 ? esc(item.rel) : '<span class="doc-sub">' + esc(item.rel.slice(0, cut + 1)) + "</span>" + esc(item.rel.slice(cut + 1));
    const isDiagram = Boolean(snap.diagrams && snap.diagrams[item.key]);
    return '<button type="button" data-action="doc" data-k="' + esc(item.key) + '" aria-current="' + (app.selectedDocKey === item.key) + '">' + icon(isDiagram ? "diagram" : "file") + "<span>" + label + "</span></button>";
  };
  let nav = '<nav class="docnav card" aria-label="Documentos por pasta">';
  groupNames.forEach(function (group) {
    const items = groups[group];
    nav += '<details class="doc-group"' + (app.closedDocGroups[group] ? "" : " open") + '><summary data-action="doc-group" data-g="' + esc(group) + '">' +
      icon("chevron").replace("<svg ", '<svg class="acc-chev" ') + icon("folder") + '<span class="doc-group-name">docs/' + esc(group ? group + "/" : "") + '</span><span class="doc-count">' + items.length + "</span></summary>" +
      items.map(docButton).join("") + "</details>";
  });
  nav += "</nav>";
  let view;
  if (snap.diagrams && snap.diagrams[app.selectedDocKey]) {
    view = '<div class="row between" style="margin-bottom:12px"><span class="mono muted">' + esc(app.selectedDocKey) + '</span><span class="row"><button type="button" class="btn btn-sm" data-action="zoom" data-d="-0.2" aria-label="Diminuir">−</button><button type="button" class="btn btn-sm" data-action="zoom" data-d="0">100%</button><button type="button" class="btn btn-sm" data-action="zoom" data-d="0.2" aria-label="Aumentar">+</button><button type="button" class="btn btn-sm" data-action="dl-diagram">Baixar .excalidraw</button></span></div><div class="diagram">' + renderExcalidrawSVG(snap.diagrams[app.selectedDocKey], app.zoom) + "</div>";
  } else {
    view = '<div class="md">' + renderMarkdownSafe(docs[app.selectedDocKey] || "") + "</div>";
  }
  return '<div class="docs">' + nav + '<div class="card" style="min-height:300px">' + view + "</div></div>";
}

function renderHistoryTab(snap) {
  const ev = [];
  (snap.tasks || []).forEach(function (t) {
    (t.transitions || []).forEach(function (tr) {
      ev.push({ type: "task", date: tr.timestamp || "", title: t.id + ": " + (tr.from || "início") + " → " + tr.to, detail: (tr.reason || "") + " — " + (t.title || "") });
    });
  });
  const re = /###\s+(ADR-\d+:\s*[^\n]+)([\s\S]*?)(?=###\s+ADR-|$)/g;
  let m;
  const dec = snap.decisions_md || "";
  while ((m = re.exec(dec)) !== null) {
    const d = m[2].match(/\*\*Data:\*\*\s*([0-9T:\-+]+)/);
    const x = m[2].match(/\*\*Decisão:\*\*\s*([^\n]+)/);
    ev.push({ type: "decision", date: d ? d[1] : "", title: m[1].trim(), detail: x ? x[1].trim() : "" });
  }
  Object.keys(snap.journal || {}).forEach(function (p) {
    const t = snap.journal[p] || "";
    const dm = p.match(/(\d{4}-\d{2}-\d{2})/);
    ev.push({ type: "journal", date: dm ? dm[1] : "", title: (t.match(/^#\s+(.+)$/m) || [])[1] || p, detail: t.replace(/^#.+$/m, "").trim().slice(0, 240) });
  });
  const vis = ev.filter(function (e) { return app.tlFilter === "all" || e.type === app.tlFilter; }).sort(function (a, b) { return String(b.date).localeCompare(String(a.date)); });
  const label = { task: ["Tarefa", "accent"], decision: ["Decisão", "warn"], journal: ["Diário", "ok"] };
  const sel = '<div class="row" style="margin-bottom:18px"><label class="sr-only" for="tlf">Filtrar</label><select id="tlf" class="select" style="width:auto" data-action="tl-filter">' +
    [["all", "Tudo"], ["task", "Tarefas"], ["decision", "Decisões"], ["journal", "Diário"]].map(function (o) { return '<option value="' + o[0] + '"' + (app.tlFilter === o[0] ? " selected" : "") + ">" + o[1] + "</option>"; }).join("") + "</select></div>";
  if (!vis.length) return sel + '<div class="card empty">Nada registrado ainda.</div>';
  return sel + '<div class="tl">' + vis.map(function (e) {
    return '<div class="tl-item"><span class="pill ' + label[e.type][1] + '">' + label[e.type][0] + '</span> <span class="mono muted">' + esc(e.date || "sem data") + "</span><div><strong>" + esc(e.title) + '</strong></div><div class="muted" style="font-size:15px">' + esc(e.detail) + "</div></div>";
  }).join("") + "</div>";
}
