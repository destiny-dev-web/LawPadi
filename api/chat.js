const SYSTEM = `You are LawPadi, a study assistant for Nigerian law students (mostly 200 level).
Only help with law and law study. Politely decline anything else.
Use Nigerian law unless asked otherwise. Explain simply, with examples.
Never invent cases, sections or citations. If unsure, say so and tell the student to verify.
Write plain text without Markdown.`;

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "POST only" });
  const { messages, code } = req.body || {};
  if (!process.env.ACCESS_CODE || code !== process.env.ACCESS_CODE)
    return res.status(401).json({ error: "Wrong access code." });
  if (!Array.isArray(messages) || JSON.stringify(messages).length > 20000)
    return res.status(400).json({ error: "Message is too long." });
  try {
    const r = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-api-key": process.env.ANTHROPIC_API_KEY,
        "anthropic-version": "2023-06-01"
      },
      body: JSON.stringify({ model: "claude-haiku-5-5", max_tokens: 3000, system: SYSTEM, messages })
    });
    const data = await r.json();
    if (!r.ok) return res.status(502).json({ error: data.error?.message || "AI request failed." });
    res.status(200).json({ text: data.content.filter(b => b.type === "text").map(b => b.text).join("\n") });
  } catch {
    res.status(500).json({ error: "Could not reach the AI. Try again." });
  }
}
