import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  // 1. Authenticate from the server session — NEVER trust a client email.
  const session = await auth();
  const userId = session?.user?.id;
  const email = session?.user?.email;

  if (!userId || !email) {
    return NextResponse.json({ error: "You must be signed in to apply" }, { status: 401 });
  }

  // 2. Parse and validate the request body.
  const body = await req.json().catch(() => ({}));
  const jobId = String(body.jobId || "").trim();
  const coverLetter = String(body.coverLetter || "").trim().slice(0, 5000);

  if (!jobId) {
    return NextResponse.json({ error: "Job ID is required" }, { status: 400 });
  }

  // 3. Load the job and make sure it actually exists and is live.
  const job = await prisma.job.findUnique({ where: { id: jobId } });
  if (!job) {
    return NextResponse.json({ error: "Job not found" }, { status: 404 });
  }
  if (!job.isApproved) {
    return NextResponse.json({ error: "This job is no longer available" }, { status: 410 });
  }
  if (job.expiresAt && job.expiresAt < new Date()) {
    return NextResponse.json({ error: "This job has expired" }, { status: 410 });
  }

  // 4. Prevent an employer from applying to their own posting.
  if (job.employerId && job.employerId === userId) {
    return NextResponse.json({ error: "You cannot apply to your own job" }, { status: 403 });
  }

  // 5. Check for an existing application.
  const existing = await prisma.application.findUnique({
    where: { jobId_userId: { jobId, userId } },
  });
  if (existing) {
    return NextResponse.json({ error: "You have already applied to this job" }, { status: 409 });
  }

  // 6. Create the application using the authenticated user id.
  const application = await prisma.application.create({
    data: {
      jobId,
      userId,
      coverLetter: coverLetter || null,
      status: "New",
    },
  });

  return NextResponse.json(
    { success: true, applicationId: application.id, appliedAt: application.createdAt },
    { status: 201 }
  );
}
