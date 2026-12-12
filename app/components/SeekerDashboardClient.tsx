"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { LayoutGrid, UserCircle, Sparkles, Bookmark, Bell, Briefcase, FileText } from "lucide-react";
import OverviewSection from "./OverviewSection";
import ProfileSection from "./ProfileSection";
import MatchesSection from "./MatchesSection";
import SavedJobsSection from "./SavedJobsSection";
import AlertsSection from "./AlertsSection";
import ToolkitSection from "./ToolkitSection";
import CvRevampOrdersSection from "./CvRevampOrdersSection";

const TABS = [
  { key: "overview", label: "Overview", icon: LayoutGrid },
  { key: "profile", label: "My Profile", icon: UserCircle },
  { key: "matches", label: "Job Matches", icon: Sparkles },
  { key: "saved", label: "Saved Jobs", icon: Bookmark },
  { key: "alerts", label: "Job Alerts", icon: Bell },
  { key: "toolkit", label: "Career Toolkit", icon: Briefcase },
  { key: "cvrevamp", label: "CV Revamp", icon: FileText },
] as const;

type TabKey = (typeof TABS)[number]["key"];

function validTab(t?: string): TabKey {
  return (TABS.some((x) => x.key === t) ? t : "overview") as TabKey;
}

export type OverviewData = {
  profile: { percent: number; missing: string[] };
  savedCount: number;
  applicationsCount: number;
  shortlisted: number;
  interviews: number;
  alertsActive: boolean;
  recentSavedJobs: {
    id: string;
    title: string;
    company: string;
    location: string;
    expiresAt: string | null;
  }[];
};

export default function SeekerDashboardClient({
  defaultTab,
  overview,
}: {
  defaultTab?: string;
  overview: OverviewData;
}) {
  const router = useRouter();
  const [tab, setTab] = useState<TabKey>(validTab(defaultTab));

  function selectTab(key: TabKey) {
    setTab(key);
    router.replace(`/dashboard?tab=${key}`, { scroll: false });
  }

  return (
    <div className="lg:grid lg:grid-cols-[240px_1fr] lg:gap-8 lg:items-start">
      {/* Desktop sidebar */}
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

      {/* Mobile tab bar */}
      <div className="lg:hidden -mx-4 px-4 mb-6 overflow-x-auto scrollbar-hide">
        <div className="flex gap-2 min-w-max">
          {TABS.map((t) => {
            const active = tab === t.key;
            return (
              <button
                key={t.key}
                onClick={() => selectTab(t.key)}
                className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-semibold whitespace-nowrap border transition ${
                  active
                    ? "bg-blue-600 text-white border-blue-600"
                    : "bg-white text-gray-600 border-gray-200"
                }`}
              >
                <t.icon className="w-4 h-4" />
                {t.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Active tab */}
      <div className="min-w-0">
        {tab === "overview" && <OverviewSection overview={overview} onNavigate={selectTab} />}
        {tab === "profile" && <ProfileSection />}
        {tab === "matches" && <MatchesSection />}
        {tab === "saved" && <SavedJobsSection />}
        {tab === "alerts" && <AlertsSection />}
        {tab === "toolkit" && <ToolkitSection />}
        {tab === "cvrevamp" && <CvRevampOrdersSection />}
      </div>
    </div>
  );
}
