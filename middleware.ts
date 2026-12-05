import { NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import type { NextRequest } from "next/server";

export async function middleware(req: NextRequest) {
  const pathname = req.nextUrl.pathname;

  // 1. ADMIN PROTECTION
  if (pathname.startsWith("/admin")) {
    const adminToken = req.cookies.get("admin_token")?.value;
    const tokenValid = process.env.ADMIN_TOKEN && adminToken === process.env.ADMIN_TOKEN;
    
    // Check NextAuth token too
    const token = await getToken({ req, secret: process.env.AUTH_SECRET });
    const isAdminEmail = process.env.ADMIN_EMAIL && token?.email === process.env.ADMIN_EMAIL;

    if (!tokenValid && !isAdminEmail) {
      return NextResponse.redirect(new URL("/api/auth/signin?callbackUrl=/admin", req.url));
    }
    return NextResponse.next();
  }

  // 2. DASHBOARD PROTECTION
  if (
    pathname.startsWith("/employer-dashboard") || 
    pathname.startsWith("/seeker-dashboard") ||
    pathname.startsWith("/dashboard")
  ) {
    const token = await getToken({ req, secret: process.env.AUTH_SECRET });
    
    if (!token) {
      return NextResponse.redirect(new URL("/signin", req.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/admin/:path*",
    "/dashboard/:path*",
    "/employer-dashboard/:path*",
    "/seeker-dashboard/:path*",
  ],
};