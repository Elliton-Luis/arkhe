/* ---------- load a project folder (reuses the snapshot reader) ---------- */
async function loadFromFileEntries(entries) {
  const snap = {
    source_label: "Disco local (docs/arkhe/ carregado)",
    project_name: "Projeto Local",
    state_md: "",
    project_md: "",
    decisions_md: "",
    tasks: [],
    docs: {},
    diagrams: {},
    journal: {}
  };

  // Installed layout: core in <root>/arkhe/ (only its protocol matters; its docs/ are templates)
  // and project memory in <root>/docs/arkhe/.
  let coreRoot = "";
  for (let k = 0; k < entries.length; k++) {
    const pk = entries[k].path.replace(/\\/g, "/");
    if (/(^|\/)\.arkhe\/protocol\.md$/.test(pk)) { coreRoot = pk.replace(/\.arkhe\/protocol\.md$/, ""); break; }
  }
  for (let i = 0; i < entries.length; i++) {
    const item = entries[i];
    const rel = item.path.replace(/\\/g, "/");
    if (rel.indexOf(".git/") !== -1 || rel.indexOf("node_modules/") !== -1) continue;

    let norm;
    if (coreRoot !== "" && rel.indexOf(coreRoot) === 0) {
      const inCore = rel.slice(coreRoot.length);
      if (inCore !== ".arkhe/protocol.md" && inCore !== "AGENTS.md") continue;
      norm = inCore;
    } else {
      const mRoot = rel.match(/(^|\/)docs\//);
      norm = mRoot ? rel.slice(mRoot.index + mRoot[1].length) : rel;
    }

    if (norm === "docs/arkhe/state.md") snap.state_md = item.text;
    else if (norm === "docs/arkhe/project.md") {
      snap.project_md = item.text;
      const mName = item.text.match(/\*\*Nome:\*\*\s*(.+)/);
      if (mName && mName[1] && mName[1].indexOf("[A definir]") === -1) {
        snap.project_name = mName[1].trim();
      }
    } else if (norm === "docs/arkhe/decisions.md") {
      snap.decisions_md = item.text;
      snap.docs[norm] = item.text;
    } else if (norm === ".arkhe/protocol.md" || norm === "AGENTS.md") {
      snap.docs[norm] = item.text;
    } else if (norm.indexOf("docs/arkhe/tasks/") === 0 && /\.json$/i.test(norm)) {
      try {
        const tObj = JSON.parse(item.text);
        if (tObj && tObj.id) snap.tasks.push(tObj);
      } catch (_e) { /* ignora json malformado */ }
    } else if (/\.excalidraw$/i.test(norm) && norm.indexOf("docs/") === 0) {
      try {
        snap.diagrams[norm] = JSON.parse(item.text);
      } catch (_e2) { /* ignore */ }
    } else if (norm.indexOf("docs/arkhe/journal/") === 0 && /\.md$/i.test(norm)) {
      snap.journal[norm] = item.text;
    } else if (norm.indexOf("docs/") === 0 && /\.md$/i.test(norm) && (norm.indexOf("docs/arkhe/") !== 0 || norm.indexOf("docs/arkhe/specs/") === 0)) {
      snap.docs[norm] = item.text;
    }
  }

  snap.tasks.sort(function (a, b) { return String(a.id).localeCompare(String(b.id)); });
  const projectDocs = Object.keys(snap.docs).filter(function (k) { return k !== ".arkhe/protocol.md" && k !== "AGENTS.md"; });
  if (snap.tasks.length === 0 && !snap.state_md && projectDocs.length === 0) {
    showToast("Nada encontrado. Selecione a pasta raiz do projeto (a que contém docs/arkhe/ e arkhe/).");
    return;
  }
  app.realSnapshot = snap;
  app.isDemo = false;
  app.activeSnapshot = snap;
  app.selectedDocKey = null;
  app.view = "project"; app.projectTab = "summary"; render();
  showToast("Projeto carregado com sucesso (" + snap.tasks.length + " tarefas).");
}

async function walkDirectoryHandle(dirHandle, prefix, collector) {
  for await (const entry of dirHandle.values()) {
    const path = prefix ? (prefix + "/" + entry.name) : entry.name;
    if (entry.kind === "directory") {
      if (!isProjectDirectory(splitPath(path))) continue;
      await walkDirectoryHandle(entry, path, collector);
    } else if (entry.kind === "file") {
      if (isProjectFilePath(path)) {
        const file = await entry.getFile();
        const text = await file.text();
        collector.push({ path: path, text: text });
      }
    }
  }
}


async function openFolder() {
  if (typeof window.showDirectoryPicker === "function") {
    try {
      const handle = await window.showDirectoryPicker();
      const entries = [];
      await walkDirectoryHandle(handle, PICKABLE_SUBFOLDERS.indexOf(handle.name) !== -1 ? handle.name : "", entries);
      await loadFromFileEntries(entries);
      return;
    } catch (err) { if (err && err.name === "AbortError") return; }
  }
  $("#folderFallbackInput").click();
}
const showToast = toast;
$("#folderFallbackInput").addEventListener("change", async function (ev) {
  const entries = [];
  for (const file of Array.from(ev.target.files || [])) {
    const relativePath = stripPickedFolderName(file.webkitRelativePath || file.name);
    if (!isProjectFilePath(relativePath)) continue;
    entries.push({ path: relativePath, text: await file.text() });
  }
  await loadFromFileEntries(entries);
  ev.target.value = "";
});
$("#importJsonInput").addEventListener("change", async function (ev) {
  const file = ev.target.files && ev.target.files[0];
  if (!file) return;
  try {
    app.formState = E.importAnswersJSON(await file.text());
    app.manual = null; app.idx = 0; app.view = "wizard"; app.review = false;
    saveDraft(); render(); toast("Respostas importadas.");
  } catch (err) { toast("Erro ao importar: " + err.message); }
  ev.target.value = "";
});
