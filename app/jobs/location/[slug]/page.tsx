import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { findLocation } from "@/lib/jobCategories";
import JobCard from "@/app/components/JobCard";

export const dynamic = "force-dynamic";

const SITE = "https://www.kazispot.com";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const loc = findLocation(slug);
  if (!loc) return { title: "Location not found — KaziSpot" };
  return {
    title: `Jobs in ${loc.name} — KaziSpot`,
    description: `Find job opportunities in ${loc.name} on KaziSpot. Browse active vacancies and apply directly.`,
    alternates: { canonical: `${SITE}/jobs/location/${slug}` },
    robots: { index: true, follow: true },
  };
}

export default async function LocationPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const loc = findLocation(slug);
  if (!loc) notFound();

  const jobs = await prisma.job.findMany({
    where: {
      isApproved: true,
      rejected: false,
      expiresAt: { gt: new Date() },
      location: { contains: loc.name, mode: "insensitive" },
    },
    orderBy: { createdAt: "desc" },
    take: 20,
  });

  return (
    <main className="min-h-screen bg-slate-50 py-10 px-4">
      <div className="max-w-3xl mx-auto">
        <h1 className="text-3xl font-extrabold text-gray-900 mb-2">Jobs in {loc.name}</h1>
        <p className="text-gray-600 mb-8">Browse {jobs.length} active opportunities in {loc.name} on KaziSpot.</p>
        {jobs.length === 0 ? (
          <p className="text-gray-500">No jobs in {loc.name} are currently open. Check back soon.</p>
        ) : (
          <div className="space-y-4">
            {jobs.map((job) => <JobCard key={job.id} job={job} />)}
          </div>
        )}
      </div>
    </main>
  );
}
