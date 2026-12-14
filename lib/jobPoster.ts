export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://www.kazispot.com";

export function safeEncode(input: string): string {
  const cleaned = String(input ?? "")
    // Keep valid surrogate pairs, but drop lone/half surrogates
    .replace(/[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?<![\uD800-\uDBFF])[\uDC00-\uDFFF]/g, "")
    // Strip control characters that break URLs and XML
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
  parts.push("", `Apply directly to ${company} through KaziSpot.`, "", `🔗 ${jobUrl(job.id)}`, "", "Your Work Awaits!", "", "#KaziSpot #JobsInKenya #Hiring");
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

type Theme = { bg: string; text: string; muted: string; accent: string; accentText: string; pill: string; pillText: string; overlay: string };

function resolveTheme(key: PosterBackground, hasImage: boolean): Theme {
  if (hasImage) {
    return { bg: "#0F172A", text: "#FFFFFF", muted: "#CBD5E1", accent: "#3B82F6", accentText: "#FFFFFF", pill: "rgba(59,130,246,0.28)", pillText: "#BFDBFE", overlay: "rgba(2,6,23,0.74)" };
  }
  switch (key) {
    case "blue":
      return { bg: "#1D4ED8", text: "#FFFFFF", muted: "#BFDBFE", accent: "#FFFFFF", accentText: "#1D4ED8", pill: "rgba(255,255,255,0.2)", pillText: "#FFFFFF", overlay: "" };
    case "dark":
      return { bg: "#0F172A", text: "#F8FAFC", muted: "#94A3B8", accent: "#3B82F6", accentText: "#FFFFFF", pill: "rgba(59,130,246,0.25)", pillText: "#93C5FD", overlay: "" };
    default:
      return { bg: "#F8FAFC", text: "#0F172A", muted: "#475569", accent: "#1D4ED8", accentText: "#FFFFFF", pill: "#DBEAFE", pillText: "#1D4ED8", overlay: "" };
  }
}

function font(size: number, weight = 400, fill: string, extra = ""): string {
  return `font-family="'Segoe UI',-apple-system,Helvetica,Arial,sans-serif" font-size="${size}" font-weight="${weight}" fill="${fill}" ${extra}`;
}

function brandRow(cx: number, heading: string, theme: Theme): string {
  const pillW = heading.length * 16 + 80;
  return [
    `<text x="80" y="82" ${font(30, 700, theme.text)} letter-spacing="4">KAZISPOT</text>`,
    `<rect x="${cx - pillW / 2}" y="52" width="${pillW}" height="56" rx="28" fill="${theme.pill}"/>`,
    `<text x="${cx}" y="89" text-anchor="middle" ${font(28, 700, theme.pillText)}>${esc(heading)}</text>`,
  ].join("");
}

export function buildPosterSvg(data: PosterData, format: PosterFormatKey, opts: PosterOptions): string {
  const { width, height } = POSTER_FORMATS[format];
  const theme = resolveTheme(opts.background, !!opts.backgroundImage);
  const heading = (opts.heading || "NEW JOB ALERT").trim();

  const parts: string[] = [];
  parts.push(`<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">`);

  if (opts.backgroundImage) {
    parts.push(`<image href="${esc(opts.backgroundImage)}" xlink:href="${esc(opts.backgroundImage)}" width="${width}" height="${height}" preserveAspectRatio="xMidYMid slice"/>`);
    parts.push(`<rect width="${width}" height="${height}" fill="${theme.overlay}"/>`);
  } else {
    parts.push(`<rect width="${width}" height="${height}" fill="${theme.bg}"/>`);
  }

  parts.push(format === "landscape"
    ? landscapeLayout(data, theme, heading)
    : stackedLayout(data, theme, heading, width, height));

  parts.push("</svg>");
  return parts.join("");
}

function stackedLayout(d: PosterData, theme: Theme, heading: string, width: number, height: number): string {
  const cx = width / 2;
  const maxW = width - 160;
  const footerTop = height - 270;
  const out: string[] = [];
  let y = 40;

  out.push(brandRow(cx, heading, theme));
  y = 130;

  if (d.logo) {
    out.push(`<image href="${esc(d.logo)}" xlink:href="${esc(d.logo)}" x="${cx - 70}" y="${y}" width="140" height="140" preserveAspectRatio="xMidYMid meet"/>`);
    y += 170;
  } else {
    y += 30;
  }

  const companyLines = wrapText(d.company, Math.floor(maxW / (62 * 0.52)), 2);
  for (const line of companyLines) {
    if (y + 74 > footerTop) break;
    out.push(`<text x="${cx}" y="${y}" text-anchor="middle" ${font(62, 800, theme.text)}>${esc(line)}</text>`);
    y += 78;
  }

  y += 14;
  const titleLines = wrapText(d.title, Math.floor(maxW / (46 * 0.52)), 2);
  for (const line of titleLines) {
    if (y + 56 > footerTop) break;
    out.push(`<text x="${cx}" y="${y}" text-anchor="middle" ${font(46, 600, theme.muted)}>${esc(line)}</text>`);
    y += 56;
  }

  y += 16;
  if (y + 6 < footerTop) {
    out.push(`<line x1="${cx - 380}" y1="${y}" x2="${cx + 380}" y2="${y}" stroke="${theme.accent}" stroke-width="4" stroke-linecap="round"/>`);
  }
  y += 34;

  const meta: [string, string | null][] = [
    ["Location", d.location || null],
    ["Salary", d.salary || "Salary not disclosed"],
    ["Category", d.category || null],
    ["Deadline", d.deadline || null],
    ["Type", d.employmentType || null],
  ];
  for (const [label, value] of meta) {
    const v = value ? truncate(value, 34) : null;
    if (!v) continue;
    if (y + 44 > footerTop) break;
    out.push(`<text x="${cx}" y="${y}" text-anchor="middle" ${font(32, 500)}><tspan fill="${theme.muted}">${label}: </tspan><tspan fill="${theme.text}">${esc(v)}</tspan></text>`);
    y += 44;
  }

  const section = (title: string, items: string[]) => {
    if (items.length === 0) return;
    if (y + 76 > footerTop) return;
    y += 26;
    out.push(`<text x="${cx}" y="${y}" text-anchor="middle" ${font(26, 700, theme.accent)} letter-spacing="3">${esc(title)}</text>`);
    y += 42;
    const maxChars = Math.floor(maxW / (30 * 0.52));
    for (const item of items) {
      const lines = wrapText(item, maxChars, 1);
      for (const line of lines) {
        if (y + 42 > footerTop) return;
        out.push(`<text x="${cx}" y="${y}" text-anchor="middle" ${font(30, 400, theme.text)}>• ${esc(line)}</text>`);
        y += 44;
      }
    }
  };

  section("QUALIFICATIONS", d.qualifications);
  section("KEY SKILLS", d.skills);

  const btnY = footerTop + 18;
  out.push(`<rect x="${cx - 190}" y="${btnY}" width="380" height="80" rx="40" fill="${theme.accent}"/>`);
  out.push(`<text x="${cx}" y="${btnY + 52}" text-anchor="middle" ${font(34, 700, theme.accentText)} letter-spacing="1">APPLY NOW</text>`);
  out.push(`<text x="${cx}" y="${btnY + 126}" text-anchor="middle" ${font(28, 500, theme.muted)}>${esc(truncate(`Apply directly to ${d.company} through KaziSpot`, 48))}</text>`);
  out.push(`<text x="${cx}" y="${btnY + 162}" text-anchor="middle" ${font(24, 500, theme.muted)}>${esc(d.url.replace(/^https?:\/\//, ""))}</text>`);
  out.push(`<text x="${cx}" y="${btnY + 198}" text-anchor="middle" ${font(24, 700, theme.accent)}>#KaziSpot #JobsInKenya #Hiring</text>`);

  return out.join("");
}

function landscapeLayout(d: PosterData, theme: Theme, heading: string): string {
  const out: string[] = [];
  const leftX = 60;
  const rightX = 800;
  let y = 64;

  const pillW = heading.length * 15 + 70;
  out.push(`<rect x="${leftX}" y="${y - 38}" width="${pillW}" height="50" rx="25" fill="${theme.pill}"/>`);
  out.push(`<text x="${leftX + pillW / 2}" y="${y - 6}" text-anchor="middle" ${font(26, 700, theme.pillText)}>${esc(heading)}</text>`);

  const companyLines = wrapText(d.company, 26, 2);
  for (const line of companyLines) {
    out.push(`<text x="${leftX}" y="${y + 56}" ${font(58, 800, theme.text)}>${esc(line)}</text>`);
    y += 68;
  }

  const titleLines = wrapText(d.title, 34, 2);
  y += 8;
  for (const line of titleLines) {
    out.push(`<text x="${leftX}" y="${y}" ${font(38, 600, theme.muted)}>${esc(line)}</text>`);
    y += 46;
  }

  y += 12;
  const meta: [string, string | null][] = [
    ["Location", d.location || null],
    ["Salary", d.salary || "Salary not disclosed"],
    ["Deadline", d.deadline || null],
    ["Category", d.category || null],
  ];
  const metaLines: string[] = [];
  for (const [l, v] of meta) if (v) metaLines.push(`${l}: ${truncate(v, 24)}`);
  out.push(`<text x="${leftX}" y="${y}" ${font(26, 500, theme.muted)}>${esc(metaLines.slice(0, 3).join("   ·   "))}</text>`);
  y += 46;

  out.push(`<rect x="${leftX}" y="${y}" width="330" height="72" rx="36" fill="${theme.accent}"/>`);
  out.push(`<text x="${leftX + 165}" y="${y + 47}" text-anchor="middle" ${font(30, 700, theme.accentText)}>APPLY NOW</text>`);
  out.push(`<text x="${leftX}" y="${y + 112}" ${font(24, 500, theme.muted)}>${esc(truncate(`Apply directly to ${d.company} through KaziSpot`, 44))}</text>`);

  let ry = 90;
  if (d.logo) {
    out.push(`<image href="${esc(d.logo)}" xlink:href="${esc(d.logo)}" x="${rightX + 60}" y="${ry}" width="160" height="160" preserveAspectRatio="xMidYMid meet"/>`);
    ry += 190;
  } else {
    out.push(`<rect x="${rightX + 60}" y="${ry}" width="160" height="160" rx="24" fill="${theme.pill}"/>`);
    out.push(`<text x="${rightX + 140}" y="${ry + 96}" text-anchor="middle" ${font(48, 800, theme.pillText)}>${esc(d.company.slice(0, 2).toUpperCase())}</text>`);
    ry += 200;
  }
  out.push(`<text x="${rightX + 140}" y="${ry + 20}" text-anchor="middle" ${font(28, 700, theme.text)} letter-spacing="3">KAZISPOT</text>`);
  out.push(`<text x="${rightX + 140}" y="${ry + 58}" text-anchor="middle" ${font(22, 700, theme.accent)}>#KaziSpot #Hiring</text>`);
  out.push(`<text x="${rightX + 140}" y="${ry + 90}" text-anchor="middle" ${font(22, 500, theme.muted)}>${esc(d.url.replace(/^https?:\/\//, ""))}</text>`);

  return out.join("");
}
