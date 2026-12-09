// Regenerates examples/<name>.prompt.md from examples/<name>.respostas.json with the panel's prompt engine.
//   node scripts/build-examples.mjs          -> rewrites the prompts
//   node scripts/build-examples.mjs --check  -> exits 1 if any prompt is out of date
import { readFileSync, writeFileSync, readdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import vm from "node:vm";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const examplesDir = join(root, "examples");
const ANSWERS_SUFFIX = ".respostas.json";

export function loadPromptEngine() {
  const context = vm.createContext({});
  vm.runInContext(readFileSync(join(root, "panel/prompt-engine.js"), "utf8"), context);
  return vm.runInContext("ArkhePromptEngine", context);
}

export function buildExamplePrompts() {
  const engine = loadPromptEngine();
  return readdirSync(examplesDir).filter((name) => name.endsWith(ANSWERS_SUFFIX)).map((answersFile) => {
    const state = engine.importAnswersJSON(readFileSync(join(examplesDir, answersFile), "utf8"));
    const promptFile = answersFile.replace(ANSWERS_SUFFIX, ".prompt.md");
    return { promptFile, expected: engine.composePrompt(state).prompt.trim() + "\n" };
  });
}

const isMain = process.argv[1] && fileURLToPath(import.meta.url) === join(process.argv[1]);
if (isMain) {
  const checkOnly = process.argv.includes("--check");
  let outdated = 0;
  for (const { promptFile, expected } of buildExamplePrompts()) {
    const path = join(examplesDir, promptFile);
    let current = "";
    try { current = readFileSync(path, "utf8").replace(/\r\n/g, "\n"); } catch { /* missing file counts as outdated */ }
    if (current === expected) continue;
    outdated++;
    if (checkOnly) console.log("desatualizado: examples/" + promptFile);
    else { writeFileSync(path, expected); console.log("atualizado: examples/" + promptFile); }
  }
  if (checkOnly && outdated) process.exit(1);
  if (!outdated) console.log("Exemplos em dia.");
}
