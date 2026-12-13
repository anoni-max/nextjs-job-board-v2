"use client";

import { useState } from "react";
import { Send, Loader2, Check, X } from "lucide-react";

const inputCls =
  "w-full px-3.5 py-2.5 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm text-slate-900 bg-white placeholder:text-slate-400 transition";

export default function PostJobForm() {
  const [formData, setFormData] = useState({
    title: "",
    company: "",
    location: "",
    applyUrl: "",
    applyEmail: "",
    description: "",
    expiresInDays: 30,
  });
  const [status, setStatus] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setIsSubmitting(true);
    setStatus("Publishing job…");

    try {
      const res = await fetch(`${window.location.origin}/api/jobs`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (res.ok) {
        setStatus("✅ Job posted successfully!");
        setFormData({ title: "", company: "", location: "", applyUrl: "", applyEmail: "", description: "", expiresInDays: 30 });
      } else {
        setStatus("❌ Failed to post job.");
      }
    } catch {
      setStatus("❌ Network error.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-1.5">Job Title</label>
          <input required value={formData.title} onChange={(e) => setFormData({ ...formData, title: e.target.value })} className={inputCls} placeholder="e.g. Senior Software Engineer" />
        </div>
        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-1.5">Company Name</label>
          <input required value={formData.company} onChange={(e) => setFormData({ ...formData, company: e.target.value })} className={inputCls} placeholder="e.g. Acme Corp" />
        </div>
        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-1.5">Location</label>
          <input required value={formData.location} onChange={(e) => setFormData({ ...formData, location: e.target.value })} className={inputCls} placeholder="e.g. Nairobi, Kenya" />
        </div>
        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-1.5">Expiration Period (Days)</label>
          <input type="number" required min={1} value={formData.expiresInDays} onChange={(e) => setFormData({ ...formData, expiresInDays: Number(e.target.value) })} className={inputCls} placeholder="30" />
        </div>
        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-1.5">Application URL</label>
          <input value={formData.applyUrl} onChange={(e) => setFormData({ ...formData, applyUrl: e.target.value })} className={inputCls} placeholder="https://company.com/careers/job" />
        </div>
        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-1.5">Application Email</label>
          <input value={formData.applyEmail} onChange={(e) => setFormData({ ...formData, applyEmail: e.target.value })} className={inputCls} placeholder="hr@company.co.ke" />
        </div>
      </div>

      <div>
        <label className="block text-sm font-semibold text-slate-700 mb-1.5">Job Description</label>
        <textarea
          required
          rows={8}
          value={formData.description}
          onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          className={inputCls + " font-mono text-sm leading-relaxed resize-y"}
          placeholder="Describe the role, responsibilities and requirements…"
        />
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full inline-flex items-center justify-center gap-2 bg-blue-600 text-white font-semibold py-3 rounded-lg hover:bg-blue-700 transition disabled:bg-blue-300 disabled:cursor-not-allowed"
      >
        {isSubmitting ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" /> Publishing…
          </>
        ) : (
          <>
            <Send className="w-4 h-4" /> Publish Job
          </>
        )}
      </button>

      {status && (
        <div className={`flex items-center gap-2 px-4 py-3 rounded-lg text-sm font-medium ${
          status.startsWith("✅") ? "bg-green-50 text-green-800" : status.startsWith("❌") ? "bg-red-50 text-red-800" : "bg-slate-100 text-slate-700"
        }`}>
          {status.startsWith("✅") ? <Check className="w-4 h-4" /> : status.startsWith("❌") ? <X className="w-4 h-4" /> : null}
          {status}
        </div>
      )}
    </form>
  );
}
