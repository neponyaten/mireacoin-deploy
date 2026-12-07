import { getCurrentUserFromRequest } from "@/lib/api/auth-user";
import { getMireaConfig } from "@/lib/auth/mirea";
import { isPulseLocalEnabled } from "@/lib/auth/pulse-local-config";
import { isPulseSyncEnabled } from "@/lib/integrations/attendance/sync-service";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  const user = await getCurrentUserFromRequest(request);
  if (!user) return NextResponse.json({ message: "Сессия не найдена" }, { status: 401 });
  if (isPulseLocalEnabled()) {
    return NextResponse.json({ authorizationUrl: "/api/auth/mirea" + (user.mireaConnected ? "?sync=1" : "?link=1") });
  }
  if (!isPulseSyncEnabled() || !getMireaConfig()) {
    return NextResponse.json({ message: "Синхронизация с Pulse пока недоступна" }, { status: 503 });
  }
  return NextResponse.json({ authorizationUrl: "/api/auth/mirea" + (user.mireaConnected ? "" : "?link=1") });
}
