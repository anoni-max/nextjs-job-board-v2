import ManageJobs from "@/app/components/admin/ManageJobs";

export const metadata = { title: "Manage Jobs | KaziSpot Admin" };

export default function Page() {
  return (
    <div className="max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">Manage Jobs</h1>
      <ManageJobs />
    </div>
  );
}
