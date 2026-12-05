import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { userEmail, ...jobData } = body;
    
    // 1. Find the user by the email sent from the frontend
    if (!userEmail) {
      return NextResponse.json({ error: "You must be logged in to post a job" }, { status: 401 });
    }

    const user = await prisma.user.findUnique({
      where: { email: userEmail }
    });

    if (!user) {
      return NextResponse.json({ error: "User not found. Please log in again." }, { status: 401 });
    }

    // 2. Validate job fields
    if (!jobData.title || !jobData.company || !jobData.applyUrl) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 30); 

    // 3. Save the job with the verified user ID
    const newJob = await prisma.job.create({
      data: {
        title: jobData.title,
        company: jobData.company,
        location: jobData.location || "Worldwide",
        description: jobData.description,
        applyUrl: jobData.applyUrl,
        category: jobData.category,
        employmentType: jobData.employmentType,
        workplace: jobData.workplace,
        salary: jobData.salary,
        expiresAt,
        isApproved: false, 
        employerId: user.id, 
      },
    });

    return NextResponse.json({ success: true, jobId: newJob.id }, { status: 201 });
  } catch (error) {
    console.error("Job posting failed:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}