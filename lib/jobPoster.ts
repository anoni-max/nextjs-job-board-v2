export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://www.kazispot.com";

export function safeEncode(input: string): string {
  const cleaned = String(input ?? "")
    .replace(/[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?<![\uD800-\uDBFF])[\uDC00-\uDFFF]/g, "")
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "");
  return encodeURIComponent(cleaned);
}

export type PosterFormatKey = "portrait" | "square" | "landscape";
export type PosterBackground = "light" | "blue" | "dark";

export const POSTER_FORMATS: Record<PosterFormatKey, { width: number; height: number; label: string }> = {
  portrait: { width: 1080, height: 1350, label: "Instagram / WhatsApp (1080 × 1350)" },
  square: { width: 1080, height: 1080, label: "Instagram Square (1080 × 1080)" },
  landscape: { width: 1200, height: 627, label: "LinkedIn (1200 × 627)" },
};

export const POSTER_BACKGROUNDS: { key: PosterBackground; label: string }[] = [
  { key: "light", label: "Light" },
  { key: "blue", label: "KaziSpot Blue" },
  { key: "dark", label: "Navy" },
];

export type PosterData = {
  company: string;
  title: string;
  location?: string | null;
  salary?: string | null;
  category?: string | null;
  employmentType?: string | null;
  qualifications: string[];
  skills: string[];
  deadline?: string | null;
  url: string;
  logo?: string;
};

export type PosterOptions = {
  background: PosterBackground;
  backgroundImage?: string;
  heading?: string;
};

/* ---------- public helpers ---------- */

export function companyDisplay(company?: string | null): string {
  const c = (company || "").trim();
  return c || "Confidential Employer";
}

export function jobUrl(id: string): string {
  return `${SITE_URL}/jobs/${id}`;
}

export function formatDeadline(d?: Date | string | null): string | null {
  if (!d) return null;
  const date = new Date(d);
  if (isNaN(date.getTime())) return null;
  return date.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

export type ShareJob = {
  id: string;
  title: string;
  company?: string | null;
  location?: string | null;
  salary?: string | null;
  expiresAt?: Date | string | null;
};

export function buildJobCaption(job: ShareJob): string {
  const company = companyDisplay(job.company);
  const parts: string[] = [`🚨 NEW JOB ALERT – ${company}`, ""];
  let line = job.title;
  if (job.location) line += ` | ${job.location}`;
  parts.push(line);
  if (job.salary) parts.push(`💰 Salary: ${job.salary}`);
  const deadline = formatDeadline(job.expiresAt);
  if (deadline) parts.push(`⏳ Deadline: ${deadline}`);
  parts.push("", `Apply now: ${jobUrl(job.id)}`, "", "Your Work Awaits!", "", "#KaziSpot #JobsInKenya #Hiring #NowHiring");
  return parts.join("\n");
}

export function buildOgDescription(job: ShareJob): string {
  const company = companyDisplay(job.company);
  const loc = job.location ? `, ${job.location}` : "";
  return `${job.title} — ${company}${loc}. Apply through KaziSpot.`;
}

/* ---------- internal helpers ---------- */

function esc(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function truncate(s: string, n: number): string {
  return s.length > n ? s.slice(0, n - 1).trimEnd() + "…" : s;
}

function wrapText(text: string, maxChars: number, maxLines = 3): string[] {
  const words = text.replace(/\s+/g, " ").trim().split(" ");
  const lines: string[] = [];
  let cur = "";
  for (const w of words) {
    const candidate = cur ? `${cur} ${w}` : w;
    if (candidate.length > maxChars && cur) {
      lines.push(cur);
      if (lines.length === maxLines) return lines;
      cur = w;
    } else {
      cur = candidate;
    }
  }
  if (cur) lines.push(cur);
  return lines.slice(0, maxLines);
}

type Theme = {
  bg: string;
  text: string;
  secondary: string;
  muted: string;
  accent: string;
  accentText: string;
  pill: string;
  pillText: string;
  overlay: string;
};

function resolveTheme(key: PosterBackground, hasImage: boolean): Theme {
  if (hasImage) {
    return {
      bg: "#0F172A", text: "#FFFFFF", secondary: "#E2E8F0", muted: "#CBD5E1",
      accent: "#3B82F6", accentText: "#FFFFFF", pill: "rgba(59,130,246,0.28)", pillText: "#BFDBFE",
      overlay: "rgba(2,6,23,0.74)",
    };
  }
  switch (key) {
    case "blue":
      return {
        bg: "#1D4ED8", text: "#FFFFFF", secondary: "#DBEAFE", muted: "#BFDBFE",
        accent: "#FFFFFF", accentText: "#1D4ED8", pill: "rgba(255,255,255,0.2)", pillText: "#FFFFFF", overlay: "",
      };
    case "dark":
      return {
        bg: "#0F172A", text: "#F8FAFC", secondary: "#CBD5E1", muted: "#94A3B8",
        accent: "#3B82F6", accentText: "#FFFFFF", pill: "rgba(59,130,246,0.25)", pillText: "#93C5FD", overlay: "",
      };
    default:
      return {
        bg: "#F8FAFC", text: "#0F172A", secondary: "#334155", muted: "#64748B",
        accent: "#1D4ED8", accentText: "#FFFFFF", pill: "#DBEAFE", pillText: "#1D4ED8", overlay: "",
      };
  }
}

function font(size: number, weight = 400, fill: string, extra = ""): string {
  return `font-family="'Segoe UI',-apple-system,Helvetica,Arial,sans-serif" font-size="${size}" font-weight="${weight}" fill="${fill}" ${extra}`;
}

function dividerRect(cx: number, y: number, width: number, color: string, h = 6): string {
  return `<rect x="${cx - width / 2}" y="${y - h / 2}" width="${width}" height="${h}" rx="${h / 2}" fill="${color}"/>`;
}

function buildMeta(d: PosterData): { label: string; value: string }[] {
  const items: { label: string; value: string }[] = [];
  if (d.location) items.push({ label: "Location", value: d.location });
  if (d.salary) items.push({ label: "Salary", value: d.salary });
  if (d.employmentType) items.push({ label: "Type", value: d.employmentType });
  if (d.category) items.push({ label: "Category", value: d.category });
  if (d.deadline) items.push({ label: "Deadline", value: d.deadline });
  return items.slice(0, 4);
}

export function buildPosterSvg(data: PosterData, format: PosterFormatKey, opts: PosterOptions): string {
  const { width, height } = POSTER_FORMATS[format];
  const theme = resolveTheme(opts.background, !!opts.backgroundImage);
  const heading = (opts.heading || "WE ARE HIRING").trim();

  const parts: string[] = [];
  parts.push(`<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">`);

  if (opts.backgroundImage) {
    parts.push(`<image href="${esc(opts.backgroundImage)}" xlink:href="${esc(opts.backgroundImage)}" width="${width}" height="${height}" preserveAspectRatio="xMidYMid slice"/>`);
    parts.push(`<rect width="${width}" height="${height}" fill="${theme.overlay}"/>`);
  } else {
    parts.push(`<rect width="${width}" height="${height}" fill="${theme.bg}"/>`);
  }

  // top accent strip
  parts.push(`<rect x="0" y="0" width="${width}" height="8" fill="${theme.accent}"/>`);

  parts.push(format === "landscape"
    ? landscapeLayout(data, theme, heading, width, height)
    : stackedLayout(data, theme, heading, width, height));

  parts.push("</svg>");
  return parts.join("");
}

function stackedLayout(d: PosterData, theme: Theme, heading: string, width: number, height: number): string {
  const cx = width / 2;
  const s = height / 1080; // portrait = 1.25 (larger), square = 1.0
  const margin = 80;
  const contentW = width - margin * 2;
  const out: string[] = [];

  // CTA is anchored near the bottom so there's no trailing empty space.
  const btnH = 84 * s;
  const btnY = height - 120 * s;
  const maxY = btnY - 26 * s;

  let y = 8 * s;

  // "WE ARE HIRING" pill
  y += 56 * s;
  const pillW = heading.length * (15 * s) + 64 * s;
  out.push(`<rect x="${cx - pillW / 2}" y="${y - 34 * s}" width="${pillW}" height="${56 * s}" rx="${28 * s}" fill="${theme.pill}"/>`);
  out.push(`<text x="${cx}" y="${y}" text-anchor="middle" ${font(26 * s, 700, theme.pillText)} letter-spacing="${2.5 * s}">${esc(heading)}</text>`);
  y += 42 * s;

  // Logo (optional)
  if (d.logo) {
    const logoSize = 136 * s;
    out.push(`<image href="${esc(d.logo)}" xlink:href="${esc(d.logo)}" x="${cx - logoSize / 2}" y="${y}" width="${logoSize}" height="${logoSize}" preserveAspectRatio="xMidYMid meet"/>`);
    y += logoSize + 18 * s;
  }

  // Company name — largest element
  y += 14 * s;
  const companyLines = wrapText(d.company, Math.floor(contentW / (62 * s * 0.52)), 2);
  for (const line of companyLines) {
    if (y > maxY) break;
    out.push(`<text x="${cx}" y="${y}" text-anchor="middle" ${font(62 * s, 800, theme.text)}>${esc(line)}</text>`);
    y += 74 * s;
  }

  // Job title
  y += 8 * s;
  const titleLines = wrapText(d.title, Math.floor(contentW / (44 * s * 0.52)), 2);
  for (const line of titleLines) {
    if (y > maxY) break;
    out.push(`<text x="${cx}" y="${y}" text-anchor="middle" ${font(44 * s, 600, theme.secondary)}>${esc(line)}</text>`);
    y += 54 * s;
  }

  // Divider
  y += 16 * s;
  if (y < maxY) out.push(dividerRect(cx, y, 140 * s, theme.accent, 6 * s));
  y += 34 * s;

  // Meta
  const meta = buildMeta(d);
  for (const m of meta) {
    if (y > maxY) break;
    out.push(`<text x="${cx}" y="${y}" text-anchor="middle" ${font(27 * s, 500, theme.text)}><tspan fill="${theme.muted}">${esc(m.label)}: </tspan>${esc(truncate(m.value, 30))}</text>`);
    y += 42 * s;
  }

  // Sections
  const section = (title: string, items: string[]) => {
    if (items.length === 0) return;
    y += 22 * s;
    if (y > maxY) return;
    out.push(`<text x="${cx}" y="${y}" text-anchor="middle" ${font(23 * s, 700, theme.accent)} letter-spacing="${2.5 * s}">${esc(title)}</text>`);
    y += 38 * s;
    const maxChars = Math.floor(contentW / (28 * s * 0.52));
    for (const item of items) {
      for (const line of wrapText(item, maxChars, 1)) {
        if (y > maxY) return;
        out.push(`<text x="${cx}" y="${y}" text-anchor="middle" ${font(28 * s, 400, theme.text)}>• ${esc(line)}</text>`);
        y += 40 * s;
      }
    }
  };

  section("QUALIFICATIONS", d.qualifications);
  section("KEY SKILLS", d.skills);

  // CTA button
  out.push(`<rect x="${cx - 210 * s}" y="${btnY}" width="${420 * s}" height="${btnH}" rx="${btnH / 2}" fill="${theme.accent}"/>`);
  out.push(`<text x="${cx}" y="${btnY + btnH * 0.62}" text-anchor="middle" ${font(32 * s, 700, theme.accentText)} letter-spacing="${2 * s}">APPLY NOW</text>`);

  return out.join("");
}

function landscapeLayout(d: PosterData, theme: Theme, heading: string, width: number, height: number): string {
  const out: string[] = [];
  const leftX = 64;
  const rightX = 780;

  // Left column
  let y = 56;
  const pillW = heading.length * 14 + 68;
  out.push(`<rect x="${leftX}" y="${y - 32}" width="${pillW}" height="52" rx="26" fill="${theme.pill}"/>`);
  out.push(`<text x="${leftX + pillW / 2}" y="${y + 1}" text-anchor="middle" ${font(24, 700, theme.pillText)} letter-spacing="2">${esc(heading)}</text>`);

  y += 20;
  const companyLines = wrapText(d.company, 27, 2);
  for (const line of companyLines) {
    out.push(`<text x="${leftX}" y="${y + 64}" ${font(52, 800, theme.text)}>${esc(line)}</text>`);
    y += 62;
  }

  y += 6;
  const titleLines = wrapText(d.title, 34, 2);
  for (const line of titleLines) {
    out.push(`<text x="${leftX}" y="${y + 4}" ${font(33, 600, theme.secondary)}>${esc(line)}</text>`);
    y += 42;
  }

  y += 10;
  const meta = buildMeta(d);
  const metaText = meta.map((m) => `${m.label}: ${truncate(m.value, 22)}`).slice(0, 3).join("   ·   ");
  out.push(`<text x="${leftX}" y="${y + 4}" ${font(22, 500, theme.muted)}>${esc(metaText)}</text>`);

  y += 48;
  out.push(`<rect x="${leftX}" y="${y}" width="300" height="66" rx="33" fill="${theme.accent}"/>`);
  out.push(`<text x="${leftX + 150}" y="${y + 44}" text-anchor="middle" ${font(28, 700, theme.accentText)} letter-spacing="1.5">APPLY NOW</text>`);

  // Right column
  let ry = 76;
  if (d.logo) {
    out.push(`<image href="${esc(d.logo)}" xlink:href="${esc(d.logo)}" x="${rightX + 70}" y="${ry}" width="140" height="140" preserveAspectRatio="xMidYMid meet"/>`);
    ry += 160;
  } else {
    out.push(`<rect x="${rightX + 70}" y="${ry}" width="130" height="130" rx="20" fill="${theme.pill}"/>`);
    out.push(`<text x="${rightX + 135}" y="${ry + 84}" text-anchor="middle" ${font(44, 800, theme.pillText)}>${esc(d.company.slice(0, 2).toUpperCase())}</text>`);
    ry += 150;
  }

  const compact = (title: string, items: string[]) => {
    if (items.length === 0) return;
    ry += 12;
    out.push(`<text x="${rightX + 135}" y="${ry + 6}" text-anchor="middle" ${font(20, 700, theme.accent)} letter-spacing="2">${esc(title)}</text>`);
    ry += 30;
    for (const item of items.slice(0, 3)) {
      out.push(`<text x="${rightX + 135}" y="${ry + 24}" text-anchor="middle" ${font(22, 400, theme.text)}>• ${esc(truncate(item, 26))}</text>`);
      ry += 34;
    }
  };

  compact("QUALIFICATIONS", d.qualifications);
  compact("KEY SKILLS", d.skills);

  return out.join("");
}
