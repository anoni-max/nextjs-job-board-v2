import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { isAdmin } from "@/lib/adminAuth";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const reference = String(body.reference || "").trim().toUpperCase();
  const email = String(body.email || "").trim().toLowerCase();
  const file = String(body.file || "revised");

  const order = await prisma.cvRevampOrder.findUnique({ where: { reference } });
  if (!order) return NextResponse.json({ error: "Order not found" }, { status: 404 });

  let session: any = null;
  try {
    session = await auth();
  } catch {}
  const userId = session?.user?.id || null;

  const admin = await isAdmin(req);
  const isOwner = !!userId && order.userId === userId;
  const isGuestOwner = order.userId === null && email === order.email;

  if (!admin && !isOwner && !isGuestOwner) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
  }

  let fileName: string | null = null;
  let mimeType: string | null = null;
  let data: string | null = null;

  if (file === "cv") {
    fileName = order.cvFileName;
    mimeType = order.cvMimeType;
    data = order.cvData;
  } else if (file === "revised") {
    fileName = order.revisedFileName;
    mimeType = order.revisedMimeType;
    data = order.revisedData;
  } else if (file === "coverLetter") {
    fileName = order.coverLetterFileName;
    mimeType = order.coverLetterMimeType;
    data = order.coverLetterData;
  } else {
    return NextResponse.json({ error: "Unknown file" }, { status: 400 });
  }

  if (!data) return NextResponse.json({ error: "File not ready yet" }, { status: 404 });

  return new Response(Buffer.from(data, "base64"), {
    headers: {
      "Content-Type": mimeType || "application/pdf",
      "Content-Disposition": `attachment; filename="${encodeURIComponent(fileName || "file")}"`,
      "Cache-Control": "no-store",
    },
  });
}
