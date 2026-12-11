import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

async function isAdmin(): Promise<boolean> {
  const session = await auth();
  return session?.user?.email === process.env.ADMIN_EMAIL;
}

function toDate(s?: string, endOfDay = false): Date | null {
  if (!s) return null;
  const d = new Date(`${s}T${endOfDay ? "23:59:59" : "00:00:00"}`);
  return isNaN(d.getTime()) ? null : d;
}

function eligibleWhere(placement?: string) {
  const now = new Date();
  const w: any = {
    active: true,
    AND: [
      { OR: [{ startDate: null }, { startDate: { lte: now } }] },
      { OR: [{ expiryDate: null }, { expiryDate: { gte: now } }] },
    ],
  };
  if (placement) w.placement = placement;
  return w;
}

function safeParseBenefits(v: any): any[] {
  if (v == null) return [];
  if (Array.isArray(v)) return v;
  if (typeof v === "string") {
    try {
      const p = JSON.parse(v);
      return Array.isArray(p) ? p : [];
    } catch {
      return [];
    }
  }
  return [];
}

function toClient(ads: any[]) {
  return ads.map((ad) => ({ ...ad, benefits: safeParseBenefits(ad.benefits) }));
}

// GET: public (eligible), or admin=1 (all)
export async function GET(req: Request) {
  const url = new URL(req.url);
  const admin = url.searchParams.get("admin") === "1";
  const placement = url.searchParams.get("placement") || "";
  const type = url.searchParams.get("type") || "";

  if (admin) {
    if (!(await isAdmin())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const where: any = {};
    if (type) where.type = type;
    const ads = await prisma.jobAd.findMany({ where, orderBy: [{ priority: "desc" }, { createdAt: "desc" }] });
    return NextResponse.json({ ads: toClient(ads) });
  }

  const where = eligibleWhere(placement || undefined);
  const ads = await prisma.jobAd.findMany({
    where,
    orderBy: [{ priority: "desc" }, { createdAt: "desc" }],
  });
  return NextResponse.json({ ads: toClient(ads) });
}

// POST: create (admin)
export async function POST(req: Request) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json().catch(() => ({}));
  const type = body.type === "promo" ? "promo" : "ad";

  if (type === "ad") {
    if (!body.imageData || typeof body.imageData !== "string") {
      return NextResponse.json({ error: "Image is required" }, { status: 400 });
    }
    if (body.imageData.length > 4_000_000) {
      return NextResponse.json({ error: "Image is too large (max ~3MB)" }, { status: 400 });
    }
  }

  const data: any = {
    type,
    caption: body.caption || null,
    title: body.title || null,
    description: body.description || null,
    applyUrl: body.applyUrl || null,
    placement: body.placement || "homepage",
    priority: Number(body.priority) || 0,
    startDate: toDate(body.startDate, false),
    expiryDate: toDate(body.expiryDate, true),
    active: true,
    buttonLabel: body.buttonLabel || null,
    icon: body.icon || null,
    accent: body.accent || null,
  };

  if (body.imageData !== undefined && body.imageData) data.imageData = body.imageData;
  if (body.benefits !== undefined) data.benefits = JSON.stringify(body.benefits ?? []);

  const ad = await prisma.jobAd.create({ data });
  return NextResponse.json(ad);
}

// PATCH: update / activate / deactivate (admin)
export async function PATCH(req: Request) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json().catch(() => ({}));
  const { id } = body;
  if (!id) return NextResponse.json({ error: "id is required" }, { status: 400 });

  const data: any = {};
  if (body.imageData !== undefined) data.imageData = body.imageData;
  if (body.caption !== undefined) data.caption = body.caption || null;
  if (body.title !== undefined) data.title = body.title || null;
  if (body.description !== undefined) data.description = body.description || null;
  if (body.applyUrl !== undefined) data.applyUrl = body.applyUrl || null;
  if (body.placement !== undefined) data.placement = body.placement;
  if (body.priority !== undefined) data.priority = Number(body.priority) || 0;
  if (body.startDate !== undefined) data.startDate = toDate(body.startDate, false);
  if (body.expiryDate !== undefined) data.expiryDate = toDate(body.expiryDate, true);
  if (body.active !== undefined) data.active = Boolean(body.active);
  if (body.type !== undefined) data.type = body.type === "promo" ? "promo" : "ad";
  if (body.buttonLabel !== undefined) data.buttonLabel = body.buttonLabel || null;
  if (body.icon !== undefined) data.icon = body.icon || null;
  if (body.accent !== undefined) data.accent = body.accent || null;
  if (body.benefits !== undefined) data.benefits = JSON.stringify(body.benefits ?? []);

  const ad = await prisma.jobAd.update({ where: { id }, data });
  return NextResponse.json(ad);
}

// DELETE: remove (admin)
export async function DELETE(req: Request) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json().catch(() => ({}));
  const { id } = body;
  if (!id) return NextResponse.json({ error: "id is required" }, { status: 400 });

  await prisma.jobAd.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
