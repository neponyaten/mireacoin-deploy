import { getCurrentUserFromRequest } from "@/lib/api/auth-user";
import { prisma } from "@/lib/prisma";
import { nameSelect, publicName, registeredStudents } from "@/lib/social/registered-users";
import type { ActiveUserItem } from "@/lib/types/domain";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  if (!await getCurrentUserFromRequest(request)) return NextResponse.json({ message: "Сессия не найдена" }, { status: 401 });
  const registered = await prisma.user.findMany({
    where: { ...registeredStudents, lastSeenAt: { not: null } },
    orderBy: [{ lastSeenAt: "desc" }, { id: "asc" }],
    select: { id: true, lastSeenAt: true, ...nameSelect }, take: 12,
  });
  const onlineSince = Date.now() - 10 * 60 * 1000;
  const users: ActiveUserItem[] = registered.flatMap((user) => user.lastSeenAt ? [{
    ...publicName(user), id: String(user.id), lastSeenAt: user.lastSeenAt.toISOString(), isOnline: user.lastSeenAt.getTime() >= onlineSince,
  }] : []);
  return NextResponse.json({ users });
}
