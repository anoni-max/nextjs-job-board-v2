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
  { key: "dark", label: "Navy (default)" },
  { key: "blue", label: "Royal Blue" },
  { key: "light", label: "Light" },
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
  tagline?: string;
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

const FONT = "'Inter','Segoe UI',-apple-system,Helvetica,Arial,sans-serif";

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

function font(size: number, weight = 400, fill: string, extra = ""): string {
  return `font-family="${FONT}" font-size="${size}" font-weight="${weight}" fill="${fill}" ${extra}`;
}

/* ---------- theme ---------- */

type Theme = {
  bgTop: string;
  bgBottom: string;
  text: string;
  secondary: string;
  muted: string;
  pillBg: string;
  pillText: string;
  glow: string;
  amber: string;
  amberText: string;
  btnBg: string;
  btnText: string;
  cardBg: string;
  cardStroke: string;
  cardLine: string;
  highlight: string;
  overlay: string;
};

const darkTheme: Theme = {
  bgTop: "#0F172A",
  bgBottom: "#131C33",
  text: "#FFFFFF",
  secondary: "#E2E8F0",
  muted: "#94A3B8",
  pillBg: "#1D4ED8",
  pillText: "#EFF6FF",
  glow: "#3B82F6",
  amber: "#F59E0B",
  amberText: "#FBBF24",
  btnBg: "#F59E0B",
  btnText: "#0F172A",
  cardBg: "rgba(255,255,255,0.06)",
  cardStroke: "rgba(148,163,184,0.20)",
  cardLine: "rgba(255,255,255,0.28)",
  highlight: "#FBBF24",
  overlay: "rgba(2,6,23,0.78)",
};

const blueTheme: Theme = {
  bgTop: "#1D4ED8",
  bgBottom: "#1E3A8A",
  text: "#FFFFFF",
  secondary: "#DBEAFE",
  muted: "#BFDBFE",
  pillBg: "#FFFFFF",
  pillText: "#1D4ED8",
  glow: "#60A5FA",
  amber: "#F59E0B",
  amberText: "#FDE68A",
  btnBg: "#F59E0B",
  btnText: "#0F172A",
  cardBg: "rgba(255,255,255,0.14)",
  cardStroke: "rgba(255,255,255,0.28)",
  cardLine: "rgba(255,255,255,0.4)",
  highlight: "#FDE68A",
  overlay: "rgba(30,58,138,0.7)",
};

const lightTheme: Theme = {
  bgTop: "#F8FAFC",
  bgBottom: "#E8EDF5",
  text: "#0F172A",
  secondary: "#334155",
  muted: "#64748B",
  pillBg: "#1D4ED8",
  pillText: "#FFFFFF",
  glow: "#93C5FD",
  amber: "#F59E0B",
  amberText: "#B45309",
  btnBg: "#F59E0B",
  btnText: "#0F172A",
  cardBg: "rgba(15,23,42,0.04)",
  cardStroke: "rgba(15,23,42,0.12)",
  cardLine: "rgba(15,23,42,0.16)",
  highlight: "#1D4ED8",
  overlay: "rgba(15,23,42,0.06)",
};

/* ---------- keyword highlighting ---------- */

const HIGHLIGHT_KEYWORDS = [
  "Web Components", "Next.js", "React Native", "Ruby on Rails", "Spring Boot", "Machine Learning", "Full Stack",
  "JavaScript", "TypeScript", "React", "Node.js", "Python", "Django", "Flask", "FastAPI", "Java", "Spring",
  "Kotlin", "Swift", "Flutter", "Dart", "Laravel", "PHP", "Ruby", "Rails", "Golang", "Go", "Rust", "Vue.js",
  "Vue", "Angular", "Svelte", "SQL", "PostgreSQL", "MySQL", "MongoDB", "Redis", "GraphQL", "REST", "AWS",
  "Azure", "GCP", "DevOps", "Kubernetes", "Docker", "Terraform", "Data Science", "AI", "Cybersecurity",
  "Blockchain", "Cloud", "UI/UX", "Frontend", "Backend", "Mobile", "C#", ".NET",
];

function normToken(t: string): string {
  return t.replace(/[^a-zA-Z0-9+#./-]/g, "").toLowerCase();
}

function titleRuns(line: string): { text: string; highlight: boolean }[] {
  const tokens = line.split(" ").filter((t) => t.length > 0);
  const runs: { text: string; highlight: boolean }[] = [];
  let buf: string[] = [];
  let bufH = false;

  const flush = () => {
    if (buf.length) {
      runs.push({ text: buf.join(" "), highlight: bufH });
      buf = [];
    }
  };

  let i = 0;
  while (i < tokens.length) {
    let best: string | null = null;
    let bestLen = 0;
    for (const kw of HIGHLIGHT_KEYWORDS) {
      const kwT = kw.split(" ");
      if (kwT.length < 2) continue;
      if (i + kwT.length > tokens.length) continue;
      let ok = true;
      for (let j = 0; j < kwT.length; j++) {
        if (normToken(tokens[i + j]) !== normToken(kwT[j])) {
          ok = false;
          break;
        }
      }
      if (ok && kwT.length > bestLen) {
        best = kw;
        bestLen = kwT.length;
      }
    }
    if (best) {
      flush();
      runs.push({ text: tokens.slice(i, i + bestLen).join(" "), highlight: true });
      i += bestLen;
      continue;
    }

    const single = HIGHLIGHT_KEYWORDS.some((k) => !k.includes(" ") && normToken(k) === normToken(tokens[i]));
    if (single !== bufH) {
      flush();
      bufH = single;
    }
    buf.push(tokens[i]);
    i++;
  }
  flush();
  return runs;
}

function titleLine(cx: number, y: number, fsize: number, line: string, theme: Theme): string {
  const tspans = titleRuns(line)
    .map((r) => `<tspan fill="${r.highlight ? theme.highlight : theme.text}">${esc(r.text)}</tspan>`)
    .join("");
  return `<text x="${cx}" y="${y}" text-anchor="middle" ${font(fsize, 800, theme.text)}>${tspans}</text>`;
}

/* ---------- decorations ---------- */

function defs(theme: Theme): string {
  return `<defs>
    <linearGradient id="bgGrad" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${theme.bgTop}"/>
      <stop offset="1" stop-color="${theme.bgBottom}"/>
    </linearGradient>
    <radialGradient id="glowBlue" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="${theme.glow}" stop-opacity="0.45"/>
      <stop offset="100%" stop-color="${theme.glow}" stop-opacity="0"/>
    </radialGradient>
    <filter id="softGlow" x="-40%" y="-40%" width="180%" height="180%">
      <feGaussianBlur stdDeviation="10" result="blur"/>
      <feMerge>
        <feMergeNode in="blur"/>
        <feMergeNode in="SourceGraphic"/>
      </feMerge>
    </filter>
  </defs>`;
}

function cardSvg(x: number, y: number, w: number, h: number, rot: number, theme: Theme, F: (a: number) => number): string {
  return `<g transform="rotate(${rot} ${x + w / 2} ${y + h / 2})">
    <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${F(18)}" fill="${theme.cardBg}" stroke="${theme.cardStroke}" stroke-width="${F(2)}"/>
    <rect x="${x + F(16)}" y="${y + F(18)}" width="${w - F(32)}" height="${F(12)}" rx="${F(6)}" fill="${theme.glow}" opacity="0.5"/>
    <rect x="${x + F(16)}" y="${y + F(40)}" width="${w - F(32)}" height="${F(8)}" rx="${F(4)}" fill="${theme.cardLine}"/>
    <rect x="${x + F(16)}" y="${y + F(56)}" width="${w - F(60)}" height="${F(8)}" rx="${F(4)}" fill="${theme.cardLine}"/>
    <rect x="${x + F(16)}" y="${y + F(72)}" width="${w - F(48)}" height="${F(8)}" rx="${F(4)}" fill="${theme.cardLine}"/>
  </g>`;
}

function decor(cx: number, theme: Theme, width: number, height: number, s: number): string {
  const F = (a: number) => a * s;
  const parts: string[] = [];
  parts.push(`<circle cx="${cx}" cy="${F(150)}" r="${F(340)}" fill="url(#glowBlue)"/>`);
  parts.push(`<circle cx="${F(70)}" cy="${F(1150)}" r="${F(260)}" fill="${theme.glow}" opacity="0.10"/>`);
  parts.push(`<circle cx="${width - F(80)}" cy="${F(320)}" r="${F(180)}" fill="${theme.glow}" opacity="0.07"/>`);
  parts.push(`<text x="${cx}" y="${F(840)}" text-anchor="middle" font-family="Consolas,'Segoe UI',monospace" font-size="${F(132)}" font-weight="700" fill="${theme.glow}" opacity="0.16">&lt;/&gt;</text>`);
  parts.push(cardSvg(F(34), F(660), F(168), F(104), -6, theme, F));
  parts.push(cardSvg(F(878), F(748), F(168), F(120), 5, theme, F));
  parts.push(`<circle cx="${F(150)}" cy="${F(560)}" r="${F(6)}" fill="${theme.glow}" opacity="0.5"/>`);
  parts.push(`<circle cx="${width - F(170)}" cy="${F(610)}" r="${F(5)}" fill="${theme.glow}" opacity="0.4"/>`);
  parts.push(`<circle cx="${F(210)}" cy="${F(1010)}" r="${F(6)}" fill="${theme.glow}" opacity="0.35"/>`);
  return parts.join("");
}

/* ---------- info cards ---------- */

function infoCards(d: PosterData, theme: Theme, s: number): string {
  const F = (a: number) => a * s;
  const cards: { icon: string; value: string; amber: boolean }[] = [];
  if (d.location) cards.push({ icon: "📍", value: d.location, amber: false });
  if (d.employmentType) cards.push({ icon: "💼", value: d.employmentType, amber: false });
  if (d.deadline) cards.push({ icon: "⏰", value: d.deadline, amber: true });
  if (cards.length === 0) return "";

  const cw = cards.length === 3 ? 292 : cards.length === 2 ? 360 : 520;
  const gap = 16;
  const total = cards.length * cw + (cards.length - 1) * gap;
  let x0 = (1080 - total) / 2;
  const boxH = 116;
  const y = 1020;
  const parts: string[] = [];

  for (const c of cards) {
    parts.push(
      `<rect x="${x0}" y="${F(y)}" width="${cw}" height="${F(boxH)}" rx="${F(22)}" fill="${theme.cardBg}" stroke="${c.amber ? theme.amber : theme.cardStroke}" stroke-width="${F(2)}" ${c.amber ? `stroke-opacity="0.55"` : ""}/>`
    );
    parts.push(`<text x="${x0 + cw / 2}" y="${F(y + 50)}" text-anchor="middle" font-size="${F(40)}">${c.icon}</text>`);
    const valColor = c.amber ? theme.amberText : theme.text;
    const valLines = wrapText(c.value, Math.floor((cw - 24) / 10.4), 2);
    let lineIdx = 0;
    for (const ln of valLines) {
      parts.push(`<text x="${x0 + cw / 2}" y="${F(y + 84 + lineIdx * 24)}" text-anchor="middle" ${font(20, 600, valColor)}>${esc(ln)}</text>`);
      lineIdx++;
    }
    x0 += cw + gap;
  }
  return parts.join("");
}

/* ---------- CTA ---------- */

function cta(theme: Theme, s: number, tagline?: string): string {
  const F = (a: number) => a * s;
  const cx = 540;
  const btnY = 1190;
  const btnW = 430;
  const btnH = 84;
  const parts: string[] = [];
  parts.push(`<rect x="${cx - btnW / 2}" y="${F(btnY)}" width="${btnW}" height="${F(btnH)}" rx="${F(42)}" fill="${theme.btnBg}" filter="url(#softGlow)"/>`);
  parts.push(`<text x="${cx}" y="${F(btnY + btnH * 0.63)}" text-anchor="middle" ${font(30, 800, theme.btnText)} letter-spacing="${F(2)}">APPLY NOW</text>`);
  if (tagline && tagline.trim()) {
    parts.push(`<text x="${cx}" y="${F(1314)}" text-anchor="middle" ${font(24, 500, theme.muted)}>${esc(truncate(tagline.trim(), 58))}</text>`);
  }
  return parts.join("");
}

/* ---------- layouts ---------- */

function stackedText(d: PosterData, theme: Theme, heading: string, width: number, height: number, tagline?: string): string {
  const s = height / 1350;
  const F = (a: number) => a * s;
  const cx = width / 2;
  const out: string[] = [];

  // Pill
  let pillCenter = 102;
  const pillH = 64;
  const pillFont = 30;
  const pillW = heading.length * (pillFont * 0.62) + 90;
  out.push(`<rect x="${cx - pillW / 2}" y="${F(pillCenter - pillH / 2)}" width="${pillW}" height="${F(pillH)}" rx="${F(pillH / 2)}" fill="${theme.pillBg}"/>`);
  out.push(`<text x="${cx}" y="${F(pillCenter + 10)}" text-anchor="middle" ${font(pillFont, 800, theme.pillText)} letter-spacing="${F(4)}">${esc(heading)}</text>`);

  // Logo
  let cursor = 164;
  if (d.logo) {
    const ls = 120;
    out.push(`<image href="${esc(d.logo)}" xlink:href="${esc(d.logo)}" x="${cx - ls / 2}" y="${F(cursor)}" width="${ls}" height="${F(ls)}" preserveAspectRatio="xMidYMid meet"/>`);
    cursor += 16 + 120;
  }

  // Company name
  const coLines = wrapText(d.company, 34, 2);
  for (const ln of coLines) {
    out.push(`<text x="${cx}" y="${F(cursor + 10)}" text-anchor="middle" ${font(38, 700, theme.text)}>${esc(ln)}</text>`);
    cursor += 46;
  }
  cursor += 16;

  // Divider
  out.push(`<rect x="${cx - 60}" y="${F(cursor)}" width="120" height="${F(5)}" rx="${F(2.5)}" fill="${theme.amber}"/>`);
  cursor += 26;

  // Title
  const tlen = d.title.length;
  const titleFont = tlen <= 24 ? 60 : tlen <= 40 ? 52 : 46;
  const maxChars = Math.floor(920 / (titleFont * 0.52));
  const tLines = wrapText(d.title, maxChars, 3);
  for (const ln of tLines) {
    out.push(titleLine(cx, F(cursor + 10), titleFont * s, ln, theme));
    cursor += Math.round(titleFont * 1.22);
  }

  return out.join("");
}

function landscapeText(d: PosterData, theme: Theme, heading: string, width: number, height: number, tagline?: string): string {
  const out: string[] = [];
  const lx = 56;
  let y = 88;

  const pillW = heading.length * 14 + 64;
  out.push(`<rect x="${lx}" y="${y - 34}" width="${pillW}" height="50" rx="25" fill="${theme.pillBg}"/>`);
  out.push(`<text x="${lx + pillW / 2}" y="${y + 1}" text-anchor="middle" ${font(22, 700, theme.pillText)} letter-spacing="2">${esc(heading)}</text>`);

  y += 40;
  const coLines = wrapText(d.company, 30, 2);
  for (const ln of coLines) {
    out.push(`<text x="${lx}" y="${y}" ${font(36, 800, theme.text)}>${esc(ln)}</text>`);
    y += 44;
  }

  y += 6;
  const tFont = 32;
  const tLines = wrapText(d.title, Math.floor(620 / (tFont * 0.52)), 2);
  for (const ln of tLines) {
    out.push(titleLine(lx + 2, y + 6, tFont, ln, theme).replace("text-anchor=\"middle\"", 'text-anchor="start"').replace(`x="${lx + 2}"`, `x="${lx}"`));
    y += 40;
  }

  y += 8;
  const meta: string[] = [];
  if (d.location) meta.push(`📍 ${d.location}`);
  if (d.employmentType) meta.push(`💼 ${d.employmentType}`);
  if (d.deadline) meta.push(`⏰ Deadline ${d.deadline}`);
  out.push(`<text x="${lx}" y="${y}" ${font(20, 500, theme.muted)}>${esc(meta.slice(0, 3).join("   ·   "))}</text>`);

  y += 36;
  out.push(`<rect x="${lx}" y="${y}" width="290" height="66" rx="33" fill="${theme.btnBg}" filter="url(#softGlow)"/>`);
  out.push(`<text x="${lx + 145}" y="${y + 44}" text-anchor="middle" ${font(26, 800, theme.btnText)} letter-spacing="1.5">APPLY NOW</text>`);

  // Right column
  const rx = 780;
  let ry = 84;
  if (d.logo) {
    out.push(`<image href="${esc(d.logo)}" xlink:href="${esc(d.logo)}" x="${rx + 70}" y="${ry}" width="120" height="120" preserveAspectRatio="xMidYMid meet"/>`);
  } else {
    out.push(`<rect x="${rx + 70}" y="${ry}" width="120" height="120" rx="24" fill="${theme.cardBg}" stroke="${theme.cardStroke}" stroke-width="2"/>`);
    out.push(`<text x="${rx + 130}" y="${ry + 78}" text-anchor="middle" ${font(40, 800, theme.highlight)}>${esc(d.company.slice(0, 2).toUpperCase())}</text>`);
  }
  ry += 150;
  out.push(`<text x="${rx + 130}" y="${ry + 10}" text-anchor="middle" ${font(17, 700, theme.glow)} letter-spacing="2">&lt;/&gt;</text>`);
  ry += 36;
  if (tagline && tagline.trim()) {
    const tg = wrapText(tagline.trim(), 32, 2);
    for (const ln of tg) {
      out.push(`<text x="${rx + 130}" y="${ry + 14}" text-anchor="middle" ${font(18, 500, theme.secondary)}>${esc(ln)}</text>`);
      ry += 26;
    }
  }

  return out.join("");
}

/* ---------- main builder ---------- */

export function buildPosterSvg(data: PosterData, format: PosterFormatKey, opts: PosterOptions): string {
  const { width, height } = POSTER_FORMATS[format];
  const hasImage = !!opts.backgroundImage;
  const theme: Theme = hasImage ? { ...darkTheme } : opts.background === "blue" ? blueTheme : opts.background === "light" ? lightTheme : darkTheme;
  const heading = (opts.heading || "WE ARE HIRING").trim();

  const parts: string[] = [];
  const s = height / 1350;

  parts.push(`<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">`);
  parts.push(defs(theme));

  if (hasImage) {
    parts.push(`<image href="${esc(opts.backgroundImage!)}" xlink:href="${esc(opts.backgroundImage!)}" width="${width}" height="${height}" preserveAspectRatio="xMidYMid slice"/>`);
    parts.push(`<rect width="${width}" height="${height}" fill="${theme.overlay}"/>`);
  } else {
    parts.push(`<rect width="${width}" height="${height}" fill="url(#bgGrad)"/>`);
  }

  // amber top accent strip
  parts.push(`<rect x="0" y="0" width="${width}" height="${Math.max(8, 10 * s)}" fill="${theme.amber}"/>`);

  // decorations behind text
  parts.push(decor(width / 2, theme, width, height, s));

  // text
  parts.push(
    format === "landscape"
      ? landscapeText(data, theme, heading, width, height, opts.tagline)
      : stackedText(data, theme, heading, width, height, opts.tagline)
  );

  // info cards + CTA (stacked only)
  if (format !== "landscape") {
    parts.push(infoCards(data, theme, s));
    parts.push(cta(theme, s, opts.tagline));
  }

  parts.push("</svg>");
  return parts.join("");
}
