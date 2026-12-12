import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isAdminRequest } from "@/lib/cvrevamp";

export async function PATCH(req: Request, context: { params: Promise<{ id: string }> }) {
  if (!isAdminRequest(req)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await context.params;
  const body = await req.json().catch(() => ({}));
  const data: any = {};
  if (body.name !== undefined) data.name = body.name;
  if (body.slug !== undefined) data.slug = String(body.slug).toLowerCase().replace(/[^a-z0-9-]/g, "-") || undefined;
  if (body.description !== undefined) data.description = body.description;
  if (body.includes !== undefined) data.includes = body.includes;
  if (body.priceCents !== undefined) data.priceCents = Number(body.priceCents) || 0;
  if (body.currency !== undefined) data.currency = body.currency;
  if (body.deliveryHours !== undefined) data.deliveryHours = Number(body.deliveryHours) || 72;
  if (body.sortOrder !== undefined) data.sortOrder = Number(body.sortOrder) || 0;
  if (body.active !== undefined) data.active = body.active;
  const pkg = await prisma.cvRevampPackage.update({ where: { id }, data });
  return NextResponse.json({ package: pkg });
}

export async function DELETE(req: Request, context: { params: Promise<{ id: string }> }) {
  if (!isAdminRequest(req)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await context.params;
  await prisma.cvRevampPackage.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
