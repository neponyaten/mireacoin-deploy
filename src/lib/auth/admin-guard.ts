import { getCurrentUserFromRequest } from "@/lib/api/auth-user";
import type { NextRequest } from "next/server";

const elevatedUserTypes = new Set(["moderator", "admin", "superadmin"]);

export async function isAdminRequest(request: NextRequest) {
  const user = await getCurrentUserFromRequest(request);
  return Boolean(user?.userType && elevatedUserTypes.has(user.userType));
}

export async function resolveActorUserId(request: NextRequest) {
  const user = await getCurrentUserFromRequest(request);
  return user ? Number(user.id) : null;
}
