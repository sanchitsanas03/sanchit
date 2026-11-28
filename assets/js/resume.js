/* Small dependency-free PDF writer, so the resume always matches the content file. */
(function (root) {
  "use strict";
  /* Helvetica advance widths for characters 32..126 (per 1000 units). */
  const W = "278 278 355 556 556 889 667 191 333 333 389 584 278 333 278 278 556 556 556 556 556 556 556 556 556 556 278 278 584 584 584 556 1015 667 667 722 722 667 611 778 722 278 500 667 556 833 722 778 667 778 722 667 611 722 667 944 667 667 611 278 278 278 469 556 333 556 556 500 556 556 278 556 556 222 222 500 222 833 556 556 556 556 333 500 278 556 500 722 500 500 500 334 260 334 584".split(" ").map(Number);
  const MAP = { "–": "\x96", "—": "\x97", "’": "\x92", "‘": "\x91", "“": "\x93", "”": "\x94", "•": "\x95" };
  const enc = (s) => String(s).replace(/[^\x20-\x7e\xa0-\xff]/g, (c) => MAP[c] || "?");
  const width = (s, size, bold) => [...s].reduce((n, c) => n + (W[c.charCodeAt(0) - 32] || 556), 0) * size / 1000 * (bold ? 1.07 : 1);

  function build(d) {
    const pages = [[]], M = 52, PW = 595, PH = 842;
    let y = PH - 62;
    const room = (h) => { if (y - h < M) { pages.push([]); y = PH - M; } };
    const put = (s, x, size, bold, color) => pages[pages.length - 1].push(
      `BT ${color || "0.13 0.15 0.2"} rg /${bold ? "F2" : "F1"} ${size} Tf ${x} ${y.toFixed(1)} Td (${s.replace(/[\\()]/g, "\\$&")}) Tj ET`);
    function text(str, { size = 10.5, bold = false, color, indent = 0, gap = 5 } = {}) {
      let line = "";
      const flush = () => { room(size); put(line, M + indent, size, bold, color); y -= size + gap; line = ""; };
      for (const word of enc(str).split(/\s+/)) {
        const next = line ? line + " " + word : word;
        if (line && width(next, size, bold) > PW - 2 * M - indent) { flush(); line = word; } else line = next;
      }
      if (line) flush();
    }
    function heading(t) {
      room(60); y -= 10;
      text(t.toUpperCase(), { size: 11, bold: true, color: "0.1 0.32 0.82", gap: 4 });
      pages[pages.length - 1].push(`0.75 0.8 0.9 RG 0.7 w ${M} ${(y + 7).toFixed(1)} m ${PW - M} ${(y + 7).toFixed(1)} l S`);
      y -= 8;
    }
    const p = d.profile, e = d.education, c = d.contact;
    text(p.fullName, { size: 22, bold: true, gap: 8 });
    text(p.headline, { size: 12, color: "0.1 0.32 0.82" });
    text([p.location, c.email, c.phone].filter(Boolean).join("  |  "), { size: 9.5 });
    d.socials.filter((s) => s.url).forEach((s) => text(`${s.label}: ${s.handle}  ${s.url}`, { size: 9.5 }));
    heading("Profile"); text(p.about.join(" "));
    heading("Career goal"); text(p.careerGoal);
    heading("Education");
    text(`${e.course} (${e.year}), ${e.academicYear}`, { bold: true });
    if (e.institution) text(e.institution);
    heading("Technical skills");
    d.skills.forEach((s) => text(`•  ${s.name}${s.level ? " (" + s.level + ")" : ""}`));
    heading("Projects");
    d.projects.forEach((x) => { room(45); text(`${x.title}  [${x.status}]`, { bold: true }); text(x.summary, { indent: 12 }); y -= 3; });
    [["Certificates", d.certificates], ["Work experience", d.experience]].forEach(([title, arr]) => {
      if (!arr.length) return;
      heading(title); arr.forEach((r) => text("•  " + [r.title, r.organisation, r.period].filter(Boolean).join(", ")));
    });
    heading("Career interests"); text(p.interests.join(", "));

    const objs = ["<< /Type /Catalog /Pages 2 0 R >>", "",
      "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>",
      "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>"];
    const kids = pages.map((ops) => {
      const stream = ops.join("\n"), id = objs.length + 1;
      objs.push(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PW} ${PH}] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${id + 1} 0 R >>`,
        `<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`);
      return `${id} 0 R`;
    });
    objs[1] = `<< /Type /Pages /Kids [${kids.join(" ")}] /Count ${kids.length} >>`;
    let out = "%PDF-1.4\n"; const offsets = [];
    objs.forEach((o, i) => { offsets.push(out.length); out += `${i + 1} 0 obj\n${o}\nendobj\n`; });
    const xref = out.length;
    out += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n${offsets.map((o) => String(o).padStart(10, "0") + " 00000 n \n").join("")}`;
    out += `trailer\n<< /Size ${objs.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`;
    return Uint8Array.from(out, (ch) => ch.charCodeAt(0));
  }
  const api = { build };
  if (typeof module !== "undefined") module.exports = api;
  else root.Resume = api;
})(this);
