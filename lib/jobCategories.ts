export interface CategoryDef {
  slug: string;
  name: string;
  keywords: string[];
}

export const CATEGORIES: CategoryDef[] = [
  { slug: "engineering", name: "Engineering", keywords: ["engineer", "engineering", "technician", "mechanic", "electrician", "civil", "mechanical"] },
  { slug: "it-technology", name: "IT & Technology", keywords: ["software", "developer", "data", "devops", "it support", "network", "cyber", "system", "programmer", "cloud"] },
  { slug: "healthcare", name: "Healthcare", keywords: ["nurse", "doctor", "medical", "health", "clinical", "pharmac", "therapist", "dental"] },
  { slug: "finance", name: "Finance", keywords: ["finance", "account", "audit", "bank", "tax", "bookkeeping", "treasur", "credit", "insurance"] },
  { slug: "administration", name: "Administration", keywords: ["admin", "administrative", "office", "reception", "secretary", "clerk", "assistant", "hr"] },
  { slug: "hospitality", name: "Hospitality", keywords: ["hotel", "hospitality", "chef", "cook", "waiter", "restaurant", "housekeeping", "tourism", "barista"] },
  { slug: "education", name: "Education", keywords: ["teacher", "lecturer", "tutor", "education", "instructor", "school", "trainer"] },
  { slug: "sales-marketing", name: "Sales & Marketing", keywords: ["sales", "marketing", "business development", "account manager", "brand", "digital marketing"] },
  { slug: "government-ngo", name: "Government & NGO", keywords: ["ngo", "non-profit", "government", "humanitarian", "program officer", "project officer", "unicef", "world vision", "county"] },
  { slug: "internships", name: "Internships", keywords: ["intern", "internship", "trainee", "graduate trainee", "attachment"] },
  { slug: "remote", name: "Remote Jobs", keywords: ["remote", "work from home"] },
];

export const LOCATIONS: { slug: string; name: string }[] = [
  { slug: "kenya", name: "Kenya" },
  { slug: "qatar", name: "Qatar" },
  { slug: "united-kingdom", name: "United Kingdom" },
  { slug: "united-states", name: "United States" },
  { slug: "united-arab-emirates", name: "United Arab Emirates" },
  { slug: "saudi-arabia", name: "Saudi Arabia" },
  { slug: "canada", name: "Canada" },
  { slug: "australia", name: "Australia" },
  { slug: "south-africa", name: "South Africa" },
  { slug: "nigeria", name: "Nigeria" },
  { slug: "germany", name: "Germany" },
  { slug: "netherlands", name: "Netherlands" },
];

export function findCategory(slug: string) {
  return CATEGORIES.find((c) => c.slug === slug);
}

export function findLocation(slug: string) {
  return LOCATIONS.find((l) => l.slug === slug);
}

export function matchesCategory(title: string, keywords: string[]) {
  const t = title.toLowerCase();
  return keywords.some((k) => t.includes(k));
}
