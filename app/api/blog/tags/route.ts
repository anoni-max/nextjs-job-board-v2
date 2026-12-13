import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isAdmin } from "@/lib/adminAuth";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const admin = await isAdmin(req);
  const tags = await prisma.blogTag.findMany({
    orderBy: { name: "asc" },
    select: { id: true, name: true, slug: true, _count: { select: { posts: true } } },
  });
  return NextResponse.json({ tags });
}

export async function POST(req: Request) {
  if (!(await isAdmin(req))) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = await req.json().catch(() => ({}));
  const name = String(body.name || "").trim();
  if (!name) return NextResponse.json({ error: "name required" }, { status: 400 });
  const slug = String(body.slug || name).toLowerCase().replace(/[^a-z0-9\s-]/g, "").trim().replace(/\s+/g, "-");
  const existing = await prisma.blogTag.findUnique({ where: { slug } });
  if (existing) return NextResponse.json({ tag: existing }, { status: 200 });
  const tag = await prisma.blogTag.create({ data: { name, slug } });
  return NextResponse.json({ tag }, { status: 201 });
}
