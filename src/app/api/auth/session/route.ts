import { getCurrentUserFromRequest } from "@/lib/api/auth-user";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const user = await getCurrentUserFromRequest(request);
  return NextResponse.json({ user }, { headers: { "Cache-Control": "no-store" } });
}
