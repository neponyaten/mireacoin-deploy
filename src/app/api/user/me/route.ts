import { getAppUser, getCurrentUserFromRequest } from "@/lib/api/auth-user";
import { prisma } from "@/lib/prisma";
import type { ProfileSettingsInput } from "@/lib/types/domain";
import { NextRequest, NextResponse } from "next/server";

function normalizeText(value: unknown, maxLength: number) {
  if (typeof value !== "string") {
    return "";
  }
  return value.trim().slice(0, maxLength);
}

function normalizeBool(value: unknown, fallback: boolean) {
  if (typeof value === "boolean") {
    return value;
  }
  return fallback;
}

function normalizeUrl(value: unknown) {
  const raw = normalizeText(value, 240);
  if (!raw) {
    return "";
  }

  try {
    const parsed = new URL(raw);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
      return "";
    }
    return parsed.toString();
  } catch {
    return "";
  }
}

export async function GET(request: NextRequest) {
  const user = await getCurrentUserFromRequest(request);
  return NextResponse.json({ user }, { headers: { "Cache-Control": "no-store" } });
}

export async function PATCH(request: NextRequest) {
  try {
    const user = await getCurrentUserFromRequest(request);
    if (!user) {
      return NextResponse.json({ message: "Сессия истекла" }, { status: 401 });
    }

    const body = await request.json();

    const settings: ProfileSettingsInput = {
      bio: normalizeText(body?.bio, 280),
      showInventory: normalizeBool(body?.showInventory, !user.hideInventory),
      showGroup: normalizeBool(body?.showGroup, true),
      showTelegram: normalizeBool(body?.showTelegram, false),
      showVk: normalizeBool(body?.showVk, false),
      showMax: normalizeBool(body?.showMax, false),
      telegramUrl: normalizeUrl(body?.telegramUrl),
      vkUrl: normalizeUrl(body?.vkUrl),
      maxUrl: normalizeUrl(body?.maxUrl),
    };

    if (!settings.telegramUrl) {
      settings.showTelegram = false;
    }
    if (!settings.vkUrl) {
      settings.showVk = false;
    }
    if (!settings.maxUrl) {
      settings.showMax = false;
    }

    const userId = Number(user.id);
    const values = typeof body?.hideInventory === "boolean" ? { showInventory: !body.hideInventory } : settings;
    await prisma.publicProfileSettings.upsert({
      where: { userId }, create: { userId, ...values }, update: values,
    });
    return NextResponse.json({ user: await getAppUser(userId) });
  } catch {
    return NextResponse.json({ message: "Не удалось обновить профиль" }, { status: 500 });
  }
}
