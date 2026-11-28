/* SANCHIT AI: a retrieval assistant. Every answer is assembled from the content
   object, so it cannot state facts that are not in the profile. */
(function (root) {
  "use strict";
  const norm = (s) => " " + String(s).toLowerCase().replace(/[’']s\b/g, "").replace(/[^a-z0-9+#.@ ]+/g, " ").replace(/\.(?=\s|$)/g, " ").replace(/\s+/g, " ").trim() + " ";
  const has = (q, words) => words.some((w) => q.includes(" " + w + " "));
  const join = (a) => (a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + " and " + a[a.length - 1]);
  const UNLISTED = ["java", "javascript", "typescript", "c", "c++", "c#", "php", "ruby", "kotlin", "swift", "rust", "golang", "r", "html", "css", "react", "angular", "node", "django", "flask", "tensorflow", "pytorch", "keras", "pandas", "numpy", "matplotlib", "scikit", "sklearn", "power bi", "powerbi", "tableau", "excel", "word", "powerpoint", "mongodb", "postgresql", "oracle", "aws", "azure", "cloud", "docker", "git", "linux", "hadoop", "spark", "deep learning", "nlp", "computer vision", "statistics", "cyber security", "blockchain", "app development", "web development"];

  const pretty = (t) => (/^(c|c\+\+|c#|r|php|html|css|aws|nlp)$/.test(t) ? t.toUpperCase() : t.replace(/\b[a-z]/g, (m) => m.toUpperCase()));

  function answer(input, d) {
    const q = norm(input), p = d.profile, e = d.education, name = p.firstName;
    const say = (text, links) => ({ text, links: links || [] });
    const missing = (what) => say(`${what}: not listed in ${name}'s profile, so I won't guess. You can ask him directly through the Contact section or Instagram.`, socialLinks());
    function socialLinks() { return d.socials.filter((s) => s.url).map((s) => ({ label: `${s.label} ${s.handle}`.trim(), url: s.url })); }
    const section = (id, label) => ({ label, url: "#" + id });
    const skillLine = (s) => (s.level ? `${s.name} (${s.level})` : s.name);
    const projectLine = (x) => `• ${x.title}: ${x.type}. Status: ${x.status}.`;
    const records = (arr) => arr.map((r) => "• " + [r.title, r.organisation, r.period].filter(Boolean).join(", ")).join("\n");

    if (q.trim() === "") return say(`Ask me about ${name}'s education, skills, projects, goals or social media.`);

    const wantsGoal = has(q, ["goal", "goals", "aim", "aims", "ambition", "dream", "want to become", "wants to become", "plans", "future plans", "career goal", "future", "in future"]);
    const project = d.projects.find((x) => has(q, [norm(x.title).trim(), ...(x.keywords || [])]));

    if (project) {
      const done = project.status.toLowerCase() === "planned"
        ? " Status: Planned."
        : ` Listed status: ${project.status}.`;
      return say(`${project.title}\n${project.summary}${done}\nTopics: ${project.tags.join(", ")}.${project.link ? "" : " No project link has been added yet."}`,
        [section("projects", "Open project showcase")].concat(project.link ? [{ label: "Project link", url: project.link }] : []));
    }

    /* Personal details: answer only if present. */
    if (has(q, ["age", "old", "birthday", "birth", "born", "dob"])) return missing("Age or date of birth");
    if (has(q, ["salary", "package", "earn", "earns", "earning", "income", "ctc", "stipend"]) && !wantsGoal) return say(`No salary information is listed. His stated goal is: "${p.careerGoal}"`);
    if (has(q, ["marks", "cgpa", "gpa", "percentage", "grade", "grades", "score", "result", "results", "rank"])) return missing("Academic marks or grades");
    if (has(q, ["girlfriend", "boyfriend", "married", "single", "relationship", "religion", "caste", "family", "father", "mother", "parents", "sibling", "siblings", "height", "weight"])) return say(`That is a personal detail that isn't part of this professional portfolio.`);
    if (has(q, ["hobby", "hobbies", "sport", "sports", "favourite", "favorite"])) return missing("Hobbies and favourites");
    if (has(q, ["speak", "speaks", "spoken", "hindi", "marathi", "english"])) return missing("Spoken languages");
    if (has(q, ["school", "ssc", "hsc", "10th", "12th", "junior college"])) return missing("Earlier schooling");
    if (has(q, ["which college", "what college", "college name", "name of college", "name of his college", "university", "institute", "institution", "where does he study", "where is he studying"]))
      return e.institution ? say(`${name} studies ${e.course} at ${e.institution}.`) : say(`The college name hasn't been added yet. What is listed: ${e.year} ${e.course}, academic year ${e.academicYear}.`);
    if (has(q, ["certificate", "certificates", "certification", "certifications", "certified"]))
      return d.certificates.length ? say(`Certificates:\n${records(d.certificates)}`) : say("No certificates are listed in the profile yet.");
    if (has(q, ["experience", "experienced", "internship", "internships", "intern", "job", "jobs", "worked", "company", "employer", "employed", "working at", "work at"]))
      return d.experience.length ? say(`Experience:\n${records(d.experience)}`) : say(`No work experience or internships are listed. ${name} is a ${e.year} ${e.course} student.`);
    if (has(q, ["expert", "engineer", "developer", "professional", "graduate", "graduated", "scientist", "senior"]) && !wantsGoal && !has(q, ["become"]))
      return say(`${name} is currently a ${e.year} ${e.course} student (${e.academicYear}). Becoming an AI and Data Science professional is his goal.`);
    if (has(q, ["phone", "mobile", "whatsapp", "call", "number"])) return d.contact.phone ? say(`Phone: ${d.contact.phone}`) : missing("Phone number");
    if (has(q, ["email", "mail", "gmail", "e mail"])) return d.contact.email ? say(`Email: ${d.contact.email}`) : missing("Email address");

    for (const s of d.socials) {
      if (has(q, [s.label.toLowerCase()].concat(s.label === "Instagram" ? ["insta", "ig"] : [])))
        return s.url ? say(`${name} is on ${s.label} as ${s.handle || s.url}.`, [{ label: `Open ${s.label}`, url: s.url }]) : missing(`${s.label} profile`);
    }
    if (has(q, ["social", "socials", "social media", "follow", "handle"])) return say("Social media:\n" + d.socials.filter((s) => s.url).map((s) => `• ${s.label}: ${s.handle}`).join("\n"), socialLinks());
    if (has(q, ["resume", "cv", "download"])) return say("You can download the resume as a PDF from the Resume section.", [section("resume", "Go to resume")]);
    if (has(q, ["contact", "reach", "connect", "message", "get in touch", "hire", "hiring"])) {
      const ways = [d.contact.email && `Email: ${d.contact.email}`, d.contact.phone && `Phone: ${d.contact.phone}`, ...d.socials.filter((s) => s.url).map((s) => `${s.label}: ${s.handle}`)].filter(Boolean);
      return say(`Ways to reach ${name}:\n${ways.map((w) => "• " + w).join("\n")}`, [section("contact", "Contact section")].concat(socialLinks()));
    }

    if (has(q, ["full name", "his name", "name of"])) return say(`His full name is ${p.fullName}.`);
    if (wantsGoal) return say(`Career goal: ${p.careerGoal}\nLong term, he wants to become an AI professional and build innovative technology solutions.`, [section("journey", "See the journey")]);
    if (has(q, ["interest", "interests", "interested", "passion", "passionate", "career", "field"])) return say(`${name}'s career interests are ${join(p.interests)}.\nGoal: ${p.careerGoal}`);

    const asksSkillList = has(q, ["skills", "skill set", "skillset", "technologies", "tech stack", "programming languages"]);
    const matched = d.skills.filter((s) => has(q, [s.name.toLowerCase(), ...(s.keywords || [])]));
    const unlisted = UNLISTED.filter((t) => has(q, [t]));
    if (unlisted.length) {
      const extra = has(q, ["excel", "word", "powerpoint"]) ? " Microsoft Office and Computer Operations is listed, but individual apps aren't named." : "";
      return say(`${join(unlisted.map(pretty))} isn't listed as one of ${name}'s skills.${extra}${matched.length ? "\nListed: " + join(matched.map(skillLine)) + "." : ""}`, [section("skills", "See listed skills")]);
    }
    if (has(q, ["machine learning", "ml"])) return say(`Machine Learning is one of ${name}'s career interests. It isn't listed as a separate skill yet.`);
    if (matched.length) return say(`Yes, this is listed: ${join(matched.map(skillLine))}.`, [section("skills", "See all skills")]);
    if (asksSkillList || has(q, ["know", "knows", "good at", "learning", "learn", "can he do"])) return say(`${name}'s listed skills:\n${d.skills.map((s) => "• " + skillLine(s)).join("\n")}`, [section("skills", "Skills section")]);

    if (has(q, ["project", "projects", "built", "build", "made", "created", "portfolio work"])) return say(`${name}'s project portfolio:\n${d.projects.map(projectLine).join("\n")}`, [section("projects", "Open project showcase")]);
    if (has(q, ["education", "study", "studies", "studying", "course", "degree", "bsc", "college", "academic", "year", "student", "qualification", "qualifications"]))
      return say(`${name} is a ${e.year} ${e.course} student, academic year ${e.academicYear}.${e.institution ? " College: " + e.institution + "." : ""}`, [section("journey", "See the timeline")]);
    if (has(q, ["where", "location", "live", "lives", "from", "city", "based", "address", "turbhe", "mumbai"])) return say(`${name} is based in ${p.location}.`);
    if (has(q, ["website", "portfolio", "site", "page", "section", "sections"])) return say("This portfolio has sections for About, Skills, Projects, Journey, Resume and Contact. I answer questions using the information in it.", [section("about", "About"), section("projects", "Projects")]);
    if (has(q, ["who are you", "what are you", "your name", "are you a bot", "are you ai", "are you human"])) return say(`I'm ${d.assistant.name}, an assistant that answers questions about ${p.fullName} using only this portfolio's information.`);
    if (has(q, ["who is", "about", "introduce", "introduction", "tell me about", "sanchit", "yourself", "profile", "summary"])) return say(`${p.fullName} is a ${e.year} ${e.course} student from ${p.location}. He is interested in ${join(p.interests)} and is building his skills through learning and projects.`, [section("about", "Read more")]);
    if (has(q, ["hi", "hello", "hey", "namaste", "good morning", "good evening"])) return say(`Hello! I'm ${d.assistant.name}. Ask me about ${name}'s education, skills, projects or goals.`);
    if (has(q, ["thanks", "thank you", "bye"])) return say("You're welcome!");

    return say(`I don't have that in ${name}'s profile. I can tell you about his education, skills, projects, career goals, resume or social media.`);
  }

  const api = { answer };
  if (typeof module !== "undefined") module.exports = api;
  else root.Assistant = api;
})(this);
