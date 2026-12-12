"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Briefcase, User, ArrowRight } from "lucide-react";
import { trackEvent } from "@/lib/analytics";

const inputCls = "w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none bg-slate-50 text-gray-900";

export default function Register() {
  const router = useRouter();

  // Read callbackUrl once (e.g. sent by /signin when a visitor wants CV Revamp)
  const [callbackUrl] = useState(() => {
    if (typeof window !== "undefined") {
      const p = new URLSearchParams(window.location.search);
      const cb = p.get("callbackUrl");
      if (cb) return decodeURIComponent(cb);
    }
    return "/dashboard";
  });

  const [role, setRole] = useState<"SEEKER" | "EMPLOYER">(() => {
    if (typeof window !== "undefined") {
      const p = new URLSearchParams(window.location.search);
      if (p.get("role") === "EMPLOYER") return "EMPLOYER";
    }
    return "SEEKER";
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    country: "",
    phone: "",
    company: "",
    website: "",
    industry: "",
    description: "",
    professionalField: "",
    education: "",
    preferredLocation: "",
  });

  useEffect(() => {
    trackEvent("register_page_view", { role });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const set = (key: string, value: string) => setForm((f) => ({ ...f, [key]: value }));

  async function handleGoogleRegister() {
    setLoading(true);
    if (role === "EMPLOYER") {
      // Keep employer role wiring; return to the original destination afterwards.
      const callback =
        `/api/register/callback?role=EMPLOYER&company=${encodeURIComponent(form.company)}` +
        `&returnTo=${encodeURIComponent(callbackUrl)}`;
      await signIn("google", { callbackUrl: callback });
    } else {
      // Job Seeker: NextAuth's Google sign-in already creates a SEEKER account.
      // Go straight to the intended destination (e.g. /cv-revamp/order?package=basic).
      await signIn("google", { callbackUrl });
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          role,
          name: form.name,
          email: form.email,
          password: form.password,
          country: form.country,
          phone: form.phone,
          company: form.company,
          website: form.website,
          industry: form.industry,
          description: form.description,
          professionalField: form.professionalField,
          education: form.education,
          preferredLocation: form.preferredLocation,
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "Failed to create account");
        setLoading(false);
        return;
      }

      const signInRes = await signIn("credentials", {
        email: form.email,
        password: form.password,
        redirect: false,
      });

      if (signInRes?.error) {
        router.push(`/signin?callbackUrl=${encodeURIComponent(callbackUrl)}`);
      } else {
        trackEvent("register_completed", { role });
        router.push(callbackUrl);
        router.refresh();
      }
    } catch (e) {
      setError("Network error. Try again.");
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-slate-50 flex items-center justify-center p-4 py-12">
      <div className="bg-white p-8 md:p-10 rounded-3xl shadow-xl max-w-md w-full border border-gray-100">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-extrabold text-gray-900 mb-2">Join KaziSpot</h1>
          <p className="text-gray-500 text-sm">Create an account to get started.</p>
        </div>

        {/* Role Selection */}
        <div className="grid grid-cols-2 gap-4 mb-8">
          <button
            type="button"
            onClick={() => setRole("SEEKER")}
            className={`flex flex-col items-center justify-center p-4 rounded-2xl border-2 transition ${
              role === "SEEKER" ? "border-blue-600 bg-blue-50" : "border-gray-200 hover:border-gray-300"
            }`}
          >
            <User className={`w-8 h-8 mb-2 ${role === "SEEKER" ? "text-blue-600" : "text-gray-400"}`} />
            <span className={`font-bold ${role === "SEEKER" ? "text-blue-900" : "text-gray-600"}`}>Job Seeker</span>
            <span className="text-[10px] text-center mt-1 text-gray-500">I want to find a job</span>
          </button>

          <button
            type="button"
            onClick={() => setRole("EMPLOYER")}
            className={`flex flex-col items-center justify-center p-4 rounded-2xl border-2 transition ${
              role === "EMPLOYER" ? "border-blue-600 bg-blue-50" : "border-gray-200 hover:border-gray-300"
            }`}
          >
            <Briefcase className={`w-8 h-8 mb-2 ${role === "EMPLOYER" ? "text-blue-600" : "text-gray-400"}`} />
            <span className={`font-bold ${role === "EMPLOYER" ? "text-blue-900" : "text-gray-600"}`}>Employer</span>
            <span className="text-[10px] text-center mt-1 text-gray-500">I want to hire talent</span>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {role === "EMPLOYER" && (
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">Company name *</label>
              <input value={form.company} onChange={(e) => set("company", e.target.value)} required placeholder="e.g. Safaricom" className={inputCls} />
            </div>
          )}

          <div>
            <label className="block text-sm font-bold text-gray-700 mb-1">
              {role === "EMPLOYER" ? "Contact person's full name *" : "Full name *"}
            </label>
            <input value={form.name} onChange={(e) => set("name", e.target.value)} required placeholder="Your name" className={inputCls} />
          </div>

          <div>
            <label className="block text-sm font-bold text-gray-700 mb-1">
              {role === "EMPLOYER" ? "Business email *" : "Email *"}
            </label>
            <input type="email" value={form.email} onChange={(e) => set("email", e.target.value)} required placeholder="you@example.com" className={inputCls} />
          </div>

          <div>
            <label className="block text-sm font-bold text-gray-700 mb-1">Password *</label>
            <input type="password" value={form.password} onChange={(e) => set("password", e.target.value)} required minLength={6} placeholder="At least 6 characters" className={inputCls} />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">Country *</label>
              <input value={form.country} onChange={(e) => set("country", e.target.value)} required placeholder="e.g. Kenya" className={inputCls} />
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">Phone</label>
              <input value={form.phone} onChange={(e) => set("phone", e.target.value)} placeholder="+254..." className={inputCls} />
            </div>
          </div>

          {role === "SEEKER" && (
            <>
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">Professional field</label>
                <input value={form.professionalField} onChange={(e) => set("professionalField", e.target.value)} placeholder="e.g. Engineering, Healthcare" className={inputCls} />
              </div>
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">Education level</label>
                <input value={form.education} onChange={(e) => set("education", e.target.value)} placeholder="e.g. Diploma, BSc" className={inputCls} />
              </div>
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">Preferred job location</label>
                <input value={form.preferredLocation} onChange={(e) => set("preferredLocation", e.target.value)} placeholder="e.g. Nairobi" className={inputCls} />
              </div>
            </>
          )}

          {role === "EMPLOYER" && (
            <>
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">Company website</label>
                <input value={form.website} onChange={(e) => set("website", e.target.value)} placeholder="https://..." className={inputCls} />
              </div>
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">Industry</label>
                <input value={form.industry} onChange={(e) => set("industry", e.target.value)} placeholder="e.g. Technology, Finance" className={inputCls} />
              </div>
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">Company description</label>
                <textarea value={form.description} onChange={(e) => set("description", e.target.value)} rows={3} placeholder="Briefly describe your company" className={inputCls} />
              </div>
            </>
          )}

          {error && <p className="text-red-500 text-sm font-medium text-center">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 text-white font-bold py-3 rounded-xl hover:bg-blue-700 transition disabled:bg-blue-400"
          >
            {loading ? "Creating account..." : "Create account"}
          </button>
        </form>

        <div className="flex items-center gap-3 my-5">
          <div className="h-px bg-gray-200 flex-1" />
          <span className="text-xs text-gray-400 font-medium">or</span>
          <div className="h-px bg-gray-200 flex-1" />
        </div>

        <button
          type="button"
          onClick={handleGoogleRegister}
          disabled={loading}
          className="w-full flex items-center justify-center gap-3 bg-white border-2 border-gray-200 text-gray-700 font-bold py-3.5 rounded-xl hover:bg-gray-50 transition shadow-sm"
        >
          <svg className="w-5 h-5" viewBox="0 0 24 24">
            <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
            <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
            <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
            <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
          </svg>
          Continue with Google
          <ArrowRight className="w-4 h-4 ml-auto text-gray-400" />
        </button>

        <p className="text-center text-sm mt-8 text-gray-600">
          Already have an account?{" "}
          <Link
            href={callbackUrl !== "/dashboard" ? `/signin?callbackUrl=${encodeURIComponent(callbackUrl)}` : "/signin"}
            className="text-blue-600 font-bold hover:underline"
          >
            Log in
          </Link>
        </p>
      </div>
    </main>
  );
}
