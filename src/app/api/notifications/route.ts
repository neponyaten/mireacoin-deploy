import { getCurrentUserFromRequest } from "@/lib/api/auth-user";
import { prisma } from "@/lib/prisma";
import { notificationItem } from "@/lib/social/notification";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  try {
    const user = await getCurrentUserFromRequest(request);
    if (!user) {
      return NextResponse.json({ message: "Сессия не найдена" }, { status: 401 });
    }

    const limitRaw = request.nextUrl.searchParams.get("limit") || "30";
    const parsed = Number(limitRaw);
    const limit = Number.isFinite(parsed) ? Math.min(Math.max(Math.trunc(parsed), 1), 100) : 30;

    const userId = Number(user.id);
    const [rows, unreadCount] = await Promise.all([
      prisma.notification.findMany({ where: { userId }, take: limit, orderBy: [{ createdAt: "desc" }, { id: "desc" }] }),
      prisma.notification.count({ where: { userId, isRead: false } }),
    ]);
    return NextResponse.json({ items: rows.map(notificationItem), unreadCount }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return NextResponse.json({ message: "Не удалось загрузить уведомления" }, { status: 500 });
  }
}
