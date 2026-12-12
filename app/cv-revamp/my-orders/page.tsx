import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import CvRevampOrdersSection from "@/app/components/CvRevampOrdersSection";

export const dynamic = "force-dynamic";

export default async function Page() {
  const session: any = await auth();
  if (!session?.user?.id) redirect("/signin?callbackUrl=%2Fcv-revamp%2Fmy-orders");

  return (
    <main className="max-w-2xl mx-auto px-4 py-10">
      <h1 className="text-2xl font-bold mb-6">My CV Revamp Orders</h1>
      <CvRevampOrdersSection />
    </main>
  );
}
