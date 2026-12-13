"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { BLOG_STATUSES } from "@/lib/blog";

type Post = {
  id: string; title: string; slug: string; status: string;
  category?: { name: string; slug: string } | null;
  tags?: { name: string }[];
  publishedAt?: string | null; scheduledAt?: string | null; updatedAt: string;
  viewCount: number; excerpt?: string | null; author?: string;
};

export default function AdminBlog() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [status, setStatus] = useState("");
  const [q, setQ] = useState("");

  async function load() {
    const p = new URLSearchParams();
    if (status) p.set("status", status);
    if (q) p.set("q", q);
    const r = await fetch(`/api/blog/posts?${p.toString()}`);
    if (r.ok) setPosts((await r.json()).posts);
  }

  useEffect(() => { load(); }, []);

  const counts = {
    total: posts.length, // filtered list; overview stats computed below
    published: posts.filter((x) => x.status === "Published").length,
    draft: posts.filter((x) => x.status === "Draft").length,
    scheduled: posts.filter((x) => x.status === "Scheduled").length,
  };

  return (
    <main className="max-w-6xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Blog</h1>
        <div className="flex gap-2">
          <Link href="/admin/blog/categories" className="rounded-lg bg-gray-100 px-3 py-2 text-sm font-medium">Categories</Link>
          <Link href="/admin/blog/tags" className="rounded-lg bg-gray-100 px-3 py-2 text-sm font-medium">Tags</Link>
          <Link href="/admin/blog/new" className="rounded-lg bg-blue-600 px-4 py-2 text-white text-sm font-medium">+ New Article</Link>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
        {[
          ["Total", counts.total],
          ["Published", counts.published],
          ["Drafts", counts.draft],
          ["Scheduled", counts.scheduled],
        ].map(([label, n]) => (
          <div key={label as string} className="rounded-xl border border-gray-200 p-4">
            <p className="text-2xl font-bold">{n}</p>
            <p className="text-sm text-gray-500">{label}</p>
          </div>
        ))}
      </div>

      <div className="flex gap-2 mb-4">
        <input className="rounded-lg border border-gray-300 px-3 py-2 text-sm flex-1" placeholder="Search title or slug"
          value={q} onChange={(e) => setQ(e.target.value)} />
        <select className="rounded-lg border border-gray-300 px-3 py-2 text-sm" value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">All statuses</option>
          {BLOG_STATUSES.map((s) => <option key={s}>{s}</option>)}
        </select>
        <button onClick={load} className="rounded-lg bg-gray-900 px-4 py-2 text-white text-sm font-medium">Filter</button>
      </div>

      <div className="space-y-2">
        {posts.map((p) => (
          <Link key={p.id} href={`/admin/blog/${p.id}`}
            className="flex items-center justify-between rounded-xl border border-gray-200 p-4 hover:border-blue-400">
            <div className="min-w-0">
              <p className="font-semibold truncate">{p.title}</p>
              <p className="text-sm text-gray-500 truncate">
                /blog/{p.slug} · {p.category?.name || "Uncategorised"} · {p.viewCount} views
              </p>
            </div>
            <span className={`shrink-0 ml-3 rounded-full px-2.5 py-1 text-xs font-medium ${
              p.status === "Published" ? "bg-emerald-100 text-emerald-700"
              : p.status === "Scheduled" ? "bg-blue-100 text-blue-700"
              : p.status === "Archived" ? "bg-gray-200 text-gray-600"
              : "bg-amber-100 text-amber-700"
            }`}>
              {p.status}
            </span>
          </Link>
        ))}
        {posts.length === 0 && <p className="text-gray-500 text-sm">No articles yet.</p>}
      </div>
    </main>
  );
}
