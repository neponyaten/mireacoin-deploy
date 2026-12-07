import { getCurrentUserFromRequest } from "@/lib/api/auth-user";
import { prisma } from "@/lib/prisma";
import { notificationItem } from "@/lib/social/notification";
import { parseUserId } from "@/lib/social/registered-users";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUserFromRequest(request);
    if (!user) {
      return NextResponse.json({ message: "Сессия не найдена" }, { status: 401 });
    }

    const body = await request.json();
    const userId = Number(user.id);
    if (body?.notificationId !== undefined) {
      const id = parseUserId(body.notificationId);
      if (!id) return NextResponse.json({ message: "Некорректное уведомление" }, { status: 400 });
      const where = { id, userId };
      const row = await prisma.$transaction(async (tx) => {
        if (!(await tx.notification.updateMany({ where, data: { isRead: true } })).count) return null;
        return tx.notification.findUnique({ where });
      });
      if (!row) return NextResponse.json({ message: "Уведомление не найдено" }, { status: 404 });
      return NextResponse.json({ item: notificationItem(row) });
    }

    const result = await prisma.notification.updateMany({ where: { userId, isRead: false }, data: { isRead: true } });
    return NextResponse.json({ updated: result.count });
  } catch {
    return NextResponse.json({ message: "Не удалось обновить уведомления" }, { status: 500 });
  }
}
