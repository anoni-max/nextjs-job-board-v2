// Dedicated blog provider. Groq/Gemini are untouched.
// Keys are read server-side from env — never sent to the client.

type DraftInput = {
  topic: string;
  audience: string;
  category: string;
  location: string;
  length: string;
  keywords: string;
  tone: string;
  extra: string;
};

export type BlogDraft = {
  title: string;
  excerpt: string;
  content: string;
  metaTitle: string;
  metaDescription: string;
  slug: string;
  tags: string[];
  featuredImageDescription: string;
  internalLinks: string;
  needsVerification: string[];
  generatedBy: string;
};

const SYSTEM = `You are a career-advice editor for KaziSpot, a job board for Kenya and worldwide roles.
Write genuinely useful, original, expert career content. Fact-checking rules:
- NEVER invent job vacancies, employer names, salary statistics, legal requirements, or citations.
- Never present opinions as facts. Avoid generic, repetitive, or keyword-stuffed content.
- When something needs verification (e.g. a specific law, fee, or regulation), state that it must be verified.
- Use clear headings (##), lists, and practical examples. Conclude with a short summary.
Respond ONLY with valid JSON (no markdown fences) using these keys:
{"title":string,"excerpt":string,"content":string,"metaTitle":string,"metaDescription":string,"slug":string,"tags":string[],"featuredImageDescription":string,"internalLinks":string,"needsVerification":string[]}
"content" uses Markdown with ## headings and bullet lists. "internalLinks" is a plain-text list of suggested KaziSpot pages (e.g. /jobs, /cv-revamp) with anchor text.`;

export async function generateBlogDraft(input: DraftInput): Promise<BlogDraft> {
  const provider = (process.env.BLOG_AI_PROVIDER || "openai").toLowerCase();

  if (provider === "mock") {
    return mockDraft(input);
  }

  const apiKey = process.env.BLOG_AI_API_KEY;
  if (!apiKey) {
    throw new Error("BLOG_AI_API_KEY is not configured");
  }

  const user = `Topic: ${input.topic}
Target audience: ${input.audience || "general job seekers"}
Category: ${input.category || "Career Development"}
Target location: ${input.location || "Worldwide"}
Length: ${input.length || "medium"}
Target keywords: ${input.keywords || "none"}
Tone: ${input.tone || "professional"}
Additional instructions: ${input.extra || "none"}`;

  if (provider === "anthropic") {
    return anthropicChat(apiKey, input);
  }

  // openai / openai-compatible (OpenRouter, etc.)
  const endpoint = process.env.BLOG_AI_ENDPOINT || "https://api.openai.com/v1/chat/completions";
  const model = process.env.BLOG_AI_MODEL || "gpt-4o-mini";

  const res = await fetch(endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      messages: [
        { role: "system", content: SYSTEM },
        { role: "user", content: user },
      ],
      temperature: 0.7,
    }),
  });

  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new Error(`AI provider error ${res.status}: ${body.slice(0, 300)}`);
  }

  const json = await res.json();
  const text = json?.choices?.[0]?.message?.content || "";
  return parseDraft(text, input);
}

async function anthropicChat(apiKey: string, input: DraftInput): Promise<BlogDraft> {
  const endpoint = process.env.BLOG_AI_ENDPOINT || "https://api.anthropic.com/v1/messages";
  const model = process.env.BLOG_AI_MODEL || "claude-3-5-sonnet-latest";
  const res = await fetch(endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": apiKey,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({
      model,
      max_tokens: 4096,
      system: SYSTEM,
      messages: [{ role: "user", content: JSON.stringify(input) }],
    }),
  });
  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new Error(`AI provider error ${res.status}: ${body.slice(0, 300)}`);
  }
  const json = await res.json();
  const text = json?.content?.[0]?.text || "";
  return parseDraft(text, input);
}

function parseDraft(text: string, input: DraftInput): BlogDraft {
  const cleaned = text.replace(/```json|```/g, "").trim();
  try {
    const obj = JSON.parse(cleaned);
    return normalize(obj, input);
  } catch {
    // Fallback: treat raw markdown
    return {
      title: input.topic,
      excerpt: "",
      content: cleaned || `## ${input.topic}\n\nWrite useful career advice here.`,
      metaTitle: input.topic,
      metaDescription: "",
      slug: input.topic.toLowerCase().replace(/[^a-z0-9\s-]/g, "").trim().replace(/\s+/g, "-"),
      tags: [],
      featuredImageDescription: `A clean, modern illustration related to ${input.topic}.`,
      internalLinks: "",
      needsVerification: [],
      generatedBy: "ai (unparsed)",
    };
  }
}

function normalize(o: any, input: DraftInput): BlogDraft {
  return {
    title: String(o.title || input.topic).trim(),
    excerpt: String(o.excerpt || "").trim(),
    content: String(o.content || "").trim(),
    metaTitle: String(o.metaTitle || o.title || input.topic).trim(),
    metaDescription: String(o.metaDescription || "").trim().slice(0, 300),
    slug: String(o.slug || "").trim().toLowerCase().replace(/[^a-z0-9\s-]/g, "").replace(/\s+/g, "-"),
    tags: Array.isArray(o.tags) ? o.tags.map((t: any) => String(t).trim()).filter(Boolean).slice(0, 10) : [],
    featuredImageDescription: String(o.featuredImageDescription || "").trim(),
    internalLinks: String(o.internalLinks || "").trim(),
    needsVerification: Array.isArray(o.needsVerification)
      ? o.needsVerification.map((s: any) => String(s).trim()).filter(Boolean)
      : [],
    generatedBy: "ai",
  };
}

function mockDraft(input: DraftInput): BlogDraft {
  const slug = input.topic.toLowerCase().replace(/[^a-z0-9\s-]/g, "").trim().replace(/\s+/g, "-") || "sample-article";
  return {
    title: input.topic,
    excerpt: "A practical guide for job seekers.",
    content: `## ${input.topic}\n\nThis is a **mock AI draft** used to test the editor without an API key.\n\n- Practical first tip\n- Practical second tip\n\n## Key steps\n\n1. Prepare your materials.\n2. Tailor your application.\n3. Follow up professionally.\n\n*Information marked for verification should be checked against official sources.*`,
    metaTitle: `${input.topic} | KaziSpot`,
    metaDescription: "Practical career advice from KaziSpot.",
    slug,
    tags: ["career", "jobs"],
    featuredImageDescription: `Clean illustration about ${input.topic}.`,
    internalLinks: "- Browse latest jobs: /jobs\n- Professional CV help: /cv-revamp",
    needsVerification: ["Mock mode — no facts generated."],
    generatedBy: "mock",
  };
}
