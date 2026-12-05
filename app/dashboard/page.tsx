import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";

export default async function DashboardRedirect() {
  const session = await auth();
  
  // If not logged in, send to register/login
  if (!session?.user?.email) {
    redirect("/login");
  }

  // Get the user's role from the database
  const user = await prisma.user.findUnique({
    where: { email: session.user.email },
  });

  // Redirect based on role
  if (user?.role === "EMPLOYER") {
    redirect("/employer-dashboard");
  } else {
    redirect("/seeker-dashboard");
  }
}