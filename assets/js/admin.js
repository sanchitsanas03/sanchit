/* Builds an editing form from the content object itself, so new fields appear automatically. */
(function () {
  "use strict";
  const KEY = "portfolio-draft", published = window.PORTFOLIO;
  const clone = (v) => JSON.parse(JSON.stringify(v));
  let data = clone(published);
  const $ = (s) => document.querySelector(s);
  const status = (t) => ($("#status").textContent = t);
  const el = (tag, props, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; };

  /* Shapes used when adding an item to an empty or existing list. */
  const SHAPES = {
    about: "", interests: "", rotatingWords: "", suggestions: "", tags: "", keywords: "", entities: "",
    socials: { label: "", handle: "", url: "" },
    skills: { name: "", level: "", group: "Programming", keywords: [] },
    projects: { title: "", type: "", status: "Planned", category: "Planned", summary: "", tags: [], keywords: [], entities: [], diagram: "", link: "" },
    timeline: { period: "", title: "", text: "", state: "Planned" },
    certificates: { title: "", organisation: "", period: "", link: "" },
    experience: { title: "", organisation: "", period: "", link: "" }
  };
  const HINTS = {
    photo: "Upload a portrait (about 5:6 works best), or type a path such as assets/img/me.jpg",
    diagram: "Upload your real ER diagram image",
    formEndpoint: "https:// endpoint from a form service, so the contact form delivers messages",
    showPlaceholders: "Untick to hide all 'add your…' boxes on the public site",
    apiEndpoint: "Leave empty for the built-in assistant. /api/chat uses the optional AI server",
    file: "Optional path to your own resume PDF. Empty = generated automatically",
    url: "Full address starting with https://", level: "For example Beginner or Learning. Optional",
    status: "Use exactly 'Planned' for work not yet done", entities: "Boxes for the illustrative sketch (used when no diagram image)",
    keywords: "Words that make SANCHIT AI recognise this item"
  };
  const label = (k) => String(k).replace(/([A-Z])/g, " $1").replace(/^./, (c) => c.toUpperCase());

  let timer;
  const save = () => {
    clearTimeout(timer);
    timer = setTimeout(persist, 250);
  };
  function persist() {
    try { localStorage.setItem(KEY, JSON.stringify(data)); status("Draft saved in this browser."); return true; }
    catch (_) { status("Could not save the draft (storage full or blocked). Download content.js now to keep your changes."); return false; }
  }

  function shrink(file, done) {
    const img = new Image(), url = URL.createObjectURL(file);
    img.onload = () => {
      const k = Math.min(1, 1200 / Math.max(img.width, img.height));
      const c = el("canvas", { width: Math.round(img.width * k), height: Math.round(img.height * k) });
      c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url); done(c.toDataURL("image/webp", 0.86));
    };
    img.onerror = () => { URL.revokeObjectURL(url); status("That file could not be read as an image."); };
    img.src = url;
  }

  function field(obj, key) {
    const value = obj[key], name = Array.isArray(obj) ? `Item ${Number(key) + 1}` : label(key);
    if (Array.isArray(value)) {
      const box = el("fieldset", {}, el("legend", { textContent: name }));
      if (HINTS[key]) box.append(el("p", { className: "note", textContent: HINTS[key] }));
      value.forEach((_, i) => {
        const item = field(value, i);
        item.append(el("button", { type: "button", className: "remove", textContent: "Remove", onclick: () => { value.splice(i, 1); save(); draw(); } }));
        box.append(item);
      });
      box.append(el("button", { type: "button", className: "add", textContent: "+ Add", onclick: () => { value.push(clone(SHAPES[key] ?? "")); save(); draw(); } }));
      return box;
    }
    if (value && typeof value === "object") {
      const box = el("fieldset", {}, el("legend", { textContent: value.title || value.name || value.label || name }));
      Object.keys(value).forEach((k) => box.append(field(value, k)));
      return box;
    }
    const wrap = el("div", { className: "field" });
    const long = typeof value === "string" && (value.length > 70 || ["summary", "text", "intro", "careerGoal", "description"].includes(key));
    const input = el(long ? "textarea" : "input", {});
    if (typeof value === "boolean") { input.type = "checkbox"; input.checked = value; input.onchange = () => { obj[key] = input.checked; save(); }; }
    else {
      input.value = String(value).startsWith("data:") ? "(uploaded image)" : value;
      if (long) input.rows = 3;
      input.oninput = () => { obj[key] = input.value; save(); };
    }
    const lab = el("label", { className: "field" }, el("span", { textContent: HINTS[key] ? `${name}: ${HINTS[key]}` : name }), input);
    wrap.append(lab);
    if (key === "photo" || key === "diagram") {
      const up = el("input", { type: "file", accept: "image/png,image/jpeg,image/webp" });
      up.setAttribute("aria-label", "Upload " + name);
      up.onchange = () => up.files[0] && shrink(up.files[0], (src) => { obj[key] = src; save(); draw(); });
      wrap.append(up);
      if (value) wrap.append(el("img", { className: "thumb", src: value, alt: "Current " + name }),
        el("button", { type: "button", textContent: "Remove image", onclick: () => { obj[key] = ""; save(); draw(); } }));
    }
    return wrap;
  }

  function draw() {
    const open = [...document.querySelectorAll("details")].map((d) => d.open);
    $("#editor").replaceChildren(...Object.keys(data).map((k, i) => {
      const body = field(data, k);
      return el("details", { open: open.length ? !!open[i] : k === "profile" }, el("summary", { textContent: label(k) }), body);
    }));
  }

  const valid = (d) => d && d.site && d.profile && d.education && d.contact && d.assistant && ["skills", "projects", "timeline", "socials", "certificates", "experience"].every((k) => Array.isArray(d[k]));
  const toFile = () => `/* Portfolio content. Edit here or with admin.html. */\n(typeof window !== "undefined" ? window : globalThis).PORTFOLIO = ${JSON.stringify(data, null, 2)};\nif (typeof module !== "undefined") module.exports = globalThis.PORTFOLIO;\n`;

  try {
    const draft = JSON.parse(localStorage.getItem(KEY));
    if (valid(draft)) { data = draft; status("Loaded your saved draft. 'Discard draft' returns to the published content."); }
  } catch (_) { /* no draft */ }
  draw();
  $("#editor").addEventListener("submit", (e) => e.preventDefault());
  $("#preview").onclick = () => { if (persist()) window.open("index.html?preview", "_blank"); };
  $("#export").onclick = () => {
    const url = URL.createObjectURL(new Blob([toFile()], { type: "text/javascript" }));
    el("a", { href: url, download: "content.js" }).click();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    status("Downloaded. Replace content/content.js with this file.");
  };
  $("#import").onchange = async (e) => {
    const file = e.target.files[0]; if (!file) return;
    try {
      const text = await file.text();
      /* Reads the JSON object only; the file is never executed. */
      const start = text.indexOf("{", Math.max(0, text.indexOf("PORTFOLIO =")));
      const end = text.lastIndexOf("};") >= 0 ? text.lastIndexOf("};") + 1 : text.length;
      const next = JSON.parse(text.slice(start, end));
      if (!valid(next)) throw new Error();
      data = next; draw(); persist(); status("Imported.");
    } catch (_) { status("Import failed. Choose a content.js made by this editor or the original one."); }
    e.target.value = "";
  };
  let armed = false;
  $("#reset").onclick = (e) => {
    if (!armed) { armed = true; e.target.textContent = "Click again to discard"; setTimeout(() => { armed = false; e.target.textContent = "Discard draft"; }, 3000); return; }
    clearTimeout(timer);
    try { localStorage.removeItem(KEY); } catch (_) {}
    data = clone(published); draw(); status("Draft discarded.");
  };
})();
