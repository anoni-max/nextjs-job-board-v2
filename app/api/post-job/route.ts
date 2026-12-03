import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    
    // Basic validation
    if (!body.title || !body.company || !body.applyUrl) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 30); // 30 days live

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
        isApproved: false, // <-- Saves as Pending Review!
      },
    });

    // TODO: Run Gemini Duplicate Check here
    // const isDuplicate = await checkDuplicate(newJob.title, newJob.company);

    return NextResponse.json({ success: true, jobId: newJob.id }, { status: 201 });
  } catch (error) {
    console.error("Job posting failed:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}