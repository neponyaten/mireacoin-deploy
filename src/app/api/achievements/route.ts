import { getCurrentUserFromRequest } from "@/lib/api/auth-user";
import { mockRepository } from "@/lib/mock/repository";
import { prisma } from "@/lib/prisma";
import type { UserAchievementView } from "@/lib/types/domain";
import { NextRequest, NextResponse } from "next/server";

function normalizeText(value: unknown, maxLength: number) {
  if (typeof value !== "string") {
    return "";
  }
  return value.trim().slice(0, maxLength);
}

export async function GET(request: NextRequest) {
  try {
    const user = await getCurrentUserFromRequest(request);
    if (!user) {
      return NextResponse.json({ message: "Сессия не найдена" }, { status: 401 });
    }

    const catalog = await prisma.achievement.findMany({
      where: { isActive: true }, orderBy: { id: "asc" },
      include: { users: { where: { userId: Number(user.id) }, select: { unlockedAt: true } } },
    });
    const items: UserAchievementView[] = catalog.map(({ id, users, createdAt, rarity, category, ...item }) => ({
      ...item, id: String(id), createdAt: createdAt.toISOString(),
      rarity: rarity === "rare" || rarity === "epic" || rarity === "legendary" ? rarity : "common",
      category: category === "study" || category === "economy" || category === "social" || category === "rare" ? category : "activity",
      unlocked: users.length > 0, unlockedAt: users[0]?.unlockedAt.toISOString(),
    }));
    const unlocked = items.filter((item) => item.unlocked).length;
    const total = items.length;
    return NextResponse.json({ items, progress: { unlocked, total, percent: total ? Math.round(100 * unlocked / total) : 0 } });
  } catch {
    return NextResponse.json({ message: "Не удалось загрузить достижения" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  if (process.env.NODE_ENV === "production") return NextResponse.json({ message: "Добавление доступно в панели управления" }, { status: 403 });
  try {
    const user = await getCurrentUserFromRequest(request);
    if (!user) {
      return NextResponse.json({ message: "Сессия не найдена" }, { status: 401 });
    }

    if (user.role !== "LEADER") {
      return NextResponse.json({ message: "Недостаточно прав" }, { status: 403 });
    }

    const body = await request.json();
    const title = normalizeText(body?.title, 70);
    const description = normalizeText(body?.description, 240);
    const icon = normalizeText(body?.icon, 8);
    const reward = Number(body?.reward);

    if (!title || !description || !Number.isFinite(reward) || reward < 0) {
      return NextResponse.json({ message: "Некорректные параметры достижения" }, { status: 400 });
    }

    const achievement = mockRepository.createAchievement({
      title,
      description,
      reward,
      icon,
      rarity: typeof body?.rarity === "string" ? body.rarity : "common",
      category: typeof body?.category === "string" ? body.category : "activity",
    });

    return NextResponse.json({ achievement }, { status: 201 });
  } catch {
    return NextResponse.json({ message: "Не удалось создать достижение" }, { status: 500 });
  }
}
