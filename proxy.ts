import type { NextRequest } from "next/server";

import { NextResponse } from "next/server";

const READ_METHODS = ["GET", "HEAD", "OPTIONS"];

/**
 * A Vercel preview reads the same database and payment account as the live
 * site, so it may show everything but must not book, charge, email or edit.
 * Signing in to the admin stays possible.
 */
function isPreviewWrite(request: NextRequest) {
  return (
    process.env.VERCEL_ENV === "preview" &&
    !READ_METHODS.includes(request.method) &&
    request.nextUrl.pathname !== "/api/admin/auth"
  );
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (isPreviewWrite(request)) {
    return NextResponse.json(
      {
        error: "This is a preview. Nothing is booked, charged, sent or saved.",
      },
      { status: 403 },
    );
  }

  // Protect admin pages (UI)
  if (pathname.startsWith("/admin")) {
    if (pathname === "/admin/login") {
      return NextResponse.next();
    }

    const adminAuth = request.cookies.get("adminAuth");

    if (!adminAuth?.value) {
      return NextResponse.redirect(new URL("/admin/login", request.url));
    }
  }

  // Protect admin API routes
  if (pathname.startsWith("/api/admin")) {
    if (pathname === "/api/admin/auth") {
      return NextResponse.next();
    }

    const adminAuth = request.cookies.get("adminAuth");

    if (!adminAuth?.value) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*", "/api/:path*", "/unsubscribe"],
};
