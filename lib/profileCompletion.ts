export type ProfileInput = {
  education?: string | null;
  qualifications?: string | null;
  workExperience?: string | null;
  skills?: string | null;
  certifications?: string | null;
  preferredIndustries?: string | null;
  preferredTitles?: string | null;
  preferredLocations?: string | null;
  preferredCountries?: string | null;
  expectedSalary?: string | null;
  employmentType?: string | null;
  workPreference?: string | null;
};

export function profileCompletion(
  profile: ProfileInput | null | undefined,
  options?: { hasCv?: boolean }
): { percent: number; filled: number; total: number; missing: string[] } {
  const fields: { label: string; value: string | null | undefined }[] = [
    { label: "Education", value: profile?.education },
    { label: "Work experience", value: profile?.workExperience },
    { label: "Skills", value: profile?.skills },
    { label: "Qualifications", value: profile?.qualifications },
    { label: "Certifications", value: profile?.certifications },
    { label: "Preferred job titles", value: profile?.preferredTitles },
    { label: "Preferred industries", value: profile?.preferredIndustries },
    { label: "Preferred locations", value: profile?.preferredLocations },
    { label: "Preferred countries", value: profile?.preferredCountries },
    { label: "Expected salary", value: profile?.expectedSalary },
    { label: "Employment type", value: profile?.employmentType },
    { label: "Work preference", value: profile?.workPreference },
  ];

  const missing: string[] = [];
  let filled = 0;
  for (const f of fields) {
    if ((f.value || "").trim().length > 0) filled += 1;
    else missing.push(f.label);
  }

  let total = fields.length;
  if (options?.hasCv !== undefined) {
    total += 1;
    if (options.hasCv) filled += 1;
    else missing.push("CV");
  }

  const percent = total === 0 ? 0 : Math.round((filled / total) * 100);
  return { percent, filled, total, missing };
}
