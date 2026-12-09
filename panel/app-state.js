const E = ArkhePromptEngine;
const esc = escapeHtml;
const $ = function (s) { return document.querySelector(s); };
const snap0 = (typeof window !== "undefined" && window.ARKHE_SNAPSHOT) ? window.ARKHE_SNAPSHOT : DEFAULT_EMPTY_SNAPSHOT;

const app = {
  view: "home", projectTab: "summary", idx: 0, techGate: null, review: false,
  formState: E.createInitialState(), manual: null, persist: false, history: [],
  realSnapshot: snap0, activeSnapshot: snap0, isDemo: false,
  selectedDocKey: null, closedDocGroups: {}, zoom: 1, tlFilter: "all"
};

const SECTIONS = { 1: "Essência", 2: "Escopo e aparência", 3: "Dados e acesso", 4: "Técnico" };
const STATE_CHIPS = [
  ["definido", "Eu defino"],
  ["delegado", "Deixe o agente decidir"],
  ["nao_aplicavel", "Não se aplica"],
  ["pendente", "Ainda não sei"]
];
const TASK_STATE = {
  backlog: ["Backlog", ""], especificacao: ["Especificando", "accent"], pronto: ["Pronta", "accent"],
  implementacao: ["Implementando", "accent"], validacao: ["Validando", "warn"],
  concluido: ["Concluída", "ok"], bloqueado: ["Bloqueada", "bad"], cancelado: ["Cancelada", ""]
};
const MODE_CARDS = [
  ["novo_projeto", "Criar um novo projeto", "Conte sua ideia e receba um prompt completo para começar."],
  ["funcionalidade", "Criar ou modificar uma funcionalidade", "Peça uma mudança com clareza do que deve ou não acontecer."],
  ["bugfix", "Corrigir um problema", "Descreva o erro; o agente investiga a causa antes de mexer."],
  ["entender", "Entender o projeto", "Uma explicação simples, sem alterar nada."],
  ["checkup", "Check-up antes de publicar", "Testes, revisão e segurança antes de ir ao ar."],
  ["retomar", "Retomar o desenvolvimento", "Continue de onde parou, usando o estado salvo."]
];

const ICON_PATHS = {
  novo_projeto: '<path d="M12 3l1.8 4.9L19 9.7l-5.2 1.8L12 16.4l-1.8-4.9L5 9.7l5.2-1.8z"/><path d="M19 15l.8 2.2 2.2.8-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/>',
  funcionalidade: '<rect x="3.5" y="3.5" width="17" height="17" rx="4"/><path d="M12 8v8M8 12h8"/>',
  bugfix: '<path d="M8 9h8v6a4 4 0 0 1-8 0z"/><path d="M12 5.5V9M9.5 6.5L8 5M14.5 6.5L16 5M4 13h4M16 13h4M5 18l3-1.5M19 18l-3-1.5"/>',
  entender: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>',
  checkup: '<path d="M12 3l7.5 3v5.5c0 4.6-3.2 8-7.5 9.5-4.3-1.5-7.5-4.9-7.5-9.5V6z"/><path d="M8.8 12.2l2.2 2.2 4.3-4.4"/>',
  retomar: '<path d="M4 12a8 8 0 1 0 2.4-5.7"/><path d="M4 4.5v4h4"/><path d="M10.5 9.5l4 2.5-4 2.5z"/>',
  play: '<path d="M8 5.5v13l10-6.5z"/>',
  queue: '<path d="M4 6h16M4 12h16M4 18h10"/>',
  block: '<circle cx="12" cy="12" r="8.5"/><path d="M6 6l12 12"/>',
  check: '<circle cx="12" cy="12" r="8.5"/><path d="M8.5 12.2l2.4 2.4 4.6-4.8"/>',
  pin: '<path d="M12 21s-6.5-6.1-6.5-11A6.5 6.5 0 0 1 18.5 10c0 4.9-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/>',
  bolt: '<path d="M13 2.5L5 13.5h6l-1 8 8-11h-6z"/>',
  chart: '<path d="M4 20V11M10 20V5M16 20v-7M21 20H3"/>',
  chevron: '<path d="M6 9l6 6 6-6"/>',
  folder: '<path d="M3.5 7.5a2 2 0 0 1 2-2h4l2 2h7a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2z"/>',
  file: '<path d="M14 3.5H7a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8.5z"/><path d="M14 3.5v5h5M9 13h6M9 16.5h4"/>',
  diagram: '<rect x="3.5" y="4" width="7" height="6" rx="1.5"/><rect x="13.5" y="14" width="7" height="6" rx="1.5"/><path d="M7 10v4a3 3 0 0 0 3 3h3.5"/>'
};
function accordionHead(iconName, title, preview) {
  const previewHtml = preview ? '<span class="acc-preview">' + esc(preview) + "</span>" : "";
  return '<summary class="acc-head"><span class="card-title">' + icon(iconName) + "<span>" + title + "</span>" + icon("chevron").replace("<svg ", '<svg class="acc-chev" ') + "</span>" + previewHtml + "</summary>";
}
/* First content lines of the markdown, without headings or markup, for the collapsed accordion preview. */
function markdownPreview(md) {
  return String(md || "").split("\n").map(function (l) { return l.trim(); })
    .filter(function (l) { return l && !/^(#|```|---|\|)/.test(l); })
    .slice(0, 3)
    .map(function (l) { return l.replace(/^([-*>]|\d+\.)\s+/, "").replace(/[*_`]/g, ""); })
    .join(" · ");
}
function icon(name) {
  return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (ICON_PATHS[name] || "") + "</svg>";
}
const AVATAR_FACE = '<svg viewBox="0 0 32 32" aria-hidden="true"><ellipse class="eye" cx="11.5" cy="14" rx="2.2" ry="2.8" fill="#fff"/><ellipse class="eye" cx="20.5" cy="14" rx="2.2" ry="2.8" fill="#fff"/><path d="M11 20.5c1.4 1.7 3 2.5 5 2.5s3.6-.8 5-2.5" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round"/></svg>';
function avatarHtml(size) { return '<span class="avatar' + (size ? " " + size : "") + '" aria-hidden="true">' + AVATAR_FACE + "</span>"; }

/* ---------- local preferences (with fallback) ---------- */
app.persist = SafeStorage.get("arkhe_persist_enabled") === "1";
if (app.persist) {
  const raw = SafeStorage.get("arkhe_draft_v1");
  if (raw) { try { app.formState = E.importAnswersJSON(raw); } catch (_e) { /* ignore */ } }
}
try {
  const h = JSON.parse(SafeStorage.get("arkhe_history_v1") || "[]");
  if (Array.isArray(h)) app.history = h;
} catch (_e) { /* ignore */ }

function toast(msg) {
  const t = $("#toast");
  t.textContent = msg;
  t.classList.add("show");
  clearTimeout(toast._t);
  toast._t = setTimeout(function () { t.classList.remove("show"); }, 2600);
}
function saveDraft() { if (app.persist) SafeStorage.set("arkhe_draft_v1", E.exportAnswersJSON(app.formState)); }
