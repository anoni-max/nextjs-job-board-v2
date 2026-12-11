"use client";

import Link from "next/link";
import { Users, ArrowRight } from "lucide-react";
import type { EmployerJob } from "./EmployerDashboardClient";

export default function ApplicationsSection({ jobs }: { jobs: EmployerJob[] }) {
  const withApps = jobs.filter((j) => j.applications > 0);

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-xl font-bold text-gray-900">Applications</h2>
        <p className="text-gray-500 mt-1">Review applications received for your vacancies.</p>
      </div>

      {withApps.length === 0 ? (
        <div className="bg-white rounded-2xl border border-gray-200 p-10 text-center text-gray-500">
          No applications yet. Promote your vacancies to attract candidates.
        </div>
      ) : (
        <div className="space-y-4">
          {withApps.map((j) => (
            <div key={j.id} className="bg-white rounded-2xl border border-gray-200 shadow-sm p-5 flex items-center justify-between gap-4">
              <div className="min-w-0">
                <h3 className="font-bold text-gray-900 truncate">{j.title}</h3>
                <p className="text-sm text-gray-500 mt-0.5">{j.location} · {j.applications} applicant{j.applications === 1 ? "" : "s"}</p>
              </div>
              <Link href={`/employer-dashboard/jobs/${j.id}`} className="shrink-0 inline-flex items-center gap-1 text-sm font-bold bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition">
                <Users className="w-4 h-4" /> Review <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          ))}
        </div>
      )}

      <p className="text-xs text-gray-400 mt-4">
        KaziSpot only tracks applications submitted through the platform. Applications via external links are not automatically tracked.
      </p>
    </div>
  );
}
