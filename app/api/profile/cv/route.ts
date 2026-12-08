import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

const MAX_SIZE = 3 * 1024 * 1024; // 3 MB
const ALLOWED_TYPES = [
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
];

export async function GET() {
  const session = await auth();
  if (!session?.user?.email) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const user = await prisma.user.findUnique({ where: { email: session.user.email } });
  if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 });

  const cv = await prisma.cv.findUnique({ where: { userId: user.id } });
  if (!cv) return NextResponse.json({ cv: null });

  return NextResponse.json({
    cv: {
      fileName: cv.fileName,
      mimeType: cv.mimeType,
      size: cv.size,
      uploadedAt: cv.updatedAt,
      data: cv.data,
    },
  });
}

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.email) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const user = await prisma.user.findUnique({ where: { email: session.user.email } });
  if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 });

  const body = await req.json().catch(() => ({}));
  const fileName = (body.fileName as string) || "cv";
  const mimeType = (body.mimeType as string) || "";
  const data = (body.data as string) || "";

  if (!data) {
    return NextResponse.json({ error: "No file data received" }, { status: 400 });
  }
  if (!ALLOWED_TYPES.includes(mimeType)) {
    return NextResponse.json({ error: "Only PDF or DOC/DOCX files are allowed" }, { status: 400 });
  }

  let buffer: Buffer;
  try {
    buffer = Buffer.from(data, "base64");
  } catch {
    return NextResponse.json({ error: "Invalid file data" }, { status: 400 });
  }

  if (buffer.length > MAX_SIZE) {
    return NextResponse.json({ error: "File too large (max 3 MB)" }, { status: 400 });
  }

  const cv = await prisma.cv.upsert({
    where: { userId: user.id },
    update: { fileName, mimeType, size: buffer.length, data },
    create: { userId: user.id, fileName, mimeType, size: buffer.length, data },
  });

  return NextResponse.json({ ok: true, fileName: cv.fileName, mimeType: cv.mimeType, size: cv.size });
}

export async function DELETE() {
  const session = await auth();
  if (!session?.user?.email) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const user = await prisma.user.findUnique({ where: { email: session.user.email } });
  if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 });

  await prisma.cv.deleteMany({ where: { userId: user.id } });
  return NextResponse.json({ ok: true });
}
