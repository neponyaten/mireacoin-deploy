import { getCurrentUserFromRequest } from "@/lib/api/auth-user";
import { prisma } from "@/lib/prisma";
import { parseUserId, registeredStudents } from "@/lib/social/registered-users";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const viewer = await getCurrentUserFromRequest(request);
  if (!viewer) return NextResponse.json({ message: "Сессия не найдена" }, { status: 401 });

  const id = parseUserId((await params).id);
  const target = id && await prisma.user.findUnique({ where: { id, ...registeredStudents }, select: { id: true } });
  if (!target) return NextResponse.json({ message: "Профиль не найден" }, { status: 404 });

  const viewerUserId = Number(viewer.id);
  const now = new Date();
  const since = new Date(now.getTime() - 24 * 60 * 60 * 1000);
  const result = await prisma.$transaction(async (tx) => {
    const profileOwnerId = target.id;
    const dedupe = await tx.profileView.findFirst({
      where: { profileOwnerId, viewerUserId, viewedAt: { gte: since } }, select: { id: true },
    });
    const counted = profileOwnerId !== viewerUserId && !dedupe;
    if (counted) await tx.profileView.create({ data: { profileOwnerId, viewerUserId, viewedAt: now } });
    return { counted, totalViews: await tx.profileView.count({ where: { profileOwnerId } }) };
  });
  return NextResponse.json(result);
}
