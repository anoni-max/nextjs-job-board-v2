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

// Customer-visible, ordered progress (Cancelled is an end state, not in the flow)
export const ORDER_FLOW: string[] = [
  "Pending",
  "Awaiting Payment",
  "Paid",
  "In Progress",
  "Under Review",
  "Completed",
  "Delivered",
];

export const ORDER_FLOW_LABELS: Record<string, string> = {
  "Pending": "Order Submitted",
  "Awaiting Payment": "Awaiting Payment",
  "Paid": "Payment Confirmed",
  "In Progress": "In Progress",
  "Under Review": "Under Review",
  "Completed": "Completed",
  "Delivered": "Delivered",
};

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

export function formatDelivery(hours: number): string {
  if (!hours || hours <= 0) return "On request";
  if (hours < 24) return `${hours} hour${hours === 1 ? "" : "s"}`;
  const days = Math.round(hours / 24);
  return `${days} business day${days === 1 ? "" : "s"}`;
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

// Legacy hard check — new routes prefer lib/adminAuth.ts `isAdmin`
export function isAdminRequest(req: Request): boolean {
  const token = getAdminToken(req);
  const expected = (process.env.ADMIN_TOKEN || "").trim();
  if (!expected || !token) return false;
  return token === expected;
}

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
