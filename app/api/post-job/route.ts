import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    const session = await auth(); 
    const body = await req.json();
    
    if (!body.title || !body.company || !body.applyUrl) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    // If user is logged in, get their ID
    const employerId = session?.user?.id || null;

    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 30); 

    const newJob = await prisma.job.create({
      data: {
        title: body.title,
        company: body.company,
        location: body.location || "Worldwide",
        description: body.description,
        applyUrl: body.applyUrl,
        category: body.category,
        employmentType: body.employmentType,
        workplace: body.workplace,
        salary: body.salary,
        expiresAt,
        isApproved: false, 
        employerId: employerId, // <-- Links the job to the employer
      },
    });

    return NextResponse.json({ success: true, jobId: newJob.id }, { status: 201 });
  } catch (error) {
    console.error("Job posting failed:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}