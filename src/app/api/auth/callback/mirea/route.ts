import { createSession } from "@/lib/api/auth-user";
import { setSessionCookie } from "@/lib/api/session";
import { authError, clearAttemptCookie, finishMireaLogin, getMireaConfig } from "@/lib/auth/mirea";
import { MireaAccountError } from "@/lib/auth/mirea-account";
import { isPulseSyncEnabled, syncPulse } from "@/lib/integrations/attendance/sync-service";
import { NextRequest, NextResponse } from "next/server";

async function callback(request: NextRequest) {
  const config = getMireaConfig();
  if (!config) return authError(request, "unavailable");
  if (request.headers.get("host")?.toLowerCase() !== config.redirectUri.host) return authError(request, "expired", config);

  try {
    const result = await finishMireaLogin(request, config);
    if (!result) return authError(request, "expired", config);

    const target = new URL(result.attempt.returnTo, config.redirectUri);
    if (isPulseSyncEnabled()) {
      try {
        await syncPulse(result.userId, result.subject, result.accessToken);
      } catch {
        target.searchParams.set("pulse", "unavailable");
      }
    }

    const token = await createSession(result.userId, result.attempt.previousSessionHash);
    const response = NextResponse.redirect(target, 303);
    setSessionCookie(response, token, config.redirectUri.protocol === "https:");
    return clearAttemptCookie(response, config);
  } catch (error) {
    const code = error instanceof MireaAccountError ? error.code : "failed";
    return clearAttemptCookie(authError(request, code, config), config);
  }
}

export const GET = callback;
export const POST = callback;
