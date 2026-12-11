import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();
const DRY_RUN = process.env.DRY_RUN === "1";

// Order matters: put specific terms BEFORE broader ones.
const RULES: Array<[string[], string]> = [
  // Government & NGO / UN (most specific first)
  [["unep", "undp", "unicef", "united nations", "ngo", "non-governmental", "nonprofit", "non-profit", "humanitarian", "international development", "county government", "public service", "civil service", "donor", "aid worker", "ministry", "parastatal", "government", "evaluation consultant", "investigator", "investigation"], "Government & NGO"],

  // Internships
  [["intern", "internship", "apprentice", "attachment", "graduate trainee", "trainee"], "Internships"],

  // IT & Technology (before Healthcare so "data scientist" wins over generic terms)
  [["data scientist", "information technology", "ict", "software", "developer", "programmer", "programming", "cybersecurity", "cyber security", "network", "telecommunication", "web", "mobile app", "ui/ux", "cloud", "devops", "data science", "data analyst", "data analysis", "systems", "database", "full stack", "frontend", "backend", "it officer", "it manager", "technical", "information security", "incident response", "system studies"], "IT & Technology"],

  // Healthcare
  [["orthopaedic", "mortuary", "research scientist", "health", "medical", "nurse", "nursing", "doctor", "clinical", "pharma", "laboratory", "lab technician", "dental", "public health", "nutrition", "physio", "radiograph", "counsell", "psycholog", "hospital"], "Healthcare"],

  // Finance
  [["creditors", "controller", "advisory", "account", "accountant", "audit", "finance", "financial", "tax", "bookkeep", "banking", "loan", "treasur", "asset", "liability", "strategy"], "Finance"],

  // Engineering
  [["boilermaker", "welder", "welding", "mechanic", "automotive", "workshop", "maintenance", "transmission", "technologist", "physical planner", "engineer", "engineering", "construction", "architect", "quantity survey", "civil", "mechanical", "electrical", "mechatronics", "structural"], "Engineering"],

  // Sales & Marketing
  [["graphic design", "multimedia", "visual content", "trade manager", "traditional trade", "communications", "outreach", "partnerships", "customer care", "customer success", "customer support", "sales", "marketing", "business development", "account manager", "customer service", "call center", "public relations", "digital marketing", "seo", "social media", "brand", "advertising", "retail", "merchandis", "client relationship"], "Sales & Marketing"],

  // Hospitality
  [["housekeeper", "hospitality", "hotel", "restaurant", "chef", "cook", "waiter", "waitress", "housekeeping", "tourism", "travel", "barista", "catering", "events"], "Hospitality"],

  // Education
  [["academy", "chancellor", "coach", "teacher", "teaching", "lecturer", "tutor", "trainer", "training", "curriculum", "professor", "instructor", "education", "school", "academic", "e-learning"], "Education"],

  // Administration (broadest — keep last)
  [["executive assistant", "personal assistant", "virtual assistant", "corporate services", "business support", "quality manager", "quality assurance", "data entry", "receptionist", "secretary", "clerk", "driver", "project", "admin", "administrative", "office", "human resource", "hr ", "procurement", "supply chain", "logistics", "operations", "management assistant", "office manager"], "Administration"],
];


function inferCategory(title: string, description?: string | null): string {
  const text = `${title} ${description ?? ""}`.toLowerCase();
  for (const [terms, canonical] of RULES) {
    if (terms.some((t) => text.includes(t))) return canonical;
  }
  return "Other";
}

async function main() {
  const jobs = await prisma.job.findMany({
    select: { id: true, title: true, description: true, category: true },
  });

  const before: Record<string, number> = {};
  const after: Record<string, number> = {};
  const unmatched: { id: string; title: string }[] = [];
  let changed = 0;

  for (const j of jobs) {
    before[j.category || "(empty)"] = (before[j.category || "(empty)"] || 0) + 1;
    const newCat = inferCategory(j.title, j.description);
    after[newCat] = (after[newCat] || 0) + 1;
    if (newCat !== (j.category || null)) {
      changed++;
      if (newCat === "Other") unmatched.push({ id: j.id, title: j.title });
    }
  }

  console.log("\n=== BEFORE ===");
  Object.entries(before).sort((a, b) => b[1] - a[1]).forEach(([k, v]) => console.log(`${k}: ${v}`));

  console.log("\n=== AFTER (inferred) ===");
  Object.entries(after).sort((a, b) => b[1] - a[1]).forEach(([k, v]) => console.log(`${k}: ${v}`));

  console.log(`\nWould change ${changed} job(s).`);

  if (unmatched.length) {
    console.log(`\nJobs still "Other" (${unmatched.length}) — review keywords:`);
    for (const u of unmatched.slice(0, 50)) console.log(`  ${u.title}`);
  }

  if (DRY_RUN) {
    console.log("\nDRY_RUN — no changes written.");
    return;
  }

  for (const j of jobs) {
    const newCat = inferCategory(j.title, j.description);
    if (newCat !== (j.category || null)) {
      await prisma.job.update({
        where: { id: j.id },
        data: { category: newCat },
      });
    }
  }
  console.log("\nDone updating categories.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
