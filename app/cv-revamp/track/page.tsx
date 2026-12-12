"use client";

import { useState } from "react";
import Link from "next/link";
import { formatPrice, ORDER_FLOW, ORDER_FLOW_LABELS } from "@/lib/cvrevamp";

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
    if (!res.ok) {
      setError(j.error || "Not found");
      setOrder(null);
      return;
    }
    setOrder(j.order);
  }

  async function download(file: string) {
    const res = await fetch("/api/cv-revamp/download", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reference: order.reference, email, file }),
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
  }

  const stepIndex = order ? Math.max(0, ORDER_FLOW.indexOf(order.status)) : 0;
  const isCancelled = order?.status === "Cancelled";

  return (
    <main className="max-w-xl mx-auto px-4 py-10">
      <h1 className="text-2xl font-bold mb-6">Track your CV Revamp order</h1>
      <form onSubmit={lookup} className="space-y-3 mb-8">
        <input
          className="w-full rounded-lg border border-gray-300 px-3 py-2"
          type="email"
          placeholder="Email address"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <input
          className="w-full rounded-lg border border-gray-300 px-3 py-2"
          placeholder="Order reference (e.g. CV-20261212-ABC123)"
          value={reference}
          onChange={(e) => setReference(e.target.value)}
          required
        />
        <button className="w-full rounded-lg bg-gray-900 px-4 py-2.5 text-white font-medium">Track</button>
      </form>

      {error && <p className="text-red-600 text-sm mb-4">{error}</p>}

      {order && (
        <div className="rounded-xl border border-gray-200 p-6 space-y-5">
          <div className="flex justify-between items-start">
            <div>
              <p className="font-mono text-sm text-gray-500">{order.reference}</p>
              <h2 className="text-lg font-semibold">{order.packageName}</h2>
              <p className="text-sm text-gray-600">{formatPrice(order.priceCents, order.currency)}</p>
            </div>
            <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-medium">
              {order.paymentStatus}
            </span>
          </div>

          {isCancelled ? (
            <div className="rounded-lg bg-red-50 border border-red-200 p-4 text-sm text-red-700">
              This order was cancelled.
            </div>
          ) : (
            <div>
              <p className="text-sm font-medium mb-2">Progress</p>
              <div className="flex flex-wrap items-center gap-1">
                {ORDER_FLOW.map((s, i) => {
                  const done = i < stepIndex;
                  const active = i === stepIndex;
                  return (
                    <div key={s} className="flex items-center gap-1 shrink-0">
                      <div
                        className={`flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium ${
                          done
                            ? "bg-emerald-100 text-emerald-700"
                            : active
                            ? "bg-emerald-600 text-white"
                            : "bg-slate-100 text-slate-400"
                        }`}
                      >
                        <span
                          className={`w-4 h-4 rounded-full flex items-center justify-center text-[10px] ${
                            done
                              ? "bg-emerald-500 text-white"
                              : active
                              ? "bg-white text-emerald-600"
                              : "bg-slate-300 text-white"
                          }`}
                        >
                          {done ? "✓" : i + 1}
                        </span>
                        {ORDER_FLOW_LABELS[s]}
                      </div>
                      {i < ORDER_FLOW.length - 1 && <span className="text-slate-300">›</span>}
                    </div>
                  );
                })}
              </div>
              <p className="text-sm mt-3">
                Current status: <strong>{order.status}</strong>
              </p>
            </div>
          )}

          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-gray-500">Submitted</p>
              <p>{new Date(order.createdAt).toLocaleDateString()}</p>
            </div>
            <div>
              <p className="text-gray-500">Expected delivery</p>
              <p>{order.expectedDelivery ? new Date(order.expectedDelivery).toLocaleDateString() : "—"}</p>
            </div>
            <div>
              <p className="text-gray-500">Payment</p>
              <p>{order.paymentStatus}</p>
            </div>
            <div>
              <p className="text-gray-500">Delivered</p>
              <p>{order.deliveredAt ? new Date(order.deliveredAt).toLocaleDateString() : "Not yet"}</p>
            </div>
          </div>

          {(order.revisedFileName || order.coverLetterFileName) && (
            <div className="space-y-2 pt-2 border-t">
              {order.revisedFileName && (
                <button
                  onClick={() => download("revised")}
                  className="w-full rounded-lg bg-emerald-600 px-4 py-2.5 text-white font-medium"
                >
                  Download revised CV
                </button>
              )}
              {order.coverLetterFileName && (
                <button
                  onClick={() => download("coverLetter")}
                  className="w-full rounded-lg bg-gray-900 px-4 py-2.5 text-white font-medium"
                >
                  Download cover letter
                </button>
              )}
            </div>
          )}

          <p className="text-center">
            <Link href="/cv-revamp/my-orders" className="text-sm text-emerald-600 hover:underline">
              View all my orders
            </Link>
          </p>
        </div>
      )}
    </main>
  );
}
