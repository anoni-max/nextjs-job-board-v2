"use client";

import { useState, useEffect } from "react";
import { Save } from "lucide-react";

const inputCls = "w-full px-3 py-2 border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 text-sm";

export default function CompanyProfileSection() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState("");
  const [form, setForm] = useState({ companyName: "", industry: "", website: "", description: "" });

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch("/api/employer/profile");
        if (res.ok) {
          const d = await res.json();
          if (d) setForm({ companyName: d.companyName || "", industry: d.industry || "", website: d.website || "", description: d.description || "" });
        }
      } catch {}
      finally { setLoading(false); }
    })();
  }, []);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true); setStatus("");
    try {
      const res = await fetch("/api/employer/profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const d = await res.json().catch(() => ({}));
      setStatus(res.ok ? "✅ Company profile saved." : "❌ " + (d.error || "Failed to save."));
    } catch {
      setStatus("❌ Network error.");
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <div className="py-12 text-center text-gray-500">Loading…</div>;

  return (
    <div className="max-w-2xl">
      <div className="mb-6">
        <h2 className="text-xl font-bold text-gray-900">Company Profile</h2>
        <p className="text-gray-500 mt-1">Manage your company information.</p>
      </div>

      <form onSubmit={save} className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6 space-y-5">
        <div>
          <label className="block text-sm font-bold text-gray-700 mb-1">Company Name *</label>
          <input value={form.companyName} onChange={(e) => setForm({ ...form, companyName: e.target.value })} required className={inputCls} placeholder="e.g. Safaricom" />
        </div>
        <div>
          <label className="block text-sm font-bold text-gray-700 mb-1">Industry</label>
          <input value={form.industry} onChange={(e) => setForm({ ...form, industry: e.target.value })} className={inputCls} placeholder="e.g. Technology, Finance" />
        </div>
        <div>
          <label className="block text-sm font-bold text-gray-700 mb-1">Website</label>
          <input value={form.website} onChange={(e) => setForm({ ...form, website: e.target.value })} className={inputCls} placeholder="https://..." />
        </div>
        <div>
          <label className="block text-sm font-bold text-gray-700 mb-1">Description</label>
          <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={4} className={inputCls} placeholder="Briefly describe your company" />
        </div>

        <button type="submit" disabled={saving} className="w-full bg-blue-600 text-white font-bold py-3 rounded-xl hover:bg-blue-700 transition disabled:bg-blue-300 flex items-center justify-center gap-2">
          <Save className="w-4 h-4" /> {saving ? "Saving..." : "Save Profile"}
        </button>
        {status && <p className="text-center font-medium">{status}</p>}
      </form>
    </div>
  );
}
