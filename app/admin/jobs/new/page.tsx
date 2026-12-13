import PostJobForm from "@/app/components/admin/PostJobForm";

export const metadata = { title: "Post a Job | KaziSpot Admin" };

export default function Page() {
  return (
    <div className="max-w-2xl mx-auto">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm">
        <div className="px-6 py-5 border-b border-slate-100">
          <h1 className="text-lg font-bold text-slate-900">Post a Job</h1>
          <p className="text-sm text-slate-500 mt-0.5">Publish a new vacancy to the job board.</p>
        </div>
        <div className="p-6">
          <PostJobForm />
        </div>
      </div>
    </div>
  );
}
