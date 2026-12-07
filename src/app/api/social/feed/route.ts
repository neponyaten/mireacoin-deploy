import { getCurrentUserFromRequest } from "@/lib/api/auth-user";
import { prisma } from "@/lib/prisma";
import { nameSelect, publicName, registeredStudents } from "@/lib/social/registered-users";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  try {
    if (!await getCurrentUserFromRequest(request)) return NextResponse.json({ message: "Сессия не найдена" }, { status: 401 });
    const limitRaw = request.nextUrl.searchParams.get("limit") || "20";
    const parsed = Number(limitRaw);
    const limit = Number.isFinite(parsed) ? Math.min(Math.max(Math.trunc(parsed), 1), 50) : 20;
    const statuses = await prisma.userStatus.findMany({
      where: { user: registeredStudents }, include: { user: { select: nameSelect } },
      orderBy: [{ updatedAt: "desc" }, { id: "desc" }], take: limit,
    });
    const items = statuses.map((entry) => ({
      id: String(entry.id), userId: String(entry.userId), ...publicName(entry.user), text: entry.text,
      createdAt: entry.createdAt.toISOString(), updatedAt: entry.updatedAt.toISOString(),
    }));
    return NextResponse.json({ items }, { status: 200 });
  } catch {
    return NextResponse.json({ message: "Не удалось загрузить ленту" }, { status: 500 });
  }
}
