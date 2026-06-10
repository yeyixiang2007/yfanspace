import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { isAuthenticated } from "@/lib/admin/auth";

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const isAdmin = pathname.startsWith("/admin");

  // Set header so root layout can skip Navbar/Footer for admin routes
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-is-admin", isAdmin ? "1" : "0");

  // Only protect /admin routes (but not /admin/login itself)
  if (!isAdmin) {
    return NextResponse.next({ request: { headers: requestHeaders } });
  }

  // Allow the login page and its assets
  if (pathname === "/admin/login" || pathname.startsWith("/admin/login/")) {
    return NextResponse.next({ request: { headers: requestHeaders } });
  }

  // Check authentication
  const cookieHeader = request.headers.get("cookie") ?? undefined;
  if (isAuthenticated(cookieHeader)) {
    return NextResponse.next({ request: { headers: requestHeaders } });
  }

  // Redirect to login
  const loginUrl = new URL("/admin/login", request.url);
  loginUrl.searchParams.set("from", pathname);
  return NextResponse.redirect(loginUrl);
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|static/).*)"],
};
