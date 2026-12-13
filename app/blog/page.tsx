import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { stripMarkdown } from "@/lib/blog";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Career Articles & Advice | KaziSpot",
  description: "Practical career advice, CV tips, interview guidance and job market insights from KaziSpot.",
};

function excerptOf(md: string, n = 170) {
  const t = stripMarkdown(md);
  return t.length > n ? t.slice(0, n).trimEnd() + "…" : t;
}

export default async function BlogPage() {
  const [posts, categories] = await Promise.all([
    prisma.blogPost.findMany({
      where: { status: "Published", publishedAt: { not: null } },
      orderBy: { publishedAt: "desc" },
      include: { category: true, tags: true },
      take: 12,
    }),
    prisma.blogCategory.findMany({
      where: { active: true },
      orderBy: { sortOrder: "asc" },
    }),
  ]);

  const [featured, ...rest] = posts;

  return (
    <main className="max-w-6xl mx-auto px-4 py-10">
      <section className="text-center mb-10">
        <h1 className="text-3xl md:text-4xl font-extrabold">Career Articles &amp; Advice</h1>
        <p className="mt-3 text-gray-600 max-w-2xl mx-auto">
          Practical guidance on CV writing, interviews, remote work, career growth and the job market.
        </p>
      </section>

      {/* Featured */}
      {featured && (
        <Link href={`/blog/${featured.slug}`} className="block mb-12">
          <article className="rounded-2xl border border-gray-200 overflow-hidden md:grid md:grid-cols-2">
            <div className="h-56 md:h-auto bg-slate-100">
              {featured.featuredImageData ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={`data:${featured.featuredImageMime};base64,${featured.featuredImageData}`}
                  alt={featured.featuredImageAlt || featured.title}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-emerald-100 to-teal-200" />
              )}
            </div>
            <div className="p-6 md:p-8">
              <span className="text-xs font-bold uppercase tracking-wide text-emerald-600">Featured</span>
              <h2 className="text-2xl font-bold mt-2">{featured.title}</h2>
              <p className="mt-2 text-gray-600">{featured.excerpt || excerptOf(featured.content)}</p>
              <p className="mt-4 text-sm text-gray-500">
                {featured.category?.name || "General"} · {featured.readingMinutes || 3} min read
              </p>
            </div>
          </article>
        </Link>
      )}

      {/* Categories */}
      <section className="mb-10">
        <h2 className="text-lg font-bold mb-4">Browse by category</h2>
        <div className="flex flex-wrap gap-2">
          {categories.map((c) => (
            <Link
              key={c.id}
              href={`/blog?category=${c.slug}`}
              className="rounded-full border border-gray-200 px-4 py-1.5 text-sm hover:border-emerald-400"
            >
              {c.name}
            </Link>
          ))}
        </div>
      </section>

      {/* Grid */}
      <section className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {rest.map((p) => (
          <Link
            key={p.id}
            href={`/blog/${p.slug}`}
            className="group rounded-xl border border-gray-200 overflow-hidden hover:shadow-md transition"
          >
            <div className="h-40 bg-slate-100">
              {p.featuredImageData ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={`data:${p.featuredImageMime};base64,${p.featuredImageData}`}
                  alt={p.featuredImageAlt || p.title}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-slate-100 to-slate-200" />
              )}
            </div>
            <div className="p-4">
              <p className="text-xs font-bold uppercase text-emerald-600">{p.category?.name || "General"}</p>
              <h3 className="font-semibold mt-1 group-hover:underline">{p.title}</h3>
              <p className="mt-1 text-sm text-gray-500 line-clamp-2">{p.excerpt || excerptOf(p.content)}</p>
              <p className="mt-3 text-xs text-gray-400">
                {p.publishedAt?.toLocaleDateString()} · {p.readingMinutes || 3} min read
              </p>
            </div>
          </Link>
        ))}
        {rest.length === 0 && !featured && (
          <p className="text-gray-500">Articles are on the way — check back soon.</p>
        )}
      </section>

      {/* CV Revamp promo */}
      <section className="mt-12 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 p-8 text-white text-center">
        <h2 className="text-2xl font-extrabold">Give Your CV the Professional Touch</h2>
        <p className="mt-2">Make your experience stand out with professional CV improvement from KaziSpot.</p>
        <Link
          href="/cv-revamp"
          className="inline-block mt-4 rounded-lg bg-white px-6 py-3 font-semibold text-emerald-700"
        >
          Revamp My CV
        </Link>
      </section>

      <form action="/api/blog/subscribe-form" method="post" className="mt-12 text-center">
        <h3 className="text-lg font-bold">Get career advice in your inbox</h3>
        <div className="mt-3 flex max-w-md mx-auto gap-2">
          <input
            type="email"
            name="email"
            required
            placeholder="you@example.com"
            className="flex-1 rounded-lg border border-gray-300 px-4 py-2.5"
          />
          <button className="rounded-lg bg-gray-900 px-5 py-2.5 text-white font-medium">Subscribe</button>
        </div>
      </form>
    </main>
  );
}
