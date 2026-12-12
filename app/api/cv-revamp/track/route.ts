import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { CUSTOMER_ORDER_SELECT } from "@/lib/cvrevamp";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const email = String(body.email || "").trim().toLowerCase();
  const reference = String(body.reference || "").trim().toUpperCase();
  if (!email || !reference) {
    return NextResponse.json({ error: "Email and reference are required" }, { status: 400 });
  }
  const order = await prisma.cvRevampOrder.findFirst({
    where: { email, reference },
    select: CUSTOMER_ORDER_SELECT,
  });
  if (!order) return NextResponse.json({ error: "No order found with those details" }, { status: 404 });
  return NextResponse.json({ order });
}
