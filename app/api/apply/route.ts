import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Please log in to apply" }, { status: 401 });
  }

  try {
    const { jobId, coverLetter } = await req.json();

    // Check if already applied
    const existing = await prisma.application.findUnique({
      where: { jobId_userId: { jobId, userId: session.user.id } },
    });

    if (existing) {
      return NextResponse.json({ error: "You have already applied for this job" }, { status: 400 });
    }

    const application = await prisma.application.create({
      data: {
        jobId,
        userId: session.user.id,
        coverLetter,
        status: "New",
      },
    });

    return NextResponse.json(application, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: "Failed to submit application" }, { status: 500 });
  }
}