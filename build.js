/* node build.js          -> writes index.html (pre-rendered for search engines)
   node build.js --single -> also writes dist/preview.html (everything in one file) */
const fs = require("fs"), path = require("path");
const read = (f) => fs.readFileSync(path.join(__dirname, f), "utf8");
const data = require("./content/content.js");
const { page, esc, safeUrl } = require("./assets/js/render.js");
const s = data.site, p = data.profile;

const person = {
  "@context": "https://schema.org", "@type": "Person", name: p.fullName, description: s.description,
  address: { "@type": "PostalAddress", addressLocality: "Navi Mumbai", addressRegion: "Maharashtra", addressCountry: "IN" },
  knowsAbout: p.interests, sameAs: data.socials.map((x) => x.url).filter(Boolean)
};
if (s.url) person.url = s.url;
const head = [
  `<title>${esc(s.title)}</title>`,
  `<meta name="description" content="${esc(s.description)}">`,
  `<meta name="author" content="${esc(p.fullName)}">`,
  `<meta property="og:type" content="website">`,
  `<meta property="og:title" content="${esc(s.title)}">`,
  `<meta property="og:description" content="${esc(s.description)}">`,
  `<meta name="twitter:card" content="summary">`,
  safeUrl(s.url) && `<link rel="canonical" href="${esc(s.url)}"><meta property="og:url" content="${esc(s.url)}">`,
  `<script type="application/ld+json">${JSON.stringify(person).replace(/</g, "\\u003c")}</script>`
].filter(Boolean).join("\n");

const values = { head, app: page(data) };
fs.writeFileSync(path.join(__dirname, "index.html"), read("src/template.html").replace(/\{\{(head|app)\}\}/g, (_, k) => values[k]));
console.log("Wrote index.html");

if (process.argv.includes("--single")) {
  const js = ["content/content.js", "assets/js/render.js", "assets/js/assistant.js", "assets/js/resume.js", "assets/js/main.js"]
    .map((f) => `<script>\n${read(f).replace(/<\/script/gi, "<\\/script")}\n</script>`).join("\n");
  const fonts = read("src/template.html").match(/<link rel="stylesheet" href="https:[^>]+>/)[0];
  fs.mkdirSync(path.join(__dirname, "dist"), { recursive: true });
  fs.writeFileSync(path.join(__dirname, "dist/preview.html"),
    `<title>${esc(s.title)}</title>\n<meta name="claude:viewport-fit-sides" content="cover">\n${fonts}\n<style>\n${read("assets/css/styles.css")}</style>\n<div id="app">${page(data)}</div>\n${js}\n`);
  console.log("Wrote dist/preview.html");
}
