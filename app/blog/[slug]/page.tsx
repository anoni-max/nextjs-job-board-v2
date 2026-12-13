import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { markdownToHtml } from "@/lib/markdown";
import BlogViewTracker from "@/app/components/BlogViewTracker";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = await prisma.blogPost.findUnique({
    where: { slug },
    select: { metaTitle: true, metaDescription: true, title: true, status: true },
  });
  if (!post || post.status !== "Published") return {};

  // Note: OG images are omitted because featured images are stored as base64
  // (data URIs), which social scrapers cannot read. OG title/description still work.
  return {
    title: post.metaTitle || post.title,
    description: post.metaDescription || post.title,
    alternates: { canonical: `/blog/${slug}` },
    openGraph: {
      title: post.metaTitle || post.title,
      description: post.metaDescription || post.title,
      type: "article",
      url: `https://www.kazispot.com/blog/${slug}`,
    },
  };
}

function toc(md: string) {
  const items: { id: string; text: string }[] = [];
  for (const line of md.split("\n")) {
    const m = line.match(/^(#{2,3})\s+(.*)$/);
    if (m) items.push({ id: `sec-${items.length}`, text: m[2] });
  }
  return items;
}

function addIds(html: string) {
  let i = 0;
  return html.replace(/<(h2|h3)>/g, (_m, tag) => `<${tag} id="sec-${i++}">`);
}

export default async function ArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = await prisma.blogPost.findUnique({
    where: { slug },
    include: { category: true, tags: true },
  });

  // Drafts, scheduled and archived articles are never public
  if (!post || post.status !== "Published" || !post.publishedAt) notFound();

  const html = markdownToHtml(post.content);
  const headings = toc(post.content);

  const related = await prisma.blogPost.findMany({
    where: {
      status: "Published",
      publishedAt: { not: null },
      id: { not: post.id },
      OR: [
        { categoryId: post.categoryId ?? undefined },
        { tags: { some: { id: { in: post.tags.map((t) => t.id) } } } },
      ],
    },
    select: { id: true, slug: true, title: true, readingMinutes: true },
    take: 3,
    distinct: ["id"],
  });

  const jobs = await prisma.job.findMany({
    where: { isApproved: true, expiresAt: { gte: new Date() } },
    orderBy: { createdAt: "desc" },
    select: { id: true, title: true, company: true, location: true },
    take: 4,
  });

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.title,
    description: post.metaDescription || post.excerpt || "",
    datePublished: post.publishedAt.toISOString(),
    dateModified: post.updatedAt.toISOString(),
    author: { "@type": "Organization", name: post.author || "KaziSpot" },
    publisher: { "@type": "Organization", name: "KaziSpot" },
    mainEntityOfPage: `https://www.kazispot.com/blog/${post.slug}`,
  };

  const shareUrl = `https://www.kazispot.com/blog/${post.slug}`;

  return (
    <main className="max-w-3xl mx-auto px-4 py-10">
      <BlogViewTracker id={post.id} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <p className="text-sm text-emerald-600 font-bold uppercase">{post.category?.name || "General"}</p>
      <h1 className="text-3xl md:text-4xl font-extrabold mt-2">{post.title}</h1>

      <p className="mt-3 text-sm text-gray-500">
        {post.author || "KaziSpot Editorial"} · {post.publishedAt.toLocaleDateString()}
        {post.updatedAt > post.publishedAt ? ` · Updated ${post.updatedAt.toLocaleDateString()}` : ""}
        {" · "}
        {post.readingMinutes || 3} min read
      </p>

      {post.featuredImageData && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={`data:${post.featuredImageMime};base64,${post.featuredImageData}`}
          alt={post.featuredImageAlt || post.title}
          className="mt-6 rounded-2xl w-full"
        />
      )}

      {/* Table of contents */}
      {headings.length > 3 && (
        <nav className="mt-6 rounded-xl border border-gray-200 p-4 text-sm">
          <p className="font-bold mb-2">Table of contents</p>
          <ul className="space-y-1">
            {headings.map((h) => (
              <li key={h.id}>
                <a href={`#${h.id}`} className="text-gray-600 hover:underline">{h.text}</a>
              </li>
            ))}
          </ul>
        </nav>
      )}

      <article
        className="mt-8 [&_h1]:text-3xl [&_h1]:font-extrabold [&_h1]:mt-8 [&_h2]:text-2xl [&_h2]:font-bold [&_h2]:mt-8 [&_h2]:mb-3 [&_h3]:text-xl [&_h3]:font-bold [&_h3]:mt-6 [&_p]:my-3 [&_ul]:list-disc [&_ul]:pl-6 [&_ol]:list-decimal [&_ol]:pl-6 [&_li]:my-1 [&_a]:text-emerald-600 [&_a]:underline [&_blockquote]:border-l-4 [&_blockquote]:border-gray-200 [&_blockquote]:pl-4 [&_blockquote]:italic [&_img]:rounded-xl [&_code]:bg-gray-100 [&_code]:px-1 [&_code]:rounded"
        dangerouslySetInnerHTML={{ __html: addIds(html) }}
      />

      {/* Share */}
      <div className="mt-8 flex items-center gap-2">
        <span className="text-sm text-gray-500">Share:</span>
        <a
          target="_blank"
          rel="noopener"
          href={`https://twitter.com/intent/tweet?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(post.title)}`}
          className="rounded-lg bg-slate-900 px-3 py-1.5 text-white text-xs"
        >
          X
        </a>
        <a
          target="_blank"
          rel="noopener"
          href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shareUrl)}`}
          className="rounded-lg bg-blue-700 px-3 py-1.5 text-white text-xs"
        >
          LinkedIn
        </a>
        <a
          target="_blank"
          rel="noopener"
          href={`https://api.whatsapp.com/send?text=${encodeURIComponent(shareUrl)}`}
          className="rounded-lg bg-green-600 px-3 py-1.5 text-white text-xs"
        >
          WhatsApp
        </a>
      </div>

      {/* Related articles */}
      {related.length > 0 && (
        <section className="mt-12">
          <h2 className="text-xl font-bold mb-4">Related articles</h2>
          <div className="grid md:grid-cols-3 gap-4">
            {related.map((r) => (
              <Link key={r.id} href={`/blog/${r.slug}`} className="rounded-xl border border-gray-200 p-4 hover:border-emerald-400">
                <p className="font-semibold text-sm">{r.title}</p>
                <p className="mt-1 text-xs text-gray-500">{r.readingMinutes || 3} min read</p>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Related jobs */}
      {jobs.length > 0 && (
        <section className="mt-12 rounded-2xl border border-gray-200 p-6">
          <h2 className="text-xl font-bold">Jobs you might like</h2>
          <ul className="mt-4 space-y-3">
            {jobs.map((j) => (
              <li key={j.id}>
                <Link href={`/jobs/${j.id}`} className="font-medium hover:underline">{j.title}</Link>
                <p className="text-sm text-gray-500">{j.company} · {j.location}</p>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* CV Revamp promo */}
      <div className="mt-12 rounded-2xl bg-emerald-50 p-6 text-center">
        <h3 className="font-bold">Want a stronger CV?</h3>
        <p className="text-sm text-gray-600 mt-1">Our team professionally revamps your CV for the jobs you want.</p>
        <Link href="/cv-revamp" className="inline-block mt-3 rounded-lg bg-emerald-600 px-5 py-2.5 text-white font-medium">
          Learn more
        </Link>
      </div>
    </main>
  );
}
