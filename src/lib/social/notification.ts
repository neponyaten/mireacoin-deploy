import type { Notification } from "@prisma/client";
import type { NotificationItem } from "@/lib/types/domain";

export function notificationItem(row: Notification): NotificationItem {
  const type = row.type === "achievement" || row.type === "coins" || row.type === "market" ? row.type : "system";
  return { ...row, id: String(row.id), userId: String(row.userId), type, createdAt: row.createdAt.toISOString() };
}
