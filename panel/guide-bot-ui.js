/* ---------- offline guide bot UI (numbered answers) ---------- */
const botState = { open: false, session: ArkheGuideBot.createSession(), typing: false, freshFrom: 0, greeted: false, timer: null };
const botFab = $("#botFab");
const botPanel = $("#botPanel");
const botMsgs = $("#botMsgs");
const botInput = $("#botInput");
const REDUCED_MOTION = Boolean(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
const BOT_TYPING_MS = 650;

function renderBot() {
  const msgs = botState.session.messages;
  const out = [];
  msgs.forEach(function (m, idx) {
    const fresh = idx >= botState.freshFrom;
    if (m.from === "user") { out.push('<div class="bot-msg user' + (fresh ? " fresh" : "") + '">' + esc(m.text) + "</div>"); return; }
    if (botState.typing && fresh) return;
    out.push('<div class="bot-row' + (fresh ? " fresh" : "") + '">' + avatarHtml("sm") + '<div class="bot-msg bot">' + esc(m.text) + "</div></div>");
    if (idx === msgs.length - 1 && Array.isArray(m.options)) {
      out.push('<div class="bot-opts' + (fresh ? " fresh" : "") + '">' + m.options.map(function (o, i) {
        return '<button type="button" class="bot-opt" style="--i:' + i + '" data-bot-num="' + esc(o.num) + '"><span class="bot-num">' + esc(o.num) + "</span><span>" + esc(o.label) + "</span></button>";
      }).join("") + "</div>");
    }
  });
  if (botState.typing) out.push('<div class="bot-row fresh">' + avatarHtml("sm") + '<div class="bot-msg bot typing" role="status" aria-label="O guia está digitando"><i></i><i></i><i></i></div></div>');
  botMsgs.innerHTML = out.join("");
  botMsgs.scrollTop = botMsgs.scrollHeight;
}

/* Shows messages from fromIndex on: a "typing…" bubble, then the answer, with options appearing one by one. */
function botReveal(fromIndex) {
  clearTimeout(botState.timer);
  botState.freshFrom = fromIndex;
  botState.typing = !REDUCED_MOTION;
  renderBot();
  if (!botState.typing) return;
  botState.timer = setTimeout(function () {
    const msgs = botState.session.messages;
    let firstBotIndex = fromIndex;
    while (firstBotIndex < msgs.length && msgs[firstBotIndex].from !== "bot") firstBotIndex++;
    botState.typing = false;
    botState.freshFrom = firstBotIndex;
    renderBot();
  }, BOT_TYPING_MS);
}

function setBotOpen(flag) {
  botState.open = Boolean(flag);
  botPanel.classList.toggle("open", botState.open);
  botFab.setAttribute("aria-expanded", botState.open ? "true" : "false");
  if (!botState.open) return;
  if (!botState.greeted) { botState.greeted = true; botReveal(0); }
  else { if (!botState.typing) botState.freshFrom = Infinity; renderBot(); }
  botInput.focus();
}

function handleBotInput(raw) {
  const before = botState.session.messages.length;
  const res = ArkheGuideBot.step(botState.session, raw);
  if (botState.session.messages.length === before) return;
  botReveal(before);
  if (res.action) {
    const act = res.action;
    if (act.type === "open_mode" && act.mode) {
      actions.mode({ dataset: { mode: act.mode } });
      setBotOpen(false);
    } else if (act.type === "open_demo") {
      if (!app.isDemo) actions["toggle-demo"]();
      else { app.view = "project"; app.projectTab = "summary"; render(); }
      setBotOpen(false);
    } else if (act.type === "open_folder") {
      setBotOpen(false);
      openFolder();
    }
  }
}

botFab.addEventListener("click", function () { setBotOpen(!botState.open); });
$("#botClose").addEventListener("click", function () { setBotOpen(false); });
$("#botReset").addEventListener("click", function () {
  botState.session = ArkheGuideBot.createSession();
  botReveal(0);
  botInput.focus();
});
$("#botForm").addEventListener("submit", function (ev) {
  ev.preventDefault();
  const v = botInput.value;
  botInput.value = "";
  handleBotInput(v);
});
botMsgs.addEventListener("click", function (ev) {
  const btn = ev.target.closest("[data-bot-num]");
  if (btn) handleBotInput(btn.getAttribute("data-bot-num"));
});
document.addEventListener("keydown", function (ev) {
  if (ev.key === "Escape" && botState.open) setBotOpen(false);
});
