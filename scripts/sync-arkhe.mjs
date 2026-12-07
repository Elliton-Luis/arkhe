#!/usr/bin/env node
// Arkhe — sincronizador opcional (somente Node stdlib, zero dependências).
//   node scripts/sync-arkhe.mjs               -> gera .arkhe/snapshot.js (painel via file://)
//   node scripts/sync-arkhe.mjs --sync-claude -> copia .agents/skills/ para .claude/skills/
import { readFileSync, writeFileSync, readdirSync, existsSync, statSync, mkdirSync, cpSync } from "node:fs";
import { join, dirname, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const rel = (p) => relative(root, p).split(sep).join("/");

function walk(dir, exts, out = []) {
  if (!existsSync(dir)) return out;
  for (const name of readdirSync(dir).sort()) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p, exts, out);
    else if (exts.some((e) => name.endsWith(e))) out.push(p);
  }
  return out;
}
const read = (p) => readFileSync(p, "utf8");
const isTemplate = (p) => p.split(sep).pop().startsWith("_template");

if (process.argv.includes("--sync-claude")) {
  mkdirSync(join(root, ".claude"), { recursive: true });
  cpSync(join(root, ".agents/skills"), join(root, ".claude/skills"), { recursive: true });
  console.log("Skills copiadas para .claude/skills/ (fonte única continua em .agents/skills/).");
  process.exit(0);
}

const arkhe = join(root, ".arkhe");
const cfg = JSON.parse(read(join(arkhe, "config.json")));
const docsDir = join(root, cfg.paths?.docs_dir ?? "docs"); // "../docs" após install.sh
const relDocs = (p) => "docs/" + relative(docsDir, p).split(sep).join("/");
const snap = {
  source_label: "Snapshot (.arkhe/snapshot.js)",
  project_name: "Projeto Arkhe",
  state_md: existsSync(join(arkhe, "state.md")) ? read(join(arkhe, "state.md")) : "",
  project_md: existsSync(join(arkhe, "project.md")) ? read(join(arkhe, "project.md")) : "",
  decisions_md: existsSync(join(arkhe, "decisions.md")) ? read(join(arkhe, "decisions.md")) : "",
  tasks: [],
  docs: {},
  diagrams: {},
  journal: {},
};
const m = snap.project_md.match(/\*\*Nome:\*\*\s*(.+)/);
if (m && !m[1].includes("[A definir]")) snap.project_name = m[1].trim();

for (const p of walk(join(arkhe, "tasks"), [".json"])) {
  try { const t = JSON.parse(read(p)); if (t.id) snap.tasks.push(t); } catch { console.warn("JSON inválido ignorado:", rel(p)); }
}
snap.tasks.sort((a, b) => String(a.id).localeCompare(String(b.id)));
for (const p of walk(join(arkhe, "journal"), [".md"])) if (!isTemplate(p)) snap.journal[rel(p)] = read(p);
for (const p of walk(join(arkhe, "specs"), [".md"])) if (!isTemplate(p)) snap.docs[rel(p)] = read(p);
snap.docs[".arkhe/decisions.md"] = snap.decisions_md;
for (const p of walk(docsDir, [".md"])) snap.docs[relDocs(p)] = read(p);
for (const p of walk(docsDir, [".excalidraw"])) {
  try { snap.diagrams[relDocs(p)] = JSON.parse(read(p)); } catch { console.warn("Diagrama inválido ignorado:", relDocs(p)); }
}

writeFileSync(join(arkhe, "snapshot.js"), "window.ARKHE_SNAPSHOT = " + JSON.stringify(snap, null, 1) + ";\n");
console.log(`snapshot.js atualizado: ${snap.tasks.length} tarefa(s), ${Object.keys(snap.docs).length} doc(s), ${Object.keys(snap.diagrams).length} diagrama(s).`);
