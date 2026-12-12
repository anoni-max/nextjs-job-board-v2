import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { CUSTOMER_ORDER_SELECT } from "@/lib/cvrevamp";

export const dynamic = "force-dynamic";

export async function GET() {
  const session: any = await auth();
  const userId = session?.user?.id;
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const orders = await prisma.cvRevampOrder.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    select: CUSTOMER_ORDER_SELECT,
  });
  return NextResponse.json({ orders });
}
