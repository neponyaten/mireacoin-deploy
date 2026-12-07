import type { Prisma } from "@prisma/client";
import { STARTER_COIN_ID } from "@/lib/market/catalog";
import { prisma } from "@/lib/prisma";

export const registeredStudents = {
  isBlocked: false,
  mireaAccount: { isNot: null },
} satisfies Prisma.UserWhereInput;

export const nameSelect = { displayName: true, fullName: true, firstName: true, lastName: true } as const;

export function publicName(user: { displayName: string; fullName: string; firstName: string | null; lastName: string | null }) {
  return { displayName: user.displayName || user.fullName, firstName: user.firstName ?? undefined, lastName: user.lastName ?? undefined };
}

export async function rankedStudents(limit: number) {
  const users = await prisma.user.findMany({
    where: registeredStudents,
    orderBy: [{ coins: "desc" }, { id: "asc" }],
    select: {
      id: true, coins: true, group: true, activeCoinId: true, ...nameSelect,
      publicProfileSettings: { select: { showGroup: true, showInventory: true } },
    },
    take: limit,
  });
  return users.map((user, index) => ({
    id: String(user.id),
    ...publicName(user),
    fullName: user.fullName,
    group: user.publicProfileSettings?.showGroup === false ? "" : user.group,
    balance: user.coins,
    activeCoinId: user.publicProfileSettings?.showInventory === false ? STARTER_COIN_ID : user.activeCoinId,
    rank: index + 1,
  }));
}

export function parseUserId(value: unknown) {
  if (typeof value !== "string" || !/^[1-9]\d{0,9}$/u.test(value)) return null;
  const id = Number(value);
  return id <= 2_147_483_647 ? id : null;
}
