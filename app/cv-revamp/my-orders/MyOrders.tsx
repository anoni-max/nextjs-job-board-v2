"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { formatPrice } from "@/lib/cvrevamp";

export default function MyOrders() {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/cv-revamp/orders").then((r) => r.json()).then((j) => {
      setOrders(j.orders || []);
      setLoading(false);
    });
  }, []);

  if (loading) return <div className="max-w-2xl mx-auto p-8">Loading…</div>;

  return (
    <main className="max-w-2xl mx-auto px-4 py-10">
      <h1 className="text-2xl font-bold mb-6">My CV Revamp orders</h1>
      {orders.length === 0 && (
        <p className="text-gray-600">
          No orders yet. <Link href="/cv-revamp" className="text-emerald-600 underline">Get started</Link>
        </p>
      )}
      <div className="space-y-4">
        {orders.map((o) => (
          <div key={o.id} className="rounded-xl border border-gray-200 p-4">
            <div className="flex justify-between">
              <div>
                <p className="font-mono text-xs text-gray-500">{o.reference}</p>
                <p className="font-semibold">{o.packageName}</p>
                <p className="text-sm text-gray-600">{formatPrice(o.priceCents, o.currency)}</p>
              </div>
              <div className="text-right text-sm">
                <p>{o.status}</p>
                <p className="text-gray-500">{o.paymentStatus}</p>
              </div>
            </div>
            <div className="mt-2 text-xs text-gray-400">
              Submitted {new Date(o.createdAt).toLocaleDateString()}
              {o.revisedFileName ? " · Revised CV ready" : ""}
              {o.coverLetterFileName ? " · Cover letter ready" : ""}
            </div>
          </div>
        ))}
      </div>
    </main>
  );
}
