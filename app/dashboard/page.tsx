import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import RoleSwitcher from "../components/RoleSwitcher";
import SeekerDashboardClient from "../components/SeekerDashboardClient";
import EmployerDashboardClient from "../components/EmployerDashboardClient";
import type { EmployerJob, EmployerOverview } from "../components/EmployerDashboardClient";
import { profileCompletion } from "@/lib/profileCompletion";

export const dynamic = "force-dynamic";

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>;
}) {
  const session = await auth();
  if (!session?.user?.email) redirect("/signin");

  const isAdmin = (session.user as any).isAdmin === true;
  const { tab } = await searchParams;

  const user = await prisma.user.findUnique({
    where: { email: session.user.email },
    include: {
      employerProfile: true,
      profile: true,
      applications: { include: { job: true }, orderBy: { createdAt: "desc" } },
    },
  });
  if (!user) redirect("/signin");

  const showEmployer = isAdmin || user.role === "EMPLOYER";
  const showSeeker = isAdmin || user.role === "SEEKER";
  const now = new Date();
  const companyName = user.employerProfile?.companyName || user.name || "";

  // ---- Employer data ----
  let employerJobs: EmployerJob[] = [];
  let employerOverview: EmployerOverview = {
    totalJobs: 0, activeJobs: 0, expiredJobs: 0, totalApplications: 0,
    newApplications: 0, shortlisted: 0, recentJobs: [],
  };

  if (showEmployer) {
    const jobs = await prisma.job.findMany({
      where: { OR: [{ employerId: user.id }, { company: companyName }] },
      orderBy: { createdAt: "desc" },
      include: { _count: { select: { applications: true } } },
    });

    const appRows = jobs.length
      ? await prisma.application.findMany({
          where: { jobId: { in: jobs.map((j) => j.id) } },
          select: { status: true },
        })
      : [];

    const newApplications = appRows.filter((a) => a.status === "New").length;
    const shortlisted = appRows.filter((a) => a.status === "Shortlisted").length;

    employerJobs = jobs.map((j) => ({
      id: j.id,
      title: j.title,
      company: j.company,
      location: j.location,
      employmentType: j.employmentType,
      createdAt: j.createdAt.toISOString(),
      status: !j.isApproved ? "pending" : j.expiresAt <= now ? "expired" : "live",
      applications: j._count.applications,
    }));

    employerOverview = {
      totalJobs: jobs.length,
      activeJobs: jobs.filter((j) => j.isApproved && j.expiresAt > now).length,
      expiredJobs: jobs.filter((j) => j.expiresAt <= now).length,
      totalApplications: jobs.reduce((s, j) => s + j._count.applications, 0),
      newApplications,
      shortlisted,
      recentJobs: employerJobs.slice(0, 5),
    };
  }

  // ---- Seeker data ----
  const savedCount = showSeeker ? await prisma.savedJob.count({ where: { userId: user.id } }) : 0;
  const hasCv = showSeeker ? (await prisma.cv.findUnique({ where: { userId: user.id }, select: { id: true } })) !== null : false;
  const seekCompletion = profileCompletion(user.profile, { hasCv });

  const recentSavedRows = showSeeker ? await prisma.savedJob.findMany({ where: { userId: user.id }, orderBy: { createdAt: "desc" }, take: 3 }) : [];
  const recentSavedIds = recentSavedRows.map((r) => r.jobId);
  const recentSavedJobRows = recentSavedIds.length ? await prisma.job.findMany({ where: { id: { in: recentSavedIds } } }) : [];
  const jobMap = new Map(recentSavedJobRows.map((j) => [j.id, j]));
  const recentSavedJobs = recentSavedRows.map((r) => jobMap.get(r.jobId)).filter(Boolean).map((j) => ({
    id: j!.id, title: j!.title, company: j!.company, location: j!.location,
    expiresAt: j!.expiresAt ? j!.expiresAt.toISOString() : null,
  }));

  const alertsActive = !!(user.profile?.alertFrequency && user.profile.alertFrequency !== "off");

  const seekerOverview = {
    profile: seekCompletion,
    savedCount,
    applicationsCount: user.applications.length,
    shortlisted: user.applications.filter((a) => a.status === "Shortlisted").length,
    interviews: user.applications.filter((a) => a.status === "Interview Scheduled").length,
    alertsActive,
    recentSavedJobs,
  };

  return (
    <main className="min-h-screen bg-slate-50 py-12 px-4">
      <div className="max-w-6xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-extrabold text-gray-900">
            {isAdmin ? "Admin Dashboard" : user.role === "EMPLOYER" ? "Employer Dashboard" : "Job Seeker Dashboard"}
          </h1>
          <p className="text-gray-500 mt-1">Welcome back, {user.name || companyName || "there"}</p>
        </div>

        <RoleSwitcher currentRole={user.role} />

        {showEmployer && (
          <section className="mb-10">
            <div className="mb-6">
              <h2 className="text-xl font-bold text-gray-900">Employer</h2>
              <p className="text-sm text-gray-500">Hiring · {companyName}</p>
            </div>
            <EmployerDashboardClient defaultTab={tab} overview={employerOverview} jobs={employerJobs} />
          </section>
        )}

        {showSeeker && (
          <section>
            <div className="mb-6">
              <h2 className="text-xl font-bold text-gray-900">Job Seeker</h2>
            </div>
            <SeekerDashboardClient defaultTab={tab} overview={seekerOverview} />
          </section>
        )}
      </div>
    </main>
  );
}
