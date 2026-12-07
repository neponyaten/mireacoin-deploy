import { prisma } from "@/lib/prisma";
import { registeredStudents } from "./registered-users";

export async function registerContentReport(reporterUserId: number, targetType: "profile" | "status", id: number, reason: string) {
  return prisma.$transaction(async (tx) => {
    const target = targetType === "profile"
      ? await tx.user.findUnique({ where: { id, ...registeredStudents }, select: { id: true } }).then((user) => user?.id)
      : await tx.userStatus.findUnique({ where: { id, user: registeredStudents }, select: { userId: true } }).then((entry) => entry?.userId);
    if (!target) return "Объект жалобы не найден";
    if (target === reporterUserId) return "Нельзя отправить жалобу на себя";
    const targetStatusId = targetType === "status" ? id : null;
    const data = { reporterUserId, targetType, targetUserId: target, targetStatusId };
    const duplicate = await tx.contentReport.findFirst({
      where: { ...data, createdAt: { gte: new Date(Date.now() - 12 * 60 * 60 * 1000) } }, select: { id: true },
    });
    if (duplicate) return "Вы уже отправляли жалобу на этот объект";
    await tx.contentReport.create({ data: { ...data, reason } });
    return null;
  });
}
