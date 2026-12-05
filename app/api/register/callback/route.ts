import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(req: Request) {
  const session = await auth();
  
  if (!session?.user?.email) {
    return NextResponse.redirect(new URL("/login", req.url));
  }

  const { searchParams } = new URL(req.url);
  const role = searchParams.get("role") || "SEEKER";
  const company = searchParams.get("company") || "";

  try {
    // Update the user's role, even if they already exist
    const user = await prisma.user.update({
      where: { email: session.user.email },
      data: { role },
    });

    // If they are an employer, create/update their company profile
    if (role === "EMPLOYER" && company) {
      await prisma.employerProfile.upsert({
        where: { userId: user.id },
        update: { companyName: company },
        create: { userId: user.id, companyName: company },
      });
    }

    // Send them to the correct dashboard
    const destination = role === "EMPLOYER" ? "/employer-dashboard" : "/seeker-dashboard";
    return NextResponse.redirect(new URL(destination, req.url));

  } catch (error) {
    console.error("Registration callback failed:", error);
    return NextResponse.redirect(new URL("/", req.url));
  }
}