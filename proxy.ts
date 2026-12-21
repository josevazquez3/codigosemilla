import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { canAccessPath } from "@/lib/panel-nav";
import { decodeSession, SESSION_COOKIE } from "@/lib/session";

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (!pathname.startsWith("/panel")) {
    return NextResponse.next();
  }

  const session = decodeSession(request.cookies.get(SESSION_COOKIE)?.value);
  if (!session) {
    const ingresar = new URL("/ingresar", request.url);
    ingresar.searchParams.set("next", pathname);
    return NextResponse.redirect(ingresar);
  }
  if (pathname === "/panel/permisos-sala-especial" || pathname.startsWith("/panel/permisos-sala-especial/")) {
    return NextResponse.redirect(new URL("/panel/activaciones", request.url));
  }
  if (!canAccessPath(session.role, pathname)) {
    return NextResponse.redirect(new URL("/panel", request.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/panel", "/panel/:path*"],
};
