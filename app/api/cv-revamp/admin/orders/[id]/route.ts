import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import {
  isAdminRequest, CV_STATUSES, PAYMENT_STATUSES,
  ADMIN_ORDER_DETAIL_SELECT, ADMIN_ORDER_SELECT,
} from "@/lib/cvrevamp";
import { sendMail } from "@/lib/mail";

export const dynamic = "force-dynamic";

export async function GET(req: Request, context: { params: Promise<{ id: string }> }) {
  if (!isAdminRequest(req)) {
    // also allow a NextAuth admin session
    const session: any = await auth().catch(() => null);
    if (!session?.user?.isAdmin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await context.params;
  const order = await prisma.cvRevampOrder.findUnique({
    where: { id },
    select: ADMIN_ORDER_DETAIL_SELECT,
  });
  if (!order) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ order });
}

export async function PATCH(req: Request, context: { params: Promise<{ id: string }> }) {
  if (!isAdminRequest(req)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await context.params;
  const body = await req.json().catch(() => ({}));

  const order = await prisma.cvRevampOrder.findUnique({ where: { id } });
  if (!order) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const data: any = {};
  const events: any[] = [];
  let emailToSend: { subject: string; text: string } | null = null;

  if (body.status && body.status !== order.status) {
    if (!CV_STATUSES.includes(body.status)) return NextResponse.json({ error: "Invalid status" }, { status: 400 });
    data.status = body.status;
    if (body.status === "Cancelled") data.cancelledAt = order.cancelledAt ?? new Date();
    if (body.status === "Delivered") {
      data.deliveredAt = order.deliveredAt ?? new Date();
      emailToSend = {
        subject: "Your revised CV is ready to download",
        text: `Hello ${order.name},\n\nYour revised CV for order ${order.reference} is ready!\nDownload it at kazispot.com/cv-revamp/track using reference ${order.reference}.`,
      };
    }
    events.push({ type: "Status Changed", note: `${order.status} → ${body.status}`, actor: "admin" });
  }

  if (body.paymentStatus && body.paymentStatus !== order.paymentStatus) {
    if (!PAYMENT_STATUSES.includes(body.paymentStatus)) return NextResponse.json({ error: "Invalid payment status" }, { status: 400 });
    data.paymentStatus = body.paymentStatus;
    if (body.paymentStatus === "Paid" && order.paymentStatus !== "Paid") {
      // duplicate-payment guard: only set paidAt once
      data.paidAt = new Date();
      data.paidBy = "admin";
      events.push({ type: "Payment Confirmed", note: "Payment marked as paid", actor: "admin" });
      emailToSend = {
        subject: "Payment confirmed — your CV revamp is underway",
        text: `Hello ${order.name},\n\nWe've confirmed your payment for order ${order.reference}. Our team will now begin improving your CV.`,
      };
    }
  }

  if (typeof body.internalNotes === "string" && body.internalNotes !== order.internalNotes) {
    data.internalNotes = body.internalNotes;
    events.push({ type: "Note Added", note: body.internalNotes, actor: "admin" });
  }
  if (typeof body.assignedTo === "string") data.assignedTo = body.assignedTo || null;
  if (typeof body.paymentReference === "string") data.paymentReference = body.paymentReference || null;

  const updated = await prisma.cvRevampOrder.update({
    where: { id },
    data: { ...data, ...(events.length ? { events: { create: events } } : {}) },
    select: ADMIN_ORDER_DETAIL_SELECT,
  });

  if (emailToSend) {
    await sendMail({ to: order.email, ...emailToSend }).catch(() => {});
  }

  return NextResponse.json({ order: updated });
}
