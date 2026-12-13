export const BLOG_STATUSES = ["Draft", "In Review", "Scheduled", "Published", "Archived"] as const;
export type BlogStatus = (typeof BLOG_STATUSES)[number];

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "") || "untitled";
}

export function stripMarkdown(md: string): string {
  return md
    .replace(/^#{1,6}\s+/gm, "")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, "")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/[*_`~>#-]+/g, "")
    .replace(/\n+/g, " ")
    .trim();
}

export function makeExcerpt(md: string, max = 170): string {
  const text = stripMarkdown(md);
  if (text.length <= max) return text;
  return text.slice(0, max).trimEnd() + "…";
}

export function countWords(md: string): number {
  return stripMarkdown(md).split(/\s+/).filter(Boolean).length;
}

export function readingMinutes(md: string): number {
  return Math.max(1, Math.round(countWords(md) / 180));
}
