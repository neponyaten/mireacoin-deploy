import { clearSessionCookie, getSessionId } from "@/lib/api/session";
import { destroySession } from "@/lib/api/auth-user";
import { PULSE_BROWSER_COOKIE, PULSE_LAUNCH_COOKIE } from "@/lib/auth/pulse-local-config";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  const sessionId = getSessionId(request);
  if (sessionId) {
    await destroySession(sessionId);
  }

  const response = NextResponse.json({ ok: true }, { status: 200 });
  clearSessionCookie(response);
  response.cookies.delete(PULSE_BROWSER_COOKIE);
  response.cookies.delete(PULSE_LAUNCH_COOKIE);
  return response;
}
