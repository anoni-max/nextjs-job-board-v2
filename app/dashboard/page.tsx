import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Briefcase, Users, PlusCircle, ArrowRight, FileText, CheckCircle, Calendar, Clock, Bookmark, Sparkles, Bell, UserCircle } from "lucide-react";
import RoleSwitcher from "../components/RoleSwitcher";
import RecommendedJobs from "../components/RecommendedJobs";
import { profileCompletion } from "@/lib/profileCompletion";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const session = await auth();
  if (!session?.user?.email) redirect("/signin");

  const isAdmin = (session.user as any).isAdmin === true;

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

  const savedCount = showSeeker
    ? await prisma.savedJob.count({ where: { userId: user.id } })
    : 0;

  const hasCv = showSeeker
    ? (await prisma.cv.findUnique({ where: { userId: user.id }, select: { id: true } })) !== null
    : false;

  const seekCompletion = profileCompletion(user.profile, { hasCv });

  const totalApplications = user.applications.length;
  const shortlisted = user.applications.filter((a) => a.status === "Shortlisted").length;
  const interviews = user.applications.filter((a) => a.status === "Interview Scheduled").length;

  return (
    <main className="min-h-screen bg-slate-50 py-12 px-4">
      <div className="max-w-5xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-extrabold text-gray-900">
            {isAdmin ? "Admin Dashboard" : user.role === "EMPLOYER" ? "Employer Dashboard" : "Job Seeker Dashboard"}
          </h1>
          <p className="text-gray-500 mt-1">Welcome back, {user.name || companyName || "there"}</p>
        </div>

        <RoleSwitcher currentRole={user.role} />

        {/* ============ EMPLOYER SECTION (hidden for job seekers) ============ */}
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

        {/* ============ JOB SEEKER SECTION (hidden for employers) ============ */}
        {showSeeker && (
          <section>
            <div className="mb-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <h2 className="text-xl font-bold text-gray-900">Job Seeker</h2>
              <Link href="/profile" className="text-blue-600 font-bold hover:underline">Complete your profile →</Link>
            </div>

            {/* Profile completeness */}
            <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm mb-8">
              <div className="flex items-center justify-between mb-2">
                <h3 className="font-bold text-gray-900">Profile completeness</h3>
                <span className="text-lg font-extrabold text-blue-600">{seekCompletion.percent}%</span>
              </div>
              <div className="h-2.5 bg-gray-100 rounded-full overflow-hidden">
                <div className="h-full bg-blue-600 rounded-full transition-all" style={{ width: `${seekCompletion.percent}%` }} />
              </div>
              {seekCompletion.missing.length > 0 ? (
                <p className="text-sm text-gray-500 mt-3">
                  Add: {seekCompletion.missing.slice(0, 4).join(", ")}
                  {seekCompletion.missing.length > 4 ? "…" : ""}
                </p>
              ) : (
                <p className="text-sm text-green-600 mt-3">Great — your profile is complete! 🎉</p>
              )}
            </div>

            {/* Recommended for you */}
            <RecommendedJobs />

            {/* Stats */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm flex items-center gap-4">
                <div className="bg-blue-100 p-4 rounded-full"><FileText className="w-6 h-6 text-blue-600" /></div>
                <div>
                  <p className="text-sm font-semibold text-gray-500 uppercase tracking-wide">Applications</p>
                  <p className="text-3xl font-extrabold text-gray-900">{totalApplications}</p>
                </div>
              </div>
              <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm flex items-center gap-4">
                <div className="bg-green-100 p-4 rounded-full"><CheckCircle className="w-6 h-6 text-green-600" /></div>
                <div>
                  <p className="text-sm font-semibold text-gray-500 uppercase tracking-wide">Shortlisted</p>
                  <p className="text-3xl font-extrabold text-gray-900">{shortlisted}</p>
                </div>
              </div>
              <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm flex items-center gap-4">
                <div className="bg-purple-100 p-4 rounded-full"><Calendar className="w-6 h-6 text-purple-600" /></div>
                <div>
                  <p className="text-sm font-semibold text-gray-500 uppercase tracking-wide">Interviews</p>
                  <p className="text-3xl font-extrabold text-gray-900">{interviews}</p>
                </div>
              </div>
              <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm flex items-center gap-4">
                <div className="bg-amber-100 p-4 rounded-full"><Bookmark className="w-6 h-6 text-amber-600" /></div>
                <div>
                  <p className="text-sm font-semibold text-gray-500 uppercase tracking-wide">Saved Jobs</p>
                  <p className="text-3xl font-extrabold text-gray-900">{savedCount}</p>
                </div>
              </div>
            </div>

            {/* Quick links */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
              <Link href="/profile" className="bg-white border border-gray-200 rounded-2xl p-4 hover:border-blue-300 transition flex flex-col items-center gap-2">
                <UserCircle className="w-6 h-6 text-blue-600" />
                <span className="font-bold text-gray-900 text-sm">Profile</span>
              </Link>
              <Link href="/saved" className="bg-white border border-gray-200 rounded-2xl p-4 hover:border-blue-300 transition flex flex-col items-center gap-2">
                <Bookmark className="w-6 h-6 text-amber-600" />
                <span className="font-bold text-gray-900 text-sm">Saved Jobs</span>
              </Link>
              <Link href="/matches" className="bg-white border border-gray-200 rounded-2xl p-4 hover:border-blue-300 transition flex flex-col items-center gap-2">
                <Sparkles className="w-6 h-6 text-purple-600" />
                <span className="font-bold text-gray-900 text-sm">Matches</span>
              </Link>
              <Link href="/alerts" className="bg-white border border-gray-200 rounded-2xl p-4 hover:border-blue-300 transition flex flex-col items-center gap-2">
                <Bell className="w-6 h-6 text-green-600" />
                <span className="font-bold text-gray-900 text-sm">Alerts</span>
              </Link>
            </div>

            {/* Applications */}
            <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
              <div className="p-6 border-b border-gray-200 flex justify-between items-center">
                <h3 className="text-lg font-bold text-gray-900">My Applications</h3>
                <Link href="/matches" className="text-sm font-bold text-blue-600 hover:underline">Find more jobs</Link>
              </div>

              {user.applications.length === 0 ? (
                <div className="p-12 text-center text-gray-500">
                  <p>You haven't applied for any jobs yet.</p>
                  <Link href="/matches" className="text-blue-600 font-bold hover:underline mt-2 inline-block">Find jobs matched to you</Link>
                </div>
              ) : (
                <div className="divide-y divide-gray-100">
                  {user.applications.map((app) => (
                    <div key={app.id} className="p-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 hover:bg-slate-50 transition">
                      <div>
                        <h4 className="font-bold text-gray-900 text-lg">{app.job.title}</h4>
                        <p className="text-sm text-gray-500">{app.job.company} · {app.job.location}</p>
                        <div className="flex items-center gap-2 mt-2">
                          <span className={`text-xs font-bold px-2 py-1 rounded-md ${
                            app.status === "New" ? "bg-blue-100 text-blue-700" :
                            app.status === "Shortlisted" ? "bg-green-100 text-green-700" :
                            app.status === "Interview Scheduled" ? "bg-purple-100 text-purple-700" :
                            app.status === "Rejected" ? "bg-red-100 text-red-700" :
                            "bg-gray-100 text-gray-700"
                          }`}>
                            {app.status}
                          </span>
                          <span className="text-xs font-semibold text-gray-500 flex items-center gap-1">
                            <Clock className="w-3 h-3" /> Applied {new Date(app.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                      <Link href={`/jobs/${app.job.id}`} className="text-blue-600 font-bold text-sm bg-blue-50 px-4 py-2 rounded-lg hover:bg-blue-100 transition">
                        View Job
                      </Link>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
