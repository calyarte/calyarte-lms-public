import { NextRequest, NextResponse } from "next/server";
import { ADMIN_COOKIE } from "@/lib/constants";

export function middleware(request: NextRequest) {
  const adminToken = request.cookies.get(ADMIN_COOKIE)?.value;

  if (!adminToken) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*"],
};
