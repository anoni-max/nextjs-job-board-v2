import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import OrderForm from "./OrderForm";
import EmployerNotice from "./EmployerNotice";

export const dynamic = "force-dynamic";

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ package?: string }>;
}) {
  const params = await searchParams;
  const session: any = await auth();
  const user = session?.user;

  // Not logged in → send to signin, preserving the chosen package
  if (!user?.email) {
    const q = params.package ? `?package=${encodeURIComponent(params.package)}` : "";
    const dest = `/cv-revamp/order${q}`;
    redirect(`/signin?callbackUrl=${encodeURIComponent(dest)}`);
  }

  // Employers must not silently become seekers — show guidance
  if (user.role === "EMPLOYER" && !user.isAdmin) {
    return <EmployerNotice />;
  }

  return (
    <Suspense fallback={<div className="max-w-2xl mx-auto p-8">Loading…</div>}>
      <OrderForm prefillName={user.name || ""} prefillEmail={user.email || ""} />
    </Suspense>
  );
}
