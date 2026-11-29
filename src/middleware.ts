/**
 * @module src/middleware.ts
 * @description Edge RBAC guard protecting /dashboard, /learn/*, and /admin/* routes.
 * Redirects unauthenticated visitors and prevents non-admin access to Admin Studio.
 */
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { jwtVerify } from "jose";

const JWT_SECRET_BYTES = new TextEncoder().encode(
  process.env.JWT_SECRET || "sikshalive-ultra-secure-jwt-secret-token-key-2026-production-ready"
);

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const token = req.cookies.get("siksha_session")?.value;

  let session: { sub: string; role: string; email: string; fullName: string } | null = null;
  if (token) {
    try {
      const { payload } = await jwtVerify(token, JWT_SECRET_BYTES);
      session = payload as any;
    } catch {
      session = null;
    }
  }

  // 1. Guest routes (/login, /register) -> redirect to appropriate portal if already authenticated
  if (pathname === "/login" || pathname === "/register") {
    if (session) {
      if (session.role === "ADMIN") {
        return NextResponse.redirect(new URL("/admin", req.url));
      }
      return NextResponse.redirect(new URL("/dashboard", req.url));
    }
    return NextResponse.next();
  }

  // 2. Admin routes (/admin, /admin/*) -> strict ADMIN role guard
  if (pathname.startsWith("/admin")) {
    if (!session) {
      const loginUrl = new URL("/login", req.url);
      loginUrl.searchParams.set("redirect", pathname);
      return NextResponse.redirect(loginUrl);
    }
    if (session.role !== "ADMIN") {
      // Forbidden for students -> bounce to student dashboard
      return NextResponse.redirect(new URL("/dashboard?error=unauthorized_admin_access", req.url));
    }
    return NextResponse.next();
  }

  // 3. Student protected routes (/dashboard, /learn/*)
  if (pathname.startsWith("/dashboard") || pathname.startsWith("/learn")) {
    if (!session) {
      const loginUrl = new URL("/login", req.url);
      loginUrl.searchParams.set("redirect", pathname);
      return NextResponse.redirect(loginUrl);
    }
    return NextResponse.next();
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/learn/:path*",
    "/admin/:path*",
    "/login",
    "/register",
  ],
};
