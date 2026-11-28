/* OPTIONAL: makes SANCHIT AI use a real language model (Anthropic API).
   Serverless function for Vercel (or any Node 18+ host with the same signature).
   1. Set the environment variable ANTHROPIC_API_KEY on the host. Never put it in website files.
   2. In content.js set assistant.apiEndpoint to "/api/chat".
   The site falls back to the built-in assistant if this fails.
   This endpoint is public: set a monthly spend limit and add rate limiting. */
const profile = require("../content/content.js");

const { assistant, contact, ...facts } = profile;
const SYSTEM = `You are ${assistant.name}, the assistant on ${profile.profile.fullName}'s portfolio website.
Answer only from the PROFILE below, briefly and in plain text.
Never invent or infer personal details, qualifications, skills, grades, experience or project results.
If the profile does not contain the answer, or a value is empty, say it is not listed.
Projects marked "Planned" are not completed. Decline topics unrelated to this portfolio.
PROFILE:
${JSON.stringify({ ...facts, contact: { email: contact.email, phone: contact.phone } })}`;

module.exports = async (req, res) => {
  if (req.method !== "POST") return res.status(405).json({ error: "POST only" });
  if (!process.env.ANTHROPIC_API_KEY) return res.status(503).json({ error: "Not configured" });
  const question = String(req.body?.question || "").slice(0, 300).trim();
  if (!question) return res.status(400).json({ error: "Question required" });
  /* Only visitor questions are forwarded; client-supplied "assistant" turns are not trusted. */
  const earlier = (Array.isArray(req.body.history) ? req.body.history : [])
    .filter((m) => m && m.role === "user").slice(-3).map((m) => String(m.content).slice(0, 300));
  const content = earlier.length ? `Earlier questions: ${earlier.join(" | ")}\n\nCurrent question: ${question}` : question;
  try {
    const r = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "content-type": "application/json", "x-api-key": process.env.ANTHROPIC_API_KEY, "anthropic-version": "2023-06-01" },
      body: JSON.stringify({ model: process.env.CHAT_MODEL || "claude-haiku-5-5", max_tokens: 400, system: SYSTEM, messages: [{ role: "user", content }] })
    });
    if (!r.ok) return res.status(502).json({ error: "Model request failed" });
    const out = await r.json();
    const answer = out.content.filter((b) => b.type === "text").map((b) => b.text).join("").trim();
    return res.status(200).json({ answer });
  } catch (_) {
    return res.status(502).json({ error: "Model request failed" });
  }
};
