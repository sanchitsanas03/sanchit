/* Behaviour: render, navigation, animation, showcase, resume, contact, chat. */
(function () {
  "use strict";
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

  let data = window.PORTFOLIO;
  /* index.html?preview shows the unpublished draft saved by admin.html (this browser only). */
  if (new URLSearchParams(location.search).has("preview")) {
    try {
      const draft = JSON.parse(localStorage.getItem("portfolio-draft"));
      if (draft && draft.profile && draft.site) data = draft;
    } catch (_) { /* fall back to published content */ }
  }
  $("#app").innerHTML = Render.page(data);
  document.title = data.site.title;

  /* Navigation */
  const menuBtn = $(".menu-btn"), nav = $(".nav");
  const setMenu = (open) => { nav.classList.toggle("open", open); menuBtn.setAttribute("aria-expanded", open); menuBtn.setAttribute("aria-label", open ? "Close menu" : "Open menu"); };
  menuBtn.addEventListener("click", () => setMenu(!nav.classList.contains("open")));
  document.addEventListener("click", (ev) => {
    const a = ev.target.closest('a[href^="#"]');
    if (!a) return;
    const target = document.getElementById(a.getAttribute("href").slice(1));
    if (!target) return;
    ev.preventDefault(); setMenu(false);
    target.scrollIntoView({ behavior: calm ? "auto" : "smooth" });
    if (a.closest("#chat") && innerWidth < 700) closeChat();
  });
  const sections = $$("main > section");
  const onScroll = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    $(".progress").style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
    nav.classList.toggle("scrolled", scrollY > 20);
    let current = sections[0];
    sections.forEach((s) => { if (s.getBoundingClientRect().top < innerHeight * 0.4) current = s; });
    if (max > 0 && scrollY >= max - 2) current = sections[sections.length - 1];
    $$("#menu a").forEach((a) => a.toggleAttribute("aria-current", a.getAttribute("href") === "#" + current.id));
  };
  addEventListener("scroll", onScroll, { passive: true }); onScroll();

  /* Scroll reveal: only items below the first screen are animated. */
  if (!calm && "IntersectionObserver" in window) {
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: 0.08 });
    $$("[data-reveal]").forEach((el) => { if (el.getBoundingClientRect().top > innerHeight) { el.classList.add("pre"); io.observe(el); } });
  }

  /* Rotating interest word */
  const words = data.profile.rotatingWords || [], rot = $("#rotator");
  if (!calm && words.length > 1) {
    let i = 0;
    setInterval(() => { rot.classList.add("out"); setTimeout(() => { rot.textContent = words[++i % words.length]; rot.classList.remove("out"); }, 280); }, 2600);
  }

  /* Pointer glow and portrait tilt */
  $$("[data-spot]").forEach((el) => el.addEventListener("pointermove", (e) => {
    const r = el.getBoundingClientRect();
    el.style.setProperty("--x", e.clientX - r.left + "px"); el.style.setProperty("--y", e.clientY - r.top + "px");
  }));
  const tilt = $("[data-tilt]");
  if (!calm && tilt) {
    tilt.addEventListener("pointermove", (e) => {
      if (e.pointerType !== "mouse") return;
      const r = tilt.getBoundingClientRect();
      tilt.style.transform = `perspective(900px) rotateY(${((e.clientX - r.left) / r.width - 0.5) * 9}deg) rotateX(${(0.5 - (e.clientY - r.top) / r.height) * 9}deg)`;
    });
    tilt.addEventListener("pointerleave", () => (tilt.style.transform = ""));
  }

  /* Skill filter */
  $$("[data-skill-filter]").forEach((b) => b.addEventListener("click", () => {
    const g = b.dataset.skillFilter;
    $$("[data-skill-filter]").forEach((x) => x.setAttribute("aria-pressed", x === b));
    $$(".skill").forEach((s) => { s.hidden = g !== "All" && s.dataset.group !== g; s.classList.remove("pre"); });
  }));

  /* Project showcase */
  const tabs = $$('[role="tab"]');
  const select = (tab, focus) => {
    tabs.forEach((t) => { const on = t === tab; t.setAttribute("aria-selected", on); t.tabIndex = on ? 0 : -1; document.getElementById(t.getAttribute("aria-controls")).hidden = !on; });
    if (focus) tab.focus();
  };
  tabs.forEach((t) => {
    t.addEventListener("click", () => select(t));
    t.addEventListener("keydown", (e) => {
      const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
      if (!step) return;
      e.preventDefault();
      const shown = tabs.filter((x) => !x.hidden);
      select(shown[(shown.indexOf(t) + step + shown.length) % shown.length], true);
    });
  });
  $$("[data-project-filter]").forEach((b) => b.addEventListener("click", () => {
    const g = b.dataset.projectFilter;
    $$("[data-project-filter]").forEach((x) => x.setAttribute("aria-pressed", x === b));
    tabs.forEach((t) => (t.hidden = g !== "All" && t.dataset.category !== g));
    const first = tabs.find((t) => !t.hidden);
    if (first) select(first);
  }));

  /* Copy helper */
  const copy = async (text, btn) => {
    try { await navigator.clipboard.writeText(text); btn.textContent = "Copied"; }
    catch (_) { btn.textContent = "Select the text to copy"; }
  };
  $$("[data-copy]").forEach((b) => b.addEventListener("click", () => copy(b.dataset.copy, b)));

  /* Resume: your own PDF if set in content, otherwise generated from content. */
  $("#resume-btn").addEventListener("click", async () => {
    const status = $("#resume-status");
    const filename = data.profile.fullName.replace(/\s+/g, "_") + "_Resume.pdf";
    const custom = Render.safeUrl(data.resume && data.resume.file);
    try {
      /* Hosted previews that provide their own save dialog (claude.ai artifacts). */
      if (window.claude && window.claude.use) {
        const dl = await window.claude.use("downloads");
        if (!dl) { status.textContent = "Downloads aren't available in this view."; return; }
        await dl.save({ filename, data: new Blob([Resume.build(data)], { type: "application/pdf" }) });
      } else {
        const url = custom || URL.createObjectURL(new Blob([Resume.build(data)], { type: "application/pdf" }));
        const a = Object.assign(document.createElement("a"), { href: url, download: filename });
        document.body.append(a); a.click(); a.remove();
        if (!custom) setTimeout(() => URL.revokeObjectURL(url), 4000);
      }
      status.textContent = "Resume download started.";
    } catch (_) { status.textContent = "The resume was not saved. Select the button to try again."; }
  });

  /* Contact form */
  $("#contact-form").addEventListener("submit", async (ev) => {
    ev.preventDefault();
    const form = ev.target, status = $("#form-status"), extra = $("#form-fallback"), btn = $('button[type="submit"]', form);
    const v = Object.fromEntries(new FormData(form));
    extra.hidden = true; extra.textContent = "";
    $$("[aria-invalid]", form).forEach((f) => f.removeAttribute("aria-invalid"));
    const bad = [["name", v.name.trim().length > 1, "Enter your name."], ["email", /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email.trim()), "Enter a valid email address."], ["message", v.message.trim().length > 9, "Write a message of at least 10 characters."]].find((r) => !r[1]);
    if (bad) { const f = form.elements.namedItem(bad[0]); f.setAttribute("aria-invalid", "true"); f.focus(); status.textContent = bad[2]; return; }
    if (v.company) return; /* spam trap */
    delete v.company;
    const text = `Name: ${v.name}\nEmail: ${v.email}\n\n${v.message}`;
    const endpoint = data.contact.formEndpoint, email = data.contact.email;
    const add = (el) => { extra.append(el); extra.hidden = false; };
    const copyBtn = () => { const b = Object.assign(document.createElement("button"), { type: "button", className: "btn", textContent: "Copy message" }); b.onclick = () => copy(text, b); add(b); };
    const link = (label, href) => add(Object.assign(document.createElement("a"), { className: "btn", textContent: label, href, target: "_blank", rel: "noopener" }));
    if (/^https:\/\//.test(endpoint)) {
      btn.disabled = true; status.textContent = "Sending…";
      try {
        const res = await fetch(endpoint, { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify(v) });
        const body = await res.json().catch(() => ({}));
        if (!res.ok || body.success === false || body.success === "false") throw new Error();
        form.reset(); status.textContent = "Message sent. Thank you!";
      } catch (_) { status.textContent = "Your message could not be sent. Copy it and send it another way."; copyBtn(); }
      btn.disabled = false;
    } else if (email) {
      status.textContent = `Open your email app to send this to ${email}. It is not sent until you send it there.`;
      link("Open email app", `mailto:${email}?subject=${encodeURIComponent("Portfolio message from " + v.name)}&body=${encodeURIComponent(text)}`); copyBtn();
    } else {
      status.textContent = "Your message has not been sent because this form isn't connected yet. Copy it and send it on Instagram.";
      copyBtn();
      const ig = data.socials.find((s) => s.label === "Instagram" && s.url);
      if (ig) link("Open Instagram", Render.safeUrl(ig.url));
    }
  });

  /* SANCHIT AI */
  const chat = $("#chat"), log = $("#chat-log"), input = $("#chat-input"), history = [];
  let opener;
  function bubble(role, text, links) {
    const m = Object.assign(document.createElement("div"), { className: "msg " + role });
    m.append(Object.assign(document.createElement("p"), { textContent: text }));
    (links || []).forEach((l) => {
      const href = Render.safeUrl(l.url); if (!href) return;
      const a = Object.assign(document.createElement("a"), { textContent: l.label, href });
      if (!href.startsWith("#")) { a.target = "_blank"; a.rel = "noopener"; }
      m.append(a);
    });
    log.append(m); log.scrollTop = log.scrollHeight; return m;
  }
  async function reply(q) {
    const local = Assistant.answer(q, data);
    const api = data.assistant.apiEndpoint;
    if (!api) { await new Promise((r) => setTimeout(r, calm ? 0 : 380)); return local; }
    try {
      const res = await fetch(api, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ question: q, history: history.slice(-6) }), signal: AbortSignal.timeout(15000) });
      const out = await res.json();
      if (!res.ok || !out.answer) throw new Error();
      return { text: out.answer, links: local.links };
    } catch (_) { return local; }
  }
  let busy = false;
  async function ask(q) {
    q = q.trim(); if (!q || busy) return;
    busy = true; bubble("user", q); input.value = "";
    const typing = bubble("bot typing", "Thinking…");
    const a = await reply(q);
    typing.remove(); bubble("bot", a.text, a.links);
    history.push({ role: "user", content: q }, { role: "assistant", content: a.text });
    busy = false;
  }
  data.assistant.suggestions.forEach((s) => {
    const b = Object.assign(document.createElement("button"), { type: "button", textContent: s });
    b.onclick = () => ask(s); $("#chat-chips").append(b);
  });
  function openChat(e) {
    opener = e.currentTarget;
    chat.hidden = false; document.body.classList.add("chatting"); setMenu(false);
    if (!log.children.length) bubble("bot", `Hi, I'm ${data.assistant.name}. Ask me about ${data.profile.firstName}'s education, skills, projects, goals or social media.`);
    if (matchMedia("(pointer: fine)").matches) input.focus();
  }
  function closeChat() { chat.hidden = true; document.body.classList.remove("chatting"); if (opener) opener.focus({ preventScroll: true }); }
  $$("[data-open-chat]").forEach((b) => b.addEventListener("click", openChat));
  $("#chat-close").addEventListener("click", closeChat);
  $("#chat-form").addEventListener("submit", (e) => { e.preventDefault(); ask(input.value); });
  addEventListener("keydown", (e) => { if (e.key === "Escape") { if (!chat.hidden) closeChat(); setMenu(false); } });

  /* Hero background: drifting data points joined into a network. */
  const cv = $("#field"), ctx = cv.getContext("2d");
  let pts = [], w = 0, h = 0, visible = true, raf = 0;
  function size() {
    const r = cv.getBoundingClientRect(), dpr = Math.min(devicePixelRatio || 1, 2);
    w = r.width; h = r.height; cv.width = w * dpr; cv.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    pts = Array.from({ length: Math.min(70, Math.round((w * h) / 16000)) }, () => ({ x: Math.random() * w, y: Math.random() * h, vx: (Math.random() - 0.5) * 0.25, vy: (Math.random() - 0.5) * 0.25 }));
  }
  function draw() {
    ctx.clearRect(0, 0, w, h);
    pts.forEach((a, i) => {
      if (!calm) { a.x += a.vx; a.y += a.vy; if (a.x < 0 || a.x > w) a.vx *= -1; if (a.y < 0 || a.y > h) a.vy *= -1; }
      for (let j = i + 1; j < pts.length; j++) {
        const b = pts[j], dist = Math.hypot(a.x - b.x, a.y - b.y);
        if (dist < 125) { ctx.strokeStyle = `rgba(76,141,255,${0.22 * (1 - dist / 125)})`; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); }
      }
      ctx.fillStyle = i % 5 ? "rgba(110,170,255,.7)" : "rgba(167,130,255,.85)";
      ctx.beginPath(); ctx.arc(a.x, a.y, i % 5 ? 1.4 : 2.2, 0, 7); ctx.fill();
    });
    raf = !calm && visible && !document.hidden ? requestAnimationFrame(draw) : 0;
  }
  const restart = () => { cancelAnimationFrame(raf); draw(); };
  size(); draw();
  let lastWidth = innerWidth;
  addEventListener("resize", () => { if (innerWidth !== lastWidth) { lastWidth = innerWidth; size(); restart(); } });
  document.addEventListener("visibilitychange", restart);
  if ("IntersectionObserver" in window) new IntersectionObserver(([e]) => { visible = e.isIntersecting; restart(); }).observe(cv);
})();
