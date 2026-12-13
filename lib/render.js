/* Shared drawing code for the staff page and the template designer.
   Units are PDF points (72 per inch), origin at the top-left of the page; a line's y is its text baseline. */
const CertRender = (() => {
  const fontOf = (t, size, k) =>
    `${(t.font && t.font.weight) || 400} ${size * k}px ${t.font && t.font.file ? "CertFont, " : ""}"Myanmar UI", Helvetica, Arial, sans-serif`;

  /** Turn raw form values into the text printed on the certificate. */
  function format(t, raw, serial) {
    const out = { serial: serial || "" };
    for (const f of t.fields) {
      const v = String(raw[f.key] ?? "").trim();
      if (f.type === "number" && /^\d+(\.\d+)?$/.test(v)) out[f.key] = Number(v).toLocaleString(t.locale || "en-GB");
      else if (f.type === "date" && /^\d{4}-\d\d-\d\d$/.test(v)) {
        const [y, m, d] = v.split("-").map(Number);
        out[f.key] = new Date(Date.UTC(y, m - 1, d)).toLocaleDateString(t.locale || "en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
      } else out[f.key] = v;
    }
    return out;
  }
  const fill = (text, values) => String(text).replace(/\{([a-z][a-z0-9_]*)\}/g, (m, k) => (k in values ? values[k] : m));

  /** Font size (after shrinking to maxWidth) and box of one line, in canvas pixels. */
  function layout(ctx, k, t, line, values) {
    const text = fill(line.text, values);
    let size = line.size;
    ctx.font = fontOf(t, size, k);
    while (line.maxWidth && ctx.measureText(text).width > line.maxWidth * k && size > 6) { size -= 0.25; ctx.font = fontOf(t, size, k); }
    const w = ctx.measureText(text).width;
    const x = line.x * k - (line.align === "center" ? w / 2 : line.align === "right" ? w : 0);
    return { text, size, x, y: line.y * k, w, h: size * k };
  }
  function draw(ctx, k, t, values) {
    ctx.textBaseline = "alphabetic"; ctx.textAlign = "left";
    for (const line of t.lines) {
      const L = layout(ctx, k, t, line, values);
      ctx.fillStyle = line.color || "#000";
      ctx.fillText(L.text, L.x, L.y);
    }
  }
  function qrCanvas(text) {
    const q = qrcode(0, "M"); q.addData(text); q.make();
    const n = q.getModuleCount(), px = 12, quiet = 2, c = document.createElement("canvas");
    c.width = c.height = (n + 2 * quiet) * px;
    const g = c.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height); g.fillStyle = "#000";
    for (let r = 0; r < n; r++) for (let j = 0; j < n; j++) if (q.isDark(r, j)) g.fillRect((j + quiet) * px, (r + quiet) * px, px, px);
    return c;
  }
  /** Make sure the bundled Myanmar font is ready before text is drawn on a canvas. */
  async function ready() { try { await Promise.all([document.fonts.load('400 20px "Myanmar UI"', "က"), document.fonts.load('700 20px "Myanmar UI"', "က")]); } catch (e) {} }
  async function loadFont(source) {
    try { const f = new FontFace("CertFont", source, { weight: "100 900" }); await f.load(); document.fonts.add(f); } catch (e) { /* falls back to a system font */ }
  }
  return { format, fill, layout, draw, qrCanvas, loadFont, ready };
})();
