/* Safe Markdown renderer (escapes HTML first) */
function renderMarkdownSafe(md) {
  const lines = String(md || "").replace(/\r\n/g, "\n").split("\n");
  const out = [];
  let inCode = false;
  let inList = false;
  let inTable = false;

  function closeList() {
    if (inList) { out.push("</ul>"); inList = false; }
  }
  function closeTable() {
    if (inTable) { out.push("</tbody></table>"); inTable = false; }
  }
  function inlineFmt(text) {
    let s = escapeHtml(text);
    s = s.replace(/`([^`]+)`/g, "<code>$1</code>");
    s = s.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
    s = s.replace(/\*([^*]+)\*/g, "<em>$1</em>");
    s = s.replace(/\[([^\]]+)\]\(([^)]+)\)/g, function (_m, label, href) {
      if (!isSafeHref(href)) return label;
      return '<a href="' + href + '" data-doc-link="' + href + '">' + label + "</a>";
    });
    return s;
  }

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (/^```/.test(line.trim())) {
      closeList();
      closeTable();
      if (!inCode) {
        out.push("<pre><code>");
        inCode = true;
      } else {
        out.push("</code></pre>");
        inCode = false;
      }
      continue;
    }
    if (inCode) {
      out.push(escapeHtml(line) + "\n");
      continue;
    }
    if (/^\s*\|.+\|\s*$/.test(line)) {
      closeList();
      const cells = line.trim().replace(/^\||\|$/g, "").split("|").map(function (c) { return c.trim(); });
      if (/^[:\-\s|]+$/.test(line.replace(/\|/g, ""))) {
        continue;
      }
      if (!inTable) {
        out.push('<table class="clean-table"><thead><tr>' + cells.map(function (c) { return "<th>" + inlineFmt(c) + "</th>"; }).join("") + "</tr></thead><tbody>");
        inTable = true;
      } else {
        out.push("<tr>" + cells.map(function (c) { return "<td>" + inlineFmt(c) + "</td>"; }).join("") + "</tr>");
      }
      continue;
    } else {
      closeTable();
    }

    const hMatch = line.match(/^(#{1,4})\s+(.*)$/);
    if (hMatch) {
      closeList();
      const lvl = hMatch[1].length;
      out.push("<h" + lvl + ">" + inlineFmt(hMatch[2]) + "</h" + lvl + ">");
      continue;
    }
    if (/^---+$/.test(line.trim())) {
      closeList();
      out.push('<hr style="border:none;border-top:1px solid var(--hairline);margin:14px 0;">');
      continue;
    }
    const bq = line.match(/^>\s?(.*)$/);
    if (bq) {
      closeList();
      out.push("<blockquote>" + inlineFmt(bq[1]) + "</blockquote>");
      continue;
    }
    const li = line.match(/^\s*[-*]\s+(.*)$/) || line.match(/^\s*\d+\.\s+(.*)$/);
    if (li) {
      if (!inList) { out.push("<ul>"); inList = true; }
      out.push("<li>" + inlineFmt(li[1]) + "</li>");
      continue;
    }
    closeList();
    if (line.trim() === "") {
      continue;
    }
    out.push("<p>" + inlineFmt(line) + "</p>");
  }
  closeList();
  closeTable();
  if (inCode) out.push("</code></pre>");
  return out.join("");
}
