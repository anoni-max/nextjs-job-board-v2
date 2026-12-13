import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const id = body.id as string;
  if (!id) return NextResponse.json({ error: "id required" }, { status: 400 });

  const cookieHeader = req.headers.get("cookie") || "";
  const already = cookieHeader.includes(`blog_view_${id}=1`);

  if (already) return NextResponse.json({ ok: true });

  await prisma.blogPost.update({ where: { id }, data: { viewCount: { increment: 1 } } });

  const res = NextResponse.json({ ok: true });
  res.cookies.set(`blog_view_${id}`, "1", {
    maxAge: 60 * 60 * 24 * 30,
    path: "/",
    httpOnly: true,
    sameSite: "lax",
  });
  return res;
}
