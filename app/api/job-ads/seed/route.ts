import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

const DEFAULTS = [
  {
    type: "promo",
    placement: "homepage",
    title: "Take Control of Your Job Search",
    description: "Create your free Job Seeker account and make your job search more organised.",
    buttonLabel: "Create Free Job Seeker Account",
    applyUrl: "/register?role=SEEKER",
    icon: "sparkles",
    accent: "blue",
    priority: 20,
    active: true,
    benefits: JSON.stringify([
      { icon: "bookmark", title: "Save Jobs", desc: "Save interesting vacancies and access them later." },
      { icon: "list", title: "Track Applications", desc: "Keep track of applications submitted through KaziSpot." },
      { icon: "file", title: "Manage Your CV", desc: "Upload and manage your CV and professional profile." },
      { icon: "sparkles", title: "Discover Matching Jobs", desc: "Receive job recommendations based on your profile." },
    ]),
  },
  {
    type: "promo",
    placement: "homepage",
    title: "Find the Right Talent for Your Business",
    description: "Create an Employer account and manage your recruitment activities from one place.",
    buttonLabel: "Create Free Employer Account",
    applyUrl: "/register?role=EMPLOYER",
    icon: "briefcase",
    accent: "emerald",
    priority: 10,
    active: true,
    benefits: JSON.stringify([
      { icon: "briefcase", title: "Post Jobs", desc: "Create and manage job vacancies." },
      { icon: "inbox", title: "Receive Applications", desc: "Access applications submitted through KaziSpot." },
      { icon: "users", title: "Review Applicants", desc: "View and organise applicants for your vacancies." },
      { icon: "layout", title: "Employer Dashboard", desc: "Manage vacancies and applications in one place." },
    ]),
  },
];

export async function POST() {
  const session = await auth();
  if (session?.user?.email !== process.env.ADMIN_EMAIL) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const created: string[] = [];
  for (const d of DEFAULTS) {
    const existing = await prisma.jobAd.findFirst({
      where: { type: "promo", title: d.title },
    });
    if (!existing) {
      const ad = await prisma.jobAd.create({ data: d });
      created.push(ad.id);
    }
  }

  return NextResponse.json({ ok: true, created });
}
