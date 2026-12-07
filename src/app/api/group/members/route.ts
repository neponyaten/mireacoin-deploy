import { getCurrentUserFromRequest } from "@/lib/api/auth-user";
import { prisma } from "@/lib/prisma";
import { registeredStudents } from "@/lib/social/registered-users";
import type { GroupMember } from "@/lib/types/domain";
import { NextRequest, NextResponse } from "next/server";

function normalizeName(name: string) {
  return name.toLocaleLowerCase("ru-RU").normalize("NFC").replace(/\u0301/g, "").replace(/ё/g, "е")
    .replace(/[‐‑–]/g, "-").trim().replace(/\s+/g, " ");
}

export async function GET(request: NextRequest) {
  const user = await getCurrentUserFromRequest(request);
  if (!user) return NextResponse.json({ message: "Сессия не найдена" }, { status: 401 });
  const group = user.mireaConnected ? user.group : "";
  if (!group) return NextResponse.json({ group, members: [], rosterAvailable: false });

  const [roster, classmates] = await Promise.all([
    prisma.pulseGroupRoster.findUnique({ where: { group }, select: { members: true } }),
    prisma.user.findMany({
      where: { ...registeredStudents, group, OR: [{ id: Number(user.id) }, { publicProfileSettings: null }, { publicProfileSettings: { showGroup: true } }] },
      select: { id: true, fullName: true }, orderBy: { fullName: "asc" },
    }),
  ]);
  const names = Array.isArray(roster?.members) ? roster.members.filter((value): value is string => typeof value === "string") : [];
  const byName = new Map<string, string | null>();
  for (const classmate of classmates) {
    const key = normalizeName(classmate.fullName);
    byName.set(key, byName.has(key) ? null : String(classmate.id));
  }
  const occurs = new Map<string, number>();
  for (const name of names) {
    const key = normalizeName(name);
    occurs.set(key, (occurs.get(key) ?? 0) + 1);
  }
  const members: GroupMember[] = names.length > 0 ? names.map((fullName, index) => {
    const key = normalizeName(fullName);
    const userId = occurs.get(key) === 1 ? byName.get(key) ?? null : null;
    return { id: String(index), fullName, userId };
  }) : classmates.map((entry) => ({ id: String(entry.id), fullName: entry.fullName, userId: String(entry.id) }));

  return NextResponse.json({ group, members, rosterAvailable: names.length > 0 }, { headers: { "Cache-Control": "no-store" } });
}
