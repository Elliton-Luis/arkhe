/* Text helpers shared by the views: HTML escaping, safe links and durations. */
function escapeHtml(str) {
  return String(str == null ? "" : str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/* Allowlist: http(s), mailto, anchor and relative path. Browsers ignore spaces and control
   characters inside the scheme (java<TAB>script:), so they are removed before checking. */
function isSafeHref(href) {
  const compact = String(href || "").replace(/[\u0000- \u007f]/g, "");
  const scheme = /^([a-z][a-z0-9+.-]*):/i.exec(compact);
  return !scheme || /^(https?|mailto)$/i.test(scheme[1]);
}

function formatDuration(sec) {
  const n = Number(sec) || 0;
  if (n <= 0) return "0m";
  const h = Math.floor(n / 3600);
  const m = Math.floor((n % 3600) / 60);
  const s = Math.floor(n % 60);
  if (h > 0) return h + "h " + m + "m";
  if (m > 0) return m + "m " + (s > 0 ? s + "s" : "");
  return s + "s";
}
