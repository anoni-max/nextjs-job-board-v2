"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

export default function TagsAdmin() {
  const [tags, setTags] = useState<any[]>([]);

  async function load() {
    const r = await fetch("/api/blog/tags");
    setTags((await r.json()).tags);
  }
  useEffect(() => { load(); }, []);

  async function add() {
    const name = prompt("New tag name:");
    if (!name) return;
    await fetch("/api/blog/tags", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name }) });
    load();
  }

  async function remove(t: any) {
    if (!confirm(`Delete tag "${t.name}"? It will be removed from all articles.`)) return;
    await fetch(`/api/blog/tags/${t.id}`, { method: "DELETE" });
    load();
  }

  return (
    <main className="max-w-3xl mx-auto px-4 py-8">
      <Link href="/admin/blog" className="text-sm text-gray-500 hover:underline">← Blog</Link>
      <h1 className="text-2xl font-bold mt-2 mb-6">Blog Tags</h1>
      <button onClick={add} className="mb-4 rounded-lg bg-gray-900 px-4 py-2.5 text-white text-sm font-medium">+ Add tag</button>
      <div className="space-y-2">
        {tags.map((t) => (
          <div key={t.id} className="flex items-center justify-between rounded-xl border border-gray-200 p-3">
            <div>
              <p className="font-medium">{t.name}</p>
              <p className="text-xs text-gray-500">/{t.slug} · {t._count?.posts ?? 0} article(s)</p>
            </div>
            <button onClick={() => remove(t)} className="rounded-lg bg-red-50 text-red-600 px-3 py-2 text-sm">Delete</button>
          </div>
        ))}
      </div>
    </main>
  );
}
