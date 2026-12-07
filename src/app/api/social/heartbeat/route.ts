import { getCurrentUserFromRequest } from "@/lib/api/auth-user";
import { prisma } from "@/lib/prisma";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  const user = await getCurrentUserFromRequest(request);
  if (!user) {
    return NextResponse.json({ message: "Сессия не найдена" }, { status: 401 });
  }

  await prisma.user.updateMany({ where: { id: Number(user.id), isBlocked: false }, data: { lastSeenAt: new Date() } });

  return NextResponse.json({ ok: true }, { status: 200 });
}
