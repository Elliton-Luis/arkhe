/* ---------- task dialogs ---------- */
const dlg = $("#dlg");
function openTask(t) {
  const s = TASK_STATE[t.state] || [t.state, ""];
  const taskMetrics = deriveTaskMetrics(t, metricsNowMs(app.activeSnapshot));
  const v = t.validation || {};
  const crit = t.acceptance_criteria || [];
  const tr = t.transitions || [];
  const allTasks = app.activeSnapshot.tasks || [];
  const parentTask = t.parent ? findTask(t.parent) : null;
  const children = childrenOf(allTasks, t.id);
  const checklist = Array.isArray(t.checklist) ? t.checklist : [];
  const parentHtml = !t.parent ? "" : parentTask
    ? '<p class="muted">Filha de</p>' + taskRow(parentTask)
    : '<p class="muted">Filha de ' + esc(t.parent) + " (mãe não encontrada)</p>";
  const childrenHtml = children.length ? "<h3>Filhas</h3>" + children.map(function (c) { return taskRow(c); }).join("") : "";
  const checklistHtml = checklist.length ? "<h3>Checklist</h3><ul>" + checklist.map(function (c) { return "<li>" + (c && c.done ? "✓ " : "○ ") + esc(c && c.item) + "</li>"; }).join("") + "</ul>" : "";
  dlg.innerHTML =
    '<div class="row between" style="align-items:flex-start"><div><h2 id="dlgTitle" style="margin:0 0 6px">' + esc(t.id) + " — " + esc(t.title || "") + '</h2><span class="pill ' + s[1] + '">' + esc(s[0]) + '</span> <span class="pill">' + esc(t.complexity || "") + '</span></div><button type="button" class="btn btn-sm" data-action="close-dlg">Fechar</button></div>' +
    "<p>" + esc(t.summary || "") + "</p>" + parentHtml +
    (crit.length ? "<h3>O que precisa ser verdade</h3><ul>" + crit.map(function (c) { return "<li>" + esc(c) + "</li>"; }).join("") + "</ul>" : "") +
    '<h3>Validação</h3><p><span class="pill">' + esc(v.status || "Não testado") + "</span> " + esc(v.evidence || "") + '</p><p class="muted mono">Em trabalho ' + formatDuration(taskMetrics.workingSeconds) + " · bloqueada " + formatDuration(taskMetrics.blockedSeconds) + " · ciclos de revisão " + taskMetrics.reviewCycles + " · revisão: " + esc(v.review || "não registrada") + "</p>" +
    (tr.length ? '<details><summary style="cursor:pointer;font-weight:600">Histórico de estados</summary><table class="t"><tbody>' + tr.map(function (x) { return '<tr><td class="mono">' + esc(x.timestamp || "null") + '</td><td class="mono">' + esc((x.from || "início") + " → " + x.to) + "</td><td>" + esc(x.reason || "") + "</td></tr>"; }).join("") + "</tbody></table></details>" : "") +
    checklistHtml + childrenHtml +
    '<div class="row" style="justify-content:flex-end;margin-top:20px"><button type="button" class="btn btn-sm" data-action="dl-task" data-id="' + esc(t.id) + '">Baixar JSON</button><button type="button" class="btn btn-primary btn-sm" data-action="task-prompt" data-id="' + esc(t.id) + '">Gerar prompt desta tarefa</button></div>';
  if (!dlg.open) dlg.showModal();
}
function openNewTask() {
  const tasks = app.activeSnapshot.tasks || [];
  const parentOptions = tasks.filter(function (t) { return !t.parent && !isClosedTask(t); }).map(function (t) { return '<option value="' + esc(t.id) + '">' + esc(t.id + " — " + (t.title || "")) + "</option>"; }).join("");
  dlg.innerHTML =
    '<div class="row between"><h2 id="dlgTitle" style="margin:0">Nova tarefa</h2><button type="button" class="btn btn-sm" data-action="close-dlg">Fechar</button></div><div style="margin-top:16px">' +
    '<div class="field"><label for="ntId">ID</label><input id="ntId" class="input mono" style="padding:12px" value="' + esc(nextTopLevelTaskId(tasks)) + '"></div>' +
    '<div class="field"><label for="ntParent">Tarefa mãe</label><select id="ntParent" class="select"><option value="">Nenhuma (tarefa única ou nova mãe)</option>' + parentOptions + '</select><p class="q-hint">Com mãe, o ID vira o da mãe + número (ex.: ARK-012-01).</p></div>' +
    '<div class="field"><label for="ntTitle">Título *</label><input id="ntTitle" class="input" style="padding:12px" placeholder="Ex.: Validar formulário de cadastro"></div>' +
    '<div class="field"><label for="ntSummary">Resumo</label><textarea id="ntSummary" class="textarea" style="min-height:80px"></textarea></div>' +
    '<div class="field"><label for="ntCrit">Critérios de aceitação (um por linha)</label><textarea id="ntCrit" class="textarea" style="min-height:80px"></textarea></div>' +
    '<div class="field"><label for="ntCx">Complexidade</label><select id="ntCx" class="select"><option value="simples">Simples</option><option value="moderada" selected>Moderada</option><option value="critica">Crítica</option></select></div>' +
    '<div class="row" style="justify-content:flex-end"><button type="button" class="btn btn-primary" data-action="create-task">Criar e baixar JSON</button></div></div>';
  dlg.showModal();
}
dlg.addEventListener("click", function (ev) { if (ev.target === dlg) dlg.close(); });

function findTask(id) { return (app.activeSnapshot.tasks || []).find(function (t) { return t.id === id; }); }
