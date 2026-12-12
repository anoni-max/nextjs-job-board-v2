import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isAdmin } from "@/lib/adminAuth";
import { ALLOWED_CV_TYPES, CV_MAX_SIZE } from "@/lib/cvrevamp";

export const dynamic = "force-dynamic";

export async function POST(req: Request, context: { params: Promise<{ id: string }> }) {
  if (!(await isAdmin(req))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await context.params;
  const body = await req.json().catch(() => ({}));
  const kind = body.kind; // "revised" | "coverLetter"
  const fileName = String(body.fileName || "").trim();
  const mimeType = String(body.mimeType || "").trim();
  const data = String(body.data || "");

  if ((kind !== "revised" && kind !== "coverLetter") || !fileName || !data || !mimeType) {
    return NextResponse.json({ error: "kind, fileName, mimeType and data required" }, { status: 400 });
  }
  if (!ALLOWED_CV_TYPES.includes(mimeType)) {
    return NextResponse.json({ error: "Only PDF or DOC/DOCX files are allowed" }, { status: 400 });
  }
  let size: number;
  try {
    size = Buffer.from(data, "base64").length;
  } catch {
    return NextResponse.json({ error: "Invalid file data" }, { status: 400 });
  }
  if (size > CV_MAX_SIZE) {
    return NextResponse.json({ error: "File too large (max 5 MB)" }, { status: 400 });
  }

  const order = await prisma.cvRevampOrder.findUnique({ where: { id } });
  if (!order) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const eventType = kind === "revised" ? "Revised CV Uploaded" : "Cover Letter Uploaded";
  const updateData: any = {};
  if (kind === "revised") {
    updateData.revisedFileName = fileName;
    updateData.revisedMimeType = mimeType;
    updateData.revisedSize = size;
    updateData.revisedData = data;
    if (!["Completed", "Delivered"].includes(order.status)) updateData.status = "Completed";
  } else {
    updateData.coverLetterFileName = fileName;
    updateData.coverLetterMimeType = mimeType;
    updateData.coverLetterSize = size;
    updateData.coverLetterData = data;
  }

  await prisma.cvRevampOrder.update({
    where: { id },
    data: { ...updateData, events: { create: { type: eventType, note: fileName, actor: "admin" } } },
  });

  return NextResponse.json({ ok: true, eventType });
}
