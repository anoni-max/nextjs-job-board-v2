import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";

export default async function DashboardRedirect() {
  const session = await auth();
  
  // If session fails, kick to login
  if (!session?.user?.email) {
    redirect("/signin");
  }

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