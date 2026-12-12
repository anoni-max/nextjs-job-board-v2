import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isAdmin } from "@/lib/adminAuth";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const showAll = (await isAdmin(req)) && new URL(req.url).searchParams.get("all") === "1";
  const packages = await prisma.cvRevampPackage.findMany({
    where: showAll ? {} : { active: true },
    orderBy: { sortOrder: "asc" },
  });
  return NextResponse.json({ packages });
}

export async function POST(req: Request) {
  if (!(await isAdmin(req))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const body = await req.json().catch(() => ({}));
  const slug = String(body.slug || "").toLowerCase().replace(/[^a-z0-9-]/g, "-") || undefined;
  if (!body.name || !slug) {
    return NextResponse.json({ error: "name and slug required" }, { status: 400 });
  }
  const pkg = await prisma.cvRevampPackage.create({
    data: {
      slug,
      name: body.name,
      description: body.description || "",
      includes: body.includes || "",
      priceCents: Math.max(0, Math.round(Number(body.priceCents) || 0)),
      currency: body.currency || "KES",
      deliveryHours: Math.max(1, Number(body.deliveryHours) || 72),
      sortOrder: Number(body.sortOrder) || 0,
      active: body.active !== false,
    },
  });
  return NextResponse.json({ package: pkg }, { status: 201 });
}
