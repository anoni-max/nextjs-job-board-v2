"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Loader2 } from "lucide-react";

type Role = "EMPLOYER" | "SEEKER";

type SmartCTAProps = {
  href: string;            // where UNAUTHENTICATED users go
  label: string;
  className?: string;
  role?: Role;             // the role this action targets
  destination?: string;    // where ALREADY-correct-role users go (default /dashboard)
  onNavigate?: () => void;
};

const DEFAULT_CLASS =
  "inline-flex items-center justify-center gap-2 font-bold py-2.5 px-4 rounded-lg text-sm text-white bg-blue-600 hover:bg-blue-700 transition";

export default function SmartCTA({
  href,
  label,
  className = DEFAULT_CLASS,
  role,
  destination = "/dashboard",
  onNavigate,
}: SmartCTAProps) {
  const router = useRouter();
  const [session, setSession] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const [showSwitch, setShowSwitch] = useState(false);
  const [switching, setSwitching] = useState(false);
  const [company, setCompany] = useState("");
  const [error, setError] = useState("");

  const targetRole: Role =
    role ?? (href.toUpperCase().includes("EMPLOYER") ? "EMPLOYER" : "SEEKER");

  useEffect(() => {
    let active = true;
    fetch("/api/auth/session")
      .then((r) => r.json())
      .then((data) => {
        if (!active) return;
        // NextAuth returns {} when unauthenticated, { user: {...} } when signed in.
        setSession(data && (data.user || data.email) ? data : null);
      })
      .catch(() => {
        if (active) setSession(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const currentRole = (session?.user?.role as Role) ?? null;
  const isAdmin = session?.user?.isAdmin === true;

  if (loading) {
    return (
      <button disabled className={`${className} opacity-60 cursor-wait`}>
        <Loader2 className="w-4 h-4 animate-spin" /> Checking…
      </button>
    );
  }

  // CASE A: not signed in → register / destination for guests
  if (!session) {
    return (
      <a href={href} className={className} onClick={() => onNavigate?.()}>
        {label} <ArrowRight className="w-4 h-4" />
      </a>
    );
  }

  // CASE B / D: already the right role, or admin → destination (never login)
  if (isAdmin || currentRole === targetRole) {
    return (
      <a href={destination} className={className} onClick={() => onNavigate?.()}>
        {label} <ArrowRight className="w-4 h-4" />
      </a>
    );
  }

  // CASE C: different role → explain + explicit switch (never silent)
  async function confirmSwitch() {
    setSwitching(true);
    setError("");
    try {
      const res = await fetch("/api/user/role", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role: targetRole, company }),
      });
      if (res.ok) {
        onNavigate?.();
        router.push(destination);
        router.refresh();
      } else {
        const d = await res.json().catch(() => ({}));
        setError(d.error || "Failed to switch account type.");
        setSwitching(false);
      }
    } catch {
      setError("Network error.");
      setSwitching(false);
    }
  }

  return (
    <>
      <button onClick={() => setShowSwitch(true)} className={className}>
        {label} <ArrowRight className="w-4 h-4" />
      </button>

      {showSwitch && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl w-full max-w-sm p-6">
            <h3 className="text-lg font-extrabold text-gray-900">Switch account type</h3>
            <p className="text-sm text-gray-500 mt-1">
              You are signed in as a{" "}
              <strong>{currentRole === "EMPLOYER" ? "Employer" : "Job Seeker"}</strong>.
              This action is for{" "}
              <strong>{targetRole === "EMPLOYER" ? "Employer" : "Job Seeker"}</strong> accounts.
            </p>

            {targetRole === "EMPLOYER" && (
              <div className="mt-4">
                <label className="block text-sm font-bold text-gray-700 mb-1">
                  Company name (optional)
                </label>
                <input
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  placeholder="e.g. Safaricom"
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                />
              </div>
            )}

            {error && <p className="text-red-500 text-sm mt-3">{error}</p>}

            <div className="flex gap-2 mt-6">
              <button
                onClick={() => setShowSwitch(false)}
                disabled={switching}
                className="flex-1 px-4 py-2 rounded-lg border border-gray-300 text-gray-700 font-semibold hover:bg-gray-100 transition"
              >
                Not now
              </button>
              <button
                onClick={confirmSwitch}
                disabled={switching}
                className="flex-1 px-4 py-2 rounded-lg bg-blue-600 text-white font-semibold hover:bg-blue-700 transition disabled:bg-blue-300 inline-flex items-center justify-center gap-2"
              >
                {switching ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
                Switch to {targetRole === "EMPLOYER" ? "Employer" : "Job Seeker"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
