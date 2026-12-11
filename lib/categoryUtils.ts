export const CANONICAL_CATEGORIES = [
  "Engineering",
  "IT & Technology",
  "Healthcare",
  "Finance",
  "Administration",
  "Hospitality",
  "Education",
  "Sales & Marketing",
  "Government & NGO",
  "Internships",
];

// Ordered rules: first match wins. Put more specific terms BEFORE broader ones.
const RULES: Array<[string[], string]> = [
  [["internship", "internships", "apprenticeship", "attachment", "graduate trainee", "trainee"], "Internships"],
  [["accounting", "accountant", "accounts assistant", "auditor", "audit", "bookkeep", "tax"], "Finance"],
  [["account manager", "customer service", "call center", "public relations", "pr ", "sales", "marketing", "business development", "digital marketing", "seo", "social media", "brand", "advertising", "retail", "merchandising", "insurance sales"], "Sales & Marketing"],
  [["ngo", "non-governmental", "nonprofit", "non-profit", "humanitarian", "international development", "county government", "public service", "civil service", "donor", "aid worker"], "Government & NGO"],
  [["health", "medical", "nurse", "nursing", "doctor", "clinical", "pharmaceutical", "pharmacy", "laboratory", "lab technician", "dental", "public health", "nutrition", "physiotherapy", "radiograph", "counselling", "counseling", "psycholog"], "Healthcare"],
  [["information technology", "information & communication technology", "ict", "it support", "it ", "software", "developer", "development", "programmer", "programming", "cybersecurity", "cyber security", "network", "telecommunication", "web", "mobile app", "ui/ux", "cloud", "devops", "data science", "data analyst", "data analysis", "technical"], "IT & Technology"],
  [["engineer", "engineering", "construction", "architect", "quantity surveyor", "civil", "mechanical", "electrical", "mechatronics"], "Engineering"],
  [["hospitality", "hotel", "restaurant", "chef", "cook", "waiter", "waitress", "housekeeping", "tourism", "travel", "barista", "catering", "events", "event"], "Hospitality"],
  [["teacher", "teaching", "lecturer", "tutor", "trainer", "training", "curriculum", "professor", "instructor", "education", "school", "academic"], "Education"],
  [["admin", "administrative", "office", "clerk", "receptionist", "secretary", "human resource", "hr ", "procurement", "supply chain", "logistics", "data entry", "executive assistant", "personal assistant", "operations", "management"], "Administration"],
];

export function normalizeCategory(raw: string | null | undefined): string {
  if (!raw) return "Other";
  const c = raw.trim();

  // Exact match (case-insensitive) against canonical labels
  const exact = CANONICAL_CATEGORIES.find((k) => k.toLowerCase() === c.toLowerCase());
  if (exact) return exact;

  const lower = ` ${c.toLowerCase()} `; // pad for cleaner boundary matching
  for (const [terms, canonical] of RULES) {
    if (terms.some((t) => lower.includes(` ${t} `) || lower.includes(` ${t}`))) {
      return canonical;
    }
  }
  return "Other";
}
