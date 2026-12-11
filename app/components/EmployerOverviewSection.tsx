"use client";

import Link from "next/link";
import { Briefcase, CheckCircle2, Clock, Users, Inbox, Star, PlusCircle, ListChecks, ArrowRight, Building2 } from "lucide-react";
import type { EmployerOverview } from "./EmployerDashboardClient";

export default function EmployerOverviewSection({
  overview,
  onNavigate,
}: {
  overview: EmployerOverview;
  onNavigate: (t: string) => void;
}) {
  const cards = [
    { label: "Total Jobs", value: overview.totalJobs, icon: Briefcase, tab: "listings", color: "bg-blue-100 text-blue-600" },
    { label: "Active Jobs", value: overview.activeJobs, icon: CheckCircle2, tab: "listings", color: "bg-green-100 text-green-600" },
    { label: "Expired Jobs", value: overview.expiredJobs, icon: Clock, tab: "listings", color: "bg-slate-200 text-slate-600" },
    { label: "Applications", value: overview.totalApplications, icon: Users, tab: "applications", color: "bg-indigo-100 text-indigo-600" },
    { label: "New Applications", value: overview.newApplications, icon: Inbox, tab: "applications", color: "bg-amber-100 text-amber-600" },
    { label: "Shortlisted", value: overview.shortlisted, icon: Star, tab: "applications", color: "bg-purple-100 text-purple-600" },
  ];

  const actions = [
    { label: "Post a New Job", icon: PlusCircle, tab: "postjob" },
    { label: "Manage Job Listings", icon: ListChecks, tab: "listings" },
    { label: "View Applications", icon: Inbox, tab: "applications" },
    { label: "Edit Company Profile", icon: Building2, tab: "company" },
  ];

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">
        {cards.map((c) => (
          <button key={c.label} onClick={() => onNavigate(c.tab)} className="bg-white rounded-2xl border border-gray-200 shadow-sm p-4 text-left hover:border-blue-300 transition">
            <div className={`w-9 h-9 rounded-lg ${c.color} flex items-center justify-center mb-3`}>
              <c.icon className="w-5 h-5" />
            </div>
            <p className="text-2xl font-extrabold text-gray-900">{c.value}</p>
            <p className="text-xs font-semibold text-gray-500 mt-0.5">{c.label}</p>
          </button>
        ))}
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {actions.map((a) => (
          <button key={a.label} onClick={() => onNavigate(a.tab)} className="bg-white border border-gray-200 rounded-2xl p-4 flex items-center gap-3 hover:border-blue-300 transition text-left">
            <div className="w-9 h-9 rounded-lg bg-slate-100 flex items-center justify-center shrink-0">
              <a.icon className="w-5 h-5 text-blue-600" />
            </div>
            <span className="font-semibold text-gray-800 text-sm">{a.label}</span>
          </button>
        ))}
      </div>

      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm">
        <div className="p-6 border-b border-gray-200 flex justify-between items-center">
          <h3 className="text-lg font-bold text-gray-900">Recently Posted Jobs</h3>
          <button onClick={() => onNavigate("listings")} className="text-sm font-bold text-blue-600 hover:underline inline-flex items-center gap-1">
            View all <ArrowRight className="w-4 h-4" />
          </button>
        </div>
        {overview.recentJobs.length === 0 ? (
          <p className="p-10 text-center text-gray-500">You haven't posted any jobs yet.</p>
        ) : (
          <div className="divide-y divide-gray-100">
            {overview.recentJobs.map((j) => (
              <div key={j.id} className="p-5 flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <h4 className="font-bold text-gray-900 truncate">{j.title}</h4>
                  <p className="text-sm text-gray-500">{j.location} · {j.employmentType || "—"} · {j.applications} applicants</p>
                </div>
                <Link href={`/employer-dashboard/jobs/${j.id}`} className="shrink-0 text-blue-600 font-bold text-sm bg-blue-50 px-4 py-2 rounded-lg hover:bg-blue-100 transition">
                  Applicants
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
