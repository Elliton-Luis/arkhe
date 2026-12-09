/* Mother and children (.arkhe/schemas/tasks.md): a child points to its mother in "parent"; the mother does not list its children. */
function isClosedTask(t) { return t.state === "concluido" || t.state === "cancelado"; }
function childrenOf(tasks, parentId) { return tasks.filter(function (t) { return t.parent === parentId; }); }
function hasTask(tasks, id) { return tasks.some(function (t) { return t.id === id; }); }
function isTopLevelTask(tasks, t) { return !t.parent || !hasTask(tasks, t.parent); }
function nextTopLevelTaskId(tasks) {
  let max = 0;
  tasks.forEach(function (t) { const m = /^ARK-(\d+)$/.exec(t.id || ""); if (m) max = Math.max(max, Number(m[1])); });
  return "ARK-" + String(max + 1).padStart(3, "0");
}
function nextChildTaskId(tasks, parentId) {
  const prefix = parentId + "-";
  let max = 0;
  tasks.forEach(function (t) {
    const id = String(t.id || "");
    const suffix = id.indexOf(prefix) === 0 ? id.slice(prefix.length) : "";
    if (/^\d+$/.test(suffix)) max = Math.max(max, Number(suffix));
  });
  return prefix + String(max + 1).padStart(2, "0");
}
