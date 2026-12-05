import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Briefcase, Users, PlusCircle, ArrowRight } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function EmployerDashboard() {
  const session = await auth();
  
  if (!session?.user?.email) {
    redirect("/signin");
  }

  const user = await prisma.user.findUnique({
    where: { email: session.user.email },
    include: { employerProfile: true },
  });

  if (!user) {
    redirect("/signin");
  }

  // If they are not an employer, and they have no employer profile, send to seeker dashboard
  if (user.role !== "EMPLOYER" && !user.employerProfile) {
    redirect("/seeker-dashboard");
  }

  const companyName = user.employerProfile?.companyName || user.name || "";

  const jobs = await prisma.job.findMany({
    where: {
      OR: [
        { employerId: user.id },
        { company: companyName }
      ]
    },
    orderBy: { createdAt: "desc" },
    include: {
      _count: {
        select: { applications: true }
      }
    }
  });

  return (
    <main className="min-h-screen bg-slate-50 py-12 px-4">
      <div className="max-w-5xl mx-auto">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
          <div>
            <h1 className="text-3xl font-extrabold text-gray-900">Employer Dashboard</h1>
            <p className="text-gray-500 mt-1">Welcome back, {companyName}</p>
          </div>
          <Link href="/post" className="bg-blue-600 text-white font-bold py-3 px-6 rounded-xl hover:bg-blue-700 transition flex items-center gap-2 shadow-sm">
            <PlusCircle className="w-5 h-5" /> Post a New Job
          </Link>
        </div>

        {/* Stats Row */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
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

        {/* Job List */}
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="p-6 border-b border-gray-200">
            <h2 className="text-xl font-bold text-gray-900">Your Job Postings</h2>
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
                    <h3 className="font-bold text-gray-900 text-lg">{job.title}</h3>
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

      </div>
    </main>
  );
}