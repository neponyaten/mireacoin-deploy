import { getCurrentUserFromRequest } from "@/lib/api/auth-user";
import { rankedStudents } from "@/lib/social/registered-users";
import type { TopUser } from "@/lib/types/domain";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  if (!await getCurrentUserFromRequest(request)) return NextResponse.json({ message: "Сессия не найдена" }, { status: 401 });
  const users: TopUser[] = (await rankedStudents(10)).map(({ id, displayName, firstName, lastName, rank, balance }) => ({
    id, displayName, firstName, lastName, rank, balance, activeVfxId: "",
  }));
  return NextResponse.json({ users });
}
