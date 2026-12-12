"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CV_STATUSES, PAYMENT_STATUSES, formatPrice } from "@/lib/cvrevamp";

export default function OrderDetail({ id }: { id: string }) {
  const [order, setOrder] = useState<any>(null);
  const [status, setStatus] = useState("");
  const [payment, setPayment] = useState("");
  const [notes, setNotes] = useState("");
  const [assignedTo, setAssignedTo] = useState("");
  const [paymentReference, setPaymentReference] = useState("");
  const [uploading, setUploading] = useState<string | null>(null);
  const [msg, setMsg] = useState("");

  async function load() {
    const r = await fetch(`/api/cv-revamp/admin/orders/${id}`);
    if (!r.ok) return;
    const { order } = await r.json();
    setOrder(order);
    setStatus(order.status);
    setPayment(order.paymentStatus);
    setNotes(order.internalNotes || "");
    setAssignedTo(order.assignedTo || "");
    setPaymentReference(order.paymentReference || "");
  }

  useEffect(() => { load(); }, [id]);

  async function save() {
    const r = await fetch(`/api/cv-revamp/admin/orders/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status, paymentStatus: payment, internalNotes: notes, assignedTo, paymentReference }),
    });
    const j = await r.json();
    if (!r.ok) { alert(j.error || "Save failed"); return; }
    setOrder(j.order);
    setMsg("Saved");
    setTimeout(() => setMsg(""), 2000);
  }

  async function upload(kind: "revised" | "coverLetter", e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (!f) return;
    setUploading(kind);
    const data = await new Promise<string>((res, rej) => {
      const reader = new FileReader();
      reader.onload = () => res(String(reader.result).split(",")[1] || "");
      reader.onerror = rej;
      reader.readAsDataURL(f);
    });
    const r = await fetch(`/api/cv-revamp/admin/orders/${id}/files`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind, fileName: f.name, mimeType: f.type, data }),
    });
    setUploading(null);
    if (!r.ok) { const j = await r.json().catch(() => ({})); alert(j.error || "Upload failed"); return; }
    load();
  }

  async function downloadFile(file: string) {
    const r = await fetch("/api/cv-revamp/download", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reference: order.reference, file }),
    });
    if (!r.ok) { alert("Download failed"); return; }
    const blob = await r.blob();
    const cd = r.headers.get("Content-Disposition") || "";
    const m = cd.match(/filename="?([^";]+)"?/);
    const name = m ? decodeURIComponent(m[1]) : `${file}.pdf`;
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = name; a.click();
    URL.revokeObjectURL(url);
  }

  async function notify(type: string) {
    const r = await fetch(`/api/cv-revamp/admin/orders/${id}/notify`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type }),
    });
    const j = await r.json();
    alert(j.sent ? "Email sent" : `Not sent: ${j.reason}`);
    load();
  }

  if (!order) return <div className="p-8">Loading…</div>;

  return (
    <main className="max-w-5xl mx-auto px-4 py-8">
      <Link href="/admin/cv-revamp" className="text-sm text-gray-500 hover:underline">← All requests</Link>

      <div className="flex justify-between items-start mt-4">
        <div>
          <h1 className="text-2xl font-bold">{order.name}</h1>
          <p className="text-gray-600">{order.email}</p>
          <p className="font-mono text-sm text-gray-500">{order.reference}</p>
        </div>
        <div className="text-right">
          <p className="font-semibold">{order.packageName}</p>
          <p className="text-lg font-extrabold">{formatPrice(order.priceCents, order.currency)}</p>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-6 mt-8">
        <div className="space-y-4">
          <div>
            <label className="text-sm font-medium">Order status</label>
            <select value={status} onChange={(e) => setStatus(e.target.value)} className="w-full rounded-lg border border-gray-300 px-3 py-2 mt-1">
              {CV_STATUSES.map((s) => <option key={s}>{s}</option>)}
            </select>
          </div>
          <div>
            <label className="text-sm font-medium">Payment status</label>
            <select value={payment} onChange={(e) => setPayment(e.target.value)} className="w-full rounded-lg border border-gray-300 px-3 py-2 mt-1">
              {PAYMENT_STATUSES.map((s) => <option key={s}>{s}</option>)}
            </select>
          </div>
          <input className="w-full rounded-lg border border-gray-300 px-3 py-2" placeholder="Assigned to (optional)"
            value={assignedTo} onChange={(e) => setAssignedTo(e.target.value)} />
          <input className="w-full rounded-lg border border-gray-300 px-3 py-2" placeholder="Payment reference (optional, e.g. M-PESA code)"
            value={paymentReference} onChange={(e) => setPaymentReference(e.target.value)} />
          <textarea className="w-full rounded-lg border border-gray-300 px-3 py-2" rows={4} placeholder="Internal notes"
            value={notes} onChange={(e) => setNotes(e.target.value)} />
          <button onClick={save} className="rounded-lg bg-emerald-600 px-4 py-2.5 text-white font-medium">
            Save changes
          </button>
          {msg && <span className="ml-2 text-sm text-emerald-600">{msg}</span>}
        </div>

        <div className="space-y-4">
          <div className="rounded-lg border border-gray-200 p-4">
            <h3 className="font-medium mb-2">Customer details</h3>
            <dl className="text-sm space-y-1 text-gray-700">
              <div><dt className="inline text-gray-500">Target role: </dt><dd className="inline">{order.targetRole || "—"}</dd></div>
              <div><dt className="inline text-gray-500">Country: </dt><dd className="inline">{order.targetCountry || "—"}</dd></div>
              <div><dt className="inline text-gray-500">LinkedIn: </dt><dd className="inline">{order.linkedin || "—"}</dd></div>
              <div><dt className="inline text-gray-500">Instructions: </dt><dd>{order.instructions || "—"}</dd></div>
              <div><dt className="inline text-gray-500">Consent: </dt><dd className="inline">{order.consentGiven ? "Given" : "Missing"}</dd></div>
            </dl>
          </div>

          <div className="rounded-lg border border-gray-200 p-4 space-y-2">
            <h3 className="font-medium">Files</h3>
            <div className="flex gap-2">
              <button onClick={() => downloadFile("cv")} className="rounded-lg bg-gray-900 px-3 py-2 text-white text-sm">Download original CV</button>
              {order.revisedFileName && (
                <button onClick={() => downloadFile("revised")} className="rounded-lg bg-emerald-600 px-3 py-2 text-white text-sm">Download revised</button>
              )}
              {order.coverLetterFileName && (
                <button onClick={() => downloadFile("coverLetter")} className="rounded-lg bg-emerald-600 px-3 py-2 text-white text-sm">Download cover letter</button>
              )}
            </div>
            <div className="flex gap-2 pt-2">
              <label className="rounded-lg border border-gray-300 px-3 py-2 text-sm cursor-pointer">
                {uploading === "revised" ? "Uploading…" : "Upload revised CV"}
                <input type="file" accept=".pdf,.doc,.docx" className="hidden" onChange={(e) => upload("revised", e)} />
              </label>
              <label className="rounded-lg border border-gray-300 px-3 py-2 text-sm cursor-pointer">
                {uploading === "coverLetter" ? "Uploading…" : "Upload cover letter"}
                <input type="file" accept=".pdf,.doc,.docx" className="hidden" onChange={(e) => upload("coverLetter", e)} />
              </label>
            </div>
          </div>

          <div className="rounded-lg border border-gray-200 p-4">
            <h3 className="font-medium mb-2">Send notification</h3>
            <div className="flex flex-wrap gap-2">
              {[
                ["paymentInstructions", "Payment instructions"],
                ["paymentConfirmed", "Payment confirmed"],
                ["started", "Review started"],
                ["infoRequest", "Request info"],
                ["delivered", "Ready to download"],
              ].map(([k, label]) => (
                <button key={k} onClick={() => notify(k)}
                  className="rounded-lg bg-gray-100 px-3 py-2 text-sm font-medium hover:bg-gray-200">{label}</button>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="mt-8">
        <h3 className="font-medium mb-2">Order history</h3>
        <ul className="text-sm space-y-1">
          {order.events?.map((ev: any) => (
            <li key={ev.id} className="text-gray-600">
              <span className="text-gray-400">{new Date(ev.createdAt).toLocaleString()}</span> — {ev.type}
              {ev.note ? `: ${ev.note}` : ""}
              {ev.actor ? ` (${ev.actor})` : ""}
            </li>
          ))}
        </ul>
      </div>
    </main>
  );
}
