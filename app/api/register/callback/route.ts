import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(req: Request) {
  const session = await auth();

  if (!session?.user?.email) {
    return NextResponse.redirect(new URL("/signin", req.url));
  }

  const { searchParams } = new URL(req.url);
  const rawRole = (searchParams.get("role") || "SEEKER").toUpperCase();
  const role = rawRole === "EMPLOYER" ? "EMPLOYER" : "SEEKER";
  const company = searchParams.get("company") || "";

  try {
    // Upsert: create the row on first Google sign-in, update role afterwards.
    const user = await prisma.user.upsert({
      where: { email: session.user.email },
      update: { role },
      create: {
        email: session.user.email,
        name: session.user.name || "",
        image: session.user.image || null,
        emailVerified: new Date(),
        role,
      },
    });

    if (role === "EMPLOYER" && company) {
      await prisma.employerProfile.upsert({
        where: { userId: user.id },
        update: { companyName: company },
        create: { userId: user.id, companyName: company },
      });
    }

    // Single source of truth: /dashboard re-reads role from DB and routes.
    return NextResponse.redirect(new URL("/dashboard", req.url));
  } catch (error) {
    console.error("Registration callback failed:", error);
    return NextResponse.redirect(new URL("/dashboard", req.url));
  }
}
