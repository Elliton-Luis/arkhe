#!/usr/bin/env node
// Arkhe — sincronizador opcional (somente Node stdlib, zero dependências).
//   node scripts/sync-arkhe.mjs               -> gera .arkhe/snapshot.js (painel via file://; arquivo local, fora do Git)
//                                                e avisa se <projeto>/.claude/skills estiver desatualizado
//   node scripts/sync-arkhe.mjs --sync-claude -> copia .agents/skills/ para <projeto>/.claude/skills/
// Layout instalado: core em <projeto>/arkhe/, memória em <projeto>/docs/arkhe/.
// Sem instalação (repositório do próprio Arkhe): usa docs/ e .arkhe/seed/ locais.
import { readFileSync, writeFileSync, readdirSync, existsSync, statSync, mkdirSync, cpSync, rmSync } from "node:fs";
import { join, dirname, relative, sep, basename } from "node:path";
import { fileURLToPath } from "node:url";
import { findTaskTreeIssues } from "./task-tree.mjs";
import { findOutdatedSkillCopies } from "./skills-drift.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
// Normaliza CRLF -> LF: o snapshot fica idêntico em Windows, Linux e macOS.
const read = (p) => readFileSync(p, "utf8").replace(/\r\n/g, "\n");
const toPosix = (p) => p.split(sep).join("/");

function walk(dir, exts, out = []) {
  if (!existsSync(dir)) return out;
  for (const name of readdirSync(dir).sort()) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p, exts, out);
    else if (exts.some((e) => name.endsWith(e))) out.push(p);
  }
  return out;
}

const arkhe = join(root, ".arkhe");
const paths = JSON.parse(read(join(arkhe, "config.json"))).paths;
const installed = existsSync(join(root, paths.memory_dir));
const projectRoot = installed ? join(root, "..") : root;
const docsDir = installed ? join(root, paths.docs_dir) : join(root, "docs");
const memDir = installed ? join(root, paths.memory_dir) : join(root, paths.seed_dir);

if (process.argv.includes("--sync-claude")) {
  const src = join(root, paths.skills_dir);
  const dest = join(projectRoot, ".claude/skills");
  mkdirSync(dest, { recursive: true });
  for (const skill of readdirSync(src)) {
    rmSync(join(dest, skill), { recursive: true, force: true }); // remove arquivos obsoletos da skill
    cpSync(join(src, skill), join(dest, skill), { recursive: true });
  }
  console.log(`Skills copiadas para ${toPosix(dest)} (fonte única continua em ${paths.skills_dir}/).`);
  process.exit(0);
}

const docKey = (p) => "docs/" + toPosix(relative(docsDir, p));
const memKey = (p) => "docs/arkhe/" + toPosix(relative(memDir, p));
const isInMemory = (p) => !relative(memDir, p).startsWith("..");
const readMem = (name) => (existsSync(join(memDir, name)) ? read(join(memDir, name)) : "");

const snap = {
  source_label: "Snapshot (.arkhe/snapshot.js)",
  project_name: "Projeto Arkhe",
  state_md: readMem("state.md"),
  project_md: readMem("project.md"),
  decisions_md: readMem("decisions.md"),
  tasks: [],
  docs: {},
  diagrams: {},
  journal: {},
};
const m = snap.project_md.match(/\*\*Nome:\*\*\s*(.+)/);
if (m && !m[1].includes("[A definir]")) snap.project_name = m[1].trim();

for (const p of walk(join(memDir, "tasks"), [".json"])) {
  try {
    const t = JSON.parse(read(p));
    if (!t.id) continue;
    if (basename(p) !== t.id + ".json") console.warn(`Aviso: ${memKey(p)} contém a tarefa ${t.id}; o nome do arquivo deve ser ${t.id}.json.`);
    snap.tasks.push(t);
  } catch { console.warn("JSON inválido ignorado:", memKey(p)); }
}
snap.tasks.sort((a, b) => String(a.id).localeCompare(String(b.id)));
for (const issue of findTaskTreeIssues(snap.tasks)) console.warn("Aviso de tarefa:", issue);
for (const p of walk(join(memDir, "journal"), [".md"])) snap.journal[memKey(p)] = read(p);
for (const p of walk(join(memDir, "specs"), [".md"])) snap.docs[memKey(p)] = read(p);
snap.docs["docs/arkhe/decisions.md"] = snap.decisions_md;
for (const p of walk(docsDir, [".md"])) if (!isInMemory(p)) snap.docs[docKey(p)] = read(p);
for (const p of walk(docsDir, [".excalidraw"])) {
  try { snap.diagrams[docKey(p)] = JSON.parse(read(p)); } catch { console.warn("Diagrama inválido ignorado:", docKey(p)); }
}

writeFileSync(join(arkhe, "snapshot.js"), "window.ARKHE_SNAPSHOT = " + JSON.stringify(snap, null, 1) + ";\n");
console.log(`snapshot.js atualizado: ${snap.tasks.length} tarefa(s), ${Object.keys(snap.docs).length} doc(s), ${Object.keys(snap.diagrams).length} diagrama(s).`);

const outdatedClaudeSkills = findOutdatedSkillCopies(join(root, paths.skills_dir), join(projectRoot, ".claude/skills"));
if (outdatedClaudeSkills.length) {
  console.warn(`Aviso: skills do Claude desatualizadas em .claude/skills/ (${outdatedClaudeSkills.join(", ")}).`);
  console.warn(`Atualize com: node ${toPosix(relative(projectRoot, join(root, "scripts/sync-arkhe.mjs"))) || "scripts/sync-arkhe.mjs"} --sync-claude`);
}
