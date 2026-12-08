import { NextResponse, type NextRequest } from "next/server";

// Simple middleware without Supabase - for development with mock auth
// TODO: Replace with proper auth middleware when FastAPI backend is ready

export async function middleware(request: NextRequest) {
  const response = NextResponse.next({ request });
  const pathname = request.nextUrl.pathname;

  // For now, allow all routes - auth will be handled client-side
  // TODO: Implement proper auth check when backend is ready
  
  // Protected routes - for now just pass through
  // The actual auth check will happen on the client side
  // if (pathname.startsWith("/dashboard")) {
  //   // Check for auth token in cookies
  //   const hasAuth = request.cookies.has("auth_token");
  //   if (!hasAuth) {
  //     return NextResponse.redirect(new URL("/login", request.url));
  //   }
  // }

  return response;
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/login",
    "/signup",
    "/onboarding/:path*",
  ],
};