import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    const session = await auth(); 
    
    console.log("SESSION DATA:", session); // <-- DEBUG LOG

    // 1. Force login
    if (!session?.user?.id) {
      return NextResponse.json({ error: "You must be logged in to post a job" }, { status: 401 });
    }

    const body = await req.json();
    
    if (!body.title || !body.company || !body.applyUrl) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 30); 

    console.log("ATTEMPTING TO SAVE WITH EMPLOYER ID:", session.user.id); // <-- DEBUG LOG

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
        employerId: session.user.id, 
      },
    });

    console.log("SUCCESS! JOB SAVED:", newJob); // <-- DEBUG LOG

    return NextResponse.json({ success: true, jobId: newJob.id }, { status: 201 });
  } catch (error) {
    console.error("❌ JOB POST FAILED:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}