import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function DashboardRedirect() {
  const session = await auth();
  
  if (!session?.user?.email) {
    redirect("/signin");
  }

  // Check the role from the session first (which we just fixed)
  const role = (session.user as any).role;

  if (role === "EMPLOYER") {
    redirect("/employer-dashboard");
  } 
  
  if (role === "SEEKER") {
    redirect("/seeker-dashboard");
  }

  // Fallback: If session role is missing, check the database
  const user = await prisma.user.findUnique({
    where: { email: session.user.email },
    select: { role: true }
  });

  if (user?.role === "EMPLOYER") {
    redirect("/employer-dashboard");
  } else {
    redirect("/seeker-dashboard");
  }
}