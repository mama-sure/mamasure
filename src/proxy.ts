
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// Protected route prefixes.
const PROTECTED_PREFIXES = ["/app"];

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Skip API routes, Sanity Studio and static resources.
  if (
    pathname.startsWith("/_next") ||
    pathname.startsWith("/api") ||
    pathname.startsWith("/studio") ||
    pathname === "/robots.txt" ||
    pathname === "/sitemap.xml"
  ) {
    return NextResponse.next();
  }

  // This is a non-secret authentication hint.
  // Replace it with a verified session check for production authentication.
  const authHint = request.cookies.get("ms_auth")?.value === "1";

  const isProtected = PROTECTED_PREFIXES.some(
    (prefix) =>
      pathname === prefix || pathname.startsWith(`${prefix}/`),
  );

  // Redirect unauthenticated users to login.
  if (!authHint && isProtected) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("next", pathname);

    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next|_vercel|.*\\..*).*)"],
};