import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET() {
  const session = await auth();
  if (!session?.user?.email) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const user = await prisma.user.findUnique({ where: { email: session.user.email } });
  if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 });
  const profile = await prisma.employerProfile.findUnique({ where: { userId: user.id } });
  return NextResponse.json(profile || { companyName: "", industry: "", website: "", description: "" });
}

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.email) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const user = await prisma.user.findUnique({ where: { email: session.user.email } });
  if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 });

  const body = await req.json().catch(() => ({}));
  const companyName = String(body.companyName || "").trim();
  if (!companyName) return NextResponse.json({ error: "Company name is required" }, { status: 400 });

  const profile = await prisma.employerProfile.upsert({
    where: { userId: user.id },
    update: { companyName, industry: body.industry || null, website: body.website || null, description: body.description || null },
    create: { userId: user.id, companyName, industry: body.industry || null, website: body.website || null, description: body.description || null },
  });

  return NextResponse.json(profile);
}
