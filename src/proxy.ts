import { isAdminRequest } from "@/lib/auth/admin-guard";
import { getSessionId } from "@/lib/api/session";
import { NextRequest, NextResponse } from "next/server";

export async function proxy(request: NextRequest) {
  if (!getSessionId(request)) {
    const login = new URL("/auth", request.url);
    login.searchParams.set("next", request.nextUrl.pathname + request.nextUrl.search);
    return NextResponse.redirect(login);
  }
  if (!await isAdminRequest(request)) return NextResponse.redirect(new URL("/app", request.url));
  return NextResponse.next();
}

export const config = { matcher: ["/admin/:path*"] };
