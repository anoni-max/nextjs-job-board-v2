import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function PostJobRedirect() {
  const session = await auth();
  if (!session?.user?.email) redirect("/register?role=EMPLOYER");

  const isAdmin = (session.user as any).isAdmin === true;
  if (isAdmin) redirect("/dashboard?tab=postjob");

  const user = await prisma.user.findUnique({ where: { email: session.user.email }, select: { role: true } });
  if (!user) redirect("/signin");
  if (user.role === "EMPLOYER") redirect("/dashboard?tab=postjob");
  redirect("/dashboard"); // seeker → their dashboard (switch option available)
}
