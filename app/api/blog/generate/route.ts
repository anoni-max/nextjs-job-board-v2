import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/adminAuth";
import { generateBlogDraft } from "@/lib/aiBlog";

export const dynamic = "force-dynamic";
export const maxDuration = 60; // best-effort; HOBBY ignores this

export async function POST(req: Request) {
  if (!(await isAdmin(req))) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = await req.json().catch(() => ({}));
  if (!body.topic) return NextResponse.json({ error: "Topic is required" }, { status: 400 });

  try {
    const draft = await generateBlogDraft({
      topic: body.topic,
      audience: body.audience || "",
      category: body.category || "",
      location: body.location || "Worldwide",
      length: body.length || "medium",
      keywords: body.keywords || "",
      tone: body.tone || "professional",
      extra: body.extra || "",
    });
    return NextResponse.json({ draft });
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || "Generation failed" }, { status: 502 });
  }
}
