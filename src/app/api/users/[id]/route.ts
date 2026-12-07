import { getCurrentUserFromRequest } from "@/lib/api/auth-user";
import { coinCatalog, STARTER_COIN_ID, vfxCatalog } from "@/lib/market/catalog";
import { prisma } from "@/lib/prisma";
import { parseUserId, publicName, registeredStudents } from "@/lib/social/registered-users";
import type { PublicUserProfile } from "@/lib/types/domain";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const viewer = await getCurrentUserFromRequest(request);
  if (!viewer) return NextResponse.json({ message: "Сессия не найдена" }, { status: 401 });

  const id = parseUserId((await params).id);
  const user = id && await prisma.user.findUnique({
    where: { id, isBlocked: false },
    include: {
      publicProfileSettings: true,
      mireaAccount: { select: { userId: true } },
      profileViewsReceived: { orderBy: { viewedAt: "desc" }, take: 5, select: { viewedAt: true } },
      userAchievements: { select: { achievement: { select: { title: true } } } },
      inventoryItems: { select: { itemId: true } },
      _count: { select: { profileViewsReceived: true } },
    },
  });
  if (!user || (!user.mireaAccount && viewer.id !== String(id))) {
    return NextResponse.json({ message: "Пользователь не найден" }, { status: 404 });
  }

  const rank = user.mireaAccount ? 1 + await prisma.user.count({ where: {
    ...registeredStudents,
    OR: [{ coins: { gt: user.coins } }, { coins: user.coins, id: { lt: user.id } }],
  } }) : 0;
  const settings = user.publicProfileSettings;
  const showInventory = settings?.showInventory !== false;
  const owned = new Set([STARTER_COIN_ID, ...user.inventoryItems.map((item) => item.itemId)]);
  const inventory = showInventory ? [
    ...coinCatalog.filter((coin) => owned.has(coin.id)).map(({ id, rarity, name }) => ({ id, rarity, name, category: "COIN" as const })),
    ...vfxCatalog.filter((vfx) => owned.has(vfx.id)).map(({ id, rarity, name }) => ({ id, rarity, name, category: "VFX" as const })),
  ] : undefined;
  const profile: PublicUserProfile = {
    id: String(user.id), ...publicName(user), rank, balance: user.coins,
    profileViews: user._count.profileViewsReceived,
    recentViewTimestamps: user.profileViewsReceived.map((entry) => entry.viewedAt.toISOString()),
    bio: settings?.bio ?? "",
    group: settings?.showGroup === false ? undefined : user.group || undefined,
    activeCoinId: showInventory ? user.activeCoinId : STARTER_COIN_ID,
    activeVfxId: showInventory ? user.activeVfxId ?? "" : "",
    badges: user.userAchievements.map((entry) => entry.achievement.title),
    showcase: inventory?.filter((item) => item.id === user.activeCoinId || item.id === user.activeVfxId) ?? [], inventory,
    contacts: {
      telegramUrl: settings?.showTelegram ? settings.telegramUrl : undefined,
      vkUrl: settings?.showVk ? settings.vkUrl : undefined,
      maxUrl: settings?.showMax ? settings.maxUrl : undefined,
    },
  };
  return NextResponse.json({ profile }, { headers: { "Cache-Control": "no-store" } });
}
