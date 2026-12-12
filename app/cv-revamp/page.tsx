import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { formatPrice, formatDelivery } from "@/lib/cvrevamp";

export const dynamic = "force-dynamic";

const BENEFITS = [
  "Professional CV formatting",
  "Grammar and language improvements",
  "Stronger professional experience descriptions",
  "ATS-friendly structure",
  "Better presentation of skills and qualifications",
  "Improved readability and consistency",
];

export default async function CvRevampPage() {
  const packages = await prisma.cvRevampPackage.findMany({
    where: { active: true },
    orderBy: { sortOrder: "asc" },
  });

  return (
    <main className="max-w-6xl mx-auto px-4 py-12">
      <section className="text-center mb-12">
        <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight">
          Give Your CV the Professional Touch
        </h1>
        <p className="mt-4 text-lg text-gray-600 max-w-2xl mx-auto">
          Your CV is often your first impression. Let KaziSpot help you present your
          skills, qualifications and experience professionally.
        </p>
        <a
          href="/cv-revamp/order"
          className="inline-block mt-6 rounded-lg bg-emerald-600 px-8 py-3 text-white font-semibold hover:bg-emerald-700"
        >
          Get Started
        </a>
      </section>

      <section className="grid md:grid-cols-2 gap-4 mb-12">
        {BENEFITS.map((b) => (
          <div key={b} className="rounded-lg border border-gray-200 p-4 text-sm text-gray-700">
            ✓ {b}
          </div>
        ))}
      </section>

      <section>
        <h2 className="text-2xl font-bold mb-6 text-center">Choose a package</h2>
        <div className="grid md:grid-cols-3 gap-6">
          {packages.map((p) => (
            <div key={p.id} className="rounded-xl border border-gray-200 p-6 flex flex-col">
              <h3 className="text-xl font-semibold">{p.name}</h3>
              <p className="text-sm text-gray-600 mt-1">{p.description}</p>
              <p className="text-3xl font-extrabold my-4">{formatPrice(p.priceCents, p.currency)}</p>
              <p className="text-sm text-gray-500 -mt-2 mb-4">
                ⏱ Delivery: {formatDelivery(p.deliveryHours)}
              </p>
              <ul className="text-sm text-gray-700 space-y-2 flex-1">
                {p.includes.split("\n").filter(Boolean).map((line, i) => (
                  <li key={i}>• {line}</li>
                ))}
              </ul>
              <Link
                href={`/cv-revamp/order?package=${p.slug}`}
                className="mt-6 block text-center rounded-lg bg-gray-900 px-4 py-2.5 text-white font-medium hover:bg-gray-800"
              >
                Get Started
              </Link>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
