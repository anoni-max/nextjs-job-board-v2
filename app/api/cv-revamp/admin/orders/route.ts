import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isAdmin } from "@/lib/adminAuth";
import { ADMIN_ORDER_SELECT } from "@/lib/cvrevamp";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  if (!(await isAdmin(req))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const url = new URL(req.url);
  const q = url.searchParams.get("q") || "";
  const status = url.searchParams.get("status") || "";
  const payment = url.searchParams.get("payment") || "";

  const where: any = {};
  if (q) {
    where.OR = [
      { name: { contains: q, mode: "insensitive" } },
      { email: { contains: q, mode: "insensitive" } },
      { reference: { contains: q, mode: "insensitive" } },
    ];
  }
  if (status) where.status = status;
  if (payment) where.paymentStatus = payment;

  const orders = await prisma.cvRevampOrder.findMany({
    where,
    orderBy: { createdAt: "desc" },
    select: ADMIN_ORDER_SELECT,
    take: 200,
  });
  return NextResponse.json({ orders });
}
