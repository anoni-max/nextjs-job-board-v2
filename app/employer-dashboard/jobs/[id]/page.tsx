import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, User, Mail, Calendar } from "lucide-react";

export default async function ViewApplicants({ params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user?.email) redirect("/login");

  const { id } = await params;

  // Find the job by ID and ensure it belongs to the logged-in employer
  const user = await prisma.user.findUnique({ where: { email: session.user.email }});
  
  const job = await prisma.job.findFirst({
    where: { 
      id: id,
      employerId: user?.id // Security check: Only the owner can see this
    },
    include: {
      applications: {
        include: { user: true },
        orderBy: { createdAt: "desc" }
      }
    }
  });

  if (!job) {
    return (
      <main className="min-h-screen bg-slate-50 p-8 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Job Not Found</h1>
          <p className="text-gray-500 mb-4">You do not have permission to view this job, or it doesn't exist.</p>
          <Link href="/employer-dashboard" className="text-blue-600 hover:underline">Back to Dashboard</Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50 py-12 px-4">
      <div className="max-w-4xl mx-auto">
        <Link href="/employer-dashboard" className="text-blue-600 hover:underline mb-6 inline-flex items-center gap-2 font-medium">
          <ArrowLeft className="w-4 h-4" /> Back to Dashboard
        </Link>

        <div className="bg-white p-8 rounded-2xl border border-gray-200 shadow-sm mb-8">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">{job.title}</h1>
          <p className="text-gray-500">Total Applicants: {job.applications.length}</p>
        </div>

        <div className="space-y-4">
          {job.applications.length === 0 ? (
            <div className="text-center py-12 bg-white rounded-2xl border border-gray-200">
              <p className="text-gray-500">No applications yet.</p>
            </div>
          ) : (
            job.applications.map((app) => (
              <div key={app.id} className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <User className="w-4 h-4 text-gray-400" />
                    <h2 className="font-bold text-gray-900">{app.user.name || "Anonymous User"}</h2>
                  </div>
                  <div className="flex flex-wrap gap-4 text-sm text-gray-500 mt-2">
                    <span className="flex items-center gap-1"><Mail className="w-4 h-4" /> {app.user.email}</span>
                    <span className="flex items-center gap-1"><Calendar className="w-4 h-4" /> {new Date(app.createdAt).toLocaleDateString()}</span>
                  </div>
                  {app.coverLetter && (
                    <p className="mt-4 text-sm text-gray-700 bg-gray-50 p-3 rounded-lg italic">
                      "{app.coverLetter}"
                    </p>
                  )}
                </div>
                
                <div className="flex flex-col items-end gap-2 mt-4 md:mt-0">
                  <span className={`text-xs font-bold px-2 py-1 rounded-md ${
                    app.status === "New" ? "bg-blue-100 text-blue-700" :
                    app.status === "Shortlisted" ? "bg-green-100 text-green-700" :
                    app.status === "Rejected" ? "bg-red-100 text-red-700" :
                    "bg-gray-100 text-gray-700"
                  }`}>
                    {app.status}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </main>
  );
}