"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { Save, ArrowLeft, CheckCircle2, Upload, Download, Trash2, FileText } from "lucide-react";
import { profileCompletion } from "@/lib/profileCompletion";

const inputCls = "w-full px-3 py-2 border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 text-sm";
const ALLOWED_TYPES = [
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
];
const MAX_SIZE = 3 * 1024 * 1024;

function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-sm font-bold text-gray-700 mb-1">{label}</label>
      {hint && <p className="text-xs text-gray-400 mb-1.5">{hint}</p>}
      {children}
    </div>
  );
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function ProfilePage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState("");

  const [cv, setCv] = useState<{ fileName: string; mimeType: string; size: number; uploadedAt: string } | null>(null);
  const [cvUploading, setCvUploading] = useState(false);
  const [cvError, setCvError] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  const [form, setForm] = useState({
    education: "",
    qualifications: "",
    workExperience: "",
    skills: "",
    certifications: "",
    preferredIndustries: "",
    preferredTitles: "",
    preferredLocations: "",
    preferredCountries: "",
    expectedSalary: "",
    employmentType: "",
    workPreference: "",
    cvConsent: false,
  });

  useEffect(() => {
    (async () => {
      try {
        const [profileRes, cvRes] = await Promise.all([
          fetch("/api/profile"),
          fetch("/api/profile/cv"),
        ]);

        if (profileRes.ok) {
          const data = await profileRes.json();
          if (data) {
            setForm({
              education: data.education || "",
              qualifications: data.qualifications || "",
              workExperience: data.workExperience || "",
              skills: data.skills || "",
              certifications: data.certifications || "",
              preferredIndustries: data.preferredIndustries || "",
              preferredTitles: data.preferredTitles || "",
              preferredLocations: data.preferredLocations || "",
              preferredCountries: data.preferredCountries || "",
              expectedSalary: data.expectedSalary || "",
              employmentType: data.employmentType || "",
              workPreference: data.workPreference || "",
              cvConsent: Boolean(data.cvConsent),
            });
          }
        } else {
          const data = await profileRes.json().catch(() => ({}));
          setStatus("❌ " + (data.error || "Failed to load profile."));
        }

        if (cvRes.ok) {
          const cvData = await cvRes.json();
          if (cvData.cv) {
            setCv({
              fileName: cvData.cv.fileName,
              mimeType: cvData.cv.mimeType,
              size: cvData.cv.size,
              uploadedAt: cvData.cv.uploadedAt,
            });
          }
        }
      } catch (e) {
        console.error("Failed to load", e);
        setStatus("❌ Network error while loading.");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setStatus("");
    try {
      const res = await fetch("/api/profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        setStatus("✅ Profile saved.");
      } else {
        setStatus("❌ " + (data.error || "Failed to save."));
      }
    } catch (e) {
      setStatus("❌ Network error.");
    } finally {
      setSaving(false);
    }
  }

  function onFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setCvError("");

    if (!ALLOWED_TYPES.includes(file.type)) {
      setCvError("Only PDF or DOC/DOCX files are allowed.");
      return;
    }
    if (file.size > MAX_SIZE) {
      setCvError("File too large (max 3 MB).");
      return;
    }

    const reader = new FileReader();
    reader.onload = async () => {
      const dataUrl = reader.result as string;
      const base64 = dataUrl.split(",")[1] || "";
      await uploadCv(file.name, file.type, base64);
    };
    reader.onerror = () => setCvError("Failed to read the file.");
    reader.readAsDataURL(file);

    if (fileRef.current) fileRef.current.value = "";
  }

  async function uploadCv(fileName: string, mimeType: string, data: string) {
    setCvUploading(true);
    setCvError("");
    try {
      const res = await fetch("/api/profile/cv", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fileName, mimeType, data }),
      });
      const resData = await res.json().catch(() => ({}));
      if (res.ok) {
        setCv({
          fileName: resData.fileName,
          mimeType: resData.mimeType,
          size: resData.size,
          uploadedAt: new Date().toISOString(),
        });
      } else {
        setCvError("❌ " + (resData.error || "Upload failed."));
      }
    } catch (e) {
      setCvError("❌ Network error during upload.");
    } finally {
      setCvUploading(false);
    }
  }

  async function downloadCv() {
    try {
      const res = await fetch("/api/profile/cv");
      const data = await res.json().catch(() => ({}));
      const cvData = data.cv;
      if (!cvData || !cvData.data) {
        setCvError("No CV found.");
        return;
      }
      const byteChars = atob(cvData.data);
      const bytes = new Uint8Array(byteChars.length);
      for (let i = 0; i < byteChars.length; i++) bytes[i] = byteChars.charCodeAt(i);
      const blob = new Blob([bytes], { type: cvData.mimeType });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = cvData.fileName;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch (e) {
      setCvError("Failed to download CV.");
    }
  }

  async function deleteCv() {
    setCvUploading(true);
    setCvError("");
    try {
      const res = await fetch("/api/profile/cv", { method: "DELETE" });
      if (res.ok) {
        setCv(null);
      } else {
        const data = await res.json().catch(() => ({}));
        setCvError("❌ " + (data.error || "Delete failed."));
      }
    } catch (e) {
      setCvError("❌ Network error.");
    } finally {
      setCvUploading(false);
    }
  }

  const set = (key: string, value: string | boolean) => setForm((f) => ({ ...f, [key]: value }));

  const completion = profileCompletion(form, { hasCv: !!cv });

  if (loading) {
    return (
      <main className="min-h-screen bg-slate-50 flex items-center justify-center">
        <p className="text-gray-500">Loading profile…</p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50 py-12 px-4">
      <div className="max-w-2xl mx-auto">
        <Link href="/dashboard" className="text-blue-600 hover:underline mb-4 inline-flex items-center gap-2 font-medium">
          <ArrowLeft className="w-4 h-4" /> Back to dashboard
        </Link>
        <h1 className="text-3xl font-extrabold text-gray-900 mb-2">Your Profile</h1>
        <p className="text-gray-500 mb-6">Tell us about yourself so we can find the best jobs for you.</p>

        {/* Completion progress */}
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6 mb-6">
          <div className="flex items-center justify-between mb-2">
            <h2 className="font-bold text-gray-900">Profile completeness</h2>
            <span className="text-lg font-extrabold text-blue-600">{completion.percent}%</span>
          </div>
          <div className="h-2.5 bg-gray-100 rounded-full overflow-hidden">
            <div className="h-full bg-blue-600 rounded-full transition-all duration-300" style={{ width: `${completion.percent}%` }} />
          </div>
          {completion.missing.length > 0 ? (
            <p className="text-sm text-gray-500 mt-3">
              Add: {completion.missing.slice(0, 4).join(", ")}
              {completion.missing.length > 4 ? "…" : ""}
            </p>
          ) : (
            <p className="text-sm text-green-600 mt-3 inline-flex items-center gap-1">
              <CheckCircle2 className="w-4 h-4" /> Great — your profile is complete!
            </p>
          )}
        </div>

        {/* CV upload */}
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6 mb-6">
          <h2 className="font-bold text-gray-900 mb-1">Your CV</h2>
          <p className="text-xs text-gray-500 mb-4">PDF or DOC/DOCX, up to 3 MB.</p>

          <input ref={fileRef} type="file" accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document" onChange={onFileChange} className="hidden" />

          {cv ? (
            <div className="flex items-center justify-between gap-4 flex-wrap">
              <div className="flex items-center gap-3 min-w-0">
                <div className="bg-blue-50 p-3 rounded-xl shrink-0">
                  <FileText className="w-6 h-6 text-blue-600" />
                </div>
                <div className="min-w-0">
                  <p className="font-semibold text-gray-900 truncate">{cv.fileName}</p>
                  <p className="text-xs text-gray-500">
                    {formatBytes(cv.size)} · Uploaded {new Date(cv.uploadedAt).toLocaleDateString()}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button type="button" onClick={downloadCv} className="inline-flex items-center gap-1 text-sm font-bold bg-blue-600 text-white px-3 py-2 rounded-lg hover:bg-blue-700 transition">
                  <Download className="w-4 h-4" /> Download
                </button>
                <button type="button" onClick={deleteCv} disabled={cvUploading} className="inline-flex items-center gap-1 text-sm font-bold bg-white text-red-600 border border-gray-200 px-3 py-2 rounded-lg hover:bg-red-50 transition">
                  <Trash2 className="w-4 h-4" /> Remove
                </button>
              </div>
            </div>
          ) : (
            <button type="button" onClick={() => fileRef.current?.click()} disabled={cvUploading} className="w-full border-2 border-dashed border-gray-300 rounded-xl p-6 flex flex-col items-center gap-2 text-gray-500 hover:border-blue-400 hover:text-blue-600 transition">
              <Upload className="w-6 h-6" />
              <span className="font-semibold">{cvUploading ? "Uploading…" : "Upload your CV"}</span>
              <span className="text-xs">Click to choose a file</span>
            </button>
          )}

          {cv && (
            <button type="button" onClick={() => fileRef.current?.click()} disabled={cvUploading} className="mt-3 text-sm text-blue-600 font-semibold hover:underline">
              Replace CV
            </button>
          )}

          {cvError && <p className="text-red-500 text-sm mt-3">{cvError}</p>}
        </div>

        <form onSubmit={handleSave} className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6 space-y-5">
          <Field label="Education" hint="e.g. BSc. Electrical Engineering, University of Nairobi">
            <textarea value={form.education} onChange={(e) => set("education", e.target.value)} rows={2} className={inputCls} />
          </Field>

          <Field label="Qualifications">
            <textarea value={form.qualifications} onChange={(e) => set("qualifications", e.target.value)} rows={2} className={inputCls} />
          </Field>

          <Field label="Work Experience" hint="Roles, companies and years">
            <textarea value={form.workExperience} onChange={(e) => set("workExperience", e.target.value)} rows={3} className={inputCls} />
          </Field>

          <Field label="Skills" hint="Separate with commas, e.g. Python, Electrical wiring, Customer service">
            <textarea value={form.skills} onChange={(e) => set("skills", e.target.value)} rows={2} className={inputCls} />
          </Field>

          <Field label="Certifications">
            <input value={form.certifications} onChange={(e) => set("certifications", e.target.value)} className={inputCls} />
          </Field>

          <Field label="Preferred Industries" hint="e.g. Engineering, Finance, Healthcare">
            <input value={form.preferredIndustries} onChange={(e) => set("preferredIndustries", e.target.value)} className={inputCls} />
          </Field>

          <Field label="Preferred Job Titles">
            <input value={form.preferredTitles} onChange={(e) => set("preferredTitles", e.target.value)} className={inputCls} />
          </Field>

          <Field label="Preferred Locations" hint="e.g. Nairobi, Mombasa">
            <input value={form.preferredLocations} onChange={(e) => set("preferredLocations", e.target.value)} className={inputCls} />
          </Field>

          <Field label="Preferred Countries">
            <input value={form.preferredCountries} onChange={(e) => set("preferredCountries", e.target.value)} className={inputCls} />
          </Field>

          <Field label="Expected Salary" hint="e.g. KSh 50,000 - 80,000">
            <input value={form.expectedSalary} onChange={(e) => set("expectedSalary", e.target.value)} className={inputCls} />
          </Field>

          <Field label="Employment Type">
            <select value={form.employmentType} onChange={(e) => set("employmentType", e.target.value)} className={inputCls}>
              <option value="">Any</option>
              <option>Full-time</option>
              <option>Part-time</option>
              <option>Contract</option>
              <option>Internship</option>
            </select>
          </Field>

          <Field label="Work Preference">
            <select value={form.workPreference} onChange={(e) => set("workPreference", e.target.value)} className={inputCls}>
              <option value="">Any</option>
              <option>Remote</option>
              <option>Hybrid</option>
              <option>On-site</option>
            </select>
          </Field>

          <label className="flex items-start gap-2 text-sm text-gray-700">
            <input type="checkbox" checked={form.cvConsent} onChange={(e) => set("cvConsent", e.target.checked)} className="mt-0.5" />
            I consent to KaziSpot using my profile information to recommend jobs.
          </label>

          <button type="submit" disabled={saving} className="w-full bg-blue-600 text-white font-bold py-3 rounded-xl hover:bg-blue-700 transition disabled:bg-blue-300 flex items-center justify-center gap-2">
            <Save className="w-4 h-4" /> {saving ? "Saving..." : "Save Profile"}
          </button>

          {status && <p className="text-center font-medium">{status}</p>}

          {status.startsWith("✅") && (
            <Link href="/matches" className="block text-center text-blue-600 font-bold hover:underline">
              View your matches →
            </Link>
          )}
        </form>
      </div>
    </main>
  );
}
