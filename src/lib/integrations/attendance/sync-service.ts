import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";

const statuses = ["PRESENT", "LATE", "ABSENT", "EXCUSED"] as const;
type AttendanceStatus = (typeof statuses)[number];

export type PulseSnapshot = {
  group?: string;
  studentId?: string;
  members?: string[];
  points: { externalId: string; title: string; points: number }[];
  attendance: { externalId: string; lessonDate: Date; subject: string; status: AttendanceStatus }[];
};

function object(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error("Invalid Pulse data");
  return value as Record<string, unknown>;
}

function requiredText(value: unknown, maxLength: number) {
  if (typeof value !== "string" || !value.trim() || value.length > maxLength) throw new Error("Invalid Pulse text");
  return value.trim();
}

function wholeNumber(value: unknown) {
  if (typeof value !== "number" || !Number.isInteger(value) || value < 0 || value > 100_000) {
    throw new Error("Invalid Pulse amount");
  }
  return value;
}

function score(value: unknown) {
  if (typeof value !== "number" || !Number.isFinite(value) || value < 0 || value > 100_000) {
    throw new Error("Invalid Pulse score");
  }
  return value;
}

function records<T extends { externalId: string }>(value: unknown, parse: (item: Record<string, unknown>) => T) {
  if (!Array.isArray(value) || value.length > 10_000) throw new Error("Invalid Pulse records");
  const parsed = value.map((item) => parse(object(item)));
  if (new Set(parsed.map((item) => item.externalId)).size !== parsed.length) throw new Error("Duplicate Pulse IDs");
  return parsed;
}

export function isPulseSyncEnabled() {
  return process.env.ATTENDANCE_SYNC_ENABLED === "true";
}

export async function syncPulse(userId: number, subject: string, accessToken: string) {
  const url = new URL(process.env.MIREA_PULSE_SYNC_URL ?? "");
  if (url.protocol !== "https:" || url.username || url.password) throw new Error("Invalid Pulse URL");
  const startedAt = new Date();
  const response = await fetch(url, {
    headers: { Accept: "application/json", Authorization: `Bearer ${accessToken}` },
    cache: "no-store",
    redirect: "error",
    signal: AbortSignal.timeout(8_000),
  });
  if (!response.ok) throw new Error("Pulse returned an error");
  const payload = object(await response.json());
  if (payload.sub !== subject) throw new Error("Pulse subject mismatch");

  const group = payload.group == null ? undefined : requiredText(payload.group, 100);
  const studentId = payload.studentId == null ? undefined : requiredText(payload.studentId, 100);
  const rawMembers = payload.members;
  if (rawMembers !== undefined && (!group || !Array.isArray(rawMembers) || rawMembers.length > 300)) {
    throw new Error("Invalid Pulse group roster");
  }
  const members = Array.isArray(rawMembers) ? rawMembers.map((name) => requiredText(name, 200)) : undefined;
  const points = records(payload.points, (record) => ({
    externalId: requiredText(record.id, 200),
    title: requiredText(record.title, 300),
    points: score(record.points),
  }));
  const attendance = records(payload.attendance, (record) => {
    const status = record.status as AttendanceStatus;
    if (!statuses.includes(status)) throw new Error("Invalid attendance status");
    const lessonDate = new Date(requiredText(record.lessonDate, 40));
    if (!Number.isFinite(lessonDate.getTime())) throw new Error("Invalid attendance date");
    return { externalId: requiredText(record.id, 200), lessonDate, subject: requiredText(record.subject, 300), status };
  });

  await persistPulseSnapshot(userId, subject, startedAt, { group, studentId, members, points, attendance });
}

export async function persistPulseSnapshot(userId: number, subject: string, startedAt: Date, snapshot: PulseSnapshot) {
  const { group, studentId, points, attendance, members } = snapshot;
  const pointRate = wholeNumber(Number(process.env.MIREA_COINS_PER_POINT ?? 1));
  const attendanceRate = wholeNumber(Number(process.env.MIREA_COINS_PER_ATTENDANCE ?? 1));

  await prisma.$transaction(async (tx) => {
    const updated = await tx.mireaAccount.updateMany({
      where: { userId, subject, OR: [{ lastSyncedAt: null }, { lastSyncedAt: { lt: startedAt } }] },
      data: { studentId, lastSyncedAt: startedAt },
    });
    if (updated.count === 0) return;

    const pointRows = await tx.pulsePoints.findMany({ where: { userId } });
    const attendanceRows = await tx.pulseAttendance.findMany({ where: { userId } });
    const pointsById = new Map(pointRows.map((record) => [record.externalId, record]));
    const attendanceById = new Map(attendanceRows.map((record) => [record.externalId, record]));
    const newPoints: Prisma.PulsePointsCreateManyInput[] = [];
    const newAttendance: Prisma.PulseAttendanceCreateManyInput[] = [];
    const changes: Prisma.PulseCoinEntryCreateManyInput[] = [];
    for (const record of points) {
      const key = { userId, externalId: record.externalId };
      const previous = pointsById.get(record.externalId);
      const creditedCoins = Math.round(score(record.points) * pointRate);
      if (creditedCoins > 2_147_483_647) throw new Error("Pulse reward exceeds balance limit");
      const data = { ...record, creditedCoins };
      if (!previous) {
        newPoints.push({ userId, ...data });
      } else if (previous.points !== data.points || previous.title !== data.title || previous.creditedCoins !== creditedCoins) {
        await tx.pulsePoints.update({ where: { userId_externalId: key }, data });
      }
      const amount = creditedCoins - (previous?.creditedCoins ?? 0);
      if (amount !== 0) changes.push({ ...key, source: "POINTS", title: record.title, amount });
    }
    for (const record of attendance) {
      const key = { userId, externalId: record.externalId };
      const previous = attendanceById.get(record.externalId);
      const creditedCoins = record.status === "PRESENT" || record.status === "LATE" ? attendanceRate : 0;
      const data = { ...record, creditedCoins };
      if (!previous) {
        newAttendance.push({ userId, ...data });
      } else if (previous.status !== data.status || previous.subject !== data.subject ||
          previous.lessonDate.getTime() !== data.lessonDate.getTime() || previous.creditedCoins !== creditedCoins) {
        await tx.pulseAttendance.update({ where: { userId_externalId: key }, data });
      }
      const amount = creditedCoins - (previous?.creditedCoins ?? 0);
      if (amount !== 0) changes.push({ ...key, source: "ATTENDANCE", title: record.subject, amount });
    }

    const total = changes.reduce((sum, entry) => sum + entry.amount, 0);
    const user = await tx.user.findUniqueOrThrow({ where: { id: userId, isBlocked: false }, select: { coins: true } });
    if (Math.abs(total) > 2_147_483_647 || Math.abs(user.coins + total) > 2_147_483_647) {
      throw new Error("Pulse reward exceeds balance limit");
    }
    await tx.user.update({ where: { id: userId }, data: { group, coins: { increment: total } } });
    if (newPoints.length) await tx.pulsePoints.createMany({ data: newPoints });
    if (newAttendance.length) await tx.pulseAttendance.createMany({ data: newAttendance });
    if (changes.length) await tx.pulseCoinEntry.createMany({ data: changes });
    if (group && members?.length) {
      const roster = await tx.pulseGroupRoster.findUnique({ where: { group }, select: { observedAt: true } });
      if (!roster || roster.observedAt < startedAt) {
        const snapshot = { members, observedAt: startedAt };
        await tx.pulseGroupRoster.upsert({ where: { group }, create: { group, ...snapshot }, update: snapshot });
      }
    }
  }, { timeout: 15_000 });
}
