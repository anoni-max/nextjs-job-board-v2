import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  try {
    const { applicationId, status, userEmail } = await req.json();

    if (!userEmail) {
      return NextResponse.json({ error: "Unauthorized. Please log in." }, { status: 401 });
    }

    // 1. Find the employer by email
    const user = await prisma.user.findUnique({
      where: { email: userEmail }
    });

    if (!user) {
      return NextResponse.json({ error: "User not found. Please log in again." }, { status: 401 });
    }

    if (!applicationId || !status) {
      return NextResponse.json({ error: "Missing applicationId or status" }, { status: 400 });
    }

    // 2. Verify the application exists and belongs to a job owned by this employer
    const application = await prisma.application.findUnique({
      where: { id: applicationId },
      include: { job: true }
    });

    if (!application) {
      return NextResponse.json({ error: "Application not found" }, { status: 404 });
    }

    if (application.job.employerId !== user.id) {
      return NextResponse.json({ error: "You do not have permission to update this application" }, { status: 403 });
    }

    // 3. Update the status
    const updated = await prisma.application.update({
      where: { id: applicationId },
      data: { status }
    });

    return NextResponse.json(updated);
  } catch (error) {
    console.error("Status update failed:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}