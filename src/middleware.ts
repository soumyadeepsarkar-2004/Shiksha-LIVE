/**
 * @module src/middleware.ts
 * @description Edge RBAC guard protecting /dashboard, /learn/*, /profile, /admin/*, and /api/admin/* routes.
 * Enforces zero-trust edge isolation: rejects unauthorized API calls with 401/403 and redirects unauthenticated visits.
 */
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { jwtVerify } from "jose";
import { isSameOriginRequest } from "@/lib/security";

const MUTATING_METHODS = new Set(["POST", "PUT", "PATCH", "DELETE"]);

function getJwtSecretBytes(): Uint8Array | null {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.trim().length < 16) {
    return null;
  }
  return new TextEncoder().encode(secret);
}

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  // 0. Edge CSRF Origin guard on mutating API calls (excluding cryptographically signed webhooks)
  if (
    pathname.startsWith("/api/") &&
    !pathname.startsWith("/api/webhooks/") &&
    MUTATING_METHODS.has(req.method.toUpperCase()) &&
    !isSameOriginRequest(req.headers)
  ) {
    return NextResponse.json(
      {
        success: false,
        error: {
          code: "CSRF_ORIGIN_MISMATCH",
          message: "Cross-origin state-changing request rejected.",
        },
      },
      { status: 403 }
    );
  }

  const secretBytes = getJwtSecretBytes();
  if (!secretBytes) {
    // Fail closed if JWT_SECRET is not configured in the environment
    if (pathname.startsWith("/api/")) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "SERVER_MISCONFIGURED",
            message: "Authentication secret is not configured.",
          },
        },
        { status: 503 }
      );
    }
    return new NextResponse("Server authentication configuration error.", { status: 503 });
  }

  const token = req.cookies.get("siksha_session")?.value;

  let session: { sub: string; role: string; email: string; fullName: string } | null = null;
  if (token) {
    try {
      const { payload } = await jwtVerify(token, secretBytes);
      session = payload as any;
    } catch {
      session = null;
    }
  }

  // 1. Edge API Guard: /api/admin and /api/admin/*
  // Rejects unauthenticated or student calls at the edge before hitting Node.js handlers
  if (pathname === "/api/admin" || pathname.startsWith("/api/admin/")) {
    if (!session) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "UNAUTHORIZED",
            message: "Authentication required for administrative operations",
          },
        },
        { status: 401 }
      );
    }
    if (session.role !== "ADMIN") {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "FORBIDDEN",
            message: "Access denied: Administrator privileges required",
          },
        },
        { status: 403 }
      );
    }
    return NextResponse.next();
  }

  // 2. Guest routes (/login, /register) -> redirect to appropriate portal if already authenticated
  if (pathname === "/login" || pathname === "/register") {
    if (session) {
      const rawRedirect = req.nextUrl.searchParams.get("redirect") || "";
      const isSafeInternal =
        rawRedirect.startsWith("/") &&
        !rawRedirect.startsWith("//") &&
        !rawRedirect.startsWith("/login") &&
        !rawRedirect.startsWith("/register");
      if (isSafeInternal && (session.role === "ADMIN" || !rawRedirect.startsWith("/admin"))) {
        return NextResponse.redirect(new URL(rawRedirect, req.url));
      }
      if (session.role === "ADMIN") {
        return NextResponse.redirect(new URL("/admin", req.url));
      }
      return NextResponse.redirect(new URL("/dashboard", req.url));
    }
    return NextResponse.next();
  }

  // 3. Admin routes (/admin, /admin/*) -> strict ADMIN role guard
  if (pathname === "/admin" || pathname.startsWith("/admin/")) {
    if (!session) {
      const loginUrl = new URL("/login", req.url);
      loginUrl.searchParams.set("redirect", pathname);
      if (token) loginUrl.searchParams.set("reason", "session_expired");
      return NextResponse.redirect(loginUrl);
    }
    if (session.role !== "ADMIN") {
      // Forbidden for students -> bounce to student dashboard
      return NextResponse.redirect(new URL("/dashboard?error=unauthorized_admin_access", req.url));
    }
    return NextResponse.next();
  }

  // 4. Student protected routes (/dashboard, /learn/*, /profile)
  if (
    pathname === "/dashboard" ||
    pathname.startsWith("/dashboard/") ||
    pathname.startsWith("/learn") ||
    pathname === "/profile"
  ) {
    if (!session) {
      const loginUrl = new URL("/login", req.url);
      loginUrl.searchParams.set("redirect", pathname);
      if (token) loginUrl.searchParams.set("reason", "session_expired");
      return NextResponse.redirect(loginUrl);
    }
    return NextResponse.next();
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/admin",
    "/admin/:path*",
    "/api/:path*",
    "/dashboard",
    "/dashboard/:path*",
    "/learn/:path*",
    "/profile",
    "/login",
    "/register",
  ],
};
