export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://www.kazispot.com";

export function safeEncode(input: string): string {
  const cleaned = String(input ?? "")
    .replace(/[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?<![\uD800-\uDBFF])[\uDC00-\uDFFF]/g, "")
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "");
  return encodeURIComponent(cleaned);
}

export type PosterFormatKey = "portrait" | "square" | "landscape";
export type PosterBackground = "light" | "blue" | "dark";
export type PosterCategory = "corporate" | "tech" | "engineering" | "hospitality";

export const POSTER_FORMATS: Record<PosterFormatKey, { width: number; height: number; label: string }> = {
  portrait: { width: 1080, height: 1350, label: "Instagram / WhatsApp (1080 × 1350)" },
  square: { width: 1080, height: 1080, label: "Square (1080 × 1080)" },
  landscape: { width: 1200, height: 627, label: "LinkedIn (1200 × 627)" },
};

export const POSTER_BACKGROUNDS: { key: PosterBackground; label: string }[] = [
  { key: "light", label: "Corporate Light" },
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
  posterCategory?: PosterCategory;
  ctaSub?: string;
  ctaHead?: string;
  customIllustration?: string; // data URL PNG, replaces object + plant
};

export type PosterOptions = {
  background?: PosterBackground;
  backgroundImage?: string;
  heading?: string;
  tagline?: string;
};

/* ---------------------------------------------------------------- helpers */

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

/* ---------------------------------------------------------------- detect */

export function detectPosterCategory(title: string): PosterCategory {
  const t = ` ${title.toLowerCase()} `;
  if (/engineer|engineering|electrical|mechanical|civil|technician|construction|surveyor|planner|architect|electrician|boilermaker|welder/.test(t)) return "engineering";
  if (/chef|hospitality|hotel|restaurant|waiter|waitress|barista|cook|kitchen|pastry|housekeeping|tour|travel/.test(t)) return "hospitality";
  if (/software|developer|tech|it |data|website|full.?stack|frontend|backend|devops|analyst|designer|ux\/ui|ui\/ux|programmer/.test(t)) return "tech";
  return "corporate";
}

/* ---------------------------------------------------------------- palette */

const SERIF = "'Playfair Display', Georgia, 'Times New Roman', serif";
const SANS = "'Montserrat', 'Segoe UI', -apple-system, 'Helvetica Neue', Arial, sans-serif";

const C = {
  bg: "#EDEDEB",
  charcoal: "#1A241E",
  forest: "#14452F",
  forest2: "#1D6040",
  teal: "#36A9B0",
  tealDark: "#2B8A90",
  white: "#FFFFFF",
  ink: "#111111",
  grey: "#2C2C2C",
  cardFill: "rgba(255,255,255,0.58)",
  cardStroke: "rgba(255,255,255,0.9)",
};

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

function sans(size: number, weight = 400, fill: string, extra = ""): string {
  return `font-family="${SANS}" font-size="${size}" font-weight="${weight}" fill="${fill}" ${extra}`;
}

function serifItalic(size: number, fill: string): string {
  return `font-family="${SERIF}" font-style="italic" font-size="${size}" fill="${fill}"`;
}

/* ---------------------------------------------------------------- icons */

function iconCap(x: number, y: number, s: number): string {
  return `<g transform="translate(${x},${y}) scale(${s / 32})">
    <path d="M2 12 L16 5 L30 12 L16 19 Z" fill="${C.teal}"/>
    <path d="M9 15.5 v5 c0 2.5 3.2 4.5 7 4.5 s7-2 7-4.5 v-5" fill="none" stroke="${C.teal}" stroke-width="2"/>
    <line x1="25" y1="14.5" x2="25" y2="20" stroke="${C.teal}" stroke-width="2" stroke-linecap="round"/>
  </g>`;
}

function iconSliders(x: number, y: number, s: number): string {
  return `<g transform="translate(${x},${y}) scale(${s / 32})" stroke="${C.teal}" stroke-width="2" stroke-linecap="round">
    <line x1="4" y1="7" x2="28" y2="7"/>
    <circle cx="12" cy="7" r="3.5" fill="${C.white}" stroke="${C.teal}"/>
    <line x1="4" y1="16" x2="28" y2="16"/>
    <circle cx="22" cy="16" r="3.5" fill="${C.white}" stroke="${C.teal}"/>
    <line x1="4" y1="25" x2="28" y2="25"/>
    <circle cx="15" cy="25" r="3.5" fill="${C.white}" stroke="${C.teal}"/>
  </g>`;
}

function iconArrow(x: number, y: number, s: number): string {
  return `<g transform="translate(${x},${y}) scale(${s / 32})" fill="none" stroke="${C.teal}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">
    <path d="M6 16 H24 M18 10 l6 6 -6 6"/>
  </g>`;
}

/* ---------------------------------------------------------------- grain / vignette */

const DEFS = `<defs>
  <filter id="stuccoGrain" x="0" y="0" width="100%" height="100%">
    <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" stitchTiles="stitch"/>
    <feColorMatrix type="saturate" values="0"/>
    <feComponentTransfer><feFuncA type="linear" slope="0.06"/></feComponentTransfer>
  </filter>
  <radialGradient id="stuccoVignette" cx="82%" cy="86%" r="70%">
    <stop offset="0%" stop-color="${C.forest}" stop-opacity="0.10"/>
    <stop offset="55%" stop-color="${C.forest}" stop-opacity="0.03"/>
    <stop offset="100%" stop-color="${C.forest}" stop-opacity="0"/>
  </radialGradient>
</defs>`;

/* ---------------------------------------------------------------- illustrations */

const PLANT = {
  w: 140,
  h: 230,
  content: `
<ellipse cx="70" cy="216" rx="44" ry="8" fill="#000" opacity="0.10"/>
<path d="M40 150 h60 l-8 58 h-44 z" fill="#FDFDFB"/>
<rect x="32" y="140" width="76" height="13" rx="6" fill="#FFFFFF" stroke="#E6E6E0"/>
<g fill="#2F6B3C"><path d="M70 140 C66 100 40 78 30 50 C58 56 76 74 72 115 C74 74 60 56 84 46 C94 74 82 100 70 140 Z" opacity="0.9"/></g>
<g fill="#3E8149"><path d="M70 138 C64 104 46 88 34 62 C58 68 82 88 72 118 Z"/><path d="M70 132 C90 100 104 84 118 64 C100 74 82 92 74 120 Z"/></g>
<g fill="#24532B"><path d="M70 136 C60 112 52 102 44 86 C58 94 68 106 70 122 Z"/><path d="M70 136 C82 110 90 100 100 88 C88 98 80 110 72 124 Z"/></g>
<g fill="#4C9958" opacity="0.85"><path d="M70 134 C70 110 62 98 58 84 C70 92 74 106 70 122 Z"/><path d="M70 132 C78 110 82 102 94 92 C84 102 84 114 72 124 Z"/></g>`,
};

const ILL: Record<PosterCategory, { w: number; h: number; content: string }> = {
  corporate: {
    w: 380,
    h: 540,
    content: `
<ellipse cx="190" cy="510" rx="160" ry="16" fill="#000" opacity="0.10"/>
<g stroke="#B7BBC0" stroke-width="11" stroke-linecap="round"><path d="M190 455 L120 395"/><path d="M190 455 L65 455"/><path d="M190 455 L125 492"/><path d="M190 455 L255 492"/><path d="M190 455 L315 455"/></g>
<g fill="#3A3F44"><circle cx="120" cy="395" r="13"/><circle cx="65" cy="455" r="13"/><circle cx="125" cy="492" r="13"/><circle cx="255" cy="492" r="13"/><circle cx="315" cy="455" r="13"/></g>
<g fill="#E8ECEF"><circle cx="120" cy="395" r="6"/><circle cx="65" cy="455" r="6"/><circle cx="125" cy="492" r="6"/><circle cx="255" cy="492" r="6"/><circle cx="315" cy="455" r="6"/></g>
<rect x="180" y="350" width="20" height="108" rx="7" fill="#C7CCD1"/><rect x="184" y="350" width="8" height="108" rx="4" fill="#E9EDF0" opacity="0.8"/>
<rect x="76" y="300" width="22" height="74" rx="10" fill="#C7CCD1"/><rect x="282" y="300" width="22" height="74" rx="10" fill="#C7CCD1"/>
<rect x="70" y="300" width="34" height="16" rx="8" fill="#14452F"/><rect x="276" y="300" width="34" height="16" rx="8" fill="#14452F"/>
<rect x="102" y="328" width="176" height="46" rx="22" fill="#14452F"/>
<rect x="112" y="332" width="156" height="18" rx="9" fill="#1C5C3A" opacity="0.7"/>
<path d="M138 130 h104 a28 28 0 0 1 28 28 v150 a26 26 0 0 1 -26 26 h-108 a26 26 0 0 1 -26 -26 v-152 a28 28 0 0 1 28 -26 z" fill="#14452F"/>
<path d="M150 150 h80 a14 14 0 0 1 14 14 v150 a14 14 0 0 1 -14 14 h-80 a14 14 0 0 1 -14 -14 v-150 a14 14 0 0 1 14 -14 z" fill="#1D6040" opacity="0.55"/>`,
  },
  tech: {
    w: 400,
    h: 520,
    content: `
<ellipse cx="200" cy="490" rx="170" ry="14" fill="#000" opacity="0.10"/>
<rect x="28" y="350" width="344" height="22" rx="10" fill="#3C4348"/>
<rect x="48" y="370" width="16" height="118" fill="#2B3034"/><rect x="336" y="370" width="16" height="118" fill="#2B3034"/>
<rect x="112" y="290" width="74" height="64" fill="#2B3034"/><rect x="122" y="300" width="54" height="8" fill="#36A9B0"/><rect x="142" y="290" width="16" height="60" fill="#22262A"/>
<rect x="206" y="300" width="74" height="54" fill="#2B3034"/><rect x="216" y="310" width="54" height="8" fill="#36A9B0"/><rect x="236" y="300" width="16" height="50" fill="#22262A"/>
<g stroke="#7FDCE0" stroke-width="3"><line x1="126" y1="322" x2="166" y2="322"/><line x1="126" y1="334" x2="156" y2="334"/><line x1="220" y1="330" x2="262" y2="330"/><line x1="220" y1="342" x2="252" y2="342"/></g>
<rect x="110" y="390" width="180" height="16" rx="6" fill="#E9EDF0"/><rect x="110" y="390" width="180" height="7" rx="3" fill="#C2C8CE"/>
<rect x="312" y="326" width="34" height="26" rx="7" fill="#FFFFFF"/><path d="M346 332 h14 a8 8 0 0 1 0 16 h-14" fill="none" stroke="#FFFFFF" stroke-width="4"/>`,
  },
  engineering: {
    w: 400,
    h: 520,
    content: `
<ellipse cx="200" cy="486" rx="160" ry="14" fill="#000" opacity="0.10"/>
<path d="M52 330 h296 l-28 40 h-240 z" fill="#2B3034"/>
<rect x="80" y="368" width="16" height="118" fill="#22262A"/><rect x="304" y="368" width="16" height="118" fill="#22262A"/>
<g transform="rotate(-7 154 294)"><rect x="62" y="252" width="184" height="84" rx="8" fill="#1F4E8C"/><g stroke="#7FB3EB" stroke-width="2"><line x1="72" y1="272" x2="236" y2="272"/><line x1="72" y1="292" x2="236" y2="292"/><line x1="72" y1="312" x2="236" y2="312"/><line x1="110" y1="252" x2="110" y2="336"/><line x1="180" y1="252" x2="180" y2="336"/></g></g>
<path d="M176 214 c-58 0 -98 28 -108 80 h216 c-10 -52 -50 -80 -108 -80 z" fill="#F2B705"/>
<ellipse cx="176" cy="210" rx="78" ry="42" fill="#F7C948"/>
<rect x="94" y="208" width="164" height="12" rx="6" fill="#E0A500"/>
<rect x="302" y="250" width="18" height="130" rx="8" fill="#D98F3A"/>
<rect x="268" y="290" width="16" height="120" rx="7" fill="#C2C8CE"/>`,
  },
  hospitality: {
    w: 400,
    h: 520,
    content: `
<ellipse cx="200" cy="486" rx="160" ry="14" fill="#000" opacity="0.10"/>
<rect x="56" y="352" width="288" height="134" rx="12" fill="#F4EFE6"/><rect x="56" y="352" width="288" height="26" rx="12" fill="#E9E2D4"/>
<path d="M106 206 a62 62 0 0 1 124 0 v20 h-124 z" fill="#FFFFFF"/>
<rect x="102" y="226" width="132" height="18" rx="9" fill="#FFFFFF"/><rect x="102" y="226" width="132" height="6" rx="3" fill="#E8E3D8"/>
<path d="M158 272 c8 -16 -4 -26 4 -40 M182 272 c8 -16 -4 -26 4 -40" stroke="#BCB6A8" stroke-width="4" fill="none" stroke-linecap="round"/>
<rect x="150" y="284" width="72" height="62" rx="10" fill="#FFFFFF"/>
<path d="M222 294 h20 a16 16 0 0 1 0 32 h-20" fill="none" stroke="#FFFFFF" stroke-width="6"/>
<ellipse cx="186" cy="348" rx="72" ry="14" fill="#E9E2D4"/>
<rect x="230" y="230" width="34" height="56" rx="8" fill="#C2C8CE" transform="rotate(12 247 258)"/>`,
  },
};

function nestSvg(x: number, y: number, dispW: number, refW: number, refH: number, inner: string): string {
  const h = (dispW * refH) / refW;
  return `<svg x="${x}" y="${y}" width="${dispW}" height="${h}" viewBox="0 0 ${refW} ${refH}">${inner}</svg>`;
}

/* ---------------------------------------------------------------- bullets */

function bulletRow(x: number, y: number, size: number, text: string, colW: number, fill = C.grey): { svg: string; nextY: number } {
  const lines = wrapText(text, Math.floor(colW / (size * 0.52)), 2);
  const sq = size * 0.68;
  let out = "";
  lines.forEach((ln, i) => {
    const yy = y + i * (size * 1.35);
    out += `<rect x="${x}" y="${yy - size * 0.58}" width="${sq}" height="${sq}" rx="2" fill="${C.teal}"/>`;
    out += `<text x="${x + sq + size * 0.7}" y="${yy}" ${sans(size, 500, fill)}>${esc(ln)}</text>`;
  });
  return { svg: out, nextY: y + lines.length * (size * 1.35) };
}

/* ---------------------------------------------------------------- layouts */

function stuccoLayout(d: PosterData, format: PosterFormatKey): string {
  const { width, height } = POSTER_FORMATS[format];
  const hs = width / 1080;
  const vs = height / 1080;
  const H = (v: number) => v * hs;
  const V = (v: number) => v * vs;

  if (format === "landscape") {
    return landscape(d, hs, vs, H, V, width, height);
  }

  const out: string[] = [];
  const left = H(64);

  // illustration (chair centre-right, larger; plant connected beside it)
  const cat: PosterCategory = d.posterCategory || "corporate";
  const ill = ILL[cat];
  const chairW = H(450);
  const chairH = (chairW * ill.h) / ill.w;
  const chairX = width - H(46) - chairW;
  const chairTop = height * 0.27;

  const plantW = H(178);
  const plantH = (plantW * PLANT.h) / PLANT.w;
  const plantX = chairX - H(16);
  const plantY = Math.max(chairTop + chairH - plantH - H(4), height - H(28) - plantH);

  // text column never enters the illustration zone
  const colW = Math.min(chairX - H(20) - left, H(555));

  // ---------------- header ----------------
  let y = V(58);
  const weSize = H(30);
  out.push(`<text x="${left}" y="${y}" ${serifItalic(weSize, C.charcoal)}>We are</text>`);
  y += weSize + V(6);

  const hiringSize = H(96);
  out.push(`<text x="${left}" y="${y}" ${sans(hiringSize, 800, C.forest, `letter-spacing="-${H(1)}"`)}>HIRING</text>`);
  y += V(14);

  // "JOIN OUR TEAM" turquoise banner
  const joinStr = "JOIN OUR TEAM";
  const joinSize = H(26);
  const joinPad = H(24);
  const joinBannerH = H(54);
  const joinW = joinStr.length * joinSize * 0.62 + joinPad * 2;
  const bannerY = y - joinSize * 0.5 - H(8);
  out.push(`<rect x="${left - H(2)}" y="${bannerY}" width="${joinW}" height="${joinBannerH}" rx="${joinBannerH / 2}" fill="${C.teal}"/>`);
  out.push(`<text x="${left + joinPad - H(2)}" y="${bannerY + joinBannerH * 0.62}" ${sans(joinSize, 700, C.white, `letter-spacing="${H(2.5)}"`)}>JOIN OUR TEAM</text>`);
  y += joinBannerH + V(4);

  // company name — bold dark green
  const coSize = H(24);
  out.push(`<text x="${left}" y="${y}" ${sans(coSize, 800, C.forest, `letter-spacing="${H(1.4)}"`)}>${esc(truncate(d.company, 32))}</text>`);
  y += V(26);

  // ---------------- job title (dark green, larger, adaptive) ----------------
  const title = d.title || "";
  const tlen = title.length;
  const titleSize = tlen <= 24 ? H(48) : tlen <= 40 ? H(46) : tlen <= 64 ? H(42) : H(38);
  const titleLineH = titleSize * 1.26;
  const titleLines = wrapText(title, Math.floor(colW / (titleSize * 0.52)), 3);
  for (const ln of titleLines) {
    y += titleLineH;
    out.push(`<text x="${left}" y="${y}" ${sans(titleSize, 800, C.forest)}>${esc(ln)}</text>`);
  }
  y += V(10);

  // meta line: location · employment type · salary · deadline (only what exists)
  const metaParts: string[] = [];
  if (d.location) metaParts.push(`📍 ${d.location}`);
  if (d.employmentType) metaParts.push(`💼 ${d.employmentType}`);
  if (d.salary) metaParts.push(`💰 ${d.salary}`);
  if (d.deadline) metaParts.push(`⏰ ${d.deadline}`);
  const metaText = metaParts.join("   ·   ");
  if (metaText) {
    y += H(20);
    out.push(`<text x="${left}" y="${y}" ${sans(H(20), 600, C.charcoal)}>${esc(truncate(metaText, Math.floor(colW / (H(20) * 0.52))))}</text>`);
    y += V(16);
  }

  // ---------------- qualifications + skills (inside a light card) ----------------
  let cardTop = 0;
  let cardText = "";
  const cardLeft = left - H(24);
  const cardW = colW + H(48);

  const headSize = H(26);
  const bodySize = H(20);

  const heading = (label: string, icon: string, iconW: number) => {
    cardText += icon;
    cardText += `<text x="${left + iconW + H(8)}" y="${y}" ${sans(headSize, 800, C.forest)}>${label}</text>`;
    y += headSize + V(6);
  };

  // Qualifications
  cardTop = y - H(12);
  heading("Qualifications:", iconCap(left, y - headSize * 0.82, headSize * 1.15), headSize * 1.15);
  for (const q of d.qualifications.slice(0, 3)) {
    y += bodySize * 0.95;
    const r = bulletRow(left, y, bodySize, q, colW);
    cardText += r.svg;
    y = r.nextY + V(12);
  }

  // Skills
  y += headSize * 0.5;
  heading("Skills:", iconSliders(left, y - headSize * 0.82, headSize * 1.15), headSize * 1.15);
  for (const s of d.skills.slice(0, 3)) {
    y += bodySize * 0.95;
    const r = bulletRow(left, y, bodySize, s, colW);
    cardText += r.svg;
    y = r.nextY + V(12);
  }

  const cardBottom = y + V(6);
  out.push(`<rect x="${cardLeft}" y="${cardTop}" width="${cardW}" height="${cardBottom - cardTop}" rx="${H(18)}" fill="${C.cardFill}" stroke="${C.cardStroke}" stroke-width="${H(1.5)}"/>`);
  out.push(cardText);

  // ---------------- footer / CTA ----------------
  const applyHead = (d.ctaHead || "Apply now!").trim();
  const applySub = (d.ctaSub || "Full details in the link provided.").trim();
  const ctaBottom = height - V(48);
  const applySize = H(56);
  const subSize = H(20);

  out.push(`<text x="${left}" y="${ctaBottom - applySize - V(6)}" ${sans(subSize, 400, C.charcoal)}>${esc(applySub)}</text>`);
  out.push(`<text x="${left}" y="${ctaBottom}" ${sans(applySize, 700, C.ink, `letter-spacing="-${H(0.5)}"`)}>${esc(applyHead)}</text>`);

  // turquoise arrow after "Apply now!"
  const arrowX = left + applyHead.length * applySize * 0.52 + H(12);
  out.push(iconArrow(arrowX, ctaBottom - applySize * 0.72, applySize * 0.8));

  // ---------------- illustration ----------------
  if (d.customIllustration) {
    const w = H(458);
    const h = w * 1.42;
    out.push(
      `<image href="${esc(d.customIllustration)}" xlink:href="${esc(d.customIllustration)}" x="${width - H(56) - w}" y="${height * 0.27}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid meet"/>`
    );
  } else {
    out.push(nestSvg(chairX, chairTop, chairW, ill.w, ill.h, ill.content));
    out.push(nestSvg(plantX, plantY, plantW, PLANT.w, PLANT.h, PLANT.content));
  }

  return out.join("");
}

function landscape(
  d: PosterData,
  hs: number,
  vs: number,
  H: (v: number) => number,
  V: (v: number) => number,
  width: number,
  height: number
): string {
  const out: string[] = [];
  const left = H(56);
  const cat: PosterCategory = d.posterCategory || "corporate";
  const ill = ILL[cat];
  const colW = Math.min(H(520), width - H(420));

  let y = V(30);

  const weSize = H(24);
  out.push(`<text x="${left}" y="${y}" ${serifItalic(weSize, C.charcoal)}>We are</text>`);
  y += weSize + V(4);

  const hiringSize = H(68);
  out.push(`<text x="${left}" y="${y}" ${sans(hiringSize, 800, C.forest, `letter-spacing="-${H(1)}"`)}>HIRING</text>`);
  y += V(12);

  const joinStr = "JOIN OUR TEAM";
  const joinSize = H(20);
  const joinPad = H(18);
  const joinBannerH = H(42);
  const joinW = joinStr.length * joinSize * 0.62 + joinPad * 2;
  const bannerY = y - joinSize * 0.5 - H(6);
  out.push(`<rect x="${left - H(2)}" y="${bannerY}" width="${joinW}" height="${joinBannerH}" rx="${joinBannerH / 2}" fill="${C.teal}"/>`);
  out.push(`<text x="${left + joinPad - H(2)}" y="${bannerY + joinBannerH * 0.62}" ${sans(joinSize, 700, C.white, `letter-spacing="${H(2)}"`)}>JOIN OUR TEAM</text>`);
  y += joinBannerH + V(2);

  const coSize = H(18);
  out.push(`<text x="${left}" y="${y}" ${sans(coSize, 800, C.forest, `letter-spacing="${H(1.2)}"`)}>${esc(truncate(d.company, 34))}</text>`);
  y += V(18);

  // title
  const title = d.title || "";
  const titleSize = title.length <= 30 ? H(30) : title.length <= 50 ? H(27) : H(24);
  const titleLines = wrapText(title, Math.floor(colW / (titleSize * 0.52)), 2);
  for (const ln of titleLines) {
    y += titleSize * 1.24;
    out.push(`<text x="${left}" y="${y}" ${sans(titleSize, 800, C.forest)}>${esc(ln)}</text>`);
  }

  // meta
  const metaParts: string[] = [];
  if (d.location) metaParts.push(`📍 ${d.location}`);
  if (d.employmentType) metaParts.push(`💼 ${d.employmentType}`);
  if (d.salary) metaParts.push(`💰 ${d.salary}`);
  if (d.deadline) metaParts.push(`⏰ ${d.deadline}`);
  if (metaParts.length) {
    y += V(12);
    out.push(`<text x="${left}" y="${y}" ${sans(H(16), 600, C.charcoal)}>${esc(truncate(metaParts.join("   ·   "), Math.floor(colW / (H(16) * 0.52))))}</text>`);
    y += V(10);
  }

  // qualifications
  const headSize = H(18);
  const bodySize = H(15);
  y += headSize;
  out.push(iconCap(left, y - headSize * 0.82, headSize * 1.1));
  out.push(`<text x="${left + headSize * 1.1 + H(7)}" y="${y}" ${sans(headSize, 800, C.forest)}>Qualifications:</text>`);
  for (const q of d.qualifications.slice(0, 3)) {
    y += bodySize * 1.15;
    const r = bulletRow(left, y, bodySize, q, colW);
    out.push(r.svg);
    y = r.nextY + V(6);
    if (y + V(60) > height) break;
  }

  // skills
  y += bodySize * 0.7;
  out.push(`<text x="${left}" y="${y}" ${sans(headSize, 800, C.forest)}>Skills:</text>`);
  for (const s of d.skills.slice(0, 3)) {
    y += bodySize * 1.15;
    const r = bulletRow(left, y, bodySize, s, colW);
    out.push(r.svg);
    y = r.nextY + V(6);
    if (y + V(70) > height) break;
  }

  // footer
  const applyHead = (d.ctaHead || "Apply now!").trim();
  const applySub = (d.ctaSub || "Full details in the link provided.").trim();
  const ctaBottom = height - V(28);
  const applySize = H(32);
  out.push(`<text x="${left}" y="${ctaBottom - applySize - V(4)}" ${sans(H(14), 400, C.charcoal)}>${esc(applySub)}</text>`);
  out.push(`<text x="${left}" y="${ctaBottom}" ${sans(applySize, 700, C.ink, `letter-spacing="-${H(0.4)}"`)}>${esc(applyHead)}</text>`);
  out.push(iconArrow(left + applyHead.length * applySize * 0.52 + H(8), ctaBottom - applySize * 0.72, applySize * 0.75));

  // illustration right
  const ow = H(250);
  const oy = height - V(6) - (ow * ill.h) / ill.w;
  if (d.customIllustration) {
    const w = ow;
    const h = w * 1.42;
    out.push(`<image href="${esc(d.customIllustration)}" xlink:href="${esc(d.customIllustration)}" x="${width - H(40) - w}" y="${height - V(6) - h}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid meet"/>`);
  } else {
    out.push(nestSvg(width - H(260), oy, ow, ill.w, ill.h, ill.content));
    const pw = H(98);
    const py = height - V(6) - (pw * PLANT.h) / PLANT.w;
    out.push(nestSvg(width - H(104), py, pw, PLANT.w, PLANT.h, PLANT.content));
  }

  return out.join("");
}

/* ---------------------------------------------------------------- main */

export function buildPosterSvg(data: PosterData, format: PosterFormatKey, _opts: PosterOptions = {}): string {
  const { width, height } = POSTER_FORMATS[format];
  const parts: string[] = [
    `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">`,
    DEFS,
    `<rect width="${width}" height="${height}" fill="${C.bg}"/>`,
    `<rect width="${width}" height="${height}" filter="url(#stuccoGrain)" opacity="0.5"/>`,
    `<rect width="${width}" height="${height}" fill="url(#stuccoVignette)"/>`,
    stuccoLayout(data, format),
    `</svg>`,
  ];
  return parts.join("");
}
