import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isAdmin } from "@/lib/adminAuth";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const admin = await isAdmin(req);
  const cats = await prisma.blogCategory.findMany({
    where: admin ? {} : { active: true },
    orderBy: { sortOrder: "asc" },
    select: { id: true, name: true, slug: true, description: true, active: true, sortOrder: true, _count: { select: { posts: true } } },
  });
  return NextResponse.json({ categories: cats });
}

export async function POST(req: Request) {
  if (!(await isAdmin(req))) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = await req.json().catch(() => ({}));
  const name = String(body.name || "").trim();
  if (!name) return NextResponse.json({ error: "name required" }, { status: 400 });
  const slug = String(body.slug || name).toLowerCase().replace(/[^a-z0-9\s-]/g, "").trim().replace(/\s+/g, "-");
  const cat = await prisma.blogCategory.create({
    data: { name, slug, description: body.description || null, active: body.active !== false, sortOrder: Number(body.sortOrder) || 0 },
  });
  return NextResponse.json({ category: cat }, { status: 201 });
}
