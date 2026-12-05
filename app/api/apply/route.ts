import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  try {
    const { jobId, coverLetter, userEmail } = await req.json();

    // 1. If no email was passed, reject
    if (!userEmail) {
      return NextResponse.json({ error: "Please log in to apply" }, { status: 401 });
    }

    // 2. Find the user in the database using the email
    const user = await prisma.user.findUnique({
      where: { email: userEmail }
    });

    if (!user) {
      return NextResponse.json({ error: "User not found. Please log in again." }, { status: 401 });
    }

    // 3. Check if already applied
    const existing = await prisma.application.findUnique({
      where: { jobId_userId: { jobId, userId: user.id } },
    });

    if (existing) {
      return NextResponse.json({ error: "You have already applied for this job" }, { status: 400 });
    }

    // 4. Create the application
    const application = await prisma.application.create({
      data: {
        jobId,
        userId: user.id, // <-- Use the verified user ID
        coverLetter,
        status: "New",
      },
    });

    return NextResponse.json(application, { status: 201 });
  } catch (error) {
    console.error("Apply failed:", error);
    return NextResponse.json({ error: "Failed to submit application" }, { status: 500 });
  }
}