/* ---------- rendering, actions and event wiring (loaded last) ---------- */
function render() {
  const root = $("#app");
  const viewKey = [app.view, app.projectTab, app.idx, app.formState.mode, app.isDemo].join("|");
  const entering = viewKey !== app.lastViewKey;
  app.lastViewKey = viewKey;
  root.classList.remove("enter");
  root.dataset.view = app.view;
  root.innerHTML = app.view === "home" ? renderHome() : app.view === "wizard" ? renderWizard() : app.view === "review" ? renderReview() : renderProject();
  $("#navHome").setAttribute("aria-current", app.view !== "project" ? "page" : "false");
  $("#navProject").setAttribute("aria-current", app.view === "project" ? "page" : "false");
  $("#demoBtn").textContent = app.isDemo ? "Voltar ao meu projeto" : "Ver exemplo preenchido";
  if (app.view === "wizard") {
    const el = $("#in");
    if (el) { el.focus(); if (el.setSelectionRange && el.value) el.setSelectionRange(el.value.length, el.value.length); }
  }
  if (entering) { void root.offsetWidth; root.classList.add("enter"); window.scrollTo(0, 0); }
  const wizardBar = root.querySelector(".progress > i[data-to]");
  if (wizardBar) {
    app.lastPct = Number(wizardBar.dataset.to);
    requestAnimationFrame(function () { requestAnimationFrame(function () { wizardBar.style.width = wizardBar.dataset.to + "%"; }); });
  }
}
function go(view) { app.view = view; render(); }

function next() {
  const items = wizardItems();
  if (app.idx >= items.length - 1) { app.manual = null; go("review"); return; }
  app.idx++; render();
}
function prev() {
  if (app.idx === 0) { go("home"); return; }
  app.idx--; render();
}
function setStep4(state) {
  E.NEW_PROJECT_FIELDS.filter(function (f) { return f.step === 4; }).forEach(function (f) {
    app.formState.answers.novo_projeto[f.id] = { state: state, value: "" };
  });
}

const actions = {
  home: function () { go("home"); },
  nav: function (el) { go(el.dataset.view); },
  theme: function () {
    const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    SafeStorage.set("arkhe_theme", next);
  },
  mode: function (el) { app.formState.mode = el.dataset.mode; app.idx = 0; app.manual = null; app.techGate = null; saveDraft(); go("wizard"); },
  next: next, prev: prev,
  review: function () { app.manual = null; go("review"); },
  "back-wizard": function () { go("wizard"); },
  chip: function (el) {
    const items = wizardItems();
    const f = items[app.idx].f;
    entry(f).state = el.dataset.state;
    saveDraft(); render();
  },
  pick: function (el) {
    const f = wizardItems()[app.idx].f;
    entry(f).value = el.dataset.v;
    saveDraft(); next();
  },
  "gate-delegar": function () { app.techGate = "delegar"; setStep4("delegado"); saveDraft(); app.manual = null; go("review"); },
  "gate-informar": function () { app.techGate = "informar"; setStep4("definido"); saveDraft(); next(); },
  copy: async function () {
    const ta = $("#promptOut");
    const r = await copyTextWithFallback(ta.value, ta);
    toast(r.ok ? "Prompt copiado!" : "Texto selecionado — use Ctrl+C para copiar.");
  },
  manual: function (el) {
    if (el.checked) app.manual = $("#promptOut").value; else app.manual = null;
    render(); const d = document.querySelector("details.more"); if (d) d.open = true;
  },
  restore: function () { app.manual = null; render(); toast("Texto restaurado."); },
  "dl-md": function () { downloadBlob("prompt-arkhe-" + app.formState.mode + ".md", $("#promptOut").value, "text/markdown;charset=utf-8"); },
  "dl-txt": function () { downloadBlob("prompt-arkhe-" + app.formState.mode + ".txt", $("#promptOut").value, "text/plain;charset=utf-8"); },
  export: function () { downloadBlob("respostas-arkhe.json", E.exportAnswersJSON(app.formState), "application/json;charset=utf-8"); },
  import: function () { $("#importJsonInput").click(); },
  persist: function (el) {
    app.persist = el.checked;
    SafeStorage.set("arkhe_persist_enabled", el.checked ? "1" : "0");
    if (el.checked) { saveDraft(); toast(SafeStorage.isPersistent() ? "Respostas serão lembradas." : "Armazenamento indisponível: vale só para esta aba."); }
    else SafeStorage.remove("arkhe_draft_v1");
  },
  "save-hist": function () {
    app.history.unshift({
      label: E.MODE_META[app.formState.mode].title,
      saved_at: new Date().toLocaleString("pt-BR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" }),
      prompt: $("#promptOut").value, manual: app.manual !== null, answers_json: E.exportAnswersJSON(app.formState)
    });
    app.history.length = Math.min(app.history.length, 15);
    SafeStorage.set("arkhe_history_v1", JSON.stringify(app.history));
    render(); document.querySelector("details.more").open = true; toast("Salvo no histórico.");
  },
  "load-hist": function (el) {
    const it = app.history[Number(el.dataset.i)];
    if (!it) return;
    try { app.formState = E.importAnswersJSON(it.answers_json); } catch (_e) { /* ignore */ }
    app.manual = it.manual ? it.prompt : null;
    go("review");
  },
  "clear-hist": function () { app.history = []; SafeStorage.remove("arkhe_history_v1"); render(); },
  reset: function () {
    app.formState = E.createInitialState(); app.manual = null; app.idx = 0; app.techGate = null;
    SafeStorage.remove("arkhe_draft_v1"); go("home"); toast("Respostas limpas.");
  },
  "open-folder": openFolder,
  "toggle-demo": function () {
    app.isDemo = !app.isDemo;
    app.activeSnapshot = app.isDemo ? DEMO_SNAPSHOT : app.realSnapshot;
    app.selectedDocKey = null; app.view = "project"; app.projectTab = "summary"; render();
  },
  projectTab: function (el) { app.projectTab = el.dataset.t; render(); },
  "doc-group": function (el) {
    const group = el.dataset.g;
    app.closedDocGroups[group] = !app.closedDocGroups[group];
    render();
  },
  doc: function (el) { app.selectedDocKey = el.dataset.k; app.zoom = 1; render(); },
  zoom: function (el) { const d = Number(el.dataset.d); app.zoom = d === 0 ? 1 : Math.min(2.2, Math.max(0.5, app.zoom + d)); render(); },
  "dl-diagram": function () {
    downloadBlob(app.selectedDocKey.split("/").pop(), JSON.stringify(app.activeSnapshot.diagrams[app.selectedDocKey], null, 2), "application/json");
  },
  "open-task": function (el) { const t = findTask(el.dataset.id); if (t) openTask(t); },
  "close-dlg": function () { dlg.close(); },
  "dl-task": function (el) { const t = findTask(el.dataset.id); if (t) downloadBlob(t.id + ".json", JSON.stringify(t, null, 2), "application/json"); },
  "task-prompt": function (el) {
    const t = findTask(el.dataset.id);
    if (!t) return;
    app.manual = E.composeTaskPrompt(t);
    dlg.close(); go("review");
  },
  "new-task": openNewTask,
  "create-task": function () {
    const title = ($("#ntTitle").value || "").trim();
    if (!title) { toast("Informe o título."); return; }
    const now = new Date().toISOString();
    const tasks = app.activeSnapshot.tasks || [];
    const parentId = $("#ntParent").value || null;
    let id = ($("#ntId").value || "").trim() || nextTopLevelTaskId(tasks);
    if (parentId && id.indexOf(parentId + "-") !== 0) id = nextChildTaskId(tasks, parentId);
    if (hasTask(tasks, id)) { toast("Já existe uma tarefa " + id + "."); return; }
    const task = {
      id: id, parent: parentId, title: title, summary: ($("#ntSummary").value || "").trim(), type: "feature",
      complexity: $("#ntCx").value, priority: "media", state: "backlog", depends_on: [], spec_ref: null, affected_modules: [],
      acceptance_criteria: ($("#ntCrit").value || "").split("\n").map(function (s) { return s.trim(); }).filter(Boolean), checklist: [],
      validation: { status: "Não testado", evidence: "Criada pelo painel.", tests_passed: null, tests_total: null, review: "sem revisão" }, created_at: now, updated_at: now,
      transitions: [{ timestamp: now, from: null, to: "backlog", reason: "Criada via painel.html", agent: "humano" }]
    };
    app.activeSnapshot.tasks.push(task);
    downloadBlob(id + ".json", JSON.stringify(task, null, 2), "application/json");
    dlg.close(); render(); toast("Salve o arquivo baixado em docs/arkhe/tasks/.");
  }
};

document.addEventListener("click", function (ev) {
  const el = ev.target.closest("[data-action]");
  if (!el || el.tagName === "SELECT") return;
  if (el.type === "checkbox" && ev.type === "click" && el.tagName === "INPUT") { /* handled on click */ }
  const menu = $("#menu"); if (menu) menu.open = false;
  const fn = actions[el.dataset.action];
  if (fn) fn(el);
});
document.addEventListener("change", function (ev) {
  const el = ev.target;
  if (el.dataset && el.dataset.action === "tl-filter") { app.tlFilter = el.value; render(); }
});
document.addEventListener("input", function (ev) {
  const el = ev.target;
  if (el.dataset && el.dataset.field) {
    entry({ id: el.dataset.field }).value = el.value;
    saveDraft();
    const f = E.getFieldsForMode(app.formState.mode).find(function (x) { return x.id === el.dataset.field; });
    const btn = $("#btnNext");
    if (btn && f && f.required) btn.disabled = el.value.trim() === "";
  } else if (el.id === "promptOut" && app.manual !== null) {
    app.manual = el.value;
    $("#pStats").textContent = el.value.length + " caracteres · ~" + Math.ceil(el.value.length / 4) + " tokens";
  }
});
document.addEventListener("keydown", function (ev) {
  if (app.view !== "wizard" || ev.key !== "Enter") return;
  const el = ev.target;
  const isArea = el.tagName === "TEXTAREA";
  if ((el.tagName === "INPUT" && el.dataset.field) || (isArea && (ev.ctrlKey || ev.metaKey))) {
    const b = $("#btnNext");
    if (b && !b.disabled) { ev.preventDefault(); next(); }
  }
});

render();
