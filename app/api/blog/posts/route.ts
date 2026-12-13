import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isAdmin } from "@/lib/adminAuth";
import { slugify, makeExcerpt, readingMinutes } from "@/lib/blog";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  if (!(await isAdmin(req))) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const url = new URL(req.url);
  const status = url.searchParams.get("status") || "";
  const q = url.searchParams.get("q") || "";

  const where: any = {};
  if (status) where.status = status;
  if (q) {
    where.OR = [
      { title: { contains: q, mode: "insensitive" } },
      { slug: { contains: q, mode: "insensitive" } },
    ];
  }

  const posts = await prisma.blogPost.findMany({
    where,
    orderBy: { updatedAt: "desc" },
    select: {
      id: true, title: true, slug: true, status: true,
      category: { select: { name: true, slug: true } },
      tags: { select: { name: true, slug: true } },
      publishedAt: true, scheduledAt: true, createdAt: true, updatedAt: true,
      viewCount: true, author: true, excerpt: true,
    },
    take: 200,
  });
  return NextResponse.json({ posts });
}

export async function POST(req: Request) {
  if (!(await isAdmin(req))) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = await req.json().catch(() => ({}));
  const title = String(body.title || "").trim();
  if (!title) return NextResponse.json({ error: "Title is required" }, { status: 400 });

  const content = String(body.content || "");
  const baseSlug = slugify(body.slug || title);
  let slug = baseSlug;
  let i = 2;
  while (await prisma.blogPost.findUnique({ where: { slug }, select: { id: true } })) {
    slug = `${baseSlug}-${i++}`;
  }

  const tagIds = await connectTags(body.tags || []);

  const post = await prisma.blogPost.create({
    data: {
      title,
      slug,
      excerpt: String(body.excerpt || makeExcerpt(content)),
      content,
      status: body.status && ["Draft", "In Review"].includes(body.status) ? body.status : "Draft",
      categoryId: body.categoryId || null,
      tags: { connect: tagIds },
      author: body.author || "KaziSpot Editorial",
      metaTitle: body.metaTitle || null,
      metaDescription: body.metaDescription || null,
      readingMinutes: readingMinutes(content),
      featuredImageAlt: body.featuredImageAlt || null,
      featuredImageCaption: body.featuredImageCaption || null,
      scheduledAt: body.scheduledAt ? new Date(body.scheduledAt) : null,
    },
  });

  return NextResponse.json({ post }, { status: 201 });
}

async function connectTags(tags: unknown) {
  const arr: string[] = Array.isArray(tags)
    ? tags.map((t) => String(t).trim()).filter(Boolean)
    : [];
  const ids: { id: string }[] = [];
  for (const name of arr.slice(0, 10)) {
    const slug = name.toLowerCase().replace(/[^a-z0-9\s-]/g, "").trim().replace(/\s+/g, "-");
    if (!slug) continue;
    const tag = await prisma.blogTag.upsert({
      where: { slug },
      update: {},
      create: { name, slug },
    });
    ids.push({ id: tag.id });
  }
  return ids;
}
