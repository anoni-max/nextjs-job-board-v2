"use client";

import { useState } from "react";
import { formatPrice } from "@/lib/cvrevamp";

function download(reference: string, email: string, file: string) {
  return async () => {
    const res = await fetch("/api/cv-revamp/download", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reference, email, file }),
    });
    if (!res.ok) {
      const j = await res.json().catch(() => ({}));
      alert(j.error || "Download failed");
      return;
    }
    const blob = await res.blob();
    const cd = res.headers.get("Content-Disposition") || "";
    const m = cd.match(/filename="?([^";]+)"?/);
    const name = m ? decodeURIComponent(m[1]) : `${file}.pdf`;
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = name; a.click();
    URL.revokeObjectURL(url);
  };
}

export default function TrackPage() {
  const [email, setEmail] = useState("");
  const [reference, setReference] = useState("");
  const [order, setOrder] = useState<any>(null);
  const [error, setError] = useState("");

  async function lookup(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const res = await fetch("/api/cv-revamp/track", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, reference }),
    });
    const j = await res.json();
    if (!res.ok) { setError(j.error || "Not found"); setOrder(null); return; }
    setOrder(j.order);
  }

  const statusNum = ["Pending", "Awaiting Payment", "Paid", "In Progress", "Under Review", "Completed", "Delivered"].indexOf(order?.status);

  return (
    <main className="max-w-xl mx-auto px-4 py-10">
      <h1 className="text-2xl font-bold mb-6">Track your CV Revamp order</h1>
      <form onSubmit={lookup} className="space-y-3 mb-8">
        <input className="w-full rounded-lg border border-gray-300 px-3 py-2" type="email" placeholder="Email address"
          value={email} onChange={(e) => setEmail(e.target.value)} required />
        <input className="w-full rounded-lg border border-gray-300 px-3 py-2" placeholder="Order reference (e.g. CV-20261212-ABC123)"
          value={reference} onChange={(e) => setReference(e.target.value)} required />
        <button className="w-full rounded-lg bg-gray-900 px-4 py-2.5 text-white font-medium">Track</button>
      </form>

      {error && <p className="text-red-600 text-sm mb-4">{error}</p>}

      {order && (
        <div className="rounded-xl border border-gray-200 p-6 space-y-4">
          <div className="flex justify-between items-start">
            <div>
              <p className="font-mono text-sm text-gray-500">{order.reference}</p>
              <h2 className="text-lg font-semibold">{order.packageName}</h2>
              <p className="text-sm text-gray-600">{formatPrice(order.priceCents, order.currency)}</p>
            </div>
            <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-medium">{order.paymentStatus}</span>
          </div>

          <div>
            <p className="text-sm font-medium mb-1">Progress</p>
            <div className="h-2 rounded-full bg-gray-200 overflow-hidden">
              <div className="h-full bg-emerald-500 transition-all"
                style={{ width: `${statusNum >= 0 ? (statusNum / 6) * 100 : 0}%` }} />
            </div>
            <p className="text-sm mt-1">{order.status}</p>
          </div>

          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-gray-500">Submitted</p>
              <p>{new Date(order.createdAt).toLocaleDateString()}</p>
            </div>
            <div>
              <p className="text-gray-500">Payment</p>
              <p>{order.paymentStatus}</p>
            </div>
          </div>

          {(order.revisedFileName || order.coverLetterFileName) && (
            <div className="space-y-2 pt-2 border-t">
              {order.revisedFileName && (
                <button onClick={download(order.reference, email, "revised")}
                  className="w-full rounded-lg bg-emerald-600 px-4 py-2.5 text-white font-medium">
                  Download revised CV
                </button>
              )}
              {order.coverLetterFileName && (
                <button onClick={download(order.reference, email, "coverLetter")}
                  className="w-full rounded-lg bg-gray-900 px-4 py-2.5 text-white font-medium">
                  Download cover letter
                </button>
              )}
            </div>
          )}
        </div>
      )}
    </main>
  );
}
