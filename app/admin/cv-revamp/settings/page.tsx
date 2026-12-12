"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

export default function SettingsAdmin() {
  const [text, setText] = useState("");
  const [msg, setMsg] = useState("");

  useEffect(() => {
    fetch("/api/cv-revamp/settings").then((r) => r.json()).then((j) => setText(j.paymentInstructions || ""));
  }, []);

  async function save() {
    await fetch("/api/cv-revamp/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ paymentInstructions: text }),
    });
    setMsg("Saved");
    setTimeout(() => setMsg(""), 2000);
  }

  return (
    <main className="max-w-2xl mx-auto px-4 py-8">
      <Link href="/admin/cv-revamp" className="text-sm text-gray-500 hover:underline">← Requests</Link>
      <h1 className="text-2xl font-bold mt-2 mb-6">Payment Instructions</h1>
      <p className="text-sm text-gray-600 mb-3">
        Shown to customers after they place an order, and embedded in the "payment instructions" email. Leave account/phone details here (e.g. M-PESA paybill, bank details).
      </p>
      <textarea className="w-full rounded-lg border border-gray-300 px-3 py-2" rows={8}
        value={text} onChange={(e) => setText(e.target.value)} />
      <button onClick={save} className="mt-3 rounded-lg bg-emerald-600 px-4 py-2.5 text-white font-medium">
        Save {msg && <span className="ml-2 text-emerald-100">✓</span>}
      </button>
    </main>
  );
}
