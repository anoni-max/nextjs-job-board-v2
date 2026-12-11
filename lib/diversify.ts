export type CompanyKeyedJob = {
  employerId?: string | null;
  company?: string | null;
  companyNormalized?: string | null;
  [key: string]: unknown;
};

function normalizeCompany(name?: string | null): string {
  if (!name) return "";
  return name.trim().toLowerCase().replace(/\s+/g, " ");
}

/**
 * Returns a stable company identity for grouping.
 * Priority: employerId (most reliable) -> companyNormalized -> normalized company name.
 * Returns null when the company is unknown — unidentified jobs are NOT grouped together.
 */
export function companyKey(job: CompanyKeyedJob): string | null {
  if (job.employerId) return `employer:${job.employerId}`;
  const norm =
    (job.companyNormalized?.trim().toLowerCase()) || normalizeCompany(job.company);
  if (norm) return `company:${norm}`;
  return null;
}

/**
 * Reorders jobs so that vacancies from the same company are distributed and
 * do not appear consecutively whenever other companies' vacancies are available.
 *
 * Deterministic (stable across requests) — no Math.random.
 * Preserves: original order within each company, and approximate first-appearance order overall.
 *
 * Edge cases:
 *  - One company only           -> unchanged (normal listing)
 *  - One company dominates      -> unavoidable trailing run at the end
 *  - Unknown company            -> each treated as distinct (not merged into one bucket)
 *  - Fewer than 2 items         -> unchanged
 */
export function diversifyByCompany<T extends CompanyKeyedJob>(jobs: T[]): T[] {
  if (jobs.length < 2) return jobs;

  const groups = new Map<string, T[]>();
  const order: string[] = [];

  jobs.forEach((job, index) => {
    const key = companyKey(job) ?? `__unknown_${index}`;
    if (!groups.has(key)) {
      groups.set(key, []);
      order.push(key);
    }
    groups.get(key)!.push(job);
  });

  const result: T[] = [];
  let pointer = 0;
  let remaining = jobs.length;

  while (remaining > 0) {
    let placed = false;

    for (let attempt = 0; attempt < order.length; attempt++) {
      const key = order[(pointer + attempt) % order.length];
      const group = groups.get(key);
      if (group && group.length > 0) {
        result.push(group.shift()!);
        remaining--;
        pointer = (pointer + attempt + 1) % order.length;
        placed = true;
        break;
      }
    }

    if (!placed) break; // safety: should never happen
  }

  return result;
}
