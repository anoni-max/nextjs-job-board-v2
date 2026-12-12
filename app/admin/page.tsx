"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  Users,
  Layers,
  Megaphone,
  Image as ImageIcon,
  Sparkles,
  Quote,
  MessageSquare,
  BarChart3,
  Settings,
  LogOut,
  Send,
  Loader2,
  Pencil,
  Check,
  X,
  RotateCcw,
  Trash2,
  ArrowLeft,
  ShieldCheck,
  FileText,
} from "lucide-react";

const inputCls =
  "w-full px-3.5 py-2.5 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm text-slate-900 bg-white placeholder:text-slate-400 transition";

function StatusBanner({ message }: { message: string }) {
  if (!message) return null;
  const isSuccess = message.startsWith("✅");
  const isError = message.startsWith("❌");
  if (!isSuccess && !isError) {
    return (
      <div className="flex items-center gap-2 mt-4 px-4 py-3 bg-slate-100 text-slate-700 rounded-lg text-sm font-medium">
        {message}
      </div>
    );
  }
  return (
    <div
      className={`flex items-center gap-2 mt-4 px-4 py-3 rounded-lg text-sm font-medium ${
        isSuccess ? "bg-green-50 text-green-800 border border-green-200" : "bg-red-50 text-red-800 border border-red-200"
      }`}
    >
      {isSuccess ? <Check className="w-4 h-4" /> : <X className="w-4 h-4" />}
      {message}
    </div>
  );
}

export default function AdminDashboard() {
  const [drafts, setDrafts] = useState<any[]>([]);
  const [rejectedJobs, setRejectedJobs] = useState<any[]>([]);
  const [duplicateCount, setDuplicateCount] = useState(0);
  const [editingJob, setEditingJob] = useState<any | null>(null);
  const [editForm, setEditForm] = useState<any>({});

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

  const fetchDrafts = async () => {
    try {
      const res = await fetch("/api/jobs/drafts");
      if (res.ok) {
        const data = await res.json();
        setDrafts(data);
      }
    } catch (error) {
      console.error("Failed to fetch drafts");
    }
  };

  const fetchRejected = async () => {
    try {
      const res = await fetch("/api/jobs/rejected");
      if (res.ok) {
        const data = await res.json();
        setRejectedJobs(data);
      }
    } catch (error) {
      console.error("Failed to fetch rejected jobs");
    }
  };

  const fetchDuplicateCount = async () => {
    try {
      const res = await fetch("/api/jobs/duplicates");
      if (res.ok) {
        const data = await res.json();
        setDuplicateCount(Array.isArray(data) ? data.length : 0);
      }
    } catch (error) {
      console.error("Failed to fetch duplicate count");
    }
  };

  useEffect(() => {
    fetchDrafts();
    fetchRejected();
    fetchDuplicateCount();
  }, []);

  async function approveJob(id: string) {
    try {
      await fetch("/api/jobs/approve", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
      fetchDrafts();
    } catch (error) {
      console.error("Failed to approve");
    }
  }

  async function rejectJob(id: string) {
    try {
      await fetch("/api/jobs/reject", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
      fetchDrafts();
      fetchRejected();
    } catch (error) {
      console.error("Failed to reject");
    }
  }

  async function restoreJob(id: string) {
    try {
      await fetch("/api/jobs/restore", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
      fetchRejected();
      fetchDrafts();
    } catch (error) {
      console.error("Failed to restore");
    }
  }

  async function deleteJob(id: string) {
    if (!confirm("Permanently delete this job? This cannot be undone.")) return;
    try {
      await fetch("/api/jobs/delete", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
      fetchRejected();
    } catch (error) {
      console.error("Failed to delete");
    }
  }

  function openEdit(job: any) {
    setEditForm({
      id: job.id,
      title: job.title || "",
      company: job.company || "",
      location: job.location || "",
      description: job.description || "",
      applyUrl: job.applyUrl || "",
      applyEmail: job.applyEmail || "",
      salary: job.salary || "",
      employmentType: job.employmentType || "",
      positions: job.positions || "",
      qualifications: job.qualifications || "",
      responsibilities: job.responsibilities || "",
      deadline: job.expiresAt ? new Date(job.expiresAt).toISOString().slice(0, 10) : "",
    });
    setEditingJob(job);
  }

  async function saveEdit() {
    try {
      await fetch("/api/jobs/update", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editForm),
      });
      setEditingJob(null);
      fetchDrafts();
    } catch (error) {
      console.error("Failed to update");
    }
  }

  async function saveEditAndApprove() {
    try {
      await fetch("/api/jobs/update", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editForm),
      });
      await fetch("/api/jobs/approve", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: editForm.id }),
      });
      setEditingJob(null);
      fetchDrafts();
    } catch (error) {
      console.error("Failed to save & approve");
    }
  }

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
    } catch (error) {
      setStatus("❌ Network error.");
    } finally {
      setIsSubmitting(false);
    }
  }

  const navGroups = [
    {
      title: "Recruitment",
      items: [
        { href: "/admin/talent", icon: Users, title: "Talent Pool", desc: "Browse registered candidates" },
        { href: "/admin/duplicates", icon: Layers, title: "Duplicate Jobs", desc: "Review flagged vacancies", badge: duplicateCount },
        { href: "/admin/marketing", icon: Megaphone, title: "Marketing Studio", desc: "Promote & grow reach" },
      ],
    },
    {
      title: "Content",
      items: [
        { href: "/admin/job-ads", icon: ImageIcon, title: "Job Ads", desc: "Manage sponsored images" },
        { href: "/admin/promos", icon: Sparkles, title: "Promo Cards", desc: "Edit promotion cards" },
        { href: "/admin/quotes", icon: Quote, title: "Quote Studio", desc: "Manage testimonials" },
        { href: "/admin/feedback", icon: MessageSquare, title: "Feedback", desc: "Review user feedback" },
      ],
    },
    {
      title: "Services",
      items: [
        { href: "/admin/cv-revamp", icon: FileText, title: "CV Revamp", desc: "Manage CV revamp orders & packages" },
      ],
    },
    {
      title: "System",
      items: [
        { href: "/admin/analytics", icon: BarChart3, title: "Analytics", desc: "Traffic & insights" },
        { href: "/admin/settings", icon: Settings, title: "Settings", desc: "Configure platform" },
      ],
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5 text-white" />
            </div>
            <div className="min-w-0">
              <h1 className="text-lg sm:text-xl font-bold text-slate-900 truncate">Admin Dashboard</h1>
              <p className="text-xs sm:text-sm text-slate-500 truncate">
                Manage your job board, recruitment activities and website content.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 bg-slate-100 rounded-full">
              <span className="w-6 h-6 rounded-full bg-blue-600 text-white text-xs font-bold flex items-center justify-center">A</span>
              <span className="text-sm font-semibold text-slate-700">Administrator</span>
            </div>
            <button
              onClick={async () => {
                await fetch("/api/auth/logout", { method: "POST" });
                window.location.href = "/login";
              }}
              className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 bg-white border border-slate-200 hover:bg-slate-50 hover:text-red-600 px-3.5 py-2 rounded-lg transition"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden sm:inline">Log out</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8">
          {/* LEFT — Post a Job (65-70%) */}
          <div className="lg:col-span-2 space-y-6">
            <Link href="/" className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-blue-600 font-medium transition">
              <ArrowLeft className="w-4 h-4" /> Back to public site
            </Link>

            {/* Pending Queue */}
            {drafts.length > 0 && (
              <div className="bg-white rounded-xl border border-amber-200 shadow-sm overflow-hidden">
                <div className="px-5 py-4 bg-amber-50 border-b border-amber-100 flex items-center gap-2">
                  <h2 className="text-sm font-bold text-amber-900">Pending Approval</h2>
                  <span className="ml-1 inline-flex items-center justify-center min-w-[22px] h-5 px-1.5 text-xs font-bold bg-amber-500 text-white rounded-full">
                    {drafts.length}
                  </span>
                </div>
                <div className="divide-y divide-slate-100">
                  {drafts.map((draft) => (
                    <div key={draft.id} className="px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="min-w-0">
                        <h3 className="font-semibold text-slate-900 truncate">{draft.title}</h3>
                        <p className="text-sm text-slate-500 truncate">{draft.company} · {draft.location}</p>
                      </div>
                      <div className="flex gap-2 shrink-0">
                        <button
                          onClick={() => openEdit(draft)}
                          className="inline-flex items-center gap-1 bg-slate-100 text-slate-700 font-semibold text-sm px-3 py-1.5 rounded-lg hover:bg-slate-200 transition"
                        >
                          <Pencil className="w-3.5 h-3.5" /> Edit
                        </button>
                        <button
                          onClick={() => approveJob(draft.id)}
                          className="inline-flex items-center gap-1 bg-green-600 text-white font-semibold text-sm px-3 py-1.5 rounded-lg hover:bg-green-700 transition"
                        >
                          <Check className="w-3.5 h-3.5" /> Approve
                        </button>
                        <button
                          onClick={() => rejectJob(draft.id)}
                          className="inline-flex items-center gap-1 bg-red-500 text-white font-semibold text-sm px-3 py-1.5 rounded-lg hover:bg-red-600 transition"
                        >
                          <X className="w-3.5 h-3.5" /> Reject
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Rejected Queue */}
            {rejectedJobs.length > 0 && (
              <div className="bg-white rounded-xl border border-red-200 shadow-sm overflow-hidden">
                <div className="px-5 py-4 bg-red-50 border-b border-red-100 flex items-center gap-2">
                  <h2 className="text-sm font-bold text-red-900">Rejected Jobs</h2>
                  <span className="ml-1 inline-flex items-center justify-center min-w-[22px] h-5 px-1.5 text-xs font-bold bg-red-500 text-white rounded-full">
                    {rejectedJobs.length}
                  </span>
                </div>
                <div className="divide-y divide-slate-100">
                  {rejectedJobs.map((job) => (
                    <div key={job.id} className="px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="min-w-0">
                        <h3 className="font-semibold text-slate-900 truncate">{job.title}</h3>
                        <p className="text-sm text-slate-500 truncate">{job.company} · {job.location}</p>
                      </div>
                      <div className="flex gap-2 shrink-0">
                        <button
                          onClick={() => restoreJob(job.id)}
                          className="inline-flex items-center gap-1 bg-slate-100 text-slate-700 font-semibold text-sm px-3 py-1.5 rounded-lg hover:bg-slate-200 transition"
                        >
                          <RotateCcw className="w-3.5 h-3.5" /> Restore
                        </button>
                        <button
                          onClick={() => deleteJob(job.id)}
                          className="inline-flex items-center gap-1 bg-red-600 text-white font-semibold text-sm px-3 py-1.5 rounded-lg hover:bg-red-700 transition"
                        >
                          <Trash2 className="w-3.5 h-3.5" /> Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Post a Job Form */}
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm">
              <div className="px-6 py-5 border-b border-slate-100">
                <h2 className="text-lg font-bold text-slate-900">Post a Job</h2>
                <p className="text-sm text-slate-500 mt-0.5">Publish a new vacancy to the job board.</p>
              </div>

              <form onSubmit={handleSubmit} className="p-6 space-y-5">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1.5">Job Title</label>
                    <input required value={formData.title} onChange={e => setFormData({ ...formData, title: e.target.value })} className={inputCls} placeholder="e.g. Senior Software Engineer" />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1.5">Company Name</label>
                    <input required value={formData.company} onChange={e => setFormData({ ...formData, company: e.target.value })} className={inputCls} placeholder="e.g. Acme Corp" />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1.5">Location</label>
                    <input required value={formData.location} onChange={e => setFormData({ ...formData, location: e.target.value })} className={inputCls} placeholder="e.g. Nairobi, Kenya" />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1.5">Expiration Period (Days)</label>
                    <input type="number" required min={1} value={formData.expiresInDays} onChange={e => setFormData({ ...formData, expiresInDays: Number(e.target.value) })} className={inputCls} placeholder="30" />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1.5">Application URL</label>
                    <input value={formData.applyUrl} onChange={e => setFormData({ ...formData, applyUrl: e.target.value })} className={inputCls} placeholder="https://company.com/careers/job" />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1.5">Application Email</label>
                    <input value={formData.applyEmail} onChange={e => setFormData({ ...formData, applyEmail: e.target.value })} className={inputCls} placeholder="hr@company.co.ke" />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">Job Description</label>
                  <textarea
                    required
                    rows={8}
                    value={formData.description}
                    onChange={e => setFormData({ ...formData, description: e.target.value })}
                    className={inputCls + " font-mono text-sm leading-relaxed resize-y"}
                    placeholder="Describe the role, responsibilities and requirements…"
                  ></textarea>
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

                <StatusBanner message={status} />
              </form>
            </div>
          </div>

          {/* RIGHT — Quick Actions (30-35%) */}
          <div className="space-y-6">
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm">
              <div className="px-6 py-5 border-b border-slate-100">
                <h2 className="text-lg font-bold text-slate-900">Quick Actions</h2>
                <p className="text-sm text-slate-500 mt-0.5">Jump to a management area.</p>
              </div>

              <div className="p-4">
                {navGroups.map((group) => (
                  <div key={group.title} className="mb-2 last:mb-0">
                    <p className="px-2 pt-3 pb-2 text-xs font-bold uppercase tracking-wider text-slate-400">{group.title}</p>
                    <div className="space-y-1">
                      {group.items.map((item) => (
                        <Link
                          key={item.href}
                          href={item.href}
                          className="flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-slate-50 transition group"
                        >
                          <span className="w-9 h-9 rounded-lg bg-slate-100 flex items-center justify-center shrink-0 group-hover:bg-blue-50 transition">
                            <item.icon className="w-4.5 h-4.5 text-slate-500 group-hover:text-blue-600 transition" />
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="flex items-center gap-2">
                              <span className="text-sm font-semibold text-slate-800 truncate">{item.title}</span>
                              {item.badge > 0 && (
                                <span className="inline-flex items-center justify-center min-w-[18px] h-4.5 px-1 text-[11px] font-bold bg-red-500 text-white rounded-full">
                                  {item.badge}
                                </span>
                              )}
                            </span>
                            <span className="block text-xs text-slate-500 truncate">{item.desc}</span>
                          </span>
                        </Link>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Edit Modal */}
      {editingJob && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl w-full max-w-2xl p-6 max-h-[90vh] overflow-y-auto">
            <h2 className="text-xl font-extrabold text-gray-900 mb-4">Edit Job</h2>
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
                  <input value={editForm.title} onChange={e => setEditForm({ ...editForm, title: e.target.value })} className="w-full px-3 py-2 border rounded-lg outline-none focus:ring-2 focus:ring-blue-500" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Company</label>
                  <input value={editForm.company} onChange={e => setEditForm({ ...editForm, company: e.target.value })} className="w-full px-3 py-2 border rounded-lg outline-none focus:ring-2 focus:ring-blue-500" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Location</label>
                  <input value={editForm.location} onChange={e => setEditForm({ ...editForm, location: e.target.value })} className="w-full px-3 py-2 border rounded-lg outline-none focus:ring-2 focus:ring-blue-500" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Salary</label>
                  <input value={editForm.salary} onChange={e => setEditForm({ ...editForm, salary: e.target.value })} className="w-full px-3 py-2 border rounded-lg outline-none focus:ring-2 focus:ring-blue-500" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Employment Type</label>
                  <input value={editForm.employmentType} onChange={e => setEditForm({ ...editForm, employmentType: e.target.value })} className="w-full px-3 py-2 border rounded-lg outline-none focus:ring-2 focus:ring-blue-500" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Positions</label>
                  <input value={editForm.positions} onChange={e => setEditForm({ ...editForm, positions: e.target.value })} className="w-full px-3 py-2 border rounded-lg outline-none focus:ring-2 focus:ring-blue-500" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Deadline</label>
                  <input type="date" value={editForm.deadline} onChange={e => setEditForm({ ...editForm, deadline: e.target.value })} className="w-full px-3 py-2 border rounded-lg outline-none focus:ring-2 focus:ring-blue-500" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Apply URL</label>
                  <input value={editForm.applyUrl} onChange={e => setEditForm({ ...editForm, applyUrl: e.target.value })} className="w-full px-3 py-2 border rounded-lg outline-none focus:ring-2 focus:ring-blue-500" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Apply Email</label>
                  <input value={editForm.applyEmail} onChange={e => setEditForm({ ...editForm, applyEmail: e.target.value })} className="w-full px-3 py-2 border rounded-lg outline-none focus:ring-2 focus:ring-blue-500" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                <textarea rows={3} value={editForm.description} onChange={e => setEditForm({ ...editForm, description: e.target.value })} className="w-full px-3 py-2 border rounded-lg outline-none focus:ring-2 focus:ring-blue-500" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Responsibilities (one per line)</label>
                <textarea rows={4} value={editForm.responsibilities} onChange={e => setEditForm({ ...editForm, responsibilities: e.target.value })} className="w-full px-3 py-2 border rounded-lg outline-none focus:ring-2 focus:ring-blue-500 font-mono text-sm" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Qualifications (one per line)</label>
                <textarea rows={4} value={editForm.qualifications} onChange={e => setEditForm({ ...editForm, qualifications: e.target.value })} className="w-full px-3 py-2 border rounded-lg outline-none focus:ring-2 focus:ring-blue-500 font-mono text-sm" />
              </div>
            </div>
            <div className="flex gap-2 mt-6">
              <button onClick={() => setEditingJob(null)} className="px-4 py-2 rounded-lg border border-slate-300 text-slate-700 font-semibold hover:bg-slate-100 transition">Cancel</button>
              <button onClick={saveEdit} className="px-4 py-2 rounded-lg bg-blue-600 text-white font-semibold hover:bg-blue-700 transition">Save Changes</button>
              <button onClick={saveEditAndApprove} className="px-4 py-2 rounded-lg bg-green-600 text-white font-semibold hover:bg-green-700 transition">Save & Approve</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
