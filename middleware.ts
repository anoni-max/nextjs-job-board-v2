import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";

export default auth((req) => {
  const pathname = req.nextUrl.pathname;

  // 1. ADMIN PROTECTION (Keep your existing logic)
  if (pathname.startsWith("/admin")) {
    const adminToken = req.cookies.get("admin_token")?.value;
    const tokenValid = process.env.ADMIN_TOKEN && adminToken === process.env.ADMIN_TOKEN;
    const email = (req as any).auth?.user?.email;
    const isAdminEmail = process.env.ADMIN_EMAIL && email === process.env.ADMIN_EMAIL;

    if (!tokenValid && !isAdminEmail) {
      return NextResponse.redirect(new URL("/api/auth/signin?callbackUrl=/admin", req.url));
    }
    return NextResponse.next();
  }

  // 2. DASHBOARD PROTECTION (New logic)
  if (
    pathname.startsWith("/employer-dashboard") || 
    pathname.startsWith("/seeker-dashboard") ||
    pathname.startsWith("/dashboard")
  ) {
    // If the user is NOT logged in via NextAuth, send them to the login page
    if (!req.auth) {
      return NextResponse.redirect(new URL("/signin", req.url));
    }
  }

  return NextResponse.next();
});

export const config = {
  // Match admin, employer-dashboard, seeker-dashboard, and dashboard routes
  matcher: [
    "/admin/:path*",
    "/dashboard/:path*",
    "/employer-dashboard/:path*",
    "/seeker-dashboard/:path*",
  ],
};