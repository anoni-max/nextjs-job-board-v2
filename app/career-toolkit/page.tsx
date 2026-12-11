import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function ToolkitRedirect() {
  const session = await auth();
  if (!session?.user?.email) redirect("/signin");

  const isAdmin = (session.user as any).isAdmin === true;
  const user = await prisma.user.findUnique({ where: { email: session.user.email }, select: { role: true } });
  if (!user) redirect("/signin");

  if (!isAdmin && user.role !== "SEEKER") redirect("/dashboard");
  redirect("/dashboard?tab=toolkit");
}
