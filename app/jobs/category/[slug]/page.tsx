import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { findCategory, matchesCategory } from "@/lib/jobCategories";
import JobCard from "@/app/components/JobCard";

export const dynamic = "force-dynamic";

const SITE = "https://www.kazispot.com";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const cat = findCategory(slug);
  if (!cat) return { title: "Category not found — KaziSpot" };
  return {
    title: `${cat.name} Jobs — KaziSpot`,
    description: `Find ${cat.name.toLowerCase()} job opportunities on KaziSpot. Browse active vacancies and apply directly.`,
    alternates: { canonical: `${SITE}/jobs/category/${slug}` },
    robots: { index: true, follow: true },
  };
}

export default async function CategoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const cat = findCategory(slug);
  if (!cat) notFound();

  const jobs = await prisma.job.findMany({
    where: { isApproved: true, rejected: false, expiresAt: { gt: new Date() } },
    orderBy: { createdAt: "desc" },
    take: 100,
  });

  const matched = jobs.filter((j) => matchesCategory(j.title, cat.keywords)).slice(0, 20);

  return (
    <main className="min-h-screen bg-slate-50 py-10 px-4">
      <div className="max-w-3xl mx-auto">
        <h1 className="text-3xl font-extrabold text-gray-900 mb-2">{cat.name} Jobs</h1>
        <p className="text-gray-600 mb-8">
          Browse {matched.length} active {cat.name.toLowerCase()} opportunities on KaziSpot.
        </p>
        {matched.length === 0 ? (
          <p className="text-gray-500">No {cat.name.toLowerCase()} jobs are currently open. Check back soon.</p>
        ) : (
          <div className="space-y-4">
            {matched.map((job) => <JobCard key={job.id} job={job} />)}
          </div>
        )}
      </div>
    </main>
  );
}
