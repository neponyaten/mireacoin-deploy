import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";

export class MireaAccountError extends Error {
  constructor(public readonly code: "collision" | "blocked" | "profile" | "link") {
    super(code);
  }
}

export async function saveMireaAccount(issuer: string, subject: string, profile: {
  email?: string; firstName?: string; lastName?: string; fullName?: string; group?: string; studentId?: string;
}, linkUserId: number | null, previousSessionHash: string | null) {
  const { email, studentId, ...details } = profile;
  try {
    return await prisma.$transaction(async (tx) => {
      const account = await tx.mireaAccount.findUnique({ where: { issuer_subject: { issuer, subject } }, include: { user: true } });
      if (account) {
        if (account.user.isBlocked) throw new MireaAccountError("blocked");
        if (linkUserId !== null && linkUserId !== account.userId) throw new MireaAccountError("collision");
        await tx.user.update({ where: { id: account.userId, isBlocked: false }, data: details });
        if (studentId) await tx.mireaAccount.update({ where: { userId: account.userId }, data: { studentId } });
        return account.userId;
      }

      if (!email) throw new MireaAccountError("profile");
      if (linkUserId !== null) {
        const session = previousSessionHash && await tx.appSession.findUnique({
          where: { tokenHash: previousSessionHash, expiresAt: { gt: new Date() }, userId: linkUserId, user: { isBlocked: false } },
          include: { user: { include: { mireaAccount: true } } },
        });
        if (!session || session.user.email.toLowerCase() !== email) throw new MireaAccountError("link");
        if (session.user.mireaAccount) throw new MireaAccountError("collision");
        await tx.user.update({ where: { id: linkUserId }, data: {
          ...details, mireaAccount: { create: { issuer, subject, studentId } },
        } });
        return linkUserId;
      }

      if (!details.fullName) throw new MireaAccountError("profile");
      const user = await tx.user.create({ data: {
        ...details, fullName: details.fullName, group: details.group ?? "", email,
        displayName: details.firstName ?? details.fullName,
        mireaAccount: { create: { issuer, subject, studentId } },
      } });
      return user.id;
    });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      throw new MireaAccountError("collision");
    }
    throw error;
  }
}
