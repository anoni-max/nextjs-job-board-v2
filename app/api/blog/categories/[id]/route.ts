import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isAdmin } from "@/lib/adminAuth";

export async function PATCH(req: Request, context: { params: Promise<{ id: string }> }) {
  if (!(await isAdmin(req))) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await context.params;
  const body = await req.json().catch(() => ({}));
  const data: any = {};
  if (body.name !== undefined) data.name = body.name;
  if (body.slug !== undefined) data.slug = String(body.slug).toLowerCase().replace(/[^a-z0-9\s-]/g, "").trim().replace(/\s+/g, "-") || undefined;
  if (body.description !== undefined) data.description = body.description || null;
  if (body.active !== undefined) data.active = body.active;
  if (body.sortOrder !== undefined) data.sortOrder = Number(body.sortOrder) || 0;
  const cat = await prisma.blogCategory.update({ where: { id }, data });
  return NextResponse.json({ category: cat });
}

export async function DELETE(req: Request, context: { params: Promise<{ id: string }> }) {
  if (!(await isAdmin(req))) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await context.params;
  const count = await prisma.blogPost.count({ where: { categoryId: id } });
  if (count > 0) {
    return NextResponse.json({ error: `This category contains ${count} article(s). Reassign them before deleting.` }, { status: 409 });
  }
  await prisma.blogCategory.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
