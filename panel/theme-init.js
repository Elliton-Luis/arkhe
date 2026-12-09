(function () {
  let saved = null;
  try { saved = window.localStorage.getItem("arkhe_theme"); } catch (_e) { /* storage unavailable */ }
  const prefersDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
  document.documentElement.setAttribute("data-theme", saved === "light" || saved === "dark" ? saved : (prefersDark ? "dark" : "light"));
})();
