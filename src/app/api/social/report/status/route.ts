import { getCurrentUserFromRequest } from "@/lib/api/auth-user";
import { registerContentReport } from "@/lib/social/content-report";
import { parseUserId } from "@/lib/social/registered-users";
import type { ReportReason } from "@/lib/types/domain";
import { NextRequest, NextResponse } from "next/server";

const REASONS: ReportReason[] = ["spam", "abuse", "inappropriate", "other"];

export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUserFromRequest(request);
    if (!user) {
      return NextResponse.json({ message: "Сессия не найдена" }, { status: 401 });
    }

    const body = await request.json();
    const targetStatusId = parseUserId(body?.targetStatusId);
    const reason = typeof body?.reason === "string" ? body.reason : "";

    if (!targetStatusId) {
      return NextResponse.json({ message: "Не выбран статус" }, { status: 400 });
    }
    if (!REASONS.includes(reason as ReportReason)) {
      return NextResponse.json({ message: "Некорректная причина жалобы" }, { status: 400 });
    }

    const error = await registerContentReport(Number(user.id), "status", targetStatusId, reason);
    if (error) return NextResponse.json({ message: error }, { status: 400 });

    return NextResponse.json({ ok: true }, { status: 200 });
  } catch {
    return NextResponse.json({ message: "Не удалось отправить жалобу" }, { status: 500 });
  }
}
