import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Briefcase, Users, PlusCircle, ArrowRight } from "lucide-react";
import RoleSwitcher from "../components/RoleSwitcher";
import SeekerDashboardClient from "../components/SeekerDashboardClient";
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
      applications: {
        include: { job: true },
        orderBy: { createdAt: "desc" },
      },
    },
  });
  if (!user) redirect("/signin");

  const showEmployer = isAdmin || user.role === "EMPLOYER";
  const showSeeker = isAdmin || user.role === "SEEKER";

  const companyName = user.employerProfile?.companyName || user.name || "";
  const jobs = showEmployer
    ? await prisma.job.findMany({
        where: { OR: [{ employerId: user.id }, { company: companyName }] },
        orderBy: { createdAt: "desc" },
        include: { _count: { select: { applications: true } } },
      })
    : [];

  // ---- Seeker overview data ----
  const savedCount = showSeeker ? await prisma.savedJob.count({ where: { userId: user.id } }) : 0;
  const hasCv = showSeeker ? (await prisma.cv.findUnique({ where: { userId: user.id }, select: { id: true } })) !== null : false;
  const seekCompletion = profileCompletion(user.profile, { hasCv });

  const recentSavedRows = showSeeker
    ? await prisma.savedJob.findMany({ where: { userId: user.id }, orderBy: { createdAt: "desc" }, take: 3 })
    : [];
  const recentSavedIds = recentSavedRows.map((r) => r.jobId);
  const recentSavedJobRows = recentSavedIds.length
    ? await prisma.job.findMany({ where: { id: { in: recentSavedIds } } })
    : [];
  const jobMap = new Map(recentSavedJobRows.map((j) => [j.id, j]));
  const recentSavedJobs = recentSavedRows
    .map((r) => jobMap.get(r.jobId))
    .filter(Boolean)
    .map((j) => ({
      id: j!.id,
      title: j!.title,
      company: j!.company,
      location: j!.location,
      expiresAt: j!.expiresAt ? j!.expiresAt.toISOString() : null,
    }));

  const alertsActive =
    !!(user.profile?.alertFrequency && user.profile.alertFrequency !== "off");

  const overview = {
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

        {/* ============ EMPLOYER SECTION ============ */}
        {showEmployer && (
          <section className="mb-10">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
              <div>
                <h2 className="text-xl font-bold text-gray-900">Employer</h2>
                <p className="text-sm text-gray-500">Hiring · {companyName}</p>
              </div>
              <Link href="/post" className="bg-blue-600 text-white font-bold py-3 px-6 rounded-xl hover:bg-blue-700 transition flex items-center gap-2 shadow-sm">
                <PlusCircle className="w-5 h-5" /> Post a New Job
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm flex items-center gap-4">
                <div className="bg-blue-100 p-4 rounded-full"><Briefcase className="w-6 h-6 text-blue-600" /></div>
                <div>
                  <p className="text-sm font-semibold text-gray-500 uppercase tracking-wide">Active Jobs</p>
                  <p className="text-3xl font-extrabold text-gray-900">{jobs.length}</p>
                </div>
              </div>
              <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm flex items-center gap-4">
                <div className="bg-green-100 p-4 rounded-full"><Users className="w-6 h-6 text-green-600" /></div>
                <div>
                  <p className="text-sm font-semibold text-gray-500 uppercase tracking-wide">Total Applications</p>
                  <p className="text-3xl font-extrabold text-gray-900">
                    {jobs.reduce((sum, job) => sum + job._count.applications, 0)}
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
              <div className="p-6 border-b border-gray-200">
                <h3 className="text-lg font-bold text-gray-900">Your Job Postings</h3>
              </div>

              {jobs.length === 0 ? (
                <div className="p-12 text-center text-gray-500">
                  <p>You haven't posted any jobs yet.</p>
                  <Link href="/post" className="text-blue-600 font-bold hover:underline mt-2 inline-block">Post your first job</Link>
                </div>
              ) : (
                <div className="divide-y divide-gray-100">
                  {jobs.map((job) => (
                    <div key={job.id} className="p-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 hover:bg-slate-50 transition">
                      <div>
                        <h4 className="font-bold text-gray-900 text-lg">{job.title}</h4>
                        <p className="text-sm text-gray-500">{job.location} · {job.employmentType}</p>
                        <div className="flex items-center gap-2 mt-2">
                          <span className={`text-xs font-bold px-2 py-1 rounded-md ${job.isApproved ? "bg-green-100 text-green-700" : "bg-amber-100 text-amber-700"}`}>
                            {job.isApproved ? "Live" : "Pending Review"}
                          </span>
                          <span className="text-xs font-semibold text-gray-500">{job._count.applications} Applicants</span>
                        </div>
                      </div>
                      <Link href={`/employer-dashboard/jobs/${job.id}`} className="text-blue-600 font-bold text-sm bg-blue-50 px-4 py-2 rounded-lg hover:bg-blue-100 transition flex items-center gap-1">
                        View Applicants <ArrowRight className="w-4 h-4" />
                      </Link>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>
        )}

        {/* ============ JOB SEEKER SECTION ============ */}
        {showSeeker && (
          <section>
            <div className="mb-6 flex items-center justify-between gap-4">
              <h2 className="text-xl font-bold text-gray-900">Job Seeker</h2>
            </div>
            <SeekerDashboardClient defaultTab={tab} overview={overview} />
          </section>
        )}
      </div>
    </main>
  );
}
