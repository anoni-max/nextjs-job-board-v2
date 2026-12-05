import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";

// 🚨 THIS IS THE CRITICAL FIX
export const dynamic = "force-dynamic";

export default async function DashboardRedirect() {
  const session = await auth();
  
  if (!session?.user?.email) {
    redirect("/signin");
  }

  // Fetch the most up-to-date role from Supabase
  const user = await prisma.user.findUnique({
    where: { email: session.user.email },
    select: { role: true }
  });

  if (!user) {
    redirect("/signin");
  }

  if (user.role === "EMPLOYER") {
    redirect("/employer-dashboard");
  } else {
    redirect("/seeker-dashboard");
  }
}