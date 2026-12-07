import type { PulseCoinEntry } from "@prisma/client";
import type { LedgerItem } from "@/lib/types/domain";

export function toLedgerItem(entry: PulseCoinEntry): LedgerItem {
  const type = entry.source === "POINTS" || entry.source === "PURCHASE" ? entry.source : "ATTENDANCE";
  return { id: String(entry.id), type, title: entry.title, amount: entry.amount, createdAt: entry.createdAt.toISOString() };
}
