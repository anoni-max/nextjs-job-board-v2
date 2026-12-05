import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";

export default async function DashboardRedirect() {
  const session = await auth();
  
  // 1. If not logged in, send to login
  if (!session?.user?.email) {
    redirect("/signin");
  }

  // 2. Fetch the user directly from the database to get the most accurate role
  const user = await prisma.user.findUnique({
    where: { email: session.user.email },
    select: { role: true }
  });

  if (!user) {
    redirect("/signin");
  }

  // 3. Redirect based on the database role
  if (user.role === "EMPLOYER") {
    redirect("/employer-dashboard");
  } else {
    redirect("/seeker-dashboard");
  }
}