import { randomBytes } from "node:crypto";
import { createSession, getCurrentUserFromRequest, hashToken } from "@/lib/api/auth-user";
import { getSessionId, setSessionCookie } from "@/lib/api/session";
import { MireaAccountError, saveMireaAccount } from "@/lib/auth/mirea-account";
import { safeReturnTo } from "@/lib/auth/mirea";
import { PulseLocalError, signInThroughPulse } from "@/lib/auth/pulse-local-browser";
import { isPulseLocalEnabled, PULSE_BROWSER_COOKIE, PULSE_LAUNCH_COOKIE, PULSE_LOCAL_HOST, PULSE_LOCAL_ORIGIN, PULSE_ORIGIN } from "@/lib/auth/pulse-local-config";
import { persistPulseSnapshot } from "@/lib/integrations/attendance/sync-service";
import { NextRequest, NextResponse } from "next/server";

const messages = {
  busy: "Окно Pulse уже открыто. Завершите вход в нём.",
  browser: "Не удалось открыть Chrome. Закройте отдельное окно Pulse, если оно уже открыто, и повторите попытку.",
  portal: "Вход в Pulse не завершён. Проверьте доступность портала и попробуйте снова.",
  profile: "Не удалось прочитать имя и почту в профиле Pulse.",
  "account-mismatch": "В Pulse открыт другой аккаунт. Выйдите из MireaCoin и войдите снова с нужной почтой.",
  blocked: "Доступ к аккаунту MireaCoin приостановлен.",
  collision: "Войдите с паролем MireaCoin и подключите Pulse из кабинета.",
  link: "Для подключения Pulse войдите в MireaCoin с той же почтой.",
};

export async function POST(request: NextRequest) {
  if (!isPulseLocalEnabled()) return new NextResponse(null, { status: 404 });
  if (request.headers.get("origin") !== PULSE_LOCAL_ORIGIN || request.headers.get("host") !== PULSE_LOCAL_HOST) {
    return new NextResponse(null, { status: 403 });
  }

  try {
    const body = await request.json();
    const returnTo = safeReturnTo(typeof body?.next === "string" ? body.next : null);
    const previous = getSessionId(request);
    const previousHash = previous ? hashToken(previous) : null;
    const current = body?.link === true || body?.sync === true;
    const user = current ? await getCurrentUserFromRequest(request) : null;
    if (current && !user) throw new MireaAccountError("link");
    const storedBrowser = request.cookies.get(PULSE_BROWSER_COOKIE)?.value;
    const browserId = body?.switchAccount !== true && storedBrowser && /^[A-Za-z0-9_-]{43}$/u.test(storedBrowser)
      ? storedBrowser : randomBytes(32).toString("base64url");

    const { profile, snapshot, startedAt, failed } = await signInThroughPulse(browserId, user?.email);
    const subject = profile.email;
    const userId = await saveMireaAccount(PULSE_ORIGIN, subject, profile, user ? Number(user.id) : null, previousHash);
    const imported = (!failed || Boolean(snapshot.group) || snapshot.points.length > 0) &&
      await persistPulseSnapshot(userId, subject, startedAt, snapshot).then(() => true, () => false);
    const token = await createSession(userId, previousHash);
    const target = new URL(returnTo, PULSE_LOCAL_ORIGIN);
    if (failed || !imported) target.searchParams.set("pulse", "unavailable");
    const response = NextResponse.json({ returnTo: target.pathname + target.search }, { headers: { "Cache-Control": "no-store" } });
    setSessionCookie(response, token);
    response.cookies.set(PULSE_BROWSER_COOKIE, browserId, { httpOnly: true, sameSite: "strict", path: "/", maxAge: 60 * 60 * 24 * 30 });
    response.cookies.delete(PULSE_LAUNCH_COOKIE);
    return response;
  } catch (error) {
    const code = error instanceof PulseLocalError || error instanceof MireaAccountError ? error.code : "portal";
    const response = NextResponse.json({ message: messages[code] }, { status: code === "busy" ? 409 : 400 });
    response.cookies.delete(PULSE_LAUNCH_COOKIE);
    return response;
  }
}
