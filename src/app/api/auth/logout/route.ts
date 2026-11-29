/**
 * @module src/app/api/auth/logout/route.ts
 * @description Clears HTTP-only session cookie and securely redirects or returns JSON.
 */
import { NextResponse } from "next/server";
import { AUTH_COOKIE_NAME } from "@/lib/auth";

export async function POST(request: Request) {
  const acceptHeader = request.headers.get("accept") || "";
  const secFetchDest = request.headers.get("sec-fetch-dest") || "";
  const contentType = request.headers.get("content-type") || "";

  const isHtmlNavigation =
    acceptHeader.includes("text/html") ||
    secFetchDest === "document" ||
    contentType.includes("application/x-www-form-urlencoded");

  const response = isHtmlNavigation
    ? NextResponse.redirect(new URL("/login?logout=success", request.url), { status: 303 })
    : NextResponse.json({ success: true, message: "Logged out successfully" });

  response.cookies.set(AUTH_COOKIE_NAME, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });

  return response;
}

export async function GET(request: Request) {
  const response = NextResponse.redirect(new URL("/login?logout=success", request.url));
  response.cookies.set(AUTH_COOKIE_NAME, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
  return response;
}
