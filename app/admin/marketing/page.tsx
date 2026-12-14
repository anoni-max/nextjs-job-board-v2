import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { Search, ImagePlus } from "lucide-react";
import { companyDisplay } from "@/lib/jobPoster";

export const dynamic = "force-dynamic";

export default async function MarketingPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q = "" } = await searchParams;

  const jobs = await prisma.job.findMany({
    where: {
      isApproved: true,
      rejected: false,
      expiresAt: { gt: new Date() },
      ...(q
        ? {
            OR: [
              { title: { contains: q, mode: "insensitive" as const } },
              { company: { contains: q, mode: "insensitive" as const } },
            ],
          }
        : {}),
    },
    orderBy: { createdAt: "desc" },
    take: 100,
    select: { id: true, title: true, company: true, location: true, salary: true, expiresAt: true },
  });

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Job Advert Posters</h1>
        <p className="text-sm text-slate-500 mt-1">
          Turn any job into a shareable &quot;WE ARE HIRING&quot; poster. The real employer is always displayed.
        </p>
      </div>

      <form method="get" className="flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            name="q"
            defaultValue={q}
            placeholder="Search company or job title…"
            className="w-full pl-9 pr-3 py-2.5 rounded-lg border border-slate-200 text-sm outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <button className="rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-medium text-white">Search</button>
      </form>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        {jobs.length === 0 ? (
          <p className="px-5 py-10 text-center text-sm text-slate-500">No jobs found.</p>
        ) : (
          <div className="divide-y divide-slate-100">
            {jobs.map((j) => (
              <div key={j.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-5 py-4">
                <div className="min-w-0">
                  <p className="font-bold text-slate-900">{companyDisplay(j.company)}</p>
                  <p className="font-medium text-slate-700 truncate">{j.title}</p>
                  <p className="text-sm text-slate-500 truncate">
                    {j.location || "Location not stated"}
                    {j.salary ? ` · ${j.salary}` : ""}
                  </p>
                </div>
                <Link
                  href={`/admin/marketing/${j.id}`}
                  className="shrink-0 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-3.5 py-2 text-sm font-semibold text-white hover:bg-blue-700"
                >
                  <ImagePlus className="w-4 h-4" /> Generate Poster
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
