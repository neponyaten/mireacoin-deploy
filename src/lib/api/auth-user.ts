import { createHash, randomBytes } from "node:crypto";
import type { Prisma } from "@prisma/client";
import type { NextRequest } from "next/server";
import { getSessionId } from "@/lib/api/session";
import { AUTH_SESSION_TTL_MS } from "@/lib/constants/auth";
import { STARTER_COIN_ID } from "@/lib/market/catalog";
import { prisma } from "@/lib/prisma";
import type { AppUser } from "@/lib/types/domain";

const userDetails = {
  publicProfileSettings: true,
  mireaAccount: { select: { studentId: true, lastSyncedAt: true } },
  attendanceRecords: { orderBy: { lessonDate: "desc" }, take: 1, select: { status: true } },
  inventoryItems: { select: { itemId: true, category: true } },
} satisfies Prisma.UserInclude;

type SessionUser = Prisma.UserGetPayload<{ include: typeof userDetails }>;

export function toAppUser(user: SessionUser): AppUser {
  const settings = user.publicProfileSettings;
  const attendance = user.attendanceRecords[0]?.status;
  const userType = user.userType;
  const id = String(user.id);
  return {
    id,
    studentId: user.mireaAccount?.studentId ?? "",
    email: user.email,
    displayName: user.displayName,
    firstName: user.firstName ?? undefined,
    lastName: user.lastName ?? undefined,
    fullName: user.fullName,
    group: user.group,
    role: user.role === "LEADER" ? "LEADER" : "STUDENT",
    userType: userType === "admin" || userType === "superadmin" || userType === "moderator" ? userType : "user",
    balance: user.coins,
    coins: user.coins,
    attendanceStatus: attendance === "PRESENT" ? "ACTIVE" :
      attendance === "LATE" || attendance === "ABSENT" || attendance === "EXCUSED" ? attendance : "UNKNOWN",
    avatarUrl: "",
    hideInventory: !(settings?.showInventory ?? true),
    showInventory: settings?.showInventory ?? true,
    showGroup: settings?.showGroup ?? true,
    showTelegram: settings?.showTelegram ?? false,
    showVk: settings?.showVk ?? false,
    showMax: settings?.showMax ?? false,
    bio: settings?.bio ?? "",
    telegramUrl: settings?.telegramUrl ?? "",
    vkUrl: settings?.vkUrl ?? "",
    maxUrl: settings?.maxUrl ?? "",
    referralCode: `MIREA-${id}`,
    ownedCoinIds: [STARTER_COIN_ID, ...user.inventoryItems.filter((item) => item.category === "COIN").map((item) => item.itemId)],
    ownedVfxIds: user.inventoryItems.filter((item) => item.category === "VFX").map((item) => item.itemId),
    activeCoinId: user.activeCoinId,
    activeVfxId: user.activeVfxId ?? "",
    activeVfxBySlot: { NICKNAME: "", COIN: user.activeVfxId ?? "", LEADERBOARD: "" },
    providerMode: "LKS",
    mireaConnected: Boolean(user.mireaAccount),
    pulseSyncedAt: user.mireaAccount?.lastSyncedAt?.toISOString(),
    lastSeenAt: (user.lastSeenAt ?? user.createdAt).toISOString(),
  };
}

export function hashToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

export async function createSession(userId: number, previousSessionHash?: string | null) {
  const token = randomBytes(32).toString("base64url");
  const now = new Date();
  await prisma.$transaction(async (tx) => {
    await tx.user.update({ where: { id: userId, isBlocked: false }, data: { lastSeenAt: now } });
    await tx.appSession.deleteMany({
      where: { OR: [{ expiresAt: { lte: now } }, ...(previousSessionHash ? [{ tokenHash: previousSessionHash }] : [])] },
    });
    await tx.appSession.create({
      data: { userId, tokenHash: hashToken(token), expiresAt: new Date(now.getTime() + AUTH_SESSION_TTL_MS) },
    });
  });
  return token;
}

export async function destroySession(token: string) {
  await prisma.appSession.deleteMany({ where: { tokenHash: hashToken(token) } });
}

export async function getCurrentUserFromRequest(request: NextRequest) {
  const token = getSessionId(request);
  if (!token || !/^[A-Za-z0-9_-]{43}$/.test(token)) return null;

  const session = await prisma.appSession.findUnique({
    where: { tokenHash: hashToken(token), expiresAt: { gt: new Date() }, user: { isBlocked: false } },
    include: { user: { include: userDetails } },
  });
  return session ? toAppUser(session.user) : null;
}

export async function getAppUser(userId: number) {
  const user = await prisma.user.findUniqueOrThrow({ where: { id: userId }, include: userDetails });
  return toAppUser(user);
}
