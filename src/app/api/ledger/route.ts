import { getCurrentUserFromRequest } from "@/lib/api/auth-user";
import { prisma } from "@/lib/prisma";
import { toLedgerItem } from "@/lib/market/ledger";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const user = await getCurrentUserFromRequest(request);
  if (!user) return NextResponse.json({ items: [] });

  const entries = await prisma.pulseCoinEntry.findMany({
    where: { userId: Number(user.id) }, orderBy: [{ createdAt: "desc" }, { id: "desc" }],
  });
  const items = entries.map(toLedgerItem);
  return NextResponse.json({ items }, { headers: { "Cache-Control": "no-store" } });
}
