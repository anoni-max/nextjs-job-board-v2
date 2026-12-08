import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}));

    const name = String(body?.name || "").trim();
    const email = String(body?.email || "").trim().toLowerCase();
    const password = String(body?.password || "");
    const role = String(body?.role || "SEEKER").toUpperCase();
    const country = String(body?.country || "").trim();
    const phone = String(body?.phone || "").trim();

    // Employer fields
    const company = String(body?.company || "").trim();
    const website = String(body?.website || "").trim();
    const industry = String(body?.industry || "").trim();
    const description = String(body?.description || "").trim();

    // Seeker fields
    const professionalField = String(body?.professionalField || "").trim();
    const education = String(body?.education || "").trim();
    const preferredLocation = String(body?.preferredLocation || "").trim();

    if (!name) {
      return NextResponse.json({ error: "Full name is required" }, { status: 400 });
    }
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ error: "A valid email is required" }, { status: 400 });
    }
    if (!password || password.length < 6) {
      return NextResponse.json({ error: "Password must be at least 6 characters" }, { status: 400 });
    }
    if (!country) {
      return NextResponse.json({ error: "Country is required" }, { status: 400 });
    }
    if (role !== "SEEKER" && role !== "EMPLOYER") {
      return NextResponse.json({ error: "Role must be Job Seeker or Employer" }, { status: 400 });
    }
    if (role === "EMPLOYER" && !company) {
      return NextResponse.json({ error: "Company name is required for employers" }, { status: 400 });
    }

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return NextResponse.json({ error: "An account with this email already exists" }, { status: 409 });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
      data: {
        name,
        email,
        passwordHash,
        role,
        country: country || null,
        phone: phone || null,
        ...(role === "EMPLOYER"
          ? {
              employerProfile: {
                create: {
                  companyName: company,
                  website: website || null,
                  industry: industry || null,
                  description: description || null,
                },
              },
            }
          : {
              profile: {
                create: {
                  preferredIndustries: professionalField || null,
                  education: education || null,
                  preferredLocations: preferredLocation || null,
                },
              },
            }),
      },
    });

    return NextResponse.json({ ok: true, id: user.id, role: user.role }, { status: 201 });
  } catch (error) {
    console.error("Register failed:", error);
    return NextResponse.json({ error: "Failed to create account" }, { status: 500 });
  }
}
