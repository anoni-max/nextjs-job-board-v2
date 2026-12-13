import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isAdmin } from "@/lib/adminAuth";
import { slugify, makeExcerpt, readingMinutes } from "@/lib/blog";

export const dynamic = "force-dynamic";

export async function GET(req: Request, context: { params: Promise<{ id: string }> }) {
  if (!(await isAdmin(req))) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await context.params;
  const post = await prisma.blogPost.findUnique({
    where: { id },
    include: {
      category: { select: { id: true, name: true, slug: true } },
      tags: { select: { id: true, name: true, slug: true } },
    },
  });
  if (!post) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ post });
}

export async function PATCH(req: Request, context: { params: Promise<{ id: string }> }) {
  if (!(await isAdmin(req))) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await context.params;
  const body = await req.json().catch(() => ({}));

  const data: any = {};
  if (body.title !== undefined) data.title = body.title;
  if (body.content !== undefined) {
    data.content = body.content;
    data.readingMinutes = readingMinutes(body.content);
    if (!body.excerpt) data.excerpt = makeExcerpt(body.content);
  }
  if (body.excerpt !== undefined) data.excerpt = body.excerpt;
  if (body.metaTitle !== undefined) data.metaTitle = body.metaTitle || null;
  if (body.metaDescription !== undefined) data.metaDescription = body.metaDescription || null;
  if (body.author !== undefined) data.author = body.author || "KaziSpot Editorial";
  if (body.featuredImageAlt !== undefined) data.featuredImageAlt = body.featuredImageAlt || null;
  if (body.featuredImageCaption !== undefined) data.featuredImageCaption = body.featuredImageCaption || null;
  if (body.categoryId !== undefined) data.categoryId = body.categoryId || null;
  if (body.scheduledAt !== undefined) data.scheduledAt = body.scheduledAt ? new Date(body.scheduledAt) : null;
  if (body.slug !== undefined && body.slug) {
    const base = slugify(body.slug);
    if (base && base !== (await prisma.blogPost.findUnique({ where: { id }, select: { slug: true } }))?.slug) {
      data.slug = base;
    }
  }
  if (body.featuredImageData !== undefined) {
    data.featuredImageData = body.featuredImageData || null;
    data.featuredImageMime = body.featuredImageMime || null;
  }

  // Reconnect tags if provided
  let tagConnector = {};
  if (Array.isArray(body.tags)) {
    const tagNames: string[] = body.tags.map((t: any) => String(t).trim()).filter(Boolean).slice(0, 10);
    const tags = [];
    for (const name of tagNames) {
      const slug = name.toLowerCase().replace(/[^a-z0-9\s-]/g, "").trim().replace(/\s+/g, "-");
      if (!slug) continue;
      const tag = await prisma.blogTag.upsert({
        where: { slug },
        update: {},
        create: { name, slug },
      });
      tags.push({ id: tag.id });
    }
    tagConnector = { tags: { set: tags } };
  }

  const post = await prisma.blogPost.update({ where: { id }, data: { ...data, ...tagConnector } });
  return NextResponse.json({ post });
}

export async function DELETE(req: Request, context: { params: Promise<{ id: string }> }) {
  if (!(await isAdmin(req))) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await context.params;
  await prisma.blogPost.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
