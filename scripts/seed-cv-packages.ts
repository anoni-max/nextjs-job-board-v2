import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const defaults = [
  {
    slug: "basic",
    name: "Basic CV Revamp",
    description: "A clean, corrected and readable CV.",
    includes: [
      "Improve formatting and structure",
      "Correct grammar and spelling",
      "Improve readability",
    ].join("\n"),
    priceCents: 150000, // KES 1,500 — EDIT IN ADMIN
    currency: "KES",
    deliveryHours: 48,
    sortOrder: 1,
  },
  {
    slug: "professional",
    name: "Professional CV Revamp",
    description: "A stronger CV rewritten to get interviews.",
    includes: [
      "Everything in Basic",
      "Improve professional summaries",
      "Rewrite experience descriptions",
      "Improve achievement statements",
      "Optimise CV structure for ATS readability",
    ].join("\n"),
    priceCents: 250000, // KES 2,500 — EDIT IN ADMIN
    currency: "KES",
    deliveryHours: 72,
    sortOrder: 2,
  },
  {
    slug: "cv-cover-letter",
    name: "CV + Cover Letter",
    description: "Professional CV revamp plus a tailored cover letter.",
    includes: [
      "Professional CV revamp",
      "Tailored cover letter based on your career background and target role",
    ].join("\n"),
    priceCents: 350000, // KES 3,500 — EDIT IN ADMIN
    currency: "KES",
    deliveryHours: 96,
    sortOrder: 3,
  },
];

async function main() {
  for (const p of defaults) {
    await prisma.cvRevampPackage.upsert({
      where: { slug: p.slug },
      update: {},
      create: p,
    });
    console.log(`Seeded: ${p.slug}`);
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
