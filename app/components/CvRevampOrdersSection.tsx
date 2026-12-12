"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ORDER_FLOW, ORDER_FLOW_LABELS, formatPrice } from "@/lib/cvrevamp";

type Order = {
  id: string;
  reference: string;
  packageName: string;
  priceCents: number;
  currency: string;
  targetRole?: string | null;
  status: string;
  paymentStatus: string;
  createdAt: string;
  deliveredAt?: string | null;
  expectedDelivery?: string | null;
  revisedFileName?: string | null;
  coverLetterFileName?: string | null;
};

export default function CvRevampOrdersSection() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function load() {
    setLoading(true);
    setError("");
    try {
      const r = await fetch("/api/cv-revamp/orders");
      if (!r.ok) throw new Error("Failed");
      const j = await r.json();
      setOrders(j.orders || []);
    } catch {
      setError("Could not load your orders.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function downloadFile(reference: string, file: string) {
    const res = await fetch("/api/cv-revamp/download", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reference, file }),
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
    a.href = url;
    a.download = name;
    a.click();
    URL.revokeObjectURL(url);
  }

  const stepIndex = (status: string) => {
    const i = ORDER_FLOW.indexOf(status);
    return i === -1 ? 0 : i;
  };

  if (loading) return <p className="text-sm text-slate-500">Loading your orders…</p>;

  if (orders.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-slate-300 p-8 text-center">
        <p className="text-slate-600">You haven't placed any CV Revamp orders yet.</p>
        <Link
          href="/cv-revamp"
          className="mt-4 inline-block rounded-lg bg-emerald-600 px-5 py-2.5 text-white font-medium hover:bg-emerald-700"
        >
          Get your CV revamped
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {error && <p className="text-red-600 text-sm">{error}</p>}
      {orders.map((o) => (
        <div key={o.id} className="rounded-xl border border-slate-200 p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="font-mono text-xs text-slate-400">{o.reference}</p>
              <h3 className="font-semibold text-slate-900">{o.packageName}</h3>
              {o.targetRole && <p className="text-sm text-slate-500">{o.targetRole}</p>}
            </div>
            <div className="text-right">
              <p className="font-semibold">{formatPrice(o.priceCents, o.currency)}</p>
              <span
                className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${
                  o.paymentStatus === "Paid"
                    ? "bg-emerald-100 text-emerald-700"
                    : "bg-amber-100 text-amber-700"
                }`}
              >
                {o.paymentStatus}
              </span>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-1">
            {ORDER_FLOW.map((s, i) => {
              const done = i < stepIndex(o.status);
              const active = i === stepIndex(o.status);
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

          <div className="mt-3 grid grid-cols-2 gap-3 text-sm text-slate-600">
            <div>
              <p className="text-slate-400 text-xs">Submitted</p>
              <p>{new Date(o.createdAt).toLocaleDateString()}</p>
            </div>
            <div>
              <p className="text-slate-400 text-xs">Expected delivery</p>
              <p>{o.expectedDelivery ? new Date(o.expectedDelivery).toLocaleDateString() : "—"}</p>
            </div>
          </div>

          {(o.revisedFileName || o.coverLetterFileName) && (
            <div className="mt-4 flex flex-wrap gap-2 border-t border-slate-100 pt-3">
              {o.revisedFileName && (
                <button
                  onClick={() => downloadFile(o.reference, "revised")}
                  className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700"
                >
                  Download revised CV
                </button>
              )}
              {o.coverLetterFileName && (
                <button
                  onClick={() => downloadFile(o.reference, "coverLetter")}
                  className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800"
                >
                  Download cover letter
                </button>
              )}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
