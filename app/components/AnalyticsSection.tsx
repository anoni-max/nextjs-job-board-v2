"use client";

import { Briefcase, CheckCircle2, Users, TrendingUp } from "lucide-react";
import type { EmployerJob } from "./EmployerDashboardClient";

export default function AnalyticsSection({ jobs }: { jobs: EmployerJob[] }) {
  const active = jobs.filter((j) => j.status === "live").length;
  const totalApps = jobs.reduce((s, j) => s + j.applications, 0);
  const avg = jobs.length ? Math.round((totalApps / jobs.length) * 10) / 10 : 0;

  const cards = [
    { label: "Total Jobs Posted", value: jobs.length, icon: Briefcase, color: "bg-blue-100 text-blue-600" },
    { label: "Active Jobs", value: active, icon: CheckCircle2, color: "bg-green-100 text-green-600" },
    { label: "Total Applications", value: totalApps, icon: Users, color: "bg-indigo-100 text-indigo-600" },
    { label: "Avg Apps / Vacancy", value: avg, icon: TrendingUp, color: "bg-purple-100 text-purple-600" },
  ];

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-xl font-bold text-gray-900">Recruitment Analytics</h2>
        <p className="text-gray-500 mt-1">An overview of your recruitment activity on KaziSpot.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {cards.map((c) => (
          <div key={c.label} className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6 flex items-center gap-4">
            <div className={`w-11 h-11 rounded-lg ${c.color} flex items-center justify-center shrink-0`}>
              <c.icon className="w-5 h-5" />
            </div>
            <div>
              <p className="text-2xl font-extrabold text-gray-900">{c.value}</p>
              <p className="text-sm font-semibold text-gray-500">{c.label}</p>
            </div>
          </div>
        ))}
      </div>

      <p className="text-xs text-gray-400 mt-4">
        Metrics reflect vacancies posted through your account and applications submitted on KaziSpot.
      </p>
    </div>
  );
}
