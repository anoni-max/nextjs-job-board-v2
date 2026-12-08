"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Sparkles, MapPin, Clock, Briefcase, ArrowRight, UserRound } from "lucide-react";

export default function RecommendedJobs() {
  const [matches, setMatches] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    load();
  }, []);

  async function load() {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/jobs/matches?time=week");
      const data = await res.json();
      if (res.ok) {
        setMatches((data.matches || []).slice(0, 3));
      } else {
        setError(data.error || "Failed to load matches.");
      }
    } catch (e) {
      setError("Network error.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="bg-white rounded-2xl border border-gray-200 shadow-sm mb-8">
      <div className="p-6 border-b border-gray-200 flex justify-between items-center">
        <h3 className="text-lg font-bold text-gray-900 inline-flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-purple-600" /> Recommended for you
        </h3>
        <Link href="/matches" className="text-sm font-bold text-blue-600 hover:underline inline-flex items-center gap-1">
          View all <ArrowRight className="w-4 h-4" />
        </Link>
      </div>

      {loading ? (
        <div className="p-10 text-center text-gray-500">
          <Sparkles className="w-8 h-8 text-purple-400 mx-auto animate-pulse" />
          <p className="mt-3 text-sm">Finding your best matches…</p>
        </div>
      ) : error === "Please create your profile first" ? (
        <div className="p-10 text-center">
          <UserRound className="w-8 h-8 text-gray-300 mx-auto" />
          <p className="text-gray-500 mt-3">Set up your profile to get personalised recommendations.</p>
          <Link href="/profile" className="inline-block mt-3 text-blue-600 font-bold hover:underline">Complete your profile →</Link>
        </div>
      ) : error ? (
        <div className="p-10 text-center">
          <p className="text-gray-500">{error}</p>
          <Link href="/matches" className="inline-block mt-3 text-blue-600 font-bold hover:underline">Go to matches</Link>
        </div>
      ) : matches.length === 0 ? (
        <div className="p-10 text-center">
          <p className="text-gray-500">No strong matches this week yet.</p>
          <Link href="/matches" className="inline-block mt-3 text-blue-600 font-bold hover:underline">Browse all matches →</Link>
        </div>
      ) : (
        <div className="divide-y divide-gray-100">
          {matches.map((job) => (
            <div key={job.id} className="p-5 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 hover:bg-slate-50 transition">
              <div className="min-w-0">
                <div className="flex items-center gap-3">
                  <span className="shrink-0 text-lg font-extrabold text-green-600">{Math.round(job.score)}%</span>
                  <div className="min-w-0">
                    <h4 className="font-bold text-gray-900 truncate">{job.title}</h4>
                    <p className="text-sm text-gray-500">{job.company}</p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2 mt-2 text-xs text-gray-500">
                  <span className="inline-flex items-center gap-1"><MapPin className="w-3.5 h-3.5" />{job.location}</span>
                  {job.employmentType && (
                    <span className="inline-flex items-center gap-1"><Briefcase className="w-3.5 h-3.5" />{job.employmentType}</span>
                  )}
                  {job.salary && <span>💰 {job.salary}</span>}
                  {job.expiresAt && (
                    <span className="inline-flex items-center gap-1"><Clock className="w-3.5 h-3.5" />{new Date(job.expiresAt).toLocaleDateString()}</span>
                  )}
                </div>
              </div>
              <Link href={`/jobs/${job.id}`} className="shrink-0 text-blue-600 font-bold text-sm bg-blue-50 px-4 py-2 rounded-lg hover:bg-blue-100 transition">
                View Job
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
