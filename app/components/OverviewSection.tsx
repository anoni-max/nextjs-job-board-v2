"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  UserCircle, Bookmark, FileText, Bell, Sparkles, Briefcase, ArrowRight, Clock, MapPin,
} from "lucide-react";
import RecommendedJobs from "./RecommendedJobs";
import type { OverviewData } from "./SeekerDashboardClient";

export default function OverviewSection({
  overview,
  onNavigate,
}: {
  overview: OverviewData;
  onNavigate: (t: string) => void;
}) {
  const [matchCount, setMatchCount] = useState<number | null>(null);

  useEffect(() => {
    fetch("/api/jobs/matches?time=week")
      .then((r) => r.json())
      .then((d) => setMatchCount(Array.isArray(d.matches) ? d.matches.length : 0))
      .catch(() => setMatchCount(0));
  }, []);

  const p = overview.profile;

  const cards = [
    {
      label: "Profile Completion",
      value: `${p.percent}%`,
      icon: UserCircle,
      tab: "profile",
      color: "bg-blue-100 text-blue-600",
    },
    {
      label: "Saved Jobs",
      value: String(overview.savedCount),
      icon: Bookmark,
      tab: "saved",
      color: "bg-amber-100 text-amber-600",
    },
    {
      label: "Job Matches",
      value: matchCount === null ? "…" : String(matchCount),
      icon: Sparkles,
      tab: "matches",
      color: "bg-purple-100 text-purple-600",
    },
    {
      label: "Job Alerts",
      value: overview.alertsActive ? "Active" : "Off",
      icon: Bell,
      tab: "alerts",
      color: "bg-green-100 text-green-600",
    },
    {
      label: "Applications",
      value: String(overview.applicationsCount),
      icon: FileText,
      tab: "overview",
      color: "bg-slate-200 text-slate-700",
    },
  ];

  return (
    <div className="space-y-8">
      {/* Summary cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
        {cards.map((c) => (
          <button
            key={c.label}
            onClick={() => onNavigate(c.tab as any)}
            className="bg-white rounded-2xl border border-gray-200 shadow-sm p-4 text-left hover:border-blue-300 transition"
          >
            <div className={`w-9 h-9 rounded-lg ${c.color} flex items-center justify-center mb-3`}>
              <c.icon className="w-5 h-5" />
            </div>
            <p className="text-2xl font-extrabold text-gray-900">{c.value}</p>
            <p className="text-xs font-semibold text-gray-500 mt-0.5">{c.label}</p>
          </button>
        ))}
      </div>

      {/* Profile completion reminder */}
      {p.percent < 100 && (
        <div className="bg-blue-50 border border-blue-100 rounded-2xl p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <UserCircle className="w-8 h-8 text-blue-600 shrink-0" />
            <div>
              <p className="font-bold text-blue-900">Complete your profile to improve your job recommendations.</p>
              <p className="text-sm text-blue-700">Add: {p.missing.slice(0, 4).join(", ")}{p.missing.length > 4 ? "…" : ""}</p>
            </div>
          </div>
          <button
            onClick={() => onNavigate("profile")}
            className="shrink-0 bg-blue-600 text-white font-bold px-4 py-2 rounded-lg hover:bg-blue-700 transition inline-flex items-center gap-1"
          >
            Complete profile <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Recently matched jobs */}
      <RecommendedJobs />

      {/* Recently saved jobs */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm">
        <div className="p-6 border-b border-gray-200 flex justify-between items-center">
          <h3 className="text-lg font-bold text-gray-900">Recently Saved</h3>
          <button onClick={() => onNavigate("saved")} className="text-sm font-bold text-blue-600 hover:underline inline-flex items-center gap-1">
            View all <ArrowRight className="w-4 h-4" />
          </button>
        </div>
        {overview.recentSavedJobs.length === 0 ? (
          <p className="p-10 text-center text-gray-500">
            You haven't saved any jobs yet. Browse matches and save jobs you like.
          </p>
        ) : (
          <div className="divide-y divide-gray-100">
            {overview.recentSavedJobs.map((j) => (
              <div key={j.id} className="p-5 flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <h4 className="font-bold text-gray-900 truncate">{j.title}</h4>
                  <div className="flex flex-wrap gap-2 mt-1 text-xs text-gray-500">
                    <span className="inline-flex items-center gap-1">{j.company}</span>
                    {j.location && (
                      <span className="inline-flex items-center gap-1"><MapPin className="w-3.5 h-3.5" />{j.location}</span>
                    )}
                    {j.expiresAt && (
                      <span className="inline-flex items-center gap-1"><Clock className="w-3.5 h-3.5" />{new Date(j.expiresAt).toLocaleDateString()}</span>
                    )}
                  </div>
                </div>
                <Link href={`/jobs/${j.id}`} className="shrink-0 text-blue-600 font-bold text-sm bg-blue-50 px-4 py-2 rounded-lg hover:bg-blue-100 transition">
                  View
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Career Toolkit quick access */}
      <div className="bg-slate-900 rounded-2xl p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div>
          <h3 className="text-lg font-bold text-white">Career Toolkit</h3>
          <p className="text-sm text-slate-300">CV tips, interview prep and job search advice.</p>
        </div>
        <button
          onClick={() => onNavigate("toolkit")}
          className="shrink-0 bg-white text-slate-900 font-bold px-4 py-2 rounded-lg hover:bg-slate-100 transition inline-flex items-center gap-1"
        >
          <Briefcase className="w-4 h-4" /> Open Toolkit
        </button>
      </div>
    </div>
  );
}
