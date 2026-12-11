import Link from "next/link";
import { prisma } from "@/lib/prisma";
import {
  Wrench, Code, HeartPulse, Landmark, ClipboardList,
  UtensilsCrossed, GraduationCap, Megaphone, Globe, Briefcase, MoreHorizontal,
} from "lucide-react";

const CATEGORIES = [
  { name: "Engineering", icon: Wrench },
  { name: "IT & Technology", icon: Code },
  { name: "Healthcare", icon: HeartPulse },
  { name: "Finance", icon: Landmark },
  { name: "Administration", icon: ClipboardList },
  { name: "Hospitality", icon: UtensilsCrossed },
  { name: "Education", icon: GraduationCap },
  { name: "Sales & Marketing", icon: Megaphone },
  { name: "Government & NGO", icon: Globe },
  { name: "Internships", icon: Briefcase },
];

function normalizeCategory(value?: string | null): string {
  if (!value) return "Other";
  const v = value.trim().toLowerCase();
  const rules: [string, string[]][] = [
    ["Engineering", ["engineer"]],
    ["IT & Technology", ["technology", "software", "developer", "data", "it"]],
    ["Healthcare", ["health", "medical", "nurse", "clinical"]],
    ["Finance", ["financ", "account", "bank", "audit", "insurance"]],
    ["Administration", ["admin", "office", "hr", "reception"]],
    ["Hospitality", ["hospitality", "hotel", "chef", "restaurant", "tourism"]],
    ["Education", ["education", "teacher", "lecturer", "training"]],
    ["Sales & Marketing", ["sales", "marketing"]],
    ["Government & NGO", ["government", "ngo", "non-profit"]],
    ["Internships", ["intern", "trainee", "graduate"]],
  ];
  for (const [name, keys] of rules) {
    if (keys.some((k) => v.includes(k))) return name;
  }
  return "Other";
}

export default async function Categories() {
  const activeWhere = { isApproved: true, rejected: false, expiresAt: { gt: new Date() } };

  let counts: Record<string, number> = {};
  let total = 0;

  try {
    const grouped = await prisma.job.groupBy({
      by: ["category"],
      where: activeWhere,
      _count: { title: true },
    });

    counts = Object.fromEntries(CATEGORIES.map((c) => [c.name, 0]));
    counts["Other"] = 0;

    for (const g of grouped) {
      const norm = normalizeCategory(g.category);
      counts[norm] = (counts[norm] ?? 0) + g._count.title;
    }

    total = Object.values(counts).reduce((a, b) => a + b, 0);
  } catch (e) {
    console.error("Categories count failed:", e);
  }

  const showOther = (counts["Other"] ?? 0) > 0;

  return (
    <section className="bg-white py-14 md:py-16 px-4">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-10">
          <h2 className="text-2xl md:text-3xl font-extrabold text-gray-900">Browse Jobs by Category</h2>
          <p className="text-gray-600 mt-2">{total} active opportunities across all fields</p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          {CATEGORIES.map((cat) => (
            <Link
              key={cat.name}
              href={`/jobs?q=${encodeURIComponent(cat.name)}`}
              className="bg-slate-50 hover:bg-blue-50 border border-gray-200 rounded-xl p-5 text-center transition"
            >
              <cat.icon className="w-7 h-7 text-blue-600 mx-auto mb-2" />
              <p className="text-sm font-semibold text-gray-900">{cat.name}</p>
              <p className="text-xs text-gray-500 mt-0.5">{counts[cat.name] ?? 0} jobs</p>
            </Link>
          ))}

          {showOther && (
            <Link
              href="/jobs"
              className="bg-slate-50 hover:bg-blue-50 border border-gray-200 rounded-xl p-5 text-center transition"
            >
              <MoreHorizontal className="w-7 h-7 text-slate-500 mx-auto mb-2" />
              <p className="text-sm font-semibold text-gray-900">Other</p>
              <p className="text-xs text-gray-500 mt-0.5">{counts["Other"] ?? 0} jobs</p>
            </Link>
          )}
        </div>

        <div className="text-center mt-8">
          <Link href="/jobs" className="text-blue-600 font-semibold hover:underline">
            Browse all jobs →
          </Link>
        </div>
      </div>
    </section>
  );
}
