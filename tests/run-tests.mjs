// Prompt engine, panel logic and structural consistency tests. Node stdlib only.
//   node tests/run-tests.mjs
import { readFileSync, writeFileSync, existsSync, readdirSync, statSync, mkdtempSync, mkdirSync, copyFileSync, rmSync, cpSync } from "node:fs";
import { tmpdir } from "node:os";
import { spawnSync } from "node:child_process";
import { join, dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import vm from "node:vm";
import assert from "node:assert/strict";
import { findTaskTreeIssues } from "../scripts/task-tree.mjs";
import { findOutdatedSkillCopies } from "../scripts/skills-drift.mjs";
import { buildExamplePrompts } from "../scripts/build-examples.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const read = (path) => readFileSync(join(root, path), "utf8");
let passed = 0, failed = 0;
function test(name, fn) {
  try { fn(); passed++; console.log("  ok   " + name); }
  catch (error) { failed++; console.log("  FAIL " + name + "\n       " + error.message); }
}

// --- Panel: the DOM-free scripts run in one shared context, the same way the browser shares the global scope ---
const panelHtml = read("painel.html");
const panelScripts = [...panelHtml.matchAll(/<script src="(panel\/[^"]+\.js)"><\/script>/g)].map((match) => match[1]);
const PURE_PANEL_SCRIPTS = ["panel/prompt-engine.js", "panel/text-format.js", "panel/task-metrics.js", "panel/guide-bot.js", "panel/task-tree.js", "panel/project-files.js"];
const panelContext = vm.createContext({});
for (const script of PURE_PANEL_SCRIPTS) vm.runInContext(read(script), panelContext, { filename: script });
const fromPanel = (expression) => vm.runInContext(expression, panelContext);
const E = fromPanel("ArkhePromptEngine");
const B = fromPanel("ArkheGuideBot");
const isSafeHref = fromPanel("isSafeHref");
const ids = fromPanel("({ nextTopLevelTaskId, nextChildTaskId })");
const metrics = fromPanel("({ computeMetricsFromTasks, deriveTaskMetrics, metricsNowMs })");
const projectFiles = fromPanel("({ isProjectFilePath, stripPickedFolderName })");

console.log("Panel");
test("panel loads every script and stylesheet it references", () => {
  assert.ok(panelScripts.length >= PURE_PANEL_SCRIPTS.length);
  for (const script of PURE_PANEL_SCRIPTS) assert.ok(panelScripts.includes(script), "not loaded by painel.html: " + script);
  for (const path of [...panelScripts, "panel/styles.css", "panel/theme-init.js"]) assert.ok(existsSync(join(root, path)), "missing: " + path);
  assert.equal(panelScripts[panelScripts.length - 1], "panel/main.js", "main.js wires events and must load last");
  const onDisk = readdirSync(join(root, "panel")).filter((name) => name.endsWith(".js") && name !== "theme-init.js").map((name) => "panel/" + name);
  for (const path of onDisk) assert.ok(panelScripts.includes(path), "not loaded by painel.html: " + path);
});
test("panel scripts have valid syntax", () => {
  for (const path of [...panelScripts, "panel/theme-init.js"]) new vm.Script(read(path), { filename: path });
});
test("panel makes no external requests", () => {
  const allPanelCode = panelHtml + readdirSync(join(root, "panel")).map((name) => read("panel/" + name)).join("\n");
  assert.doesNotMatch(allPanelCode, /(src|href)=["']https?:\/\//);
  assert.doesNotMatch(allPanelCode, /fetch\(|XMLHttpRequest|@import/);
});
test("panel uses localStorage and Clipboard with fallback", () => {
  const adapters = read("panel/browser-adapters.js");
  assert.match(adapters, /try\s*\{[\s\S]*localStorage/);
  assert.match(adapters, /execCommand\("copy"\)|execCommand && document\.execCommand/);
});
test("task IDs: single/mother and child", () => {
  const tasks = [{ id: "ARK-001" }, { id: "ARK-012" }, { id: "ARK-012-01" }, { id: "ARK-012-03" }, { id: "ARK-0120" }];
  assert.equal(ids.nextTopLevelTaskId([]), "ARK-001");
  assert.equal(ids.nextTopLevelTaskId(tasks), "ARK-121");
  assert.equal(ids.nextChildTaskId(tasks, "ARK-012"), "ARK-012-04");
  assert.equal(ids.nextChildTaskId(tasks, "ARK-001"), "ARK-001-01");
});
test("markdown links: only http(s), mailto, anchor and relative", () => {
  for (const safe of ["https://x.com", "http://x", "mailto:a@b.c", "#sec", "./a.md", "../docs/a.md", "arkhe/state.md"])
    assert.ok(isSafeHref(safe), safe);
  for (const unsafe of ["javascript:alert(1)", "java\tscript:alert(1)", " JaVaScRiPt:x", "java\nscript:x", "data:text/html,x", "vbscript:x", "\u0001javascript:x"])
    assert.ok(!isSafeHref(unsafe), JSON.stringify(unsafe));
});
test("metrics are derived from transitions", () => {
  const at = (hhmm) => "2026-12-05T" + hhmm + ":00-03:00";
  const reviewedTwice = {
    state: "concluido", validation: { tests_passed: 6, tests_total: 6, review: "subagente" },
    transitions: [
      { timestamp: at("09:00"), from: null, to: "backlog" },
      { timestamp: at("10:00"), from: "backlog", to: "implementacao" },
      { timestamp: at("10:40"), from: "implementacao", to: "validacao" },
      { timestamp: at("10:50"), from: "validacao", to: "implementacao" },
      { timestamp: at("11:00"), from: "implementacao", to: "validacao" },
      { timestamp: at("11:10"), from: "validacao", to: "concluido" },
    ],
  };
  const blockedOpen = {
    state: "bloqueado", validation: { review: "sem revisão" },
    transitions: [
      { timestamp: at("12:00"), from: null, to: "especificacao" },
      { timestamp: at("12:30"), from: "especificacao", to: "bloqueado" },
      { timestamp: null, from: "bloqueado", to: "bloqueado" },
    ],
  };
  const derived = metrics.deriveTaskMetrics(reviewedTwice, Date.parse(at("23:00")));
  assert.equal(derived.workingSeconds, 70 * 60, "40m impl + 10m val + 10m impl + 10m val");
  assert.equal(derived.reviewCycles, 1);
  assert.equal(derived.leadTimeSeconds, 70 * 60, "from leaving backlog to concluido");
  assert.equal(derived.approvedFirstReview, false);
  assert.equal(derived.stateSeconds.backlog, 3600);
  assert.equal(derived.stateSeconds.concluido, undefined, "a closed final state does not accrue time");
  const totals = metrics.computeMetricsFromTasks([reviewedTwice, blockedOpen], Date.parse(at("13:00")));
  assert.equal(totals.blockedSeconds, 0, "an interval ending in a null timestamp is ignored");
  assert.equal(totals.blockedCount, 2);
  assert.equal(totals.stageSeconds.especificacao, 30 * 60);
  assert.deepEqual([totals.testsPassed, totals.testsTotal], [6, 6]);
  assert.deepEqual([totals.independentReviews, totals.reviewRecorded], [1, 2]);
  assert.equal(totals.averageLeadTimeSeconds, 70 * 60);
  const stillOpen = { state: "implementacao", transitions: [{ timestamp: at("10:00"), from: null, to: "implementacao" }] };
  assert.equal(metrics.deriveTaskMetrics(stillOpen, Date.parse(at("10:30"))).workingSeconds, 30 * 60, "the open state counts until now");
  assert.equal(metrics.metricsNowMs({ metrics_now: at("10:30") }), Date.parse(at("10:30")));
});
test("folder loading never reads node_modules or .git and reads any docs/ subfolder", () => {
  for (const path of ["docs/arkhe/state.md", "docs/architecture/overview.md", "docs/diagrams/flow.excalidraw", "arkhe/.arkhe/protocol.md", "docs/arkhe/tasks/ARK-001.json"])
    assert.ok(projectFiles.isProjectFilePath(path), path);
  for (const path of ["node_modules/pkg/README.md", "docs/node_modules/x.md", ".git/config.json", "src/app.md", "arkhe/.agents/skills/review/SKILL.md", "docs/logo.png"])
    assert.ok(!projectFiles.isProjectFilePath(path), path);
  assert.equal(projectFiles.stripPickedFolderName("my-app/docs/arkhe/state.md"), "docs/arkhe/state.md");
  assert.equal(projectFiles.stripPickedFolderName("docs/arkhe/state.md"), "docs/arkhe/state.md", "picking docs/ itself keeps it");
});

function withAnswers(mode, values, states = {}) {
  const state = E.createInitialState();
  state.mode = mode;
  for (const [key, value] of Object.entries(values)) if (state.answers[mode][key]) state.answers[mode][key].value = value;
  for (const [key, value] of Object.entries(states)) state.answers[mode][key].state = value;
  return state;
}
const minimal = { nome: "Demo", ideia: "App de lista de compras" };

console.log("Prompt engine");
test("empty optional fields do not pollute the prompt", () => {
  const prompt = E.composePrompt(withAnswers("novo_projeto", minimal)).prompt;
  assert.match(prompt, /Nome do projeto: Demo/);
  assert.doesNotMatch(prompt, /Público-alvo|Problema que pretende|Funcionalidades essenciais/);
});
test("is deterministic", () => {
  const state = withAnswers("novo_projeto", minimal);
  assert.equal(E.composePrompt(state).prompt, E.composePrompt(state).prompt);
});
test("every mode produces a distinct prompt", () => {
  const prompts = Object.keys(E.MODE_META).map((mode) => E.composePrompt(withAnswers(mode, minimal)).prompt);
  assert.equal(new Set(prompts).size, 6);
});
test("frontend-design enters the prompt only when there is an interface", () => {
  const skillsLine = (prompt) => prompt.split("\n").find((line) => line.includes("Skills candidatas"));
  const web = skillsLine(E.composePrompt(withAnswers("novo_projeto", { ...minimal, plataformas: "Navegador web e celular" })).prompt);
  assert.match(web, /`spec-driven`, `frontend-design`/);
  const cli = skillsLine(E.composePrompt(withAnswers("novo_projeto", { ...minimal, plataformas: "CLI Linux" })).prompt);
  assert.match(cli, /e `frontend-design` somente se houver interface/);
  assert.doesNotMatch(cli, /`spec-driven`, `frontend-design`/);
  const bugfix = skillsLine(E.composePrompt(withAnswers("bugfix", minimal)).prompt);
  assert.doesNotMatch(bugfix, /frontend-design/);
});
test("six modes available", () => assert.equal(Object.keys(E.MODE_META).length, 6));
test("missing name/idea produces a required-field warning", () => {
  const result = E.composePrompt(E.createInitialState());
  assert.ok(result.warnings.some((warning) => warning.level === "missing_required"));
});
test("a delegated decision gets its own section and asks to record inferences", () => {
  const prompt = E.composePrompt(withAnswers("novo_projeto", minimal, { arquitetura: "delegado" })).prompt;
  assert.match(prompt, /Decisões Delegadas/);
  assert.match(prompt, /decisions\.md/);
});
test("a pending answer triggers grill-me", () => {
  const prompt = E.composePrompt(withAnswers("novo_projeto", minimal, { pagamentos: "pendente" })).prompt;
  assert.match(prompt, /grill-me/);
});
test("not applicable is not implemented", () => {
  const prompt = E.composePrompt(withAnswers("novo_projeto", minimal, { pagamentos: "nao_aplicavel" })).prompt;
  assert.match(prompt, /Não Aplicável \(não implementar\): Existência de pagamentos/);
});
test("explicit restrictions get their own section", () => {
  const prompt = E.composePrompt(withAnswers("novo_projeto", { ...minimal, tec_proibidas: "Docker" }, { tec_proibidas: "definido" })).prompt;
  assert.match(prompt, /Restrições Explícitas[\s\S]*Tecnologias proibidas: Docker/);
});
test("wanted x forbidden technology contradiction is flagged", () => {
  const result = E.composePrompt(withAnswers("novo_projeto", { ...minimal, tec_desejadas: "Docker, Python", tec_proibidas: "docker" }, { tec_desejadas: "definido", tec_proibidas: "definido" }));
  assert.ok(result.warnings.some((warning) => warning.level === "contradiction" && /docker/.test(warning.message)));
  assert.match(result.prompt, /Alerta de Consistência/);
});
test("references skills instead of copying them", () => {
  const prompt = E.composePrompt(withAnswers("bugfix", { sintoma: "erro 500" })).prompt;
  assert.match(prompt, /\.agents\/skills\/<skill>\/SKILL\.md/);
  assert.ok(prompt.length < 3000);
});
test("the prompt asks for transitions, not hand-written metrics", () => {
  const prompt = E.composePrompt(withAnswers("bugfix", { sintoma: "erro 500" })).prompt;
  assert.match(prompt, /Não grave métricas/);
  assert.match(prompt, /revisão só vale feita por outro agente/);
});
test("understand mode is read-only", () => {
  const prompt = E.composePrompt(withAnswers("entender", { topico: "fluxo de login" })).prompt;
  assert.match(prompt, /somente leitura/);
});
test("resume without answers uses state.md", () => {
  const prompt = E.composePrompt(withAnswers("retomar", {})).prompt;
  assert.match(prompt, /docs\/arkhe\/state\.md/);
});
test("JSON export and import keep answers and states", () => {
  const state = withAnswers("novo_projeto", { ...minimal, publico: "MEI" }, { arquitetura: "delegado" });
  const restored = E.importAnswersJSON(E.exportAnswersJSON(state));
  assert.equal(restored.answers.novo_projeto.publico.value, "MEI");
  assert.equal(restored.answers.novo_projeto.arquitetura.state, "delegado");
  assert.equal(E.composePrompt(restored).prompt, E.composePrompt(state).prompt);
});
test("import rejects invalid JSON", () => {
  assert.throws(() => E.importAnswersJSON("{\"x\":1}"));
  assert.throws(() => E.importAnswersJSON("não é json"));
});
test("import sanitizes unknown states", () => {
  const raw = JSON.stringify({ answers: { novo_projeto: { nome: { state: "hack", value: "X" } } } });
  assert.equal(E.importAnswersJSON(raw).answers.novo_projeto.nome.state, "definido");
});
test("Kanban task prompt references the task JSON", () => {
  const prompt = E.composeTaskPrompt({ id: "ARK-009", title: "T", complexity: "simples", state: "pronto", acceptance_criteria: ["a"] });
  assert.match(prompt, /ARK-009\.json/);
  assert.match(prompt, /- a/);
});
test("examples match what the engine generates (node scripts/build-examples.mjs)", () => {
  const examples = buildExamplePrompts();
  assert.ok(examples.length >= 2);
  for (const { promptFile, expected } of examples)
    assert.equal(read("examples/" + promptFile).replace(/\r\n/g, "\n"), expected, "outdated: examples/" + promptFile);
});

console.log("Offline guide bot");
test("every bot node points to existing targets and options have unique numbers", () => {
  for (const [id, node] of Object.entries(B.NODES)) {
    assert.ok(node.text && node.options.length > 0, id + ": invalid node");
    const numbers = new Set();
    for (const option of node.options) {
      assert.ok(!numbers.has(option.num), `${id}: duplicated number ${option.num}`);
      numbers.add(option.num);
      assert.ok(B.NODES[option.next], `${id}: missing target ${option.next}`);
    }
  }
});
test("number navigation, triage and going back (0 and m) work", () => {
  const session = B.createSession();
  assert.equal(session.nodeId, "root");
  B.step(session, "1");
  assert.equal(session.nodeId, "triage");
  B.step(session, "3");
  assert.equal(session.nodeId, "triage_bug");
  const result = B.step(session, "1");
  assert.deepEqual({ ...result.action }, { type: "open_mode", mode: "bugfix" });
  B.step(session, "0");
  assert.equal(session.nodeId, "triage");
  B.step(session, "m");
  assert.equal(session.nodeId, "root");
});
test("non-numeric or invalid input guides without pretending to be an AI", () => {
  const session = B.createSession();
  const result = B.step(session, "como faço deploy?");
  assert.equal(result.action, null);
  assert.equal(session.nodeId, "root");
  assert.match(session.messages[session.messages.length - 1].text, /número válido/);
});

console.log("Structure and consistency");
const exists = (path) => existsSync(join(root, path));
const SKILLS = ["arkhe", "tasks", "simple-mode", "grill-me", "spec-driven", "frontend-design", "architecture", "implementation", "tdd", "debugging", "review", "simplifier", "security", "documentation", "teaching", "caveman"];
const SKILL_SECTIONS = ["Faça", "Não faça", "Pronto quando"];
test("16 skills with valid frontmatter and the lean sections", () => {
  assert.deepEqual(readdirSync(join(root, ".agents/skills")).sort(), [...SKILLS].sort());
  for (const skill of SKILLS) {
    const text = read(`.agents/skills/${skill}/SKILL.md`).replace(/\r\n/g, "\n");
    const frontmatter = text.match(/^---\n([\s\S]*?)\n---\n/);
    assert.ok(frontmatter, skill + ": no frontmatter");
    assert.match(frontmatter[1], new RegExp(`^name: ${skill}$`, "m"));
    assert.match(frontmatter[1], /^description: .{40,}/m);
    for (const section of SKILL_SECTIONS) assert.ok(text.includes("\n## " + section + "\n"), `${skill}: missing '## ${section}'`);
    assert.doesNotMatch(text, /auto-revisão sequencial|summary\.json|metrics\.review_cycles/, skill + ": stale rule");
  }
});
test("valid JSON (config, seed tasks) and tasks without hand-written metrics", () => {
  const config = JSON.parse(read(".arkhe/config.json"));
  for (const file of readdirSync(join(root, ".arkhe/seed/tasks")).filter((name) => name.endsWith(".json"))) {
    const task = JSON.parse(read(".arkhe/seed/tasks/" + file));
    assert.equal(task.id + ".json", file);
    assert.ok(config.kanban_states.includes(task.state));
    assert.equal(task.metrics, undefined, file + ": metrics are derived, not stored");
    assert.ok(["subagente", "sessão nova", "sem revisão"].includes(task.validation.review), file + ": validation.review");
  }
});
test("task tree: valid mother and children pass, errors are reported", () => {
  const seed = readdirSync(join(root, ".arkhe/seed/tasks")).filter((name) => name.endsWith(".json")).map((name) => JSON.parse(read(".arkhe/seed/tasks/" + name)));
  assert.deepEqual(findTaskTreeIssues(seed), []);
  const task = (id, parent = null, state = "backlog", depends_on = []) => ({ id, parent, state, depends_on });
  assert.deepEqual(findTaskTreeIssues([task("ARK-012"), task("ARK-012-01", "ARK-012"), task("ARK-012-02", "ARK-012", "backlog", ["ARK-012-01"])]), []);
  const issues = findTaskTreeIssues([
    task("ARK-001", null, "concluido"), task("ARK-001-01", "ARK-001", "implementacao"),
    task("ARK-001-01-01", "ARK-001-01"), task("ARK-020", "ARK-001"), task("ARK-030", "ARK-099"),
    task("ARK-040", null, "backlog", ["ARK-404"]), task("ARK-040"),
  ]).join("\n");
  for (const expected of [/mãe concluída com a filha ARK-001-01/, /neta não é permitida/, /ARK-020: ID de filha deve começar com ARK-001-/, /ARK-030: filha órfã/, /depends_on aponta para ARK-404/, /ARK-040: ID duplicado/])
    assert.match(issues, expected);
});
test("valid .excalidraw diagrams with consistent bindings", () => {
  const dir = join(root, "docs/diagrams");
  for (const file of readdirSync(dir).filter((name) => name.endsWith(".excalidraw"))) {
    const diagram = JSON.parse(readFileSync(join(dir, file), "utf8"));
    assert.equal(diagram.type, "excalidraw");
    const elementIds = new Set(diagram.elements.map((element) => element.id));
    assert.equal(elementIds.size, diagram.elements.length, "duplicated ids");
    for (const element of diagram.elements) for (const binding of [element.startBinding, element.endBinding]) if (binding) assert.ok(elementIds.has(binding.elementId));
  }
});
test("relative links in .md files exist", () => {
  const files = [];
  const walk = (dir) => { for (const name of readdirSync(dir)) { if (name === ".git" || name === "node_modules") continue; const path = join(dir, name); statSync(path).isDirectory() ? walk(path) : name.endsWith(".md") && files.push(path); } };
  walk(root);
  for (const file of files) {
    const text = readFileSync(file, "utf8").replace(/```[\s\S]*?```/g, "");
    for (const match of text.matchAll(/\]\((\.{1,2}\/[^)#\s]+)/g)) {
      if (file.includes("_template")) continue;
      // docs/arkhe/ only exists in an installed project; in the Arkhe repository it maps to .arkhe/seed/
      const target = resolve(dirname(file), match[1]).replace(join(root, "docs", "arkhe"), join(root, ".arkhe", "seed"));
      assert.ok(existsSync(target), `${file.replace(root, "")}: broken link ${match[1]}`);
    }
  }
});
test("paths cited in AGENTS.md exist", () => {
  const text = read("AGENTS.md");
  for (const match of text.matchAll(/`((?:\.arkhe|\.agents|docs)\/[^`<>*]+?)`/g)) {
    const path = match[1].replace(/\/$/, "");
    if (/ARK-XXX|<nome>|limitations/.test(path)) continue;
    if (path.startsWith("docs/arkhe")) {
      // project memory: exists in the seed or is a folder created on demand
      const inSeed = path.replace(/^docs\/arkhe/, ".arkhe/seed");
      assert.ok(exists(inSeed) || /^docs\/arkhe\/(specs|journal)$/.test(path), "not in the seed: " + path);
      continue;
    }
    assert.ok(exists(path) || path.includes("SKILL.md") || path.includes("ARK-"), "missing: " + path);
  }
  assert.ok(exists("docs/limitations-no-fs.md"));
});
test("protocol sections cited as §N exist", () => {
  const sectionNumbers = new Set([...read(".arkhe/protocol.md").matchAll(/^## (\d+)\./gm)].map((match) => match[1]));
  const files = ["AGENTS.md", ".arkhe/code-rules.md", ".arkhe/schemas/tasks.md", ...SKILLS.map((skill) => `.agents/skills/${skill}/SKILL.md`)];
  for (const file of files)
    for (const match of read(file).matchAll(/protocol\.md`?\s*§(\d+)/g)) assert.ok(sectionNumbers.has(match[1]), `${file}: protocol §${match[1]} does not exist`);
});
test("Git rule forbids AI co-author trailers", () => {
  assert.match(read(".arkhe/protocol.md"), /nunca adicione `Co-Authored-By`/);
  assert.match(read("AGENTS.md"), /Nunca adicione `Co-Authored-By`/);
});
test("first explanation follows ASD-STE100", () => {
  assert.match(read(".arkhe/conversation-rules.md"), /Primeira explicação em ASD-STE100/);
  assert.match(read("AGENTS.md"), /ASD-STE100/);
  assert.match(read(".agents/skills/teaching/SKILL.md"), /ASD-STE100/);
});
test("adapters point to AGENTS.md", () => {
  for (const file of ["CLAUDE.md", "GEMINI.md", ".cursor/rules/arkhe.mdc"]) assert.match(read(file), /AGENTS\.md/);
});
test("LF line endings guaranteed (.gitattributes, install.sh, sync)", () => {
  assert.match(read(".gitattributes"), /^\* text=auto eol=lf$/m);
  assert.ok(!read("install.sh").includes("\r"), "install.sh with CRLF breaks sh");
  assert.match(read("scripts/sync-arkhe.mjs"), /replace\(\/\\r\\n\/g, "\\n"\)/);
});
test("no obvious secret in .arkhe/", () => {
  const secretPattern = /(api[_-]?key|secret|password|token)\s*[:=]\s*["'][^"']{8,}/i;
  const walk = (dir) => { for (const name of readdirSync(dir)) { const path = join(dir, name); statSync(path).isDirectory() ? walk(path) : assert.doesNotMatch(readFileSync(path, "utf8"), secretPattern, path); } };
  walk(join(root, ".arkhe"));
});
test("snapshot.js is local: ignored and untracked (pulling the core never conflicts)", () => {
  assert.match(read(".gitignore"), /^\.arkhe\/snapshot\.js$/m);
  const tracked = spawnSync("git", ["ls-files", ".arkhe/snapshot.js"], { cwd: root, encoding: "utf8" });
  if (tracked.status === 0) assert.equal(tracked.stdout.trim(), "", "snapshot.js must not be versioned");
});
test("outdated skill copies are detected", () => {
  const tmp = mkdtempSync(join(tmpdir(), "arkhe-drift-"));
  try {
    const source = join(tmp, "source"), copy = join(tmp, "copy");
    for (const dir of [join(source, "alpha"), join(source, "beta"), join(copy, "alpha"), join(copy, "beta")]) mkdirSync(dir, { recursive: true });
    writeFileSync(join(source, "alpha", "SKILL.md"), "a\n");
    writeFileSync(join(copy, "alpha", "SKILL.md"), "a\r\n");
    writeFileSync(join(source, "beta", "SKILL.md"), "b new\n");
    writeFileSync(join(copy, "beta", "SKILL.md"), "b old\n");
    assert.deepEqual(findOutdatedSkillCopies(source, join(tmp, "missing")), []);
    assert.deepEqual(findOutdatedSkillCopies(source, copy), ["beta"]);
    mkdirSync(join(source, "gamma"));
    writeFileSync(join(source, "gamma", "SKILL.md"), "g\n");
    assert.deepEqual(findOutdatedSkillCopies(source, copy), ["beta", "gamma"]);
  } finally { rmSync(tmp, { recursive: true, force: true }); }
});

test("install.sh: gitignore, AI choice, memory in docs/arkhe without overwriting, core untouched, idempotent", () => {
  const tmp = mkdtempSync(join(tmpdir(), "arkhe-"));
  const dir = join(tmp, "arkhe");
  mkdirSync(join(dir, ".agents/skills/arkhe"), { recursive: true });
  copyFileSync(join(root, "install.sh"), join(dir, "install.sh"));
  cpSync(join(root, ".arkhe"), join(dir, ".arkhe"), { recursive: true });
  copyFileSync(join(root, ".agents/skills/arkhe/SKILL.md"), join(dir, ".agents/skills/arkhe/SKILL.md"));
  writeFileSync(join(tmp, "AGENTS.md"), "# Meu projeto\nregra minha\n");
  writeFileSync(join(tmp, ".gitignore"), "node_modules");
  const configBefore = readFileSync(join(dir, ".arkhe/config.json"), "utf8");
  const sh = (args) => spawnSync("sh", [join(dir, "install.sh"), ...args], { encoding: "utf8" });
  const run = (extra = ["--adapters"]) => sh([...extra, "--yes"]);
  assert.equal(run().status, 0);
  const state = join(tmp, "docs/arkhe/state.md");
  assert.ok(existsSync(state) && existsSync(join(tmp, "docs/arkhe/tasks/ARK-001.json")), "seed copied to docs/arkhe/");
  writeFileSync(state, "estado real do usuário\n");
  assert.equal(run().status, 0);
  assert.equal(readFileSync(state, "utf8"), "estado real do usuário\n", "reinstalling does not overwrite the memory");
  assert.equal(readFileSync(join(dir, ".arkhe/config.json"), "utf8"), configBefore, "the installer does not change the core");
  assert.equal(run(["--ai", "all,arquivo:.github/Copilot Instructions.md"]).status, 0);
  assert.ok(existsSync(join(tmp, ".github/Copilot Instructions.md")), "custom path keeps case and spaces");
  const tmpBad = mkdtempSync(join(tmpdir(), "arkhe-bad-"));
  cpSync(dir, join(tmpBad, "arkhe"), { recursive: true });
  const rejected = spawnSync("sh", [join(tmpBad, "arkhe/install.sh"), "--ai", "agents,arquivo:../fora.md", "--yes"], { encoding: "utf8" });
  assert.notEqual(rejected.status, 0, "rejects a path with ..");
  assert.ok(!existsSync(join(tmpBad, ".gitignore")), "validates before writing any file");
  rmSync(tmpBad, { recursive: true, force: true });
  assert.equal(sh(["--help"]).status, 0);
  assert.notEqual(sh(["--opcao-errada", "--yes"]).status, 0);
  const gitignoreLines = readFileSync(join(tmp, ".gitignore"), "utf8").split("\n");
  assert.deepEqual(gitignoreLines.filter((line) => line === "arkhe/"), ["arkhe/"]);
  assert.ok(gitignoreLines.includes("node_modules"));
  const agents = readFileSync(join(tmp, "AGENTS.md"), "utf8");
  assert.match(agents, /regra minha/);
  assert.equal(agents.split("<!-- arkhe:start -->").length, 2);
  assert.match(agents, /arkhe\/AGENTS\.md/);
  assert.ok(agents.split("\n").length < 25);
  assert.ok(existsSync(join(tmp, "docs/README.md")));
  assert.match(readFileSync(join(tmp, "CLAUDE.md"), "utf8"), /<!-- arkhe:start -->/);
  assert.ok(existsSync(join(tmp, ".claude/skills/arkhe/SKILL.md")));
  assert.ok(existsSync(join(tmp, ".cursor/rules/arkhe.mdc")));
  assert.match(readFileSync(join(tmp, ".github/Copilot Instructions.md"), "utf8"), /arkhe\/AGENTS\.md/);
  assert.match(agents, /docs\/arkhe\/state\.md/);
  assert.notEqual(spawnSync("sh", [join(dir, "install.sh")], { encoding: "utf8" }).status, 0, "must refuse a folder that is not a Git repository");
  assert.notEqual(spawnSync("sh", [join(dir, "install.sh"), dir, "--yes"], { encoding: "utf8" }).status, 0, "must refuse target = the Arkhe folder");
  rmSync(tmp, { recursive: true, force: true });
});

console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
