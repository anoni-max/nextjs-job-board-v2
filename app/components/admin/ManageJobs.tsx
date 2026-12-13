"use client";

import { useState, useEffect } from "react";
import { Pencil, Check, X, RotateCcw, Trash2 } from "lucide-react";

export default function ManageJobs() {
  const [drafts, setDrafts] = useState<any[]>([]);
  const [rejectedJobs, setRejectedJobs] = useState<any[]>([]);
  const [editingJob, setEditingJob] = useState<any | null>(null);
  const [editForm, setEditForm] = useState<any>({});

  const fetchDrafts = async () => {
    const res = await fetch("/api/jobs/drafts");
    if (res.ok) setDrafts(await res.json());
  };
  const fetchRejected = async () => {
    const res = await fetch("/api/jobs/rejected");
    if (res.ok) setRejectedJobs(await res.json());
  };

  useEffect(() => {
    fetchDrafts();
    fetchRejected();
  }, []);

  async function approveJob(id: string) {
    await fetch("/api/jobs/approve", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id }) });
    fetchDrafts();
  }
  async function rejectJob(id: string) {
    await fetch("/api/jobs/reject", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id }) });
    fetchDrafts();
    fetchRejected();
  }
  async function restoreJob(id: string) {
    await fetch("/api/jobs/restore", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id }) });
    fetchRejected();
    fetchDrafts();
  }
  async function deleteJob(id: string) {
    if (!confirm("Permanently delete this job? This cannot be undone.")) return;
    await fetch("/api/jobs/delete", { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id }) });
    fetchRejected();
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

  async function saveEdit(andApprove = false) {
    await fetch("/api/jobs/update", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(editForm) });
    if (andApprove) {
      await fetch("/api/jobs/approve", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: editForm.id }) });
    }
    setEditingJob(null);
    fetchDrafts();
  }

  const input = "w-full px-3 py-2 border rounded-lg outline-none focus:ring-2 focus:ring-blue-500 text-sm";

  return (
    <div className="space-y-6">
      {/* Pending */}
      <div className="bg-white rounded-2xl border border-amber-200 shadow-sm overflow-hidden">
        <div className="px-5 py-4 bg-amber-50 border-b border-amber-100 flex items-center gap-2">
          <h2 className="text-sm font-bold text-amber-900">Pending Approval</h2>
          <span className="ml-1 inline-flex items-center justify-center min-w-[22px] h-5 px-1.5 text-xs font-bold bg-amber-500 text-white rounded-full">{drafts.length}</span>
        </div>
        {drafts.length === 0 ? (
          <p className="px-5 py-6 text-sm text-slate-500">No jobs awaiting approval.</p>
        ) : (
          <div className="divide-y divide-slate-100">
            {drafts.map((d) => (
              <div key={d.id} className="px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="min-w-0">
                  <h3 className="font-semibold text-slate-900 truncate">{d.title}</h3>
                  <p className="text-sm text-slate-500 truncate">{d.company} · {d.location}</p>
                </div>
                <div className="flex gap-2 shrink-0">
                  <button onClick={() => openEdit(d)} className="inline-flex items-center gap-1 bg-slate-100 text-slate-700 font-semibold text-sm px-3 py-1.5 rounded-lg hover:bg-slate-200"><Pencil className="w-3.5 h-3.5" /> Edit</button>
                  <button onClick={() => approveJob(d.id)} className="inline-flex items-center gap-1 bg-green-600 text-white font-semibold text-sm px-3 py-1.5 rounded-lg hover:bg-green-700"><Check className="w-3.5 h-3.5" /> Approve</button>
                  <button onClick={() => rejectJob(d.id)} className="inline-flex items-center gap-1 bg-red-500 text-white font-semibold text-sm px-3 py-1.5 rounded-lg hover:bg-red-600"><X className="w-3.5 h-3.5" /> Reject</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Rejected */}
      <div className="bg-white rounded-2xl border border-red-200 shadow-sm overflow-hidden">
        <div className="px-5 py-4 bg-red-50 border-b border-red-100 flex items-center gap-2">
          <h2 className="text-sm font-bold text-red-900">Rejected Jobs</h2>
          <span className="ml-1 inline-flex items-center justify-center min-w-[22px] h-5 px-1.5 text-xs font-bold bg-red-500 text-white rounded-full">{rejectedJobs.length}</span>
        </div>
        {rejectedJobs.length === 0 ? (
          <p className="px-5 py-6 text-sm text-slate-500">No rejected jobs.</p>
        ) : (
          <div className="divide-y divide-slate-100">
            {rejectedJobs.map((job) => (
              <div key={job.id} className="px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="min-w-0">
                  <h3 className="font-semibold text-slate-900 truncate">{job.title}</h3>
                  <p className="text-sm text-slate-500 truncate">{job.company} · {job.location}</p>
                </div>
                <div className="flex gap-2 shrink-0">
                  <button onClick={() => restoreJob(job.id)} className="inline-flex items-center gap-1 bg-slate-100 text-slate-700 font-semibold text-sm px-3 py-1.5 rounded-lg hover:bg-slate-200"><RotateCcw className="w-3.5 h-3.5" /> Restore</button>
                  <button onClick={() => deleteJob(job.id)} className="inline-flex items-center gap-1 bg-red-600 text-white font-semibold text-sm px-3 py-1.5 rounded-lg hover:bg-red-700"><Trash2 className="w-3.5 h-3.5" /> Delete</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Edit modal */}
      {editingJob && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl w-full max-w-2xl p-6 max-h-[90vh] overflow-y-auto">
            <h2 className="text-xl font-extrabold text-gray-900 mb-4">Edit Job</h2>
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div><label className="block text-sm font-medium text-gray-700 mb-1">Title</label><input value={editForm.title} onChange={(e) => setEditForm({ ...editForm, title: e.target.value })} className={input} /></div>
                <div><label className="block text-sm font-medium text-gray-700 mb-1">Company</label><input value={editForm.company} onChange={(e) => setEditForm({ ...editForm, company: e.target.value })} className={input} /></div>
                <div><label className="block text-sm font-medium text-gray-700 mb-1">Location</label><input value={editForm.location} onChange={(e) => setEditForm({ ...editForm, location: e.target.value })} className={input} /></div>
                <div><label className="block text-sm font-medium text-gray-700 mb-1">Salary</label><input value={editForm.salary} onChange={(e) => setEditForm({ ...editForm, salary: e.target.value })} className={input} /></div>
                <div><label className="block text-sm font-medium text-gray-700 mb-1">Employment Type</label><input value={editForm.employmentType} onChange={(e) => setEditForm({ ...editForm, employmentType: e.target.value })} className={input} /></div>
                <div><label className="block text-sm font-medium text-gray-700 mb-1">Positions</label><input value={editForm.positions} onChange={(e) => setEditForm({ ...editForm, positions: e.target.value })} className={input} /></div>
                <div><label className="block text-sm font-medium text-gray-700 mb-1">Deadline</label><input type="date" value={editForm.deadline} onChange={(e) => setEditForm({ ...editForm, deadline: e.target.value })} className={input} /></div>
                <div><label className="block text-sm font-medium text-gray-700 mb-1">Apply URL</label><input value={editForm.applyUrl} onChange={(e) => setEditForm({ ...editForm, applyUrl: e.target.value })} className={input} /></div>
                <div><label className="block text-sm font-medium text-gray-700 mb-1">Apply Email</label><input value={editForm.applyEmail} onChange={(e) => setEditForm({ ...editForm, applyEmail: e.target.value })} className={input} /></div>
              </div>
              <div><label className="block text-sm font-medium text-gray-700 mb-1">Description</label><textarea rows={3} value={editForm.description} onChange={(e) => setEditForm({ ...editForm, description: e.target.value })} className={input} /></div>
              <div><label className="block text-sm font-medium text-gray-700 mb-1">Responsibilities (one per line)</label><textarea rows={4} value={editForm.responsibilities} onChange={(e) => setEditForm({ ...editForm, responsibilities: e.target.value })} className={input + " font-mono"} /></div>
              <div><label className="block text-sm font-medium text-gray-700 mb-1">Qualifications (one per line)</label><textarea rows={4} value={editForm.qualifications} onChange={(e) => setEditForm({ ...editForm, qualifications: e.target.value })} className={input + " font-mono"} /></div>
            </div>
            <div className="flex gap-2 mt-6">
              <button onClick={() => setEditingJob(null)} className="px-4 py-2 rounded-lg border border-slate-300 text-slate-700 font-semibold hover:bg-slate-100">Cancel</button>
              <button onClick={() => saveEdit(false)} className="px-4 py-2 rounded-lg bg-blue-600 text-white font-semibold hover:bg-blue-700">Save Changes</button>
              <button onClick={() => saveEdit(true)} className="px-4 py-2 rounded-lg bg-green-600 text-white font-semibold hover:bg-green-700">Save &amp; Approve</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
