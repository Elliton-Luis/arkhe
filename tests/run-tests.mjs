// Testes do motor de prompts + validação estrutural. Somente Node stdlib.
//   node tests/run-tests.mjs
import { readFileSync, writeFileSync, existsSync, readdirSync, statSync, mkdtempSync, mkdirSync, copyFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { spawnSync } from "node:child_process";
import { join, dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import vm from "node:vm";
import assert from "node:assert/strict";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const read = (p) => readFileSync(join(root, p), "utf8");
let passed = 0, failed = 0;
function test(name, fn) {
  try { fn(); passed++; console.log("  ok   " + name); }
  catch (e) { failed++; console.log("  FAIL " + name + "\n       " + e.message); }
}

// --- Carrega o motor a partir do painel.html (sem DOM) ---
const html = read("painel.html");
const start = html.indexOf("const ArkhePromptEngine = (function");
const end = html.indexOf("})();", start) + 5;
assert.ok(start > 0 && end > start, "motor não encontrado em painel.html");
const ctx = { globalThis: {} };
vm.createContext(ctx);
vm.runInContext(html.slice(start, end) + "\nglobalThis.E = ArkhePromptEngine;", ctx);
const E = ctx.globalThis.E;

const bStart = html.indexOf("const ArkheGuideBot = (function");
const bEnd = html.indexOf("})();", bStart) + 5;
assert.ok(bStart > 0 && bEnd > bStart, "bot guia não encontrado em painel.html");
vm.runInContext(html.slice(bStart, bEnd) + "\nglobalThis.B = ArkheGuideBot;", ctx);
const B = ctx.globalThis.B;

function withAnswers(mode, values, states = {}) {
  const s = E.createInitialState();
  s.mode = mode;
  for (const [k, v] of Object.entries(values)) if (s.answers[mode][k]) s.answers[mode][k].value = v;
  for (const [k, v] of Object.entries(states)) s.answers[mode][k].state = v;
  return s;
}
const minimal = { nome: "Demo", ideia: "App de lista de compras" };

console.log("Motor de prompts");
test("campos opcionais vazios não poluem o prompt", () => {
  const p = E.composePrompt(withAnswers("novo_projeto", minimal)).prompt;
  assert.match(p, /Nome do projeto: Demo/);
  assert.doesNotMatch(p, /Público-alvo|Problema que pretende|Funcionalidades essenciais/);
});
test("é determinístico", () => {
  const s = withAnswers("novo_projeto", minimal);
  assert.equal(E.composePrompt(s).prompt, E.composePrompt(s).prompt);
});
test("todos os modos geram prompts distintos", () => {
  const prompts = Object.keys(E.MODE_META).map((m) => E.composePrompt(withAnswers(m, minimal)).prompt);
  assert.equal(new Set(prompts).size, 6);
});
test("seis modos disponíveis", () => assert.equal(Object.keys(E.MODE_META).length, 6));
test("nome/ideia ausentes geram aviso de obrigatório", () => {
  const r = E.composePrompt(E.createInitialState());
  assert.ok(r.warnings.some((w) => w.level === "missing_required"));
});
test("decisão delegada vira seção própria e manda registrar inferências", () => {
  const p = E.composePrompt(withAnswers("novo_projeto", minimal, { arquitetura: "delegado" })).prompt;
  assert.match(p, /Decisões Delegadas/);
  assert.match(p, /decisions\.md/);
});
test("pendente aciona grill-me", () => {
  const p = E.composePrompt(withAnswers("novo_projeto", minimal, { pagamentos: "pendente" })).prompt;
  assert.match(p, /grill-me/);
});
test("não aplicável não é implementado", () => {
  const p = E.composePrompt(withAnswers("novo_projeto", minimal, { pagamentos: "nao_aplicavel" })).prompt;
  assert.match(p, /Não Aplicável \(não implementar\): Existência de pagamentos/);
});
test("restrições explícitas ficam em seção própria", () => {
  const p = E.composePrompt(withAnswers("novo_projeto", { ...minimal, tec_proibidas: "Docker" }, { tec_proibidas: "definido" })).prompt;
  assert.match(p, /Restrições Explícitas[\s\S]*Tecnologias proibidas: Docker/);
});
test("contradição tecnologia desejada x proibida é sinalizada", () => {
  const r = E.composePrompt(withAnswers("novo_projeto", { ...minimal, tec_desejadas: "Docker, Python", tec_proibidas: "docker" }, { tec_desejadas: "definido", tec_proibidas: "definido" }));
  assert.ok(r.warnings.some((w) => w.level === "contradiction" && /docker/.test(w.message)));
  assert.match(r.prompt, /Alerta de Consistência/);
});
test("não copia o conteúdo das skills, só referencia", () => {
  const p = E.composePrompt(withAnswers("bugfix", { sintoma: "erro 500" })).prompt;
  assert.match(p, /\.agents\/skills\/<skill>\/SKILL\.md/);
  assert.ok(p.length < 3000);
});
test("modo entender é somente leitura", () => {
  const p = E.composePrompt(withAnswers("entender", { topico: "fluxo de login" })).prompt;
  assert.match(p, /somente leitura/);
});
test("retomar sem campos usa state.md", () => {
  const p = E.composePrompt(E.createInitialState().mode && withAnswers("retomar", {})).prompt;
  assert.match(p, /\.arkhe\/state\.md/);
});
test("exportar e importar JSON preserva respostas e estados", () => {
  const s = withAnswers("novo_projeto", { ...minimal, publico: "MEI" }, { arquitetura: "delegado" });
  const back = E.importAnswersJSON(E.exportAnswersJSON(s));
  assert.equal(back.answers.novo_projeto.publico.value, "MEI");
  assert.equal(back.answers.novo_projeto.arquitetura.state, "delegado");
  assert.equal(E.composePrompt(back).prompt, E.composePrompt(s).prompt);
});
test("importação rejeita JSON inválido", () => {
  assert.throws(() => E.importAnswersJSON("{\"x\":1}"));
  assert.throws(() => E.importAnswersJSON("não é json"));
});
test("importação sanitiza estados desconhecidos", () => {
  const raw = JSON.stringify({ answers: { novo_projeto: { nome: { state: "hack", value: "X" } } } });
  assert.equal(E.importAnswersJSON(raw).answers.novo_projeto.nome.state, "definido");
});
test("prompt de tarefa Kanban referencia o JSON da tarefa", () => {
  const p = E.composeTaskPrompt({ id: "ARK-009", title: "T", complexity: "simples", state: "pronto", acceptance_criteria: ["a"] });
  assert.match(p, /ARK-009\.json/);
  assert.match(p, /- a/);
});

console.log("Bot guia offline");
test("todos os nós do bot apontam para destinos existentes e opções têm números únicos", () => {
  for (const [id, node] of Object.entries(B.NODES)) {
    assert.ok(node.text && node.options.length > 0, id + ": nó inválido");
    const nums = new Set();
    for (const o of node.options) {
      assert.ok(!nums.has(o.num), `${id}: número duplicado ${o.num}`);
      nums.add(o.num);
      assert.ok(B.NODES[o.next], `${id}: destino inexistente ${o.next}`);
    }
  }
});
test("navegação por número, triagem e retorno (0 e m) funcionam", () => {
  const s = B.createSession();
  assert.equal(s.nodeId, "root");
  B.step(s, "1");
  assert.equal(s.nodeId, "triage");
  B.step(s, "3");
  assert.equal(s.nodeId, "triage_bug");
  const r = B.step(s, "1");
  assert.deepEqual({ ...r.action }, { type: "open_mode", mode: "bugfix" });
  B.step(s, "0");
  assert.equal(s.nodeId, "triage");
  B.step(s, "m");
  assert.equal(s.nodeId, "root");
});
test("entrada não numérica ou inválida orienta sem fingir IA", () => {
  const s = B.createSession();
  const r = B.step(s, "como faço deploy?");
  assert.equal(r.action, null);
  assert.equal(s.nodeId, "root");
  assert.match(s.messages[s.messages.length - 1].text, /número válido/);
});

console.log("Estrutura e consistência");
const exists = (p) => existsSync(join(root, p));
const SKILLS = ["arkhe","grill-me","spec-driven","architecture","implementation","tdd","debugging","review","simplifier","security","documentation","teaching","caveman"];
test("13 skills com frontmatter válido e seções obrigatórias", () => {
  for (const s of SKILLS) {
    const t = read(`.agents/skills/${s}/SKILL.md`);
    const fm = t.match(/^---\n([\s\S]*?)\n---\n/);
    assert.ok(fm, s + ": sem frontmatter");
    assert.match(fm[1], new RegExp(`^name: ${s}$`, "m"));
    assert.match(fm[1], /^description: .{40,}/m);
    for (const h of ["Descrição precisa","Condições de acionamento","Objetivo","Entradas necessárias","Procedimento","Resultado esperado","Critérios de conclusão","Restrições"])
      assert.ok(t.includes("## " + h), `${s}: falta '${h}'`);
  }
});
test("JSONs válidos (config, tarefas, métricas)", () => {
  JSON.parse(read(".arkhe/config.json")); JSON.parse(read(".arkhe/metrics/summary.json"));
  for (const f of readdirSync(join(root, ".arkhe/tasks")).filter((f) => f.endsWith(".json"))) {
    const t = JSON.parse(read(".arkhe/tasks/" + f));
    assert.equal(t.id + ".json", f);
    assert.ok(JSON.parse(read(".arkhe/config.json")).kanban_states.includes(t.state));
  }
});
test("diagramas .excalidraw válidos com ligações coerentes", () => {
  const dir = join(root, "docs/diagrams");
  for (const f of readdirSync(dir).filter((f) => f.endsWith(".excalidraw"))) {
    const d = JSON.parse(readFileSync(join(dir, f), "utf8"));
    assert.equal(d.type, "excalidraw");
    const ids = new Set(d.elements.map((e) => e.id));
    assert.equal(ids.size, d.elements.length, "ids duplicados");
    for (const e of d.elements) for (const b of [e.startBinding, e.endBinding]) if (b) assert.ok(ids.has(b.elementId));
  }
});
test("links relativos nos .md existem", () => {
  const files = [];
  const walk = (d) => { for (const n of readdirSync(d)) { if (n === ".git") continue; const p = join(d, n); statSync(p).isDirectory() ? walk(p) : n.endsWith(".md") && files.push(p); } };
  walk(root);
  for (const f of files) {
    const txt = readFileSync(f, "utf8").replace(/```[\s\S]*?```/g, "");
    for (const m of txt.matchAll(/\]\((\.{1,2}\/[^)#\s]+)/g)) {
      if (f.includes("_template")) continue;
      assert.ok(existsSync(resolve(dirname(f), m[1])), `${f.replace(root, "")}: link quebrado ${m[1]}`);
    }
  }
});
test("caminhos citados em AGENTS.md existem", () => {
  const t = read("AGENTS.md");
  for (const m of t.matchAll(/`((?:\.arkhe|\.agents|docs)\/[^`<>*]+?)`/g)) {
    const p = m[1].replace(/\/$/, "");
    if (/ARK-XXX|<nome>|limitations/.test(p) && !p.endsWith("SCHEMA.md")) continue;
    assert.ok(exists(p) || p.includes("SKILL.md") || p.includes("ARK-"), "inexistente: " + p);
  }
  assert.ok(exists("docs/limitations-no-fs.md"));
});
test("painel sem requisições externas", () => {
  assert.doesNotMatch(html, /(src|href)=["']https?:\/\//);
  assert.doesNotMatch(html, /fetch\(|XMLHttpRequest|@import/);
});
test("painel usa localStorage e Clipboard com fallback", () => {
  assert.match(html, /try\s*\{[\s\S]*localStorage/);
  assert.match(html, /execCommand\("copy"\)|execCommand && document\.execCommand/);
});
test("adaptadores apontam para AGENTS.md", () => {
  for (const f of ["CLAUDE.md", "GEMINI.md", ".cursor/rules/arkhe.mdc"]) assert.match(read(f), /AGENTS\.md/);
});
test("nenhum segredo óbvio em .arkhe/", () => {
  const bad = /(api[_-]?key|secret|password|token)\s*[:=]\s*["'][^"']{8,}/i;
  const walk = (d) => { for (const n of readdirSync(d)) { const p = join(d, n); statSync(p).isDirectory() ? walk(p) : assert.doesNotMatch(readFileSync(p, "utf8"), bad, p); } };
  walk(join(root, ".arkhe"));
});

test("install.sh: gitignore, escolha de IA (--ai / --adapters), docs fora do Arkhe e idempotência", () => {
  const tmp = mkdtempSync(join(tmpdir(), "arkhe-"));
  const dir = join(tmp, "arkhe");
  mkdirSync(join(dir, ".arkhe"), { recursive: true });
  mkdirSync(join(dir, ".agents/skills/arkhe"), { recursive: true });
  copyFileSync(join(root, "install.sh"), join(dir, "install.sh"));
  copyFileSync(join(root, ".arkhe/config.json"), join(dir, ".arkhe/config.json"));
  copyFileSync(join(root, ".agents/skills/arkhe/SKILL.md"), join(dir, ".agents/skills/arkhe/SKILL.md"));
  writeFileSync(join(tmp, "AGENTS.md"), "# Meu projeto\nregra minha\n");
  writeFileSync(join(tmp, ".gitignore"), "node_modules");
  const run = (extra = ["--adapters"]) => spawnSync("sh", [join(dir, "install.sh"), ...extra, "--yes"], { encoding: "utf8" });
  assert.equal(run().status, 0);
  assert.equal(run().status, 0);
  assert.equal(run(["--ai", "all,arquivo:.github/copilot-instructions.md"]).status, 0);
  const gi = readFileSync(join(tmp, ".gitignore"), "utf8").split("\n");
  assert.deepEqual(gi.filter((l) => l === "arkhe/"), ["arkhe/"]);
  assert.ok(gi.includes("node_modules"));
  const ag = readFileSync(join(tmp, "AGENTS.md"), "utf8");
  assert.match(ag, /regra minha/);
  assert.equal(ag.split("<!-- arkhe:start -->").length, 2);
  assert.match(ag, /arkhe\/AGENTS\.md/);
  assert.ok(ag.split("\n").length < 25);
  assert.ok(existsSync(join(tmp, "docs/README.md")));
  assert.match(readFileSync(join(tmp, "CLAUDE.md"), "utf8"), /<!-- arkhe:start -->/);
  assert.ok(existsSync(join(tmp, ".claude/skills/arkhe/SKILL.md")));
  assert.ok(existsSync(join(tmp, ".cursor/rules/arkhe.mdc")));
  assert.match(readFileSync(join(tmp, ".github/copilot-instructions.md"), "utf8"), /arkhe\/AGENTS\.md/);
  assert.equal(JSON.parse(readFileSync(join(dir, ".arkhe/config.json"), "utf8")).paths.docs_dir, "../docs");
  assert.notEqual(spawnSync("sh", [join(dir, "install.sh")], { encoding: "utf8" }).status, 0, "deve recusar pasta que não é repositório Git");
  assert.notEqual(spawnSync("sh", [join(dir, "install.sh"), dir, "--yes"], { encoding: "utf8" }).status, 0, "deve recusar alvo = pasta do Arkhe");
  rmSync(tmp, { recursive: true, force: true });
});

console.log(`\n${passed} aprovados, ${failed} reprovados`);
process.exit(failed ? 1 : 0);
