import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

async function ownsJob(email: string, jobId: string) {
  const user = await prisma.user.findUnique({ where: { email }, include: { employerProfile: true } });
  if (!user) return null;
  const job = await prisma.job.findUnique({ where: { id: jobId } });
  if (!job) return null;
  const companyName = user.employerProfile?.companyName || user.name || "";
  const owns = job.employerId === user.id || (companyName && job.company === companyName);
  return owns ? { user, job } : null;
}

export async function PATCH(req: Request) {
  const session = await auth();
  if (!session?.user?.email) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = await req.json().catch(() => ({}));
  const { id, action } = body;
  if (!id) return NextResponse.json({ error: "id required" }, { status: 400 });

  const owner = await ownsJob(session.user.email, id);
  if (!owner) return NextResponse.json({ error: "Not found or not authorized" }, { status: 403 });

  if (action === "close") {
    await prisma.job.update({ where: { id }, data: { expiresAt: new Date() } });
    return NextResponse.json({ ok: true });
  }
  return NextResponse.json({ error: "Unknown action" }, { status: 400 });
}

export async function DELETE(req: Request) {
  const session = await auth();
  if (!session?.user?.email) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = await req.json().catch(() => ({}));
  const { id } = body;
  if (!id) return NextResponse.json({ error: "id required" }, { status: 400 });

  const owner = await ownsJob(session.user.email, id);
  if (!owner) return NextResponse.json({ error: "Not found or not authorized" }, { status: 403 });

  await prisma.job.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
