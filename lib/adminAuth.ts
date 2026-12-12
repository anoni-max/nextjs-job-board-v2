import { auth } from "@/lib/auth";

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

/** Legacy strict check: /login admin_token cookie must equal ADMIN_TOKEN. */
export function isAdminRequest(req: Request): boolean {
  const token = getAdminToken(req);
  const expected = (process.env.ADMIN_TOKEN || "").trim();
  if (!expected || !token) return false;
  return token === expected;
}

/**
 * Authorize an administrator using EITHER:
 *   1. the legacy /login admin_token cookie, OR
 *   2. a NextAuth session whose user is admin
 *      (session.user.isAdmin === true, or email === ADMIN_EMAIL).
 *
 * Server-only: import this file only from route handlers / server code.
 */
export async function isAdmin(req: Request): Promise<boolean> {
  if (isAdminRequest(req)) return true;

  try {
    const session = await auth();
    const user = session?.user as any;
    if (user?.isAdmin === true) return true;

    const email = user?.email;
    if (email && process.env.ADMIN_EMAIL && email.toLowerCase() === process.env.ADMIN_EMAIL.toLowerCase()) {
      return true;
    }
  } catch {
    // ignore session lookup errors
  }

  return false;
}
