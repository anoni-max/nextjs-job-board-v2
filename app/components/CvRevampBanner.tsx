import Link from "next/link";

export default function CvRevampBanner() {
  return (
    <section className="max-w-6xl mx-auto px-4 py-10">
      <div className="rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 p-8 md:p-10 text-white flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div>
          <h2 className="text-2xl md:text-3xl font-extrabold">Give Your CV the Professional Touch</h2>
          <p className="mt-2 text-emerald-50">
            Make your experience stand out with professional CV improvement from KaziSpot.
          </p>
        </div>
        <Link href="/cv-revamp"
          className="shrink-0 rounded-lg bg-white px-6 py-3 font-semibold text-emerald-700 hover:bg-emerald-50">
          Revamp My CV
        </Link>
      </div>
    </section>
  );
}

