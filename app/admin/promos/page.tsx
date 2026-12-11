"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { ArrowLeft, Plus, Trash2, Pencil, Eye, EyeOff, ArrowUp, ArrowDown, Wand2 } from "lucide-react";
import ShareMenu from "@/app/components/ShareMenu";

const inputCls = "w-full px-3 py-2 border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 text-sm";

const ICON_OPTIONS = ["bookmark", "list", "file", "sparkles", "briefcase", "inbox", "users", "layout", "target", "trending"];
const ACCENT_OPTIONS = ["blue", "emerald", "purple", "amber", "rose", "slate"];

const ACCENT_SWATCH: Record<string, string> = {
  blue: "bg-blue-600", emerald: "bg-emerald-600", purple: "bg-purple-600",
  amber: "bg-amber-500", rose: "bg-rose-600", slate: "bg-slate-800",
};

function promoContent(p: any): string {
  const parts: string[] = [];
  if (p.description) parts.push(p.description);
  const benefits = Array.isArray(p.benefits) ? p.benefits : [];
  if (benefits.length > 0) {
    parts.push(
      benefits
        .map((b: any) => `• ${b.title}${b.desc ? `: ${b.desc}` : ""}`)
        .join("\n")
    );
  }
  if (p.buttonLabel) parts.push(`Sign up: ${p.buttonLabel}`);
  return parts.join("\n").trim();
}

export default function PromosAdmin() {
  const [promos, setPromos] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [buttonLabel, setButtonLabel] = useState("");
  const [buttonUrl, setButtonUrl] = useState("");
  const [icon, setIcon] = useState("sparkles");
  const [accent, setAccent] = useState("blue");
  const [priority, setPriority] = useState(0);
  const [active, setActive] = useState(true);
  const [benefits, setBenefits] = useState<{ icon: string; title: string; desc: string }[]>([]);

  useEffect(() => { load(); }, []);

  async function load() {
    setLoading(true);
    try {
      const res = await fetch("/api/job-ads?admin=1&type=promo");
      if (res.ok) {
        const data = await res.json();
        setPromos(data.ads || []);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }

  function reset() {
    setEditingId(null);
    setTitle("");
    setDescription("");
    setButtonLabel("");
    setButtonUrl("");
    setIcon("sparkles");
    setAccent("blue");
    setPriority(0);
    setActive(true);
    setBenefits([]);
  }

  function edit(p: any) {
    setEditingId(p.id);
    setTitle(p.title || "");
    setDescription(p.description || "");
    setButtonLabel(p.buttonLabel || "");
    setButtonUrl(p.applyUrl || "");
    setIcon(p.icon || "sparkles");
    setAccent(p.accent || "blue");
    setPriority(p.priority || 0);
    setActive(Boolean(p.active));
    setBenefits(Array.isArray(p.benefits) ? p.benefits : []);
  }

  function addBenefit() {
    setBenefits((b) => [...b, { icon: "sparkles", title: "", desc: "" }]);
  }
  function updateBenefit(i: number, key: string, val: string) {
    setBenefits((b) => b.map((x, idx) => (idx === i ? { ...x, [key]: val } : x)));
  }
  function removeBenefit(i: number) {
    setBenefits((b) => b.filter((_, idx) => idx !== i));
  }

  async function save() {
    if (!title.trim()) { setStatus("❌ Title is required."); return; }
    setBusy(true);
    setStatus("");
    try {
      const body: any = {
        type: "promo",
        placement: "homepage",
        title,
        description,
        buttonLabel,
        applyUrl: buttonUrl,
        icon,
        accent,
        priority,
        active,
        benefits,
      };
      const res = await fetch("/api/job-ads", {
        method: editingId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editingId ? { id: editingId, ...body } : body),
      });
      if (res.ok) {
        setStatus("✅ Saved.");
        reset();
        load();
      } else {
        const d = await res.json().catch(() => ({}));
        setStatus("❌ " + (d.error || "Failed to save."));
      }
    } catch (e) {
      setStatus("❌ Network error.");
    } finally {
      setBusy(false);
    }
  }

  async function toggleActive(p: any) {
    await fetch("/api/job-ads", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: p.id, active: !p.active }),
    });
    load();
  }

  async function remove(id: string) {
    if (!confirm("Delete this card? This cannot be undone.")) return;
    await fetch("/api/job-ads", { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id }) });
    if (editingId === id) reset();
    load();
  }

  async function move(p: any, dir: -1 | 1) {
    const idx = promos.findIndex((x) => x.id === p.id);
    const target = promos[idx + dir];
    if (!target) return;
    const newPriority = dir < 0 ? (target.priority || 0) + 1 : (target.priority || 0) - 1;
    await fetch("/api/job-ads", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: p.id, priority: newPriority }),
    });
    load();
  }

  async function seed() {
    setBusy(true);
    setStatus("");
    try {
      const res = await fetch("/api/job-ads/seed", { method: "POST" });
      if (res.ok) {
        setStatus("✅ Default cards created.");
        load();
      } else {
        setStatus("❌ Seed failed.");
      }
    } catch {
      setStatus("❌ Network error.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="min-h-screen bg-slate-50 py-12 px-4">
      <div className="max-w-5xl mx-auto">
        <Link href="/admin" className="text-blue-600 hover:underline mb-4 inline-flex items-center gap-2 font-medium">
          <ArrowLeft className="w-4 h-4" /> Back to Admin
        </Link>
        <div className="flex items-center justify-between flex-wrap gap-4 mb-2">
          <h1 className="text-3xl font-extrabold text-gray-900">Promotional Cards</h1>
          <button onClick={seed} disabled={busy} className="inline-flex items-center gap-2 bg-gray-800 text-white text-sm font-bold px-4 py-2 rounded-lg hover:bg-gray-900 transition">
            <Wand2 className="w-4 h-4" /> Create default cards
          </button>
        </div>
        <p className="text-gray-500 mb-8">Manage the Job Seeker and Employer promotion cards shown in "Featured Opportunities".</p>

        {/* Form */}
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6 mb-8">
          <h2 className="font-bold text-gray-900 mb-4">{editingId ? "Edit Card" : "Add New Card"}</h2>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">Title *</label>
              <input value={title} onChange={(e) => setTitle(e.target.value)} className={inputCls} placeholder="e.g. Take Control of Your Job Search" />
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">Description</label>
              <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={2} className={inputCls} placeholder="Supporting message" />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">Button text</label>
                <input value={buttonLabel} onChange={(e) => setButtonLabel(e.target.value)} className={inputCls} placeholder="Create Free Account" />
              </div>
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">Button destination URL</label>
                <input value={buttonUrl} onChange={(e) => setButtonUrl(e.target.value)} className={inputCls} placeholder="/register?role=SEEKER or https://..." />
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">Icon</label>
                <select value={icon} onChange={(e) => setIcon(e.target.value)} className={inputCls}>
                  {ICON_OPTIONS.map((i) => <option key={i} value={i}>{i}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">Colour</label>
                <select value={accent} onChange={(e) => setAccent(e.target.value)} className={inputCls}>
                  {ACCENT_OPTIONS.map((a) => <option key={a} value={a}>{a}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">Priority (higher first)</label>
                <input type="number" value={priority} onChange={(e) => setPriority(Number(e.target.value))} className={inputCls} />
              </div>
              <div className="flex items-end">
                <label className="flex items-center gap-2 text-sm font-bold text-gray-700 pb-2">
                  <input type="checkbox" checked={active} onChange={(e) => setActive(e.target.checked)} /> Active
                </label>
              </div>
            </div>

            {/* Benefits */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-sm font-bold text-gray-700">Benefits / features</label>
                <button type="button" onClick={addBenefit} className="text-blue-600 text-sm font-bold hover:underline inline-flex items-center gap-1">
                  <Plus className="w-4 h-4" /> Add
                </button>
              </div>
              {benefits.length === 0 ? (
                <p className="text-sm text-gray-400">No benefits yet.</p>
              ) : (
                <div className="space-y-2">
                  {benefits.map((b, i) => (
                    <div key={i} className="grid grid-cols-12 gap-2 items-center">
                      <select value={b.icon} onChange={(e) => updateBenefit(i, "icon", e.target.value)} className={`${inputCls} col-span-3`}>
                        {ICON_OPTIONS.map((ic) => <option key={ic} value={ic}>{ic}</option>)}
                      </select>
                      <input value={b.title} onChange={(e) => updateBenefit(i, "title", e.target.value)} placeholder="Title" className={`${inputCls} col-span-3`} />
                      <input value={b.desc} onChange={(e) => updateBenefit(i, "desc", e.target.value)} placeholder="Description" className={`${inputCls} col-span-5`} />
                      <button type="button" onClick={() => removeBenefit(i)} className="col-span-1 text-red-600 hover:text-red-700"><Trash2 className="w-4 h-4" /></button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Preview */}
            {title && (
              <div className="border border-dashed border-gray-300 rounded-xl p-4">
                <p className="text-xs font-bold text-gray-400 uppercase mb-2">Preview</p>
                <div className="flex items-center gap-2 mb-1">
                  <span className={`w-4 h-4 rounded ${ACCENT_SWATCH[accent] || "bg-blue-600"}`} />
                  <span className="font-bold text-gray-900">{title}</span>
                </div>
                {description && <p className="text-sm text-gray-500">{description}</p>}
                <p className="text-xs text-blue-600 font-bold mt-2">{buttonLabel || "…"}</p>
              </div>
            )}

            <div className="flex gap-2">
              <button onClick={save} disabled={busy} className="bg-blue-600 text-white font-bold px-4 py-2 rounded-lg hover:bg-blue-700 transition disabled:bg-blue-300">
                {busy ? "Saving..." : editingId ? "Save Changes" : "Add Card"}
              </button>
              {editingId && <button onClick={reset} className="bg-gray-200 text-gray-700 font-bold px-4 py-2 rounded-lg hover:bg-gray-300 transition">Cancel</button>}
            </div>

            {status && <p className="text-sm font-medium">{status}</p>}
          </div>
        </div>

        {/* List */}
        <h2 className="font-bold text-gray-900 mb-4">Cards ({promos.length})</h2>
        {loading ? (
          <p className="text-gray-500">Loading…</p>
        ) : promos.length === 0 ? (
          <div className="bg-white rounded-2xl border border-gray-200 p-8 text-center text-gray-500">
            No promo cards yet. Click "Create default cards" to add the two standard cards.
          </div>
        ) : (
          <div className="space-y-3">
            {promos.map((p, idx) => (
              <div key={p.id} className="bg-white rounded-xl border border-gray-200 p-4 flex items-center gap-3 flex-wrap md:flex-nowrap">
                <div className="flex flex-col gap-1">
                  <button onClick={() => move(p, -1)} disabled={idx === 0} className="p-1 text-gray-400 hover:text-gray-700 disabled:opacity-30"><ArrowUp className="w-4 h-4" /></button>
                  <button onClick={() => move(p, 1)} disabled={idx === promos.length - 1} className="p-1 text-gray-400 hover:text-gray-700 disabled:opacity-30"><ArrowDown className="w-4 h-4" /></button>
                </div>
                <span className={`w-3 h-3 rounded-full shrink-0 ${ACCENT_SWATCH[p.accent] || "bg-blue-600"}`} />
                <div className="min-w-0 flex-1">
                  <p className="font-bold text-gray-900 truncate">{p.title}</p>
                  <p className="text-xs text-gray-400">{p.icon} · priority {p.priority} · {p.buttonLabel || "no button"}</p>
                </div>
                <div className="flex items-center gap-2 flex-wrap">
                  <button onClick={() => toggleActive(p)} className={`text-xs font-bold px-2.5 py-1 rounded ${p.active ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-500"}`}>
                    {p.active ? <><Eye className="w-3.5 h-3.5 inline mr-1" />Active</> : <><EyeOff className="w-3.5 h-3.5 inline mr-1" />Inactive</>}
                  </button>
                  <button onClick={() => edit(p)} className="text-blue-600 hover:underline text-xs font-bold inline-flex items-center gap-1"><Pencil className="w-3.5 h-3.5" /> Edit</button>
                  <ShareMenu
                    url={p.applyUrl || "/register"}
                    title={`KaziSpot — ${p.title}`}
                    content={promoContent(p)}
                  />
                  <button onClick={() => remove(p.id)} className="text-red-600 hover:underline text-xs font-bold inline-flex items-center gap-1"><Trash2 className="w-3.5 h-3.5" /> Delete</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
