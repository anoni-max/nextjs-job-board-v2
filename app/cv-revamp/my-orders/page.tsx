import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import MyOrders from "./MyOrders";

export default async function Page() {
  const session: any = await auth();
  if (!session?.user?.id) redirect("/signin");
  return <MyOrders />;
}
