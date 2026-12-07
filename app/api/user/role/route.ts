import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.email) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  let role: string;
  let company = "";
  try {
    const body = await req.json();
    role = String(body?.role || "").toUpperCase();
    company = String(body?.company || "").trim();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  if (role !== "SEEKER" && role !== "EMPLOYER") {
    return NextResponse.json({ error: "Role must be SEEKER or EMPLOYER" }, { status: 400 });
  }

  try {
    const user = await prisma.user.update({
      where: { email: session.user.email },
      data: { role },
    });

    if (role === "EMPLOYER" && company) {
      await prisma.employerProfile.upsert({
        where: { userId: user.id },
        update: { companyName: company },
        create: { userId: user.id, companyName: company },
      });
    }

    return NextResponse.json({ ok: true, role });
  } catch (error) {
    console.error("Role update failed:", error);
    return NextResponse.json({ error: "Failed to update role" }, { status: 500 });
  }
}
