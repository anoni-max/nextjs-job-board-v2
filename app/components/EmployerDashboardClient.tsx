"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { LayoutGrid, PlusCircle, ListChecks, Inbox, Building2, BarChart3 } from "lucide-react";
import EmployerOverviewSection from "./EmployerOverviewSection";
import PostJobSection from "./PostJobSection";
import MyListingsSection from "./MyListingsSection";
import ApplicationsSection from "./ApplicationsSection";
import CompanyProfileSection from "./CompanyProfileSection";
import AnalyticsSection from "./AnalyticsSection";

const TABS = [
  { key: "overview", label: "Overview", icon: LayoutGrid },
  { key: "postjob", label: "Post a Job", icon: PlusCircle },
  { key: "listings", label: "My Job Listings", icon: ListChecks },
  { key: "applications", label: "Applications", icon: Inbox },
  { key: "company", label: "Company Profile", icon: Building2 },
  { key: "analytics", label: "Recruitment Analytics", icon: BarChart3 },
] as const;

type TabKey = (typeof TABS)[number]["key"];

function validTab(t?: string): TabKey {
  return (TABS.some((x) => x.key === t) ? t : "overview") as TabKey;
}

export type EmployerJob = {
  id: string;
  title: string;
  company: string;
  location: string;
  employmentType: string | null;
  createdAt: string;
  status: "live" | "pending" | "expired";
  applications: number;
};

export type EmployerOverview = {
  totalJobs: number;
  activeJobs: number;
  expiredJobs: number;
  totalApplications: number;
  newApplications: number;
  shortlisted: number;
  recentJobs: EmployerJob[];
};

export default function EmployerDashboardClient({
  defaultTab,
  overview,
  jobs,
}: {
  defaultTab?: string;
  overview: EmployerOverview;
  jobs: EmployerJob[];
}) {
  const router = useRouter();
  const [tab, setTab] = useState<TabKey>(validTab(defaultTab));

  function selectTab(key: TabKey) {
    setTab(key);
    router.replace(`/dashboard?tab=${key}`, { scroll: false });
  }

  return (
    <div className="lg:grid lg:grid-cols-[240px_1fr] lg:gap-8 lg:items-start">
      <aside className="hidden lg:block bg-white rounded-2xl border border-gray-200 shadow-sm p-3">
        <nav className="space-y-1">
          {TABS.map((t) => {
            const active = tab === t.key;
            return (
              <button
                key={t.key}
                onClick={() => selectTab(t.key)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-semibold transition ${
                  active ? "bg-blue-50 text-blue-700" : "text-gray-600 hover:bg-gray-50"
                }`}
              >
                <t.icon className={`w-5 h-5 ${active ? "text-blue-600" : "text-gray-400"}`} />
                {t.label}
              </button>
            );
          })}
        </nav>
      </aside>

      <div className="lg:hidden -mx-4 px-4 mb-6 overflow-x-auto scrollbar-hide">
        <div className="flex gap-2 min-w-max">
          {TABS.map((t) => {
            const active = tab === t.key;
            return (
              <button
                key={t.key}
                onClick={() => selectTab(t.key)}
                className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-semibold whitespace-nowrap border transition ${
                  active ? "bg-blue-600 text-white border-blue-600" : "bg-white text-gray-600 border-gray-200"
                }`}
              >
                <t.icon className="w-4 h-4" />
                {t.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="min-w-0">
        {tab === "overview" && <EmployerOverviewSection overview={overview} onNavigate={selectTab} />}
        {tab === "postjob" && <PostJobSection onDone={() => selectTab("listings")} />}
        {tab === "listings" && <MyListingsSection jobs={jobs} />}
        {tab === "applications" && <ApplicationsSection jobs={jobs} />}
        {tab === "company" && <CompanyProfileSection />}
        {tab === "analytics" && <AnalyticsSection jobs={jobs} />}
      </div>
    </div>
  );
}
