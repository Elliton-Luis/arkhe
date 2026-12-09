// Detects outdated skill copies (e.g. <project>/.claude/skills) compared to the single source (.agents/skills).
// Returns the names of skills whose copy is missing a file or differs; empty array means up to date.
import { readFileSync, readdirSync, existsSync, statSync } from "node:fs";
import { join, relative } from "node:path";

const readNormalized = (path) => readFileSync(path, "utf8").replace(/\r\n/g, "\n");

function listFiles(dir, out = []) {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) listFiles(path, out);
    else out.push(path);
  }
  return out;
}

export function findOutdatedSkillCopies(sourceDir, copyDir) {
  if (!existsSync(copyDir)) return [];
  const outdatedSkills = [];
  for (const skillName of readdirSync(sourceDir).sort()) {
    const sourceSkillDir = join(sourceDir, skillName);
    if (!statSync(sourceSkillDir).isDirectory()) continue;
    const isUpToDate = listFiles(sourceSkillDir).every((sourceFile) => {
      const copyFile = join(copyDir, skillName, relative(sourceSkillDir, sourceFile));
      return existsSync(copyFile) && readNormalized(copyFile) === readNormalized(sourceFile);
    });
    if (!isUpToDate) outdatedSkills.push(skillName);
  }
  return outdatedSkills;
}
