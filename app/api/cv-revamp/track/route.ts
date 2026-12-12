import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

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
    select: {
      id: true,
      reference: true,
      packageName: true,
      priceCents: true,
      currency: true,
      targetRole: true,
      status: true,
      paymentStatus: true,
      createdAt: true,
      deliveredAt: true,
      revisedFileName: true,
      coverLetterFileName: true,
      package: { select: { deliveryHours: true } },
    },
  });

  if (!order) {
    return NextResponse.json({ error: "No order found with those details" }, { status: 404 });
  }

  const { package: _pkg, ...rest } = order;
  return NextResponse.json({
    order: {
      ...rest,
      expectedDelivery: _pkg?.deliveryHours
        ? new Date(new Date(order.createdAt).getTime() + _pkg.deliveryHours * 3600000).toISOString()
        : null,
    },
  });
}
