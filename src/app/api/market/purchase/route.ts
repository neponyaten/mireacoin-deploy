import { Prisma } from "@prisma/client";
import { NextRequest, NextResponse } from "next/server";
import { getAppUser, getCurrentUserFromRequest } from "@/lib/api/auth-user";
import { coinCatalog, marketCatalog, vfxCatalog } from "@/lib/market/catalog";
import { prisma } from "@/lib/prisma";
import { toLedgerItem } from "@/lib/market/ledger";

export async function POST(request: NextRequest) {
  const user = await getCurrentUserFromRequest(request);
  if (!user) return NextResponse.json({ message: "Сессия не найдена" }, { status: 401 });

  const body = await request.json().catch(() => null);
  const item = marketCatalog.find((entry) => entry.id === body?.marketItemId);
  if (!item) return NextResponse.json({ message: "Предмет не найден" }, { status: 404 });

  const ownedIds = item.category === "COIN" ? user.ownedCoinIds : user.ownedVfxIds;
  if (ownedIds.includes(item.itemId)) {
    return NextResponse.json({ message: "Предмет уже в коллекции" }, { status: 409 });
  }

  const catalog = item.category === "COIN" ? coinCatalog : vfxCatalog;
  const product = catalog.find((entry) => entry.id === item.itemId);
  if (!product) return NextResponse.json({ message: "Предмет не найден" }, { status: 404 });
  const userId = Number(user.id);

  try {
    const entry = await prisma.$transaction(async (tx) => {
      const debit = await tx.user.updateMany({
        where: { id: userId, isBlocked: false, coins: { gte: item.price } },
        data: { coins: { decrement: item.price } },
      });
      if (debit.count === 0) return null;

      await tx.userInventoryItem.create({ data: { userId, itemId: item.itemId, category: item.category } });
      return tx.pulseCoinEntry.create({
        data: { userId, source: "PURCHASE", externalId: item.id, title: `Покупка · ${product.name}`, amount: -item.price },
      });
    });
    if (!entry) return NextResponse.json({ message: "Недостаточно MC" }, { status: 409 });

    return NextResponse.json({ user: await getAppUser(userId), ledgerItem: toLedgerItem(entry) });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return NextResponse.json({ message: "Предмет уже в коллекции" }, { status: 409 });
    }
    return NextResponse.json({ message: "Покупка не выполнена. Обновите страницу и проверьте коллекцию." }, { status: 500 });
  }
}
