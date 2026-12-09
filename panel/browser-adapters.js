/* Browser adapters with fallbacks for file:// pages without storage or clipboard APIs. */
const SafeStorage = (function () {
  const mem = {};
  let available = false;
  try {
    if (typeof window !== "undefined" && window.localStorage) {
      const probe = "__arkhe_probe__";
      window.localStorage.setItem(probe, "1");
      window.localStorage.removeItem(probe);
      available = true;
    }
  } catch (_e) {
    available = false;
  }
  return {
    isPersistent: function () { return available; },
    get: function (k) {
      try {
        return available ? window.localStorage.getItem(k) : (Object.prototype.hasOwnProperty.call(mem, k) ? mem[k] : null);
      } catch (_e) {
        return Object.prototype.hasOwnProperty.call(mem, k) ? mem[k] : null;
      }
    },
    set: function (k, v) {
      mem[k] = String(v);
      if (available) {
        try { window.localStorage.setItem(k, String(v)); } catch (_e) { /* in-memory fallback */ }
      }
    },
    remove: function (k) {
      delete mem[k];
      if (available) {
        try { window.localStorage.removeItem(k); } catch (_e) { /* ignore */ }
      }
    }
  };
})();

async function copyTextWithFallback(text, fallbackTextarea) {
  if (typeof navigator !== "undefined" && navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
    try {
      await navigator.clipboard.writeText(text);
      return { ok: true, method: "clipboard_api" };
    } catch (_e) { /* try execCommand */ }
  }
  try {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.top = "-9999px";
    document.body.appendChild(ta);
    ta.select();
    const copied = document.execCommand && document.execCommand("copy");
    document.body.removeChild(ta);
    if (copied) return { ok: true, method: "exec_command" };
  } catch (_e2) { /* select manually */ }

  if (fallbackTextarea) {
    fallbackTextarea.focus();
    fallbackTextarea.select();
  }
  return { ok: false, method: "manual_selection" };
}

function downloadBlob(filename, content, mimeType) {
  const blob = new Blob([content], { type: mimeType || "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
}
