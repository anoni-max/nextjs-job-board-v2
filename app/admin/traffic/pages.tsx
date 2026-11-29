import Link from "next/link";
import { ArrowLeft, CheckCircle2, Circle } from "lucide-react";

const items = [
  { title: "SEO & Sitemap", desc: "Sitemap, robots.txt, JobPosting structured data", done: true },
  { title: "SEO Landing Pages", desc: "Category + location pages", done: true },
  { title: "Job Sharing", desc: "WhatsApp / Facebook / LinkedIn / X / Copy", done: true },
  { title: "Google Analytics", desc: "GA4 tracking (G-42WF285R0P)", done: true },
  { title: "Marketing Studio", desc: "Posters + social captions (manual)", done: true },
  { title: "Job Matching", desc: "Gemini-powered recommendations", done: true },
  { title: "Email Job Alerts", desc: "Delivery requires email provider", done: false },
  { title: "WhatsApp Alerts", desc: "Requires WhatsApp Business", done: false },
  { title: "Social Auto-Posting", desc: "Requires account OAuth + approval", done: false },
  { title: "Referral Tracking", desc: "Requires consent + storage", done: false },
  { title: "Analytics Dashboard", desc: "In progress (GA Data API)", done: false },
];

export default function TrafficGrowth() {
  return (
    <main className="min-h-screen bg-slate-50 py-10 px-4">
      <div className="max-w-3xl mx-auto">
        <Link href="/admin" className="text-blue-600 hover:underline mb-2 inline-flex items-center gap-2 font-medium">
          <ArrowLeft className="w-4 h-4" /> Back to Admin
        </Link>
        <h1 className="text-3xl font-extrabold text-gray-900 mb-2">Traffic Growth</h1>
        <p className="text-gray-500 mb-8">Growth features and their status.</p>

        <div className="space-y-3">
          {items.map((it) => (
            <div key={it.title} className="bg-white rounded-xl border border-gray-200 p-4 flex items-start gap-3">
              {it.done ? (
                <CheckCircle2 className="w-5 h-5 text-green-600 shrink-0 mt-0.5" />
              ) : (
                <Circle className="w-5 h-5 text-gray-300 shrink-0 mt-0.5" />
              )}
              <div>
                <p className="font-semibold text-gray-900">{it.title}</p>
                <p className="text-sm text-gray-500">{it.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
