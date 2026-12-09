/* Which files of a picked project folder the panel reads (no DOM, testable).
   Everything under docs/ is read (any subfolder name); inside the core only its known folders.
   The check runs on the path BEFORE any file is opened, so node_modules and .git are never read. */

const PROJECT_FILE_PATTERN = /\.(md|json|excalidraw)$/i;
const NEVER_READ_DIRECTORIES = ["node_modules", ".git"];
const CORE_DIRECTORY_NAMES = [".arkhe", "arkhe", "docs", "tasks", "specs", "journal", "diagrams", "modules", "flows", "seed", "schemas", "templates"];

function splitPath(path) {
  return String(path || "").replace(/\\/g, "/").split("/").filter(Boolean);
}

/* directoryNames: folders from the project root down, e.g. ["docs", "arkhe", "tasks"]. */
function isProjectDirectory(directoryNames) {
  if (directoryNames.some(function (name) { return NEVER_READ_DIRECTORIES.indexOf(name) !== -1; })) return false;
  if (directoryNames[0] === "docs") return true;
  return directoryNames.every(function (name) { return CORE_DIRECTORY_NAMES.indexOf(name) !== -1; });
}

/* relativePath is relative to the project root (without the picked folder's own name). */
function isProjectFilePath(relativePath) {
  const parts = splitPath(relativePath);
  if (!parts.length || !PROJECT_FILE_PATTERN.test(parts[parts.length - 1])) return false;
  return isProjectDirectory(parts.slice(0, -1));
}

/* Browsers without showDirectoryPicker give "<picked folder>/<path>". The picked folder is the project root,
   unless the user picked docs/ or .arkhe/ itself, which then stays as the first folder. */
const PICKABLE_SUBFOLDERS = ["docs", ".arkhe"];
function stripPickedFolderName(webkitRelativePath) {
  const parts = splitPath(webkitRelativePath);
  if (parts.length < 2 || PICKABLE_SUBFOLDERS.indexOf(parts[0]) !== -1) return parts.join("/");
  return parts.slice(1).join("/");
}
