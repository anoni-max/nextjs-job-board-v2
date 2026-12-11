import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.email) {
    return NextResponse.json({ error: "You must be logged in to post a job" }, { status: 401 });
  }

  const user = await prisma.user.findUnique({ where: { email: session.user.email } });
  if (!user) return NextResponse.json({ error: "User not found" }, { status: 401 });

  const isAdmin = session.user.email === process.env.ADMIN_EMAIL;
  if (!isAdmin && user.role !== "EMPLOYER") {
    return NextResponse.json({ error: "Only employers can post jobs" }, { status: 403 });
  }

  const body = await req.json().catch(() => ({}));
  if (!body.title || !body.company || !body.applyUrl) {
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
  }

  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + 30);

  const newJob = await prisma.job.create({
    data: {
      title: body.title,
      company: body.company,
      location: body.location || "Worldwide",
      description: body.description || "",
      applyUrl: body.applyUrl,
      category: body.category || null,
      employmentType: body.employmentType || null,
      workplace: body.workplace || null,
      salary: body.salary || null,
      expiresAt,
      isApproved: false,
      employerId: user.id,
    },
  });

  return NextResponse.json({ success: true, jobId: newJob.id }, { status: 201 });
}
