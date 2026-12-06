import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  
  // Protect the admin route
  const isAdminEmail = session?.user?.email === process.env.ADMIN_EMAIL;
  const adminTokenValid = false; // You can add your cookie check here if needed

  if (!isAdminEmail && !adminTokenValid) {
    redirect("/signin");
  }

  return <>{children}</>;
}