import Link from "next/link";
import { MapPin, Briefcase, Clock } from "lucide-react";

export default function JobCard({ job }: { job: any }) {
  if (!job) return null; // Guard against undefined jobs

  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5">
      <h2 className="text-lg font-bold text-gray-900 leading-snug">
        <Link href={`/jobs/${job.id}`} className="hover:text-blue-600 transition-colors">
          {job.title || "Untitled Job"}
        </Link>
      </h2>
      <p className="text-gray-600 text-sm mt-0.5">{job.company || "Unknown Company"}</p>
      <div className="flex flex-wrap gap-2 mt-3 text-xs text-gray-500">
        {job.location && (
          <span className="inline-flex items-center gap-1"><MapPin className="w-3.5 h-3.5" />{job.location}</span>
        )}
        {job.employmentType && (
          <span className="inline-flex items-center gap-1"><Briefcase className="w-3.5 h-3.5" />{job.employmentType}</span>
        )}
        {job.postedDate && (
          <span className="inline-flex items-center gap-1"><Clock className="w-3.5 h-3.5" />{new Date(job.postedDate).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}</span>
        )}
      </div>
    </div>
  );
}