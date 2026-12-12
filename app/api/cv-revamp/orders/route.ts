import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  const session: any = await auth();
  const userId = session?.user?.id;
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const rows = await prisma.cvRevampOrder.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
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

  const orders = rows.map((o) => ({
    ...o,
    package: undefined,
    expectedDelivery:
      o.package?.deliveryHours
        ? new Date(new Date(o.createdAt).getTime() + o.package.deliveryHours * 3600000).toISOString()
        : null,
  }));

  return NextResponse.json({ orders });
}
