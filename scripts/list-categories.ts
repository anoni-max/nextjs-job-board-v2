import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const groups = await prisma.job.groupBy({
    by: ["category"],
    _count: { _all: true },
    orderBy: { _count: { category: "desc" } },
  });

  console.log("Distinct category values and their counts:\n");
  for (const g of groups) {
    const raw = g.category ?? "(EMPTY/NULL)";
    const count = g._count._all;
    // quote the value so whitespace/case is visible
    console.log(`${count}\t[${raw}]`);
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
