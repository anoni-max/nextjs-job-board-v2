"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CV_STATUSES, PAYMENT_STATUSES } from "@/lib/cvrevamp";

export default function AdminCvRevamp() {
  const [orders, setOrders] = useState<any[]>([]);
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("");
  const [payment, setPayment] = useState("");

  async function load() {
    const p = new URLSearchParams();
    if (q) p.set("q", q);
    if (status) p.set("status", status);
    if (payment) p.set("payment", payment);
    const r = await fetch(`/api/cv-revamp/admin/orders?${p.toString()}`);
    if (r.ok) setOrders((await r.json()).orders);
  }

  useEffect(() => { load(); }, []);

  return (
    <main className="max-w-6xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">CV Revamp Requests</h1>
        <div className="flex gap-2">
          <Link href="/admin/cv-revamp/packages" className="rounded-lg bg-gray-100 px-3 py-2 text-sm font-medium">Packages</Link>
          <Link href="/admin/cv-revamp/settings" className="rounded-lg bg-gray-100 px-3 py-2 text-sm font-medium">Payment instructions</Link>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 mb-4">
        <input className="rounded-lg border border-gray-300 px-3 py-2 text-sm flex-1 min-w-[200px]"
          placeholder="Search name, email, reference" value={q} onChange={(e) => setQ(e.target.value)} />
        <select className="rounded-lg border border-gray-300 px-3 py-2 text-sm" value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">All statuses</option>
          {CV_STATUSES.map((s) => <option key={s}>{s}</option>)}
        </select>
        <select className="rounded-lg border border-gray-300 px-3 py-2 text-sm" value={payment} onChange={(e) => setPayment(e.target.value)}>
          <option value="">All payments</option>
          {PAYMENT_STATUSES.map((s) => <option key={s}>{s}</option>)}
        </select>
        <button onClick={load} className="rounded-lg bg-gray-900 px-4 py-2 text-white text-sm font-medium">Filter</button>
      </div>

      <div className="space-y-3">
        {orders.map((o) => (
          <Link key={o.id} href={`/admin/cv-revamp/${o.id}`}
            className="block rounded-xl border border-gray-200 p-4 hover:border-emerald-500">
            <div className="flex justify-between items-center">
              <div>
                <p className="font-mono text-xs text-gray-500">{o.reference}</p>
                <p className="font-semibold">{o.name} <span className="text-gray-400 font-normal">· {o.email}</span></p>
                <p className="text-sm text-gray-600">{o.packageName}</p>
              </div>
              <div className="text-right text-sm">
                <p>{o.status}</p>
                <p className={o.paymentStatus === "Paid" ? "text-emerald-600" : "text-amber-600"}>{o.paymentStatus}</p>
              </div>
            </div>
          </Link>
        ))}
        {orders.length === 0 && <p className="text-gray-500">No orders match.</p>}
      </div>
    </main>
  );
}
