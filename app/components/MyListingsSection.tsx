"use client";

import { useState } from "react";
import Link from "next/link";
import { MapPin, Briefcase, Clock, Eye, Users, XCircle, Trash2 } from "lucide-react";
import type { EmployerJob } from "./EmployerDashboardClient";

const statusBadge: Record<string, string> = {
  live: "bg-green-100 text-green-700",
  pending: "bg-amber-100 text-amber-700",
  expired: "bg-slate-200 text-slate-600",
};

export default function MyListingsSection({ jobs }: { jobs: EmployerJob[] }) {
  const [items, setItems] = useState(jobs);
  const [busy, setBusy] = useState<string | null>(null);
  const [msg, setMsg] = useState("");

  async function closeJob(id: string) {
    if (!confirm("Close this vacancy? It will stop accepting new applications.")) return;
    setBusy(id); setMsg("");
    await fetch("/api/employer/jobs", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, action: "close" }),
    });
    setItems((prev) => prev.map((j) => (j.id === id ? { ...j, status: "expired" } : j)));
    setBusy(null);
  }

  async function deleteJob(id: string) {
    if (!confirm("Delete this job permanently? This cannot be undone.")) return;
    setBusy(id); setMsg("");
    const res = await fetch("/api/employer/jobs", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    if (res.ok) setItems((prev) => prev.filter((j) => j.id !== id));
    else setMsg("❌ Failed to delete.");
    setBusy(null);
  }

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-xl font-bold text-gray-900">My Job Listings</h2>
        <p className="text-gray-500 mt-1">Manage your published vacancies.</p>
      </div>

      {msg && <p className="mb-4 text-sm font-medium">{msg}</p>}

      {items.length === 0 ? (
        <div className="bg-white rounded-2xl border border-gray-200 p-10 text-center text-gray-500">
          You haven't posted any jobs yet.
        </div>
      ) : (
        <div className="space-y-4">
          {items.map((j) => (
            <div key={j.id} className="bg-white rounded-2xl border border-gray-200 shadow-sm p-5">
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <h3 className="font-bold text-gray-900 text-lg truncate">{j.title}</h3>
                  <div className="flex flex-wrap gap-2 mt-2 text-xs text-gray-500">
                    <span className="inline-flex items-center gap-1"><MapPin className="w-3.5 h-3.5" />{j.location}</span>
                    {j.employmentType && <span className="inline-flex items-center gap-1"><Briefcase className="w-3.5 h-3.5" />{j.employmentType}</span>}
                    <span className="inline-flex items-center gap-1"><Clock className="w-3.5 h-3.5" />{new Date(j.createdAt).toLocaleDateString()}</span>
                    <span className="inline-flex items-center gap-1"><Users className="w-3.5 h-3.5" />{j.applications} applicants</span>
                  </div>
                </div>
                <span className={`shrink-0 text-xs font-bold px-2.5 py-1 rounded-md capitalize ${statusBadge[j.status]}`}>{j.status}</span>
              </div>

              <div className="flex flex-wrap gap-2 mt-4">
                <Link href={`/jobs/${j.id}`} className="inline-flex items-center gap-1 text-sm font-bold bg-white text-gray-700 px-3 py-1.5 rounded-lg border border-gray-300 hover:bg-slate-50 transition">
                  <Eye className="w-3.5 h-3.5" /> View
                </Link>
                <Link href={`/employer-dashboard/jobs/${j.id}`} className="inline-flex items-center gap-1 text-sm font-bold bg-blue-50 text-blue-700 px-3 py-1.5 rounded-lg hover:bg-blue-100 transition">
                  <Users className="w-3.5 h-3.5" /> Applicants ({j.applications})
                </Link>
                {j.status !== "expired" && (
                  <button onClick={() => closeJob(j.id)} disabled={busy === j.id} className="inline-flex items-center gap-1 text-sm font-bold bg-amber-50 text-amber-700 px-3 py-1.5 rounded-lg hover:bg-amber-100 transition">
                    <XCircle className="w-3.5 h-3.5" /> Close
                  </button>
                )}
                {j.status === "expired" && (
                  <button onClick={() => deleteJob(j.id)} disabled={busy === j.id} className="inline-flex items-center gap-1 text-sm font-bold bg-red-50 text-red-700 px-3 py-1.5 rounded-lg hover:bg-red-100 transition">
                    <Trash2 className="w-3.5 h-3.5" /> Delete
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
