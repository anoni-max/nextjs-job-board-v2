import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isAdmin } from "@/lib/adminAuth";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  if (!(await isAdmin(req))) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = await req.json().catch(() => ({}));
  const action = body.action; // publish | unpublish | schedule | archive | review
  const id = body.id as string;
  const scheduledAt = body.scheduledAt ? new Date(body.scheduledAt) : null;

  if (!id) return NextResponse.json({ error: "id required" }, { status: 400 });
  const post = await prisma.blogPost.findUnique({ where: { id }, select: { id: true, status: true } });
  if (!post) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const data: any = {};
  switch (action) {
    case "publish":
      data.status = "Published";
      data.publishedAt = new Date();
      break;
    case "unpublish":
      data.status = "Draft";
      data.publishedAt = null;
      break;
    case "review":
      data.status = "In Review";
      break;
    case "schedule":
      if (!scheduledAt) return NextResponse.json({ error: "scheduledAt required" }, { status: 400 });
      data.status = "Scheduled";
      data.scheduledAt = scheduledAt;
      break;
    case "archive":
      data.status = "Archived";
      break;
    default:
      return NextResponse.json({ error: "Unknown action" }, { status: 400 });
  }

  const updated = await prisma.blogPost.update({ where: { id }, data });
  return NextResponse.json({ post: updated });
}

// Helper reused by admin overview + cron: flip scheduled posts that are now due.
export async function publishDueScheduled() {
  const due = await prisma.blogPost.updateMany({
    where: { status: "Scheduled", scheduledAt: { lte: new Date() } },
    data: { status: "Published", publishedAt: new Date() },
  });
  return due.count;
}
