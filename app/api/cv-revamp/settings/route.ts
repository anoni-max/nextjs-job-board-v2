import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isAdmin } from "@/lib/adminAuth";

export const dynamic = "force-dynamic";
const KEY = "cvrevamp_payment_instructions";

export async function GET() {
  const s = await prisma.setting.findUnique({ where: { key: KEY } });
  return NextResponse.json({ paymentInstructions: s?.value || "" });
}

export async function PATCH(req: Request) {
  if (!(await isAdmin(req))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const body = await req.json().catch(() => ({}));
  const s = await prisma.setting.upsert({
    where: { key: KEY },
    update: { value: String(body.paymentInstructions || "") },
    create: { key: KEY, value: String(body.paymentInstructions || "") },
  });
  return NextResponse.json({ paymentInstructions: s.value });
}
