import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import Link from "next/link";
import { FileText, CheckCircle, Calendar, Clock } from "lucide-react";
import RoleSwitcher from "../components/RoleSwitcher";

export const dynamic = "force-dynamic";

export default async function SeekerDashboard() {
  const session = await auth();
  if (!session?.user?.email) redirect("/signin");

  const user = await prisma.user.findUnique({
    where: { email: session.user.email },
    include: {
      applications: {
        include: { job: true },
        orderBy: { createdAt: "desc" },
      },
    },
  });

  if (!user) redirect("/signin");

  // 2. The Role Guard (Server-Side)
  if (user.role === "EMPLOYER") {
    redirect("/employer-dashboard");
  }

  const totalApplications = user.applications.length;
  const shortlisted = user.applications.filter(a => a.status === "Shortlisted").length;
  const interviews = user.applications.filter(a => a.status === "Interview Scheduled").length;

  return (
    <main className="min-h-screen bg-slate-50 py-12 px-4">
      <div className="max-w-5xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-extrabold text-gray-900">Job Seeker Dashboard</h1>
          <p className="text-gray-500 mt-1">Welcome back, {user.name || "Job Seeker"}</p>
        </div>

        <RoleSwitcher currentRole={user.role} />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
          <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm flex items-center gap-4">
            <div className="bg-blue-100 p-4 rounded-full"><FileText className="w-6 h-6 text-blue-600" /></div>
            <div>
              <p className="text-sm font-semibold text-gray-500 uppercase tracking-wide">Total Applications</p>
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
        </div>

        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="p-6 border-b border-gray-200 flex justify-between items-center">
            <h2 className="text-xl font-bold text-gray-900">My Applications</h2>
            <Link href="/" className="text-sm font-bold text-blue-600 hover:underline">Find more jobs</Link>
          </div>
          
          {user.applications.length === 0 ? (
            <div className="p-12 text-center text-gray-500">
              <p>You haven't applied for any jobs yet.</p>
              <Link href="/" className="text-blue-600 font-bold hover:underline mt-2 inline-block">Find jobs</Link>
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {user.applications.map((app) => (
                <div key={app.id} className="p-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 hover:bg-slate-50 transition">
                  <div>
                    <h3 className="font-bold text-gray-900 text-lg">{app.job.title}</h3>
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
      </div>
    </main>
  );
}
