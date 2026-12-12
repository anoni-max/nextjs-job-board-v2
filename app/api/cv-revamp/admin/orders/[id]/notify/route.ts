import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isAdmin } from "@/lib/adminAuth";
import { sendMail } from "@/lib/mail";

const SUBJECTS: Record<string, string> = {
  paymentInstructions: "Your KaziSpot CV Revamp order — payment instructions",
  paymentConfirmed: "Payment confirmed — your CV revamp is underway",
  started: "We've started working on your CV",
  delivered: "Your revised CV is ready to download",
  infoRequest: "We need a bit more information about your CV revamp",
};

export async function POST(req: Request, context: { params: Promise<{ id: string }> }) {
  if (!(await isAdmin(req))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await context.params;
  const body = await req.json().catch(() => ({}));
  const type = String(body.type || "");
  if (!SUBJECTS[type]) {
    return NextResponse.json({ error: "Unknown notification type" }, { status: 400 });
  }

  const order = await prisma.cvRevampOrder.findUnique({ where: { id } });
  if (!order) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const setting = await prisma.setting.findUnique({ where: { key: "cvrevamp_payment_instructions" } });
  const text = buildText(type, order, setting?.value || "");
  const result = await sendMail({ to: order.email, subject: SUBJECTS[type], text });

  await prisma.cvRevampEvent.create({
    data: {
      orderId: order.id,
      type: "Email Sent",
      note: SUBJECTS[type] + (result.sent ? "" : " (email not configured — logged only)"),
      actor: "admin",
    },
  });
  return NextResponse.json(result);
}

function buildText(type: string, order: any, instructions: string): string {
  const ref = order.reference;
  switch (type) {
    case "paymentInstructions":
      return `Hello ${order.name},\n\nThank you for your KaziSpot CV Revamp order (${ref}).\n\n${instructions || "Our team will contact you with payment details shortly."}\n\nTrack your order at kazispot.com/cv-revamp/track using reference ${ref}.`;
    case "paymentConfirmed":
      return `Hello ${order.name},\n\nWe've confirmed your payment for order ${ref}. Our team will now begin improving your CV.`;
    case "started":
      return `Hello ${order.name},\n\nWe've started working on your CV (${ref}). We'll notify you when it's ready.`;
    case "delivered":
      return `Hello ${order.name},\n\nYour revised CV for order ${ref} is ready! Download it at kazispot.com/cv-revamp/track using reference ${ref}.`;
    case "infoRequest":
      return `Hello ${order.name},\n\nWe need a little more information to complete your CV revamp (${ref}). We'll be in touch.`;
    default:
      return "";
  }
}
