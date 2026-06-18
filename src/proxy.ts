import { auth } from "@/lib/auth";
import { NextResponse } from "next/server";

export default auth((req) => {
  const isLoggedIn = !!req.auth;
  const { nextUrl } = req;

  const isApiAuthRoute = nextUrl.pathname.startsWith("/api/auth");
  const isPublicShareRoute = nextUrl.pathname.startsWith("/share");
  const isPublicPdfRoute = nextUrl.pathname.startsWith("/api/documents/") && nextUrl.pathname.endsWith("/pdf");
  const isAuthRoute = ["/login", "/register"].includes(nextUrl.pathname);

  // Allow API auth routes, public share routes, and public pdf API route
  if (isApiAuthRoute || isPublicShareRoute || isPublicPdfRoute) {
    return NextResponse.next();
  }

  // Redirect authenticated user away from login/register
  if (isAuthRoute) {
    if (isLoggedIn) {
      return NextResponse.redirect(new URL("/", nextUrl));
    }
    return NextResponse.next();
  }

  // Protect all other routes
  if (!isLoggedIn) {
    let callbackUrl = nextUrl.pathname;
    if (nextUrl.search) {
      callbackUrl += nextUrl.search;
    }
    const encodedCallbackUrl = encodeURIComponent(callbackUrl);
    return NextResponse.redirect(new URL(`/login?callbackUrl=${encodedCallbackUrl}`, nextUrl));
  }

  return NextResponse.next();
});

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
