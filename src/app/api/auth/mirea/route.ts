import { authError, getMireaConfig, startMireaLogin } from "@/lib/auth/mirea";
import { isPulseLocalEnabled, PULSE_LAUNCH_COOKIE, PULSE_LOCAL_HOST, PULSE_LOCAL_ORIGIN } from "@/lib/auth/pulse-local-config";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const config = getMireaConfig();
  if (!config && isPulseLocalEnabled() && request.headers.get("host") === PULSE_LOCAL_HOST) {
    const url = new URL("/auth/pulse", PULSE_LOCAL_ORIGIN);
    url.search = request.nextUrl.search;
    const response = NextResponse.redirect(url, { headers: { "Cache-Control": "no-store" } });
    if (request.headers.get("sec-fetch-site") === "same-origin" && request.headers.get("sec-fetch-user") === "?1") {
      response.cookies.set(PULSE_LAUNCH_COOKIE, "1", { httpOnly: true, sameSite: "strict", path: "/", maxAge: 30 });
    }
    return response;
  }
  if (!config) return authError(request, "unavailable");

  if (request.headers.get("host")?.toLowerCase() !== config.redirectUri.host) {
    const canonical = new URL("/api/auth/mirea", config.redirectUri);
    const next = request.nextUrl.searchParams.get("next");
    if (next) canonical.searchParams.set("next", next);
    return NextResponse.redirect(canonical, { status: 303, headers: { "Cache-Control": "no-store" } });
  }

  try {
    return await startMireaLogin(request, config);
  } catch {
    return authError(request, "unavailable", config);
  }
}
