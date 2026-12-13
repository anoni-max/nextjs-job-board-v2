"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

export default function CategoriesAdmin() {
  const [cats, setCats] = useState<any[]>([]);
  const [msg, setMsg] = useState("");

  async function load() {
    const r = await fetch("/api/blog/categories");
    setCats((await r.json()).categories);
  }
  useEffect(() => { load(); }, []);

  const edit = (i: number, k: string, v: any) => {
    const next = [...cats]; next[i] = { ...next[i], [k]: v }; setCats(next);
  };

  async function save(c: any) {
    const url = c.id ? `/api/blog/categories/${c.id}` : "/api/blog/categories";
    const res = await fetch(url, { method: c.id ? "PATCH" : "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(c) });
    const j = await res.json();
    if (!res.ok) { alert(j.error || "Save failed"); return; }
    setMsg("Saved ✓"); setTimeout(() => setMsg(""), 1500); load();
  }

  async function remove(c: any) {
    if (!c.id) { setCats(cats.filter((x) => x !== c)); return; }
    if (!confirm(`Delete "${c.name}"?`)) return;
    const res = await fetch(`/api/blog/categories/${c.id}`, { method: "DELETE" });
    if (!res.ok) { const j = await res.json(); alert(j.error || "Delete failed"); return; }
    load();
  }

  return (
    <main className="max-w-3xl mx-auto px-4 py-8">
      <Link href="/admin/blog" className="text-sm text-gray-500 hover:underline">← Blog</Link>
      <h1 className="text-2xl font-bold mt-2 mb-6">Blog Categories</h1>
      {msg && <p className="mb-3 text-emerald-600 text-sm">{msg}</p>}
      <div className="space-y-3">
        {cats.map((c, i) => (
          <div key={c.id} className="flex flex-wrap items-center gap-2 rounded-xl border border-gray-200 p-3">
            <input className="flex-1 min-w-[150px] rounded-lg border border-gray-300 px-3 py-2 text-sm" value={c.name} onChange={(e) => edit(i, "name", e.target.value)} />
            <input className="w-40 rounded-lg border border-gray-300 px-3 py-2 text-sm" value={c.slug} onChange={(e) => edit(i, "slug", e.target.value)} />
            <label className="flex items-center gap-1 text-sm"><input type="checkbox" checked={c.active} onChange={(e) => edit(i, "active", e.target.checked)} /> Active</label>
            <button onClick={() => save(c)} className="rounded-lg bg-emerald-600 px-3 py-2 text-white text-sm">Save</button>
            <button onClick={() => remove(c)} className="rounded-lg bg-red-50 text-red-600 px-3 py-2 text-sm">Delete</button>
          </div>
        ))}
      </div>
      <button className="mt-4 rounded-lg bg-gray-900 px-4 py-2.5 text-white text-sm font-medium"
        onClick={() => setCats([...cats, { name: "", slug: "", active: true }])}>Add category</button>
    </main>
  );
}
