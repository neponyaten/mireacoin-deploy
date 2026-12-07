import { getCurrentUserFromRequest } from "@/lib/api/auth-user";
import { prisma } from "@/lib/prisma";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUserFromRequest(request);
    if (!user) {
      return NextResponse.json({ message: "Сессия не найдена" }, { status: 401 });
    }

    const body = await request.json();
    const text = typeof body?.text === "string" ? body.text.trim().replace(/\s+/g, " ").slice(0, 200) : "";
    if (!text) return NextResponse.json({ message: "Статус не должен быть пустым" }, { status: 400 });

    const userId = Number(user.id);
    const result = await prisma.$transaction(async (tx) => {
      const now = new Date();
      const previous = await tx.userStatus.findFirst({ where: { userId }, orderBy: { updatedAt: "desc" } });
      if (previous) {
        const remaining = previous.updatedAt.getTime() + 60 * 60 * 1000 - now.getTime();
        if (remaining > 0) return { remaining } as const;
      }
      const status = previous ? await tx.userStatus.update({ where: { id: previous.id }, data: { text } }) :
        await tx.userStatus.create({ data: { userId, text } });
      return { status } as const;
    });

    if (result.remaining !== undefined) return NextResponse.json({
      message: "Статус можно обновлять не чаще одного раза в час", cooldownRemainingMs: result.remaining,
    }, { status: 400 });
    const status = result.status;
    return NextResponse.json({ item: {
      id: String(status.id), userId: user.id, displayName: user.displayName, firstName: user.firstName, lastName: user.lastName,
      text: status.text, createdAt: status.createdAt.toISOString(), updatedAt: status.updatedAt.toISOString(),
    } });
  } catch {
    return NextResponse.json({ message: "Ошибка обновления статуса" }, { status: 500 });
  }
}
