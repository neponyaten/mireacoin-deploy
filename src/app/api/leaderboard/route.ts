import { getCurrentUserFromRequest } from "@/lib/api/auth-user";
import { prisma } from "@/lib/prisma";
import { rankedStudents, registeredStudents } from "@/lib/social/registered-users";
import type { LeaderboardGroup, LeaderboardStudent } from "@/lib/types/domain";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  if (!await getCurrentUserFromRequest(request)) return NextResponse.json({ message: "Сессия не найдена" }, { status: 401 });
  const [ranking, groupTotals] = await Promise.all([
    rankedStudents(100),
    prisma.user.groupBy({
      by: ["group"],
      where: {
        ...registeredStudents, group: { not: "" },
        OR: [{ publicProfileSettings: null }, { publicProfileSettings: { showGroup: true } }],
      },
      _sum: { coins: true },
      orderBy: [{ _sum: { coins: "desc" } }, { group: "asc" }],
      take: 100,
    }),
  ]);
  const students: LeaderboardStudent[] = ranking.map((user) => ({ ...user, avatarUrl: "" }));
  const groups: LeaderboardGroup[] = groupTotals.map((entry, index) => ({
    rank: index + 1, group: entry.group, totalBalance: entry._sum.coins ?? 0,
  }));
  return NextResponse.json({ students, groups }, { headers: { "Cache-Control": "no-store" } });
}
