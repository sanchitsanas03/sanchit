/* Turns the content object into HTML. Runs in the browser and in build.js. */
(function (root) {
  "use strict";
  const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  /* Only http(s), relative paths and embedded images are allowed as URLs. */
  const safeUrl = (u) => {
    const s = String(u || "").trim();
    if (!s) return "";
    if (/^https?:\/\//i.test(s) || /^data:image\/(png|jpe?g|webp|gif);base64,/i.test(s)) return s;
    return /^[a-z][a-z0-9+.-]*:|^\/\//i.test(s) ? "" : s;
  };
  const list = (v) => (Array.isArray(v) ? v : []);

  const icons = {
    Instagram: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.3" cy="6.7" r=".6"/></svg>',
    link: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 14l4-4M8.5 11.5l-2 2a3.5 3.5 0 005 5l2-2M15.5 12.5l2-2a3.5 3.5 0 00-5-5l-2 2"/></svg>',
    download: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v11M7.5 11l4.5 4.5 4.5-4.5M5 20h14"/></svg>',
    spark: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l2 6.5L20.5 12 14 14.5 12 21l-2-6.5L3.5 12 10 9.5z"/></svg>'
  };

  const head = (kicker, title, text) =>
    `<header class="section-head" data-reveal><p class="kicker">${esc(kicker)}</p><h2>${esc(title)}</h2>${text ? `<p>${esc(text)}</p>` : ""}</header>`;

  const placeholder = (d, title, hint) =>
    d.site.showPlaceholders ? `<div class="placeholder"><strong>${esc(title)}</strong><span>${esc(hint)}</span></div>` : "";

  function hero(d) {
    const p = d.profile, e = d.education;
    const parts = p.displayName.trim().split(/\s+/);
    const photo = safeUrl(p.photo);
    const ig = list(d.socials).find((s) => s.label === "Instagram" && safeUrl(s.url));
    return `<section class="hero" id="home"><canvas id="field" aria-hidden="true"></canvas><div class="wrap hero-grid">
      <div class="hero-copy">
        <p class="status"><i></i>${esc(e.year)} ${esc(e.course)} · ${esc(e.academicYear)}</p>
        <h1><span>${esc(parts[0])}</span> <span class="grad">${esc(parts.slice(1).join(" "))}</span></h1>
        <p class="headline">${esc(p.headline)}</p>
        <p class="rotator">Exploring <span id="rotator">${esc(list(p.rotatingWords)[0])}</span></p>
        <p class="lead">${esc(p.intro)}</p>
        <div class="actions">
          <a class="btn primary" href="#projects">View projects</a>
          <button class="btn" type="button" data-open-chat>${icons.spark}Ask ${esc(d.assistant.name)}</button>
          ${ig ? `<a class="btn ghost" href="${esc(ig.url)}" target="_blank" rel="noopener">${icons.Instagram}${esc(ig.handle)}</a>` : ""}
        </div>
      </div>
      <figure class="portrait" data-tilt>
        <div class="orbit" aria-hidden="true"><b></b><b></b></div>
        <div class="frame">${photo
          ? `<img src="${esc(photo)}" alt="Portrait of ${esc(p.fullName)}" width="600" height="720">`
          : `<div class="no-photo"><span class="monogram">${esc(parts.map((w) => w[0]).join(""))}</span>${d.site.showPlaceholders ? "<small>Your photo goes here<br>Add it in admin.html</small>" : ""}</div>`}</div>
        <figcaption><span>${esc(p.location.split(",").slice(0, 2).join(","))}</span></figcaption>
      </figure>
    </div></section>`;
  }

  function about(d) {
    const p = d.profile, e = d.education;
    const rows = [
      ["name", p.fullName], ["location", p.location], ["course", `${e.year} ${e.course}`],
      ["academic_year", e.academicYear], ["college", e.institution], ["interests", list(p.interests).join(", ")]
    ].filter((r) => r[1] || d.site.showPlaceholders);
    return `<section id="about"><div class="wrap">${head("About", "Curious about data. Serious about AI.")}
      <div class="about-grid">
        <div class="prose" data-reveal>${list(p.about).map((t) => `<p>${esc(t)}</p>`).join("")}
          <blockquote><span>Career goal</span>${esc(p.careerGoal)}</blockquote></div>
        <div class="console glass" data-reveal>
          <div class="console-bar"><i></i><i></i><i></i><span>profile.sql</span></div>
          <pre><code><em>SELECT</em> * <em>FROM</em> students
<em>WHERE</em> name = <q>'${esc(p.firstName)}'</q>;</code></pre>
          <dl>${rows.map(([k, v]) => `<div><dt>${k}</dt><dd${v ? "" : ' class="empty"'}>${v ? esc(v) : "NULL · add your college"}</dd></div>`).join("")}</dl>
        </div>
      </div></div></section>`;
  }

  function skills(d) {
    const groups = [...new Set(list(d.skills).map((s) => s.group))];
    let i = 0;
    return `<section id="skills"><div class="wrap">${head("Skills", "What I know and what I am learning", "Levels are stated plainly: where I am a beginner or still learning, it says so.")}
      <div class="filters" role="group" aria-label="Filter skills">${["All", ...groups].map((g, n) => `<button type="button" data-skill-filter="${esc(g)}" aria-pressed="${n === 0}">${esc(g)}</button>`).join("")}</div>
      <ul class="skill-grid">${list(d.skills).map((s) => `<li class="skill glass" data-group="${esc(s.group)}" data-level="${esc((s.level || "").toLowerCase())}" style="--i:${i++}" data-reveal data-spot>
        <span class="skill-group">${esc(s.group)}</span><h3>${esc(s.name)}</h3>
        ${s.level ? `<span class="level">${esc(s.level)}</span>` : ""}<span class="signal" aria-hidden="true"></span></li>`).join("")}</ul>
    </div></section>`;
  }

  function sketch(pr) {
    const img = safeUrl(pr.diagram);
    if (img) return `<figure class="diagram"><img src="${esc(img)}" alt="ER diagram for ${esc(pr.title)}" loading="lazy"></figure>`;
    const e = list(pr.entities);
    if (e.length) return `<figure class="diagram"><div class="er">${e.map((n) => `<span>${esc(n)}</span>`).join('<i aria-hidden="true"></i>')}</div>
      <figcaption>Illustrative concept sketch, not the project's actual ER diagram.</figcaption></figure>`;
    if (pr.status === "Planned") return `<figure class="diagram planned"><svg viewBox="0 0 320 110" role="img" aria-label="Decorative dashed trend line for a planned project"><path class="solid" d="M10 90L55 72L95 80L140 52L180 60"/><path class="dash" d="M180 60L225 36L265 42L310 14"/><circle cx="180" cy="60" r="4"/></svg><figcaption>Planned. No results exist yet.</figcaption></figure>`;
    return `<figure class="diagram"><div class="bars" aria-hidden="true">${[38, 62, 48, 80, 56, 70, 44].map((h) => `<i style="height:${h}%"></i>`).join("")}</div><figcaption>Decorative graphic, not project data.</figcaption></figure>`;
  }

  function projects(d) {
    const ps = list(d.projects), cats = [...new Set(ps.map((p) => p.category))];
    return `<section id="projects"><div class="wrap">${head("Projects", "Project showcase", "Select a project to see its details and current status.")}
      <div class="filters" role="group" aria-label="Filter projects">${["All", ...cats].map((g, n) => `<button type="button" data-project-filter="${esc(g)}" aria-pressed="${n === 0}">${esc(g)}</button>`).join("")}</div>
      <div class="showcase">
        <div class="project-list" role="tablist" aria-label="Projects" aria-orientation="vertical">${ps.map((p, n) => `<button type="button" role="tab" id="tab-${n}" aria-controls="panel-${n}" aria-selected="${n === 0}" tabindex="${n === 0 ? 0 : -1}" data-category="${esc(p.category)}" data-spot>
          <strong>${esc(p.title)}</strong><span class="badge" data-status="${esc(p.status.toLowerCase())}">${esc(p.status)}</span></button>`).join("")}</div>
        <div class="project-stage glass">${ps.map((p, n) => `<article role="tabpanel" id="panel-${n}" aria-labelledby="tab-${n}"${n ? " hidden" : ""}>
          ${sketch(p)}<p class="skill-group">${esc(p.type)}</p><h3>${esc(p.title)}</h3><p>${esc(p.summary)}</p>
          <ul class="tags">${list(p.tags).map((t) => `<li>${esc(t)}</li>`).join("")}</ul>
          ${safeUrl(p.link) ? `<a class="btn" href="${esc(safeUrl(p.link))}" target="_blank" rel="noopener">${icons.link}Open project</a>` : (d.site.showPlaceholders ? '<p class="hint">Project link not added yet.</p>' : "")}
        </article>`).join("")}</div>
      </div></div></section>`;
  }

  function journey(d) {
    const certs = list(d.certificates), exp = list(d.experience);
    const card = (title, items, empty, hint) => {
      const body = items.length
        ? `<ul class="records">${items.map((c) => `<li><strong>${esc(c.title)}</strong><span>${esc([c.organisation, c.period].filter(Boolean).join(" · "))}</span>${safeUrl(c.link) ? `<a href="${esc(safeUrl(c.link))}" target="_blank" rel="noopener">View</a>` : ""}</li>`).join("")}</ul>`
        : placeholder(d, empty, hint);
      return body ? `<div data-reveal><h3>${title}</h3>${body}</div>` : "";
    };
    const extra = card("Certificates", certs, "No certificates added yet", "Add real certificates from admin.html.") +
      card("Work experience", exp, "No work experience added yet", "Add internships or jobs once you have them.");
    return `<section id="journey"><div class="wrap">${head("Journey", "Education and career path")}
      <ol class="timeline">${list(d.timeline).map((t) => `<li data-state="${esc(t.state.toLowerCase())}" data-reveal><span class="period">${esc(t.period)}</span>
        <div class="glass"><span class="badge" data-status="${esc(t.state.toLowerCase())}">${esc(t.state)}</span><h3>${esc(t.title)}</h3><p>${esc(t.text)}</p></div></li>`).join("")}</ol>
      ${extra ? `<div class="credentials">${extra}</div>` : ""}</div></section>`;
  }

  function resume(d) {
    return `<section id="resume"><div class="wrap"><div class="resume glass" data-reveal>
      <div><p class="kicker">Resume / CV</p><h2>Take my profile with you</h2><p>A one-click PDF with my education, skills, projects and career goal.</p></div>
      <button class="btn primary" type="button" id="resume-btn">${icons.download}Download resume (PDF)</button>
      <p class="form-status" id="resume-status" role="status"></p></div></div></section>`;
  }

  function contact(d) {
    const c = d.contact;
    const row = (label, value, hint) => value || d.site.showPlaceholders
      ? `<li><span>${label}</span>${value ? `<strong>${esc(value)}</strong><button type="button" class="copy" data-copy="${esc(value)}">Copy</button>` : `<em>${esc(hint)}</em>`}</li>` : "";
    return `<section id="contact"><div class="wrap">${head("Contact", "Let's connect", "Questions, project ideas or learning opportunities are welcome.")}
      <div class="contact-grid">
        <div data-reveal><ul class="contact-list">
          <li><span>Location</span><strong>${esc(d.profile.location)}</strong></li>
          ${row("Email", c.email, "Add your email")}${row("Phone", c.phone, "Add your phone number")}</ul>
          <div class="socials">${list(d.socials).map((s) => safeUrl(s.url)
            ? `<a class="social ${s.label === "Instagram" ? "instagram" : ""}" href="${esc(safeUrl(s.url))}" target="_blank" rel="noopener">${icons[s.label] || icons.link}<span><strong>${esc(s.label)}</strong><small>${esc(s.handle)}</small></span></a>`
            : (d.site.showPlaceholders ? `<span class="social off">${icons.link}<span><strong>${esc(s.label)}</strong><small>Add your link</small></span></span>` : "")).join("")}</div>
        </div>
        <form class="glass" id="contact-form" novalidate data-reveal>
          <label for="cf-name">Your name</label><input id="cf-name" name="name" autocomplete="name" required maxlength="80">
          <label for="cf-email">Your email</label><input id="cf-email" name="email" type="email" autocomplete="email" required maxlength="120">
          <label for="cf-msg">Message</label><textarea id="cf-msg" name="message" rows="5" required maxlength="2000"></textarea>
          <input class="hp" name="company" tabindex="-1" autocomplete="off" aria-hidden="true">
          <button class="btn primary" type="submit">Send message</button>
          <p class="form-status" id="form-status" role="status"></p><div class="actions" id="form-fallback" hidden></div>
        </form>
      </div></div></section>`;
  }

  const NAV = [["about", "About"], ["skills", "Skills"], ["projects", "Projects"], ["journey", "Journey"], ["resume", "Resume"], ["contact", "Contact"]];

  function page(d) {
    const links = NAV.map(([id, t]) => `<a href="#${id}">${t}</a>`).join("");
    return `<a class="skip" href="#main">Skip to content</a><div class="progress" aria-hidden="true"></div>
    <header class="nav"><div class="wrap"><a class="brand" href="#home"><b>SS</b><span>${esc(d.profile.displayName)}</span></a>
      <nav id="menu" aria-label="Main">${links}</nav>
      <button class="menu-btn" type="button" aria-expanded="false" aria-controls="menu" aria-label="Open menu"><i></i><i></i></button></div></header>
    <main id="main">${hero(d)}${about(d)}${skills(d)}${projects(d)}${journey(d)}${resume(d)}${contact(d)}</main>
    <footer><div class="wrap"><div><a class="brand" href="#home"><b>SS</b><span>${esc(d.profile.displayName)}</span></a><p>${esc(d.profile.headline)}<br>${esc(d.profile.location)}</p></div>
      <nav aria-label="Footer">${links}</nav>
      <div class="foot-social">${list(d.socials).filter((s) => safeUrl(s.url)).map((s) => `<a href="${esc(safeUrl(s.url))}" target="_blank" rel="noopener">${esc(s.label)} ${esc(s.handle)}</a>`).join("")}</div>
      <p class="legal">© ${esc((d.education.academicYear.match(/\d{4}/) || [""])[0])} ${esc(d.profile.fullName)}</p></div></footer>
    <button class="chat-launch" type="button" data-open-chat aria-controls="chat">${icons.spark}<span>${esc(d.assistant.name)}</span></button>
    <aside class="chat" id="chat" role="dialog" aria-label="${esc(d.assistant.name)} assistant" hidden>
      <div class="chat-head"><span class="core" aria-hidden="true"></span><div><strong>${esc(d.assistant.name)}</strong><small>Answers from this portfolio only</small></div><button type="button" id="chat-close" aria-label="Close chat">×</button></div>
      <div class="chat-log" id="chat-log" aria-live="polite"></div>
      <div class="chips" id="chat-chips"></div>
      <form id="chat-form"><label class="sr" for="chat-input">Ask a question</label><input id="chat-input" autocomplete="off" maxlength="300" placeholder="Ask about ${esc(d.profile.firstName)}…"><button class="btn primary" type="submit">Send</button></form>
    </aside>`;
  }

  const api = { page, esc, safeUrl };
  if (typeof module !== "undefined") module.exports = api;
  else root.Render = api;
})(this);
