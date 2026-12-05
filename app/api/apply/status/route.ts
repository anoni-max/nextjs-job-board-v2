import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    const session = await auth();
    
    // 1. Verify the user is logged in
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized. Please log in." }, { status: 401 });
    }

    const { applicationId, status } = await req.json();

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

    if (application.job.employerId !== session.user.id) {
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