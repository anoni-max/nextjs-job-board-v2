"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

export default function PackagesAdmin() {
  const [packages, setPackages] = useState<any[]>([]);

  async function load() {
    const r = await fetch("/api/cv-revamp/packages?all=1");
    const j = await r.json();
    setPackages(j.packages || []);
  }

  useEffect(() => { load(); }, []);

  async function save(p: any) {
    const url = p.id ? `/api/cv-revamp/packages/${p.id}` : "/api/cv-revamp/packages";
    await fetch(url, {
      method: p.id ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(p),
    });
    load();
  }

  async function remove(id: string) {
    if (!confirm("Delete this package?")) return;
    await fetch(`/api/cv-revamp/packages/${id}`, { method: "DELETE" });
    load();
  }

  const edit = (i: number, field: string, value: any) => {
    const next = [...packages];
    next[i] = { ...next[i], [field]: value };
    setPackages(next);
  };

  const add = () => setPackages([...packages, { slug: "", name: "", description: "", includes: "", priceCents: 0, currency: "KES", deliveryHours: 72, sortOrder: packages.length + 1, active: true }]);

  return (
    <main className="max-w-4xl mx-auto px-4 py-8">
      <Link href="/admin/cv-revamp" className="text-sm text-gray-500 hover:underline">← Requests</Link>
      <h1 className="text-2xl font-bold mt-2 mb-6">CV Revamp Packages</h1>
      <div className="space-y-6">
        {packages.map((p, i) => (
          <div key={p.id || `new-${i}`} className="rounded-xl border border-gray-200 p-4 space-y-3">
            <div className="grid md:grid-cols-2 gap-3">
              <input className="rounded-lg border border-gray-300 px-3 py-2 text-sm" placeholder="Name" value={p.name}
                onChange={(e) => edit(i, "name", e.target.value)} />
              <input className="rounded-lg border border-gray-300 px-3 py-2 text-sm" placeholder="Slug (e.g. professional)" value={p.slug}
                onChange={(e) => edit(i, "slug", e.target.value)} />
            </div>
            <input className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm" placeholder="Short description" value={p.description}
              onChange={(e) => edit(i, "description", e.target.value)} />
            <textarea className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm" rows={4}
              placeholder="Includes (one per line)" value={p.includes}
              onChange={(e) => edit(i, "includes", e.target.value)} />
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <input className="rounded-lg border border-gray-300 px-3 py-2 text-sm" type="number" placeholder="Price (cents)"
                value={p.priceCents} onChange={(e) => edit(i, "priceCents", Number(e.target.value))} />
              <input className="rounded-lg border border-gray-300 px-3 py-2 text-sm" placeholder="Currency" value={p.currency}
                onChange={(e) => edit(i, "currency", e.target.value)} />
              <input className="rounded-lg border border-gray-300 px-3 py-2 text-sm" type="number" placeholder="Delivery hours"
                value={p.deliveryHours} onChange={(e) => edit(i, "deliveryHours", Number(e.target.value))} />
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={p.active} onChange={(e) => edit(i, "active", e.target.checked)} /> Active
              </label>
            </div>
            <div className="flex gap-2">
              <button onClick={() => save(p)} className="rounded-lg bg-emerald-600 px-4 py-2 text-white text-sm font-medium">Save</button>
              {p.id && <button onClick={() => remove(p.id)} className="rounded-lg bg-red-50 text-red-600 px-4 py-2 text-sm font-medium">Delete</button>}
            </div>
          </div>
        ))}
        <button onClick={add} className="rounded-lg bg-gray-900 px-4 py-2.5 text-white text-sm font-medium">Add package</button>
      </div>
    </main>
  );
}
