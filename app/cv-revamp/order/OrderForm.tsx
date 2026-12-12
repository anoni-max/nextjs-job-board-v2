"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { formatPrice, formatDelivery } from "@/lib/cvrevamp";

type Pkg = {
  id: string;
  slug: string;
  name: string;
  description: string;
  includes: string;
  priceCents: number;
  currency: string;
  deliveryHours: number;
};

export default function OrderForm({
  prefillName,
  prefillEmail,
}: {
  prefillName: string;
  prefillEmail: string;
}) {
  const params = useSearchParams();
  const [packages, setPackages] = useState<Pkg[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(params.get("package") || "");
  const [form, setForm] = useState({
    name: prefillName || "",
    email: prefillEmail || "",
    targetRole: "",
    targetCountry: "",
    linkedin: "",
    instructions: "",
  });
  const [consent, setConsent] = useState(false);
  const [file, setFile] = useState<{ fileName: string; mimeType: string; data: string } | null>(null);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<{ reference: string } | null>(null);
  const [paymentInstructions, setPaymentInstructions] = useState("");

  useEffect(() => {
    (async () => {
      const r = await fetch("/api/cv-revamp/packages");
      const j = await r.json();
      setPackages(j.packages || []);
      if (!selected && j.packages?.[0]) setSelected(j.packages[0].slug);
      setLoading(false);
      const s = await fetch("/api/cv-revamp/settings").then((x) => x.json());
      setPaymentInstructions(s.paymentInstructions || "");
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    setError("");
    if (!f) return;
    const allowed = [
      "application/pdf",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ];
    if (!allowed.includes(f.type)) {
      setError("Only PDF or DOC/DOCX files are allowed");
      return;
    }
    if (f.size > 5 * 1024 * 1024) {
      setError("File too large (max 5 MB)");
      return;
    }
    const data = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result).split(",")[1] || "");
      reader.onerror = reject;
      reader.readAsDataURL(f);
    });
    setFile({ fileName: f.name, mimeType: f.type, data });
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!file) {
      setError("Please attach your CV");
      return;
    }
    if (!consent) {
      setError("Please consent to KaziSpot processing your CV");
      return;
    }
    setSubmitting(true);
    const res = await fetch("/api/cv-revamp/order", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, packageSlug: selected, consent, ...file }),
    });
    const j = await res.json();
    setSubmitting(false);
    if (!res.ok) {
      setError(j.error || "Something went wrong");
      return;
    }
    setResult(j);
  }

  const pkg = packages.find((p) => p.slug === selected);

  if (result) {
    return (
      <div className="max-w-xl mx-auto p-8 text-center">
        <div className="text-5xl mb-4">🎉</div>
        <h1 className="text-2xl font-bold">Order received!</h1>
        <p className="mt-2 text-gray-600">Save your reference number:</p>
        <p className="mt-2 text-2xl font-mono bg-gray-100 rounded-lg px-4 py-2">{result.reference}</p>
        {paymentInstructions && (
          <div className="mt-6 text-left rounded-lg border border-gray-200 p-4 whitespace-pre-line text-sm text-gray-700">
            <strong>Payment instructions</strong>
            <p className="mt-2">{paymentInstructions}</p>
          </div>
        )}
        <div className="mt-6 flex flex-col sm:flex-row gap-3 justify-center">
          <Link href="/cv-revamp/my-orders" className="rounded-lg bg-emerald-600 px-6 py-2.5 text-white font-medium">
            My CV Revamp Orders
          </Link>
          <Link href="/cv-revamp/track" className="rounded-lg bg-gray-100 px-6 py-2.5 text-gray-700 font-medium">
            Track this order
          </Link>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="max-w-xl mx-auto px-4 py-10 space-y-4">
      <h1 className="text-2xl font-bold">Submit your CV Revamp order</h1>

      <div>
        <label className="block text-sm font-medium mb-1">Package</label>
        <select
          value={selected}
          onChange={(e) => setSelected(e.target.value)}
          className="w-full rounded-lg border border-gray-300 px-3 py-2"
        >
          {packages.map((p) => (
            <option key={p.id} value={p.slug}>
              {p.name} — {formatPrice(p.priceCents, p.currency)}
            </option>
          ))}
        </select>
        {pkg && (
          <div className="mt-2 rounded-lg bg-slate-50 border border-slate-100 p-3 text-sm">
            <p className="font-semibold">{formatPrice(pkg.priceCents, pkg.currency)}</p>
            <p className="text-gray-500 text-xs">Delivery: {formatDelivery(pkg.deliveryHours)}</p>
            <ul className="mt-2 text-gray-600 text-xs space-y-1">
              {pkg.includes.split("\n").filter(Boolean).map((l, i) => (
                <li key={i}>• {l}</li>
              ))}
            </ul>
          </div>
        )}
      </div>

      <input
        className="w-full rounded-lg border border-gray-300 px-3 py-2"
        placeholder="Full name *"
        value={form.name}
        onChange={(e) => setForm({ ...form, name: e.target.value })}
        required
        readOnly
      />
      <input
        className="w-full rounded-lg border border-gray-300 px-3 py-2 bg-slate-50"
        type="email"
        placeholder="Email address *"
        value={form.email}
        readOnly
      />
      <input
        className="w-full rounded-lg border border-gray-300 px-3 py-2"
        placeholder="Target job title / career field *"
        value={form.targetRole}
        onChange={(e) => setForm({ ...form, targetRole: e.target.value })}
        required
      />

      <div className="grid md:grid-cols-2 gap-4">
        <input
          className="rounded-lg border border-gray-300 px-3 py-2"
          placeholder="Target country (optional)"
          value={form.targetCountry}
          onChange={(e) => setForm({ ...form, targetCountry: e.target.value })}
        />
        <input
          className="rounded-lg border border-gray-300 px-3 py-2"
          placeholder="LinkedIn profile (optional)"
          value={form.linkedin}
          onChange={(e) => setForm({ ...form, linkedin: e.target.value })}
        />
      </div>

      <textarea
        className="w-full rounded-lg border border-gray-300 px-3 py-2"
        rows={3}
        placeholder="Additional instructions (optional)"
        value={form.instructions}
        onChange={(e) => setForm({ ...form, instructions: e.target.value })}
      />

      <div>
        <label className="block text-sm font-medium mb-1">
          Upload your current CV (PDF / DOC / DOCX, max 5 MB) *
        </label>
        <input
          type="file"
          accept=".pdf,.doc,.docx"
          onChange={onFile}
          className="w-full text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-gray-900 file:px-4 file:py-2 file:text-white"
        />
        {file && <p className="text-xs text-gray-500 mt-1">Attached: {file.fileName}</p>}
      </div>

      <label className="flex items-start gap-2 text-sm text-gray-700">
        <input
          type="checkbox"
          checked={consent}
          onChange={(e) => setConsent(e.target.checked)}
          className="mt-1"
        />
        <span>
          I consent to KaziSpot processing my CV and the details above for this CV revamp
          service, and understand it will be accessed only by the team working on my order. *
        </span>
      </label>

      {error && <p className="text-red-600 text-sm">{error}</p>}

      <button
        disabled={loading || submitting}
        className="w-full rounded-lg bg-emerald-600 px-4 py-3 text-white font-semibold disabled:opacity-50 hover:bg-emerald-700"
      >
        {submitting ? "Submitting…" : "Submit order"}
      </button>
    </form>
  );
}
