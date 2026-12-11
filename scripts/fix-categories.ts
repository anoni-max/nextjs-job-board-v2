import { PrismaClient } from "@prisma/client";
import { normalizeCategory } from "../lib/categoryUtils";

const prisma = new PrismaClient();
const DRY_RUN = process.env.DRY_RUN === "1";

async function main() {
  const jobs = await prisma.job.findMany({ select: { id: true, category: true } });

  const before: Record<string, number> = {};
  const after: Record<string, number> = {};
  const changes: Record<string, string[]> = {}; // canonical -> ids to update

  for (const j of jobs) {
    const oldRaw = j.category ?? "";
    const norm = normalizeCategory(j.category);

    before[oldRaw || "(empty)"] = (before[oldRaw || "(empty)"] || 0) + 1;
    after[norm] = (after[norm] || 0) + 1;

    if (norm !== j.category) {
      (changes[norm] ||= []).push(j.id);
    }
  }

  console.log("\n=== BEFORE (distinct stored category values) ===");
  Object.entries(before)
    .sort((a, b) => b[1] - a[1])
    .forEach(([k, v]) => console.log(`${k} => ${v}`));

  console.log("\n=== AFTER (canonical buckets) ===");
  Object.entries(after)
    .sort((a, b) => b[1] - a[1])
    .forEach(([k, v]) => console.log(`${k} => ${v}`));

  const totalChanges = Object.values(changes).reduce((a, b) => a + b.length, 0);
  console.log(`\n${totalChanges} job(s) would be changed.`);

  if (DRY_RUN) {
    console.log("DRY_RUN mode — no changes written.");
    return;
  }

  for (const [canonical, ids] of Object.entries(changes)) {
    await prisma.job.updateMany({
      where: { id: { in: ids } },
      data: { category: canonical },
    });
    console.log(`Updated ${ids.length} job(s) -> "${canonical}"`);
  }

  console.log("\nMigration complete.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
