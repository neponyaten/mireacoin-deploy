import { NextRequest, NextResponse } from "next/server";
import { getAppUser, getCurrentUserFromRequest } from "@/lib/api/auth-user";
import { prisma } from "@/lib/prisma";

export async function POST(request: NextRequest) {
  const user = await getCurrentUserFromRequest(request);
  if (!user) return NextResponse.json({ message: "Сессия не найдена" }, { status: 401 });

  const body = await request.json().catch(() => null);
  const coinId = typeof body?.coinId === "string" ? body.coinId : undefined;
  const vfxId = typeof body?.vfxId === "string" || body?.vfxId === null ? body.vfxId as string | null : undefined;
  if (coinId === undefined && vfxId === undefined) {
    return NextResponse.json({ message: "Выберите монету или эффект" }, { status: 400 });
  }
  if ((coinId !== undefined && !user.ownedCoinIds.includes(coinId)) ||
    (typeof vfxId === "string" && !user.ownedVfxIds.includes(vfxId))) {
    return NextResponse.json({ message: "Предмета нет в вашей коллекции" }, { status: 403 });
  }

  const userId = Number(user.id);
  await prisma.user.update({ where: { id: userId, isBlocked: false }, data: { activeCoinId: coinId, activeVfxId: vfxId } });
  return NextResponse.json({ user: await getAppUser(userId) });
}
