import { NextRequest, NextResponse } from "next/server";

const PUBLIC_FILE = /\.(?:ico|png|jpg|jpeg|svg|webp|txt|xml|css|js|woff2?|ttf)$/i;

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  if (
    pathname.startsWith("/_next") ||
    pathname.startsWith("/api") ||
    pathname.startsWith("/healthz") ||
    pathname === "/robots.txt" ||
    pathname === "/sitemap.xml" ||
    pathname === "/manifest.webmanifest" ||
    pathname === "/icon.svg" ||
    pathname === "/apple-icon.png" ||
    pathname === "/opengraph-image" ||
    pathname === "/og" ||
    PUBLIC_FILE.test(pathname)
  ) {
    return NextResponse.next();
  }
  // /en/... stays as-is; everything else is served by the Arabic tree at /[lang]/...
  if (pathname === "/en" || pathname.startsWith("/en/")) return NextResponse.next();
  // /ar/... is already the real tree; rewriting it again would double the prefix.
  if (pathname === "/ar" || pathname.startsWith("/ar/")) return NextResponse.next();
  const url = req.nextUrl.clone();
  url.pathname = `/ar${pathname === "/" ? "" : pathname}`;
  return NextResponse.rewrite(url);
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
