export const CV_STATUSES: string[] = [
  "Pending",
  "Awaiting Payment",
  "Paid",
  "In Progress",
  "Under Review",
  "Completed",
  "Delivered",
  "Cancelled",
];

export const PAYMENT_STATUSES: string[] = ["Unpaid", "Awaiting", "Paid", "Refunded"];

export const CV_MAX_SIZE = 5 * 1024 * 1024; // 5 MB

export const ALLOWED_CV_TYPES = [
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
];

export function generateReference(): string {
  const d = new Date();
  const stamp =
    d.getFullYear().toString() +
    String(d.getMonth() + 1).padStart(2, "0") +
    String(d.getDate()).padStart(2, "0");
  const rand = Math.random().toString(36).slice(2, 8).toUpperCase();
  return `CV-${stamp}-${rand}`;
}

export function formatPrice(cents: number, currency: string): string {
  return `${(cents / 100).toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })} ${currency}`;
}

function safeDecode(s: string): string {
  try {
    return decodeURIComponent(s);
  } catch {
    return s;
  }
}

export function getAdminToken(req: Request): string | null {
  const cookie = req.headers.get("cookie") || "";
  const m = cookie.match(/(?:^|;\s*)admin_token=([^;]+)/);
  return m ? safeDecode(m[1].trim()) : null;
}

export function isAdminRequest(req: Request): boolean {
  const token = getAdminToken(req);
  if (!token) return false;

  const expected = (process.env.ADMIN_TOKEN || "").trim();

  // If ADMIN_TOKEN is not configured (e.g. local dev), accept the cookie's
  // existence — exactly what middleware.ts does for /admin/*.
  if (!expected) return true;

  // If it IS configured (e.g. production), require an exact match.
  return token === expected;
}


// Customer-safe shape: never includes file bytes or internal admin fields
export const CUSTOMER_ORDER_SELECT = {
  id: true,
  reference: true,
  packageName: true,
  priceCents: true,
  currency: true,
  targetRole: true,
  targetCountry: true,
  instructions: true,
  status: true,
  paymentStatus: true,
  createdAt: true,
  deliveredAt: true,
  revisedFileName: true,
  coverLetterFileName: true,
} as const;

// Admin list/detail: everything except the big file blobs
export const ADMIN_ORDER_SELECT = {
  id: true,
  reference: true,
  userId: true,
  name: true,
  email: true,
  packageId: true,
  packageName: true,
  priceCents: true,
  currency: true,
  targetRole: true,
  targetCountry: true,
  linkedin: true,
  instructions: true,
  consentGiven: true,
  cvFileName: true,
  cvMimeType: true,
  cvSize: true,
  status: true,
  paymentStatus: true,
  paymentReference: true,
  paidAt: true,
  paidBy: true,
  internalNotes: true,
  assignedTo: true,
  revisedFileName: true,
  coverLetterFileName: true,
  deliveredAt: true,
  cancelledAt: true,
  createdAt: true,
  updatedAt: true,
} as const;

export const ADMIN_ORDER_DETAIL_SELECT = {
  ...ADMIN_ORDER_SELECT,
  events: {
    orderBy: { createdAt: "asc" as const },
    select: { id: true, type: true, note: true, actor: true, createdAt: true },
  },
} as const;
