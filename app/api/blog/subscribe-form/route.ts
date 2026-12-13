import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  const body = await req.formData().catch(() => null);
  const email = body?.get("email")?.toString().trim().toLowerCase() || "";
  const valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  if (valid) {
    await prisma.newsletterSubscriber.upsert({ where: { email }, update: {}, create: { email } });
    return NextResponse.redirect(new URL("/blog?subscribed=ok", req.url), 303);
  }
  return NextResponse.redirect(new URL("/blog?subscribed=invalid", req.url), 303);
}
