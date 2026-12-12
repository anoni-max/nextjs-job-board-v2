"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

export default function PackagesAdmin() {
  const [packages, setPackages] = useState<any[]>([]);
  const [saving, setSaving] = useState<string | null>(null);
  const [msg, setMsg] = useState("");
  const [error, setError] = useState("");

  async function load() {
    const r = await fetch("/api/cv-revamp/packages?all=1");
    const j = await r.json();
    setPackages(j.packages || []);
  }

  useEffect(() => { load(); }, []);

  const edit = (i: number, field: string, value: any) => {
    const next = [...packages];
    next[i] = { ...next[i], [field]: value };
    setPackages(next);
  };

  async function save(p: any) {
    setSaving(p.id || "new");
    setError("");
    setMsg("");
    const url = p.id ? `/api/cv-revamp/packages/${p.id}` : "/api/cv-revamp/packages";
    const payload = {
      ...p,
      priceCents: Math.max(0, Math.round(Number(p.priceCents) || 0)),
      sortOrder: Number(p.sortOrder) || 0,
      deliveryHours: Number(p.deliveryHours) || 72,
    };
    const res = await fetch(url, {
      method: p.id ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const j = await res.json().catch(() => ({}));
    setSaving(null);
    if (!res.ok) {
      setError(j.error || `Save failed (HTTP ${res.status})`);
      return;
    }
    setMsg("Saved ✓");
    setTimeout(() => setMsg(""), 2000);
    await load();
  }

  async function remove(id: string) {
    if (!confirm("Delete this package?")) return;
    const res = await fetch(`/api/cv-revamp/packages/${id}`, { method: "DELETE" });
    if (!res.ok) {
      const j = await res.json().catch(() => ({}));
      alert(j.error || "Delete failed");
      return;
    }
    await load();
  }

  const add = () =>
    setPackages([...packages, { slug: "", name: "", description: "", includes: "", priceCents: 0, currency: "KES", deliveryHours: 72, sortOrder: packages.length + 1, active: true }]);

  return (
    <main className="max-w-4xl mx-auto px-4 py-8">
      <Link href="/admin/cv-revamp" className="text-sm text-gray-500 hover:underline">← Requests</Link>
      <h1 className="text-2xl font-bold mt-2 mb-1">CV Revamp Packages</h1>
      <p className="text-sm text-gray-500 mb-6">
        Prices are stored in cents. Enter whole units below — e.g. <span className="font-mono">1500</span> for 1,500.00.
      </p>

      {error && <div className="mb-4 rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">{error}</div>}
      {msg && <div className="mb-4 rounded-lg bg-green-50 border border-green-200 px-4 py-3 text-sm text-green-700">{msg}</div>}

      <div className="space-y-6">
        {packages.map((p, i) => {
          const displayPrice = (Number(p.priceCents) || 0) / 100;
          return (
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
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 items-start">
                <div>
                  <label className="block text-xs text-gray-500 mb-1">Price (whole units)</label>
                  <input className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm" type="number" min={0} step="0.01" placeholder="1500"
                    value={p.priceCents !== undefined ? (Number(p.priceCents) / 100) : ""}
                    onChange={(e) => edit(i, "priceCents", Math.max(0, Math.round((parseFloat(e.target.value) || 0) * 100)))} />
                  <p className="mt-1 text-xs text-gray-400">
                    Shows as {p.currency} {displayPrice.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                  </p>
                </div>
                <div>
                  <label className="block text-xs text-gray-500 mb-1">Currency</label>
                  <input className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm" placeholder="KES" value={p.currency}
                    onChange={(e) => edit(i, "currency", e.target.value)} />
                </div>
                <div>
                  <label className="block text-xs text-gray-500 mb-1">Delivery hours</label>
                  <input className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm" type="number" min={1}
                    value={p.deliveryHours} onChange={(e) => edit(i, "deliveryHours", Number(e.target.value))} />
                </div>
                <label className="flex items-center gap-2 text-sm pt-5">
                  <input type="checkbox" checked={p.active} onChange={(e) => edit(i, "active", e.target.checked)} /> Active
                </label>
              </div>
              <div className="flex gap-2">
                <button onClick={() => save(p)} disabled={saving === (p.id || "new")}
                  className="rounded-lg bg-emerald-600 px-4 py-2 text-white text-sm font-medium disabled:opacity-50">
                  {saving === (p.id || "new") ? "Saving…" : "Save"}
                </button>
                {p.id && (
                  <button onClick={() => remove(p.id)} className="rounded-lg bg-red-50 text-red-600 px-4 py-2 text-sm font-medium">
                    Delete
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
      <button onClick={add} className="mt-6 rounded-lg bg-gray-900 px-4 py-2.5 text-white text-sm font-medium">
        Add package
      </button>
    </main>
  );
}
