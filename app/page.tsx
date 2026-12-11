import FeedbackSection from "./components/FeedbackSection";
import HomeClient from "./components/HomeClient";
import Hero from "./components/Hero";
import JobAds from "./components/JobAds";
import Categories from "./components/Categories";
import CareerResources from "./components/CareerResources";
import Testimonials from "./components/Testimonials";
import FeedbackWidget from "./components/FeedbackWidget";
import OpportunityBanner from "./components/OpportunityBanner";
import TrustSection from "./components/TrustSection";
import { prisma } from "@/lib/prisma";
import StatsHeader from "./components/StatsHeader";
import { diversifyByCompany } from "@/lib/diversify";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "KaziSpot — Find Jobs Worldwide | Discover Opportunities",
  description:
    "Explore job opportunities from companies and employers around the world. Find roles that match your skills, experience and career goals.",
};

function timeAgo(dateInput?: Date | string | null): string {
  if (!dateInput) return "";
  const date = new Date(dateInput);
  if (isNaN(date.getTime())) return "";
  const seconds = Math.floor((Date.now() - date.getTime()) / 1000);
  if (seconds < 60) return "just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} hr ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days} day${days === 1 ? "" : "s"} ago`;
  const months = Math.floor(days / 30);
  if (months < 12) return `${months} mo ago`;
  const years = Math.floor(months / 12);
  return `${years} yr ago`;
}

export default async function Home({ searchParams }: { searchParams: Promise<{ q?: string; location?: string }> }) {
  const activeWhere = { isApproved: true, rejected: false, expiresAt: { gt: new Date() } };

  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

  const [jobs, activeCount, employerRows, recentCount] = await Promise.all([
    prisma.job.findMany({ where: activeWhere, orderBy: { createdAt: "desc" }, take: 50 }),
    prisma.job.count({ where: activeWhere }),
    prisma.job.groupBy({ by: ["company"], where: activeWhere }),
    prisma.job.count({ where: { ...activeWhere, createdAt: { gte: sevenDaysAgo } } }),
  ]);

  // Real, DB-backed statistics (no invented numbers).
  const stats = [
    { label: "Active Jobs", value: activeCount.toLocaleString() },
    { label: "Employers", value: employerRows.length.toLocaleString() },
    { label: "Added This Week", value: recentCount.toLocaleString() },
  ];

  // Company diversity, then keep THREE visible jobs.
  const orderedJobs = diversifyByCompany(jobs);
  const visibleJobs = orderedJobs.slice(0, 3);

  const formattedJobs = visibleJobs.map((job) => ({
    id: job.id,
    position: job.title,
    company: job.company,
    location: job.location,
    description: job.description,
    url: job.applyUrl,
    applyEmail: job.applyEmail,
    salary: job.salary,
    employmentType: job.employmentType,
    postedAt: job.postedDate || job.createdAt,
    timeAgo: timeAgo(job.postedDate || job.createdAt),
    isLocal: true,
    tags: ["Local", "Featured"],
  }));

  return (
    <main className="min-h-screen">
      <Hero />

      <StatsHeader
        title="Latest Jobs"
        subtitle="Discover remote and local opportunities"
        stats={stats}
        showSocialButton
      />

      <section className="max-w-6xl mx-auto px-4 py-8 scroll-mt-36" id="jobs">
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
          <HomeClient jobs={formattedJobs} />
          <div className="p-5">
            <a href="/jobs" className="block w-full text-center bg-blue-600 text-white font-bold py-3 rounded-xl hover:bg-blue-700 transition">
              Explore All Opportunities →
            </a>
          </div>
        </div>
      </section>

      <Categories />
      <OpportunityBanner />
      <JobAds />
      <CareerResources />
      <TrustSection />
      <Testimonials />
      <FeedbackSection />
      <FeedbackWidget />
    </main>
  );
}
