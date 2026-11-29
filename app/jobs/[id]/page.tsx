import Link from "next/link";
import { cache } from "react";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import TrackJobView from "@/app/components/TrackJobView";
import ApplyButton from "@/app/components/ApplyButton";
import JobShareButtons from "@/app/components/JobShareButtons";
import JobCard from "@/app/components/JobCard";

export const dynamic = "force-dynamic";

const SITE = "https://www.kazispot.com";

const getJob = cache(async (id: string) => {
  return prisma.job.findFirst({
    where: {
      id,
      isApproved: true,
      rejected: false,
      expiresAt: { gt: new Date() },
    },
  });
});

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const job = await getJob(id);

  if (!job) {
    return { title: "Job not found — KaziSpot" };
  }

  const description = (job.description || "").replace(/\s+/g, " ").slice(0, 160).trim();
  const title = `${job.title} at ${job.company}${job.location ? ` in ${job.location}` : ""} — KaziSpot`;

  return {
    title,
    description:
      description || `Apply for the ${job.title} position at ${job.company} on KaziSpot.`,
    alternates: { canonical: `${SITE}/jobs/${job.id}` },
    robots: { index: true, follow: true },
    openGraph: {
      title,
      description: description || undefined,
      url: `${SITE}/jobs/${job.id}`,
      type: "website",
    },
  };
}

function formatDate(d?: Date | string | null) {
  if (!d) return null;
  const date = new Date(d);
  if (isNaN(date.getTime())) return null;
  return date.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

function BulletList({ text }: { text?: string | null }) {
  if (!text) return null;
  const items = text
    .split("\n")
    .map((s) => s.replace(/^[-•*\s]+/, "").trim())
    .filter(Boolean);
  if (items.length === 0) return null;
  return (
    <ul className="list-disc pl-5 space-y-1.5">
      {items.map((item, i) => (
        <li key={i} className="text-gray-700 leading-relaxed">{item}</li>
      ))}
    </ul>
  );
}

function mapEmploymentType(t?: string | null) {
  if (!t) return undefined;
  const v = t.toUpperCase().replace(/[\s-]+/g, "_");
  const allowed = ["FULL_TIME", "PART_TIME", "CONTRACT", "TEMPORARY", "INTERN", "VOLUNTEER", "PER_DIEM", "OTHER"];
  return allowed.includes(v) ? v : undefined;
}

function buildStructuredData(job: any) {
  const jobPosting: any = {
    "@type": "JobPosting",
    title: job.title,
    description: typeof job.description === "string" ? job.description : "",
    identifier: { "@type": "PropertyValue", "name": "KaziSpot Job ID", "value": job.id },
    hiringOrganization: { "@type": "Organization", "name": job.company },
    jobLocation: {
      "@type": "Place",
      address: { "@type": "PostalAddress", "addressLocality": job.location || "" },
    },
  };

  if (job.postedDate || job.createdAt) {
    jobPosting.datePosted = new Date(job.postedDate || job.createdAt).toISOString();
  }
  if (job.expiresAt) {
    jobPosting.validThrough = new Date(job.expiresAt).toISOString();
  }
  const employmentType = mapEmploymentType(job.employmentType);
  if (employmentType) {
    jobPosting.employmentType = employmentType;
  }
  if (job.applyUrl) {
    jobPosting.directApply = true;
  }
  const isRemote = /remote|work from home/i.test(
    `${job.location || ""} ${job.employmentType || ""}`
  );
  if (isRemote) {
    jobPosting.jobLocationType = "TELECOMMUTE";
  }

  return {
    "@context": "https://schema.org",
    "@graph": [
      jobPosting,
      {
        "@type": "Organization",
        name: "KaziSpot",
        url: SITE,
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: SITE },
          { "@type": "ListItem", position: 2, name: "Jobs", item: `${SITE}/jobs` },
          { "@type": "ListItem", position: 3, name: job.title },
        ],
      },
    ],
  };
}

export default async function JobDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const job = await getJob(id);

  // Expired or unapproved → proper 404 (removes from index per Google guidelines)
  if (!job) {
    notFound();
  }

    const titleFirstWord = (job.title || "").split(/\s+/)[0] || "";
  const similarJobs = await prisma.job.findMany({
    where: {
      isApproved: true,
      rejected: false,
      expiresAt: { gt: new Date() },
      id: { not: job.id },
      OR: [
        { company: job.company },
        ...(titleFirstWord ? [{ title: { contains: titleFirstWord, mode: "insensitive" as const } }] : []),
      ],
    },
    orderBy: { createdAt: "desc" },
    take: 3,
  });


  const url = (job.applyUrl || "").trim();
  const email = (job.applyEmail || "").trim();
  let href = "";
  let label = "Apply";
  let external = true;
  let method: "url" | "email" | "search" = "search";

  if (url) {
    href = url.startsWith("http") ? url : `https://${url}`;
    label = "Apply Now";
    external = true;
    method = "url";
  } else if (email) {
    href = `mailto:${email}?subject=${encodeURIComponent(`Application for ${job.title} at ${job.company}`)}`;
    label = "Apply by Email";
    external = false;
    method = "email";
  } else {
    href = `https://www.google.com/search?q=${encodeURIComponent(`${job.title} ${job.company} jobs Kenya`)}`;
    label = "Find Apply Link";
    external = true;
    method = "search";
  }

  const meta: { label: string; value: string | null }[] = [
    { label: "Location", value: job.location || null },
    { label: "Date Posted", value: formatDate(job.postedDate) },
    { label: "Deadline", value: formatDate(job.expiresAt) },
    { label: "Salary", value: job.salary || null },
    { label: "Employment", value: job.employmentType || null },
    { label: "Positions", value: job.positions || null },
  ].filter((m) => m.value);

  return (
    <main className="min-h-screen bg-gray-50 py-12 px-4">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(buildStructuredData(job)) }}
      />

      <TrackJobView
        jobId={job.id}
        title={job.title}
        category={job.employmentType}
        location={job.location}
        employmentType={job.employmentType}
      />

      <div className="max-w-3xl mx-auto">
        {/* Breadcrumb (internal linking) */}
        <nav className="text-sm text-gray-500 mb-4" aria-label="Breadcrumb">
          <Link href="/" className="hover:text-blue-600">Home</Link>
          <span className="mx-2">/</span>
          <Link href="/jobs" className="hover:text-blue-600">Jobs</Link>
          <span className="mx-2">/</span>
          <span className="text-gray-900 truncate">{job.title}</span>
        </nav>

        <div className="bg-white p-8 rounded-xl border border-gray-200 shadow-sm">
          <div className="flex items-center gap-4 mb-6">
            <div className="w-16 h-16 rounded-xl bg-blue-100 flex items-center justify-center text-2xl font-bold text-blue-600">
              {job.company ? job.company.charAt(0) : "J"}
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-1">{job.title}</h1>
              <p className="text-lg text-gray-600">{job.company}</p>
            </div>
          </div>

          {meta.length > 0 && (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mb-8">
              {meta.map((m) => (
                <div key={m.label} className="bg-gray-50 border border-gray-100 rounded-lg p-3">
                  <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">{m.label}</p>
                  <p className="text-sm font-medium text-gray-900">{m.value}</p>
                </div>
              ))}
            </div>
          )}

          <div className="flex gap-4 mb-8 pb-8 border-b border-gray-200">
            <ApplyButton
              href={href}
              label={label}
              external={external}
              jobId={job.id}
              title={job.title}
              method={method}
            />
          </div>

          <div className="mb-8">
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Share this job</p>
            <JobShareButtons url={`${SITE}/jobs/${job.id}`} title={job.title} />
          </div>


          {job.responsibilities ? (
            <div className="mb-8">
              <h2 className="text-xl font-bold text-gray-900 mb-3">Responsibilities</h2>
              <BulletList text={job.responsibilities} />
            </div>
          ) : null}

          <div className="mb-8">
            <h2 className="text-xl font-bold text-gray-900 mb-3">Job Description</h2>
            <div className="text-gray-700 whitespace-pre-line leading-relaxed">{job.description}</div>
          </div>

          {job.qualifications ? (
            <div className="mb-8">
              <h2 className="text-xl font-bold text-gray-900 mb-3">Qualifications</h2>
              <BulletList text={job.qualifications} />
            </div>
          ) : null}
        </div>
                {similarJobs.length > 0 && (
          <div className="mt-8">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Similar Jobs</h2>
            <div className="space-y-4">
              {similarJobs.map((sj) => <JobCard key={sj.id} job={sj} />)}
            </div>
          </div>
        )}

      </div>
    </main>
  );
}
