"use client";

import Link from "next/link";
import { MapPin, Clock, Briefcase, ExternalLink, Mail, Banknote } from "lucide-react";
import { useState } from "react";
import { trackEvent } from "@/lib/analytics";

function initials(name?: string): string {
  if (!name) return "?";
  const parts = name.trim().split(/\s+/).filter(Boolean);
  const first = (parts[0]?.[0] || "?");
  const second = parts[1]?.[0] || parts[0]?.[1] || "";
  return (first + second).toUpperCase();
}

export default function HomeClient({ jobs }: { jobs: any[] }) {
  const [activeCategory, setActiveCategory] = useState("All");
  const [locationFilter, setLocationFilter] = useState("All");
  const [typeFilter, setTypeFilter] = useState("All");

  const filteredJobs = jobs.filter((job) => {
    if (activeCategory !== "All") {
      const matchesCat =
        job.tags?.some((tag: string) => tag.toLowerCase().includes(activeCategory.toLowerCase())) ||
        job.position?.toLowerCase().includes(activeCategory.toLowerCase());
      if (!matchesCat) return false;
    }
    if (locationFilter !== "All" && job.location !== locationFilter) return false;
    if (typeFilter !== "All") {
      const haystack = (job.employmentType || "").toLowerCase();
      if (!haystack.includes(typeFilter.toLowerCase())) return false;
    }
    return true;
  });

  function getApplyLink(job: any) {
    const url = (job.url || "").trim();
    const email = (job.applyEmail || "").trim();
    if (url) return { href: url.startsWith("http") ? url : `https://${url}`, isMailto: false, label: "Apply", method: "url" as const };
    if (email) return { href: `mailto:${email}?subject=${encodeURIComponent(`Application for ${job.position} at ${job.company}`)}`, isMailto: true, label: "Apply by Email", method: "email" as const };
    return { href: `https://www.google.com/search?q=${encodeURIComponent(`${job.position} ${job.company} jobs`)}`, isMailto: false, label: "Apply", method: "search" as const };
  }

  return (
    <div className="w-full p-4">
      {/* Filters */}
      <div className="flex flex-wrap items-center gap-2 mb-4">
        <select value={activeCategory} onChange={(e) => setActiveCategory(e.target.value)} className="px-3 py-1.5 border border-gray-200 rounded-lg text-xs font-semibold text-gray-700 bg-white outline-none focus:ring-2 focus:ring-blue-500">
          <option>All</option>
          <option>Engineering</option>
          <option>IT & Technology</option>
          <option>Healthcare</option>
          <option>Finance</option>
          <option>Administration</option>
          <option>Hospitality</option>
          <option>Education</option>
          <option>Sales & Marketing</option>
          <option>Government & NGO</option>
          <option>Internships</option>
        </select>

        <select value={locationFilter} onChange={(e) => setLocationFilter(e.target.value)} className="px-3 py-1.5 border border-gray-200 rounded-lg text-xs font-semibold text-gray-700 bg-white outline-none focus:ring-2 focus:ring-blue-500">
          <option>All</option>
          {Array.from(new Set(jobs.map((j) => j.location).filter(Boolean))).map((loc) => (
            <option key={loc as string} value={loc as string}>{loc}</option>
          ))}
        </select>

        <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)} className="px-3 py-1.5 border border-gray-200 rounded-lg text-xs font-semibold text-gray-700 bg-white outline-none focus:ring-2 focus:ring-blue-500">
          <option>All</option>
          <option>Full-time</option>
          <option>Part-time</option>
          <option>Contract</option>
          <option>Internship</option>
        </select>
      </div>

      {filteredJobs.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-gray-500 text-lg">No jobs match your filters.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredJobs.map((job: any) => {
            const apply = getApplyLink(job);
            return (
              <div key={job.id} className="bg-white rounded-2xl border border-gray-200 shadow-sm p-5 flex flex-col hover:border-blue-300 hover:shadow-md transition">
                <div className="flex items-start gap-3">
                  <div className="w-11 h-11 rounded-xl bg-blue-100 text-blue-700 font-extrabold flex items-center justify-center shrink-0">
                    {initials(job.company)}
                  </div>
                  <div className="min-w-0">
                    <h2 className="font-bold text-gray-900 leading-snug line-clamp-2">{job.position || "Untitled Job"}</h2>
                    <p className="text-sm text-gray-600 truncate">{job.company || "Unknown Company"}</p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2 mt-3 text-xs text-gray-500 flex-1">
                  {job.location && (
                    <span className="inline-flex items-center gap-1"><MapPin className="w-3.5 h-3.5" />{job.location}</span>
                  )}
                  {job.employmentType && (
                    <span className="inline-flex items-center gap-1"><Briefcase className="w-3.5 h-3.5" />{job.employmentType}</span>
                  )}
                  {job.salary && (
                    <span className="inline-flex items-center gap-1"><Banknote className="w-3.5 h-3.5" />{job.salary}</span>
                  )}
                  {job.timeAgo && (
                    <span className="inline-flex items-center gap-1"><Clock className="w-3.5 h-3.5" />{job.timeAgo}</span>
                  )}
                </div>

                <div className="flex gap-2 mt-4">
                  <Link href={`/jobs/${job.id}`} className="flex-1 text-center text-sm font-bold bg-white text-gray-700 px-3 py-2 rounded-lg border border-gray-300 hover:bg-slate-50 transition">
                    View Details
                  </Link>
                  <a
                    href={apply.href}
                    target={apply.isMailto ? undefined : "_blank"}
                    rel="noopener noreferrer"
                    onClick={() => trackEvent("apply_click", { job_id: job.id, job_title: job.position, application_method: apply.method })}
                    className="flex-1 text-center text-sm font-bold bg-blue-600 text-white px-3 py-2 rounded-lg hover:bg-blue-700 transition inline-flex items-center justify-center gap-1"
                  >
                    {apply.isMailto ? <Mail className="w-3.5 h-3.5" /> : <ExternalLink className="w-3.5 h-3.5" />}
                    {apply.label}
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
