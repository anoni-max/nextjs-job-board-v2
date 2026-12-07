"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function RoleSwitcher({ currentRole }: { currentRole: string }) {
  const router = useRouter();
  const [company, setCompany] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const isEmployer = currentRole === "EMPLOYER";
  const targetRole = isEmployer ? "SEEKER" : "EMPLOYER";
  const needsCompany = targetRole === "EMPLOYER";

  async function handleSwitch() {
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/user/role", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role: targetRole, company }),
      });

      if (!res.ok) {
        const data = await res.json();
        setError(data.error || "Failed to switch account type");
        setLoading(false);
        return;
      }

      router.push(targetRole === "EMPLOYER" ? "/employer-dashboard" : "/seeker-dashboard");
      router.refresh();
    } catch {
      setError("Network error. Try again.");
      setLoading(false);
    }
  }

  return (
    <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm mb-8">
      <h2 className="text-lg font-bold text-gray-900">Account type</h2>
      <p className="text-sm text-gray-500 mt-1">
        You are currently using KaziSpot as a{" "}
        <span className="font-semibold text-gray-700">
          {isEmployer ? "Employer" : "Job Seeker"}
        </span>
        .
      </p>

      {needsCompany && (
        <div className="mt-4">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Company name (required to hire)
          </label>
          <input
            value={company}
            onChange={(e) => setCompany(e.target.value)}
            placeholder="e.g. Safaricom"
            className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none bg-slate-50"
          />
        </div>
      )}

      {error && <p className="text-red-500 text-sm mt-3">{error}</p>}

      <button
        onClick={handleSwitch}
        disabled={loading || (needsCompany && !company.trim())}
        className="mt-4 w-full sm:w-auto bg-blue-600 text-white font-bold py-2.5 px-6 rounded-xl hover:bg-blue-700 transition disabled:bg-blue-400"
      >
        {loading ? "Switching..." : isEmployer ? "Switch to Job Seeker" : "Switch to Employer"}
      </button>
    </div>
  );
}
