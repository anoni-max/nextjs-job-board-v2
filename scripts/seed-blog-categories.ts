import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();

const cats = [
  { slug: "cv-resume-writing", name: "CV & Resume Writing" },
  { slug: "interview-preparation", name: "Interview Preparation" },
  { slug: "remote-international-jobs", name: "Remote & International Jobs" },
  { slug: "graduate-internship", name: "Graduate & Internship Opportunities" },
  { slug: "career-development", name: "Career Development" },
  { slug: "job-application-advice", name: "Job Application Advice" },
  { slug: "salaries-workplace", name: "Salaries & Workplace Insights" },
  { slug: "skills-technology", name: "Skills & Technology" },
];

async function main() {
  for (const [i, c] of cats.entries()) {
    await prisma.blogCategory.upsert({
      where: { slug: c.slug },
      update: {},
      create: { ...c, sortOrder: i + 1 },
    });
  }
  console.log("Seeded blog categories.");
}

main().finally(() => prisma.$disconnect());
