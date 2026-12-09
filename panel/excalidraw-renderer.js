/* Native SVG renderer for .excalidraw diagrams */
function renderExcalidrawSVG(diagramObj, zoom) {
  const z = zoom || 1;
  const elements = (diagramObj && Array.isArray(diagramObj.elements))
    ? diagramObj.elements.filter(function (el) { return el && !el.isDeleted; })
    : [];
  if (elements.length === 0) {
    return '<div style="padding:20px;color:#52525b;">Diagrama Excalidraw sem elementos visíveis.</div>';
  }

  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  elements.forEach(function (el) {
    const x = Number(el.x) || 0;
    const y = Number(el.y) || 0;
    if (Array.isArray(el.points) && el.points.length > 0) {
      el.points.forEach(function (pt) {
        const px = x + (Number(pt[0]) || 0);
        const py = y + (Number(pt[1]) || 0);
        if (px < minX) minX = px;
        if (py < minY) minY = py;
        if (px > maxX) maxX = px;
        if (py > maxY) maxY = py;
      });
    } else {
      const w = Number(el.width) || 120;
      const h = Number(el.height) || 40;
      if (x < minX) minX = x;
      if (y < minY) minY = y;
      if (x + w > maxX) maxX = x + w;
      if (y + h > maxY) maxY = y + h;
    }
  });

  const pad = 32;
  const vbX = Math.floor(minX - pad);
  const vbY = Math.floor(minY - pad);
  const vbW = Math.max(300, Math.ceil((maxX - minX) + pad * 2));
  const vbH = Math.max(200, Math.ceil((maxY - minY) + pad * 2));
  const bg = (diagramObj.appState && diagramObj.appState.viewBackgroundColor) || "#ffffff";

  const svgParts = [];
  svgParts.push(
    '<svg xmlns="http://www.w3.org/2000/svg" width="' + Math.round(vbW * z) + '" height="' + Math.round(vbH * z) + '" viewBox="' + vbX + " " + vbY + " " + vbW + " " + vbH + '" style="background:' + escapeHtml(bg) + '; display:block; max-width:none;">'
  );
  svgParts.push(
    '<defs><marker id="arkhe-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 1 L 10 5 L 0 9 z" fill="#374151"/></marker></defs>'
  );

  elements.forEach(function (el) {
    const x = Number(el.x) || 0;
    const y = Number(el.y) || 0;
    const w = Number(el.width) || 0;
    const h = Number(el.height) || 0;
    const stroke = escapeHtml(el.strokeColor || "#1e1e1e");
    const fill = (!el.backgroundColor || el.backgroundColor === "transparent") ? "none" : escapeHtml(el.backgroundColor);
    const sw = Number(el.strokeWidth) || 2;

    if (el.type === "rectangle") {
      const rx = el.roundness ? 8 : 0;
      svgParts.push('<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + rx + '" fill="' + fill + '" stroke="' + stroke + '" stroke-width="' + sw + '"/>');
    } else if (el.type === "ellipse") {
      svgParts.push('<ellipse cx="' + (x + w / 2) + '" cy="' + (y + h / 2) + '" rx="' + (w / 2) + '" ry="' + (h / 2) + '" fill="' + fill + '" stroke="' + stroke + '" stroke-width="' + sw + '"/>');
    } else if (el.type === "diamond") {
      const pts = [
        (x + w / 2) + "," + y,
        (x + w) + "," + (y + h / 2),
        (x + w / 2) + "," + (y + h),
        x + "," + (y + h / 2)
      ].join(" ");
      svgParts.push('<polygon points="' + pts + '" fill="' + fill + '" stroke="' + stroke + '" stroke-width="' + sw + '"/>');
    } else if (el.type === "arrow" || el.type === "line") {
      const pts = (Array.isArray(el.points) && el.points.length > 0)
        ? el.points.map(function (p) { return (x + (Number(p[0]) || 0)) + "," + (y + (Number(p[1]) || 0)); }).join(" ")
        : (x + "," + y + " " + (x + w) + "," + (y + h));
      const mEnd = (el.type === "arrow" && el.endArrowhead !== null) ? ' marker-end="url(#arkhe-arrow)"' : "";
      const mStart = (el.type === "arrow" && el.startArrowhead) ? ' marker-start="url(#arkhe-arrow)"' : "";
      svgParts.push('<polyline points="' + pts + '" fill="none" stroke="' + stroke + '" stroke-width="' + sw + '"' + mStart + mEnd + "/>");
    } else if (el.type === "text") {
      const fontSize = Number(el.fontSize) || 15;
      const lineH = Math.round(fontSize * 1.35);
      const textLines = String(el.text || "").split("\n");
      const align = el.textAlign || "left";
      let anchor = "start";
      let tx = x;
      if (align === "center" && w > 0) { anchor = "middle"; tx = x + w / 2; }
      else if (align === "right" && w > 0) { anchor = "end"; tx = x + w; }
      svgParts.push('<text x="' + tx + '" y="' + (y + fontSize) + '" fill="' + stroke + '" font-size="' + fontSize + '" font-family="sans-serif" text-anchor="' + anchor + '">');
      textLines.forEach(function (tl, idx) {
        const dy = idx === 0 ? 0 : lineH;
        svgParts.push('<tspan x="' + tx + '" dy="' + dy + '">' + escapeHtml(tl || " ") + "</tspan>");
      });
      svgParts.push("</text>");
    }
  });

  svgParts.push("</svg>");
  return svgParts.join("");
}
