import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function DashboardRedirect() {
  const session = await auth();
  
  if (!session?.user?.email) {
    redirect("/signin");
  }

  // 🚨 IGNORE THE TOKEN ROLE. QUERY THE DATABASE DIRECTLY.
  const user = await prisma.user.findUnique({
    where: { email: session.user.email },
    select: { role: true }
  });

  if (!user) {
    redirect("/signin");
  }

  // The database role is the absolute truth.
  if (user.role === "EMPLOYER") {
    redirect("/employer-dashboard");
  } else {
    redirect("/seeker-dashboard");
  }
}