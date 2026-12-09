// Validates the parent/child task tree described in .arkhe/schemas/tasks.md.
// Pure function: returns human-readable issues (pt-BR, shown to the user); empty array means valid.

const CLOSED_STATES = ["concluido", "cancelado"];

export function findTaskTreeIssues(tasks) {
  const issues = [];
  const tasksById = new Map();
  for (const task of tasks) {
    if (tasksById.has(task.id)) issues.push(`${task.id}: ID duplicado.`);
    tasksById.set(task.id, task);
  }
  for (const task of tasks) {
    for (const dependencyId of task.depends_on || []) {
      if (!tasksById.has(dependencyId)) issues.push(`${task.id}: depends_on aponta para ${dependencyId}, que não existe.`);
    }
    if (!task.parent) continue;
    const parentTask = tasksById.get(task.parent);
    if (!parentTask) {
      issues.push(`${task.id}: filha órfã, a mãe ${task.parent} não existe.`);
      continue;
    }
    if (parentTask.parent) issues.push(`${task.id}: neta não é permitida (${task.parent} já é filha de ${parentTask.parent}).`);
    if (!String(task.id).startsWith(task.parent + "-")) issues.push(`${task.id}: ID de filha deve começar com ${task.parent}- (ex.: ${task.parent}-01).`);
    if (parentTask.state === "concluido" && !CLOSED_STATES.includes(task.state)) {
      issues.push(`${task.parent}: mãe concluída com a filha ${task.id} em ${task.state}.`);
    }
  }
  return issues;
}
