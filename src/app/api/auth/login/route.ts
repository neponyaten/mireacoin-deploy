import { compare } from "bcryptjs";
import { createSession, getAppUser, hashToken } from "@/lib/api/auth-user";
import { getSessionId, setSessionCookie } from "@/lib/api/session";
import { prisma } from "@/lib/prisma";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const email = String(body?.login ?? body?.email ?? "").trim().toLowerCase();
    const password = typeof body?.password === "string" ? body.password.trim() : "";
    if (!email || !password) return NextResponse.json({ message: "Укажите email и пароль" }, { status: 400 });

    const account = await prisma.user.findUnique({ where: { email } });
    if (!account?.passwordHash || account.isBlocked || !(await compare(password, account.passwordHash))) {
      return NextResponse.json({ message: "Неверные данные входа" }, { status: 401 });
    }

    const previous = getSessionId(request);
    const token = await createSession(account.id, previous ? hashToken(previous) : null);
    const user = await getAppUser(account.id);
    const response = NextResponse.json({ user });
    setSessionCookie(response, token);
    return response;
  } catch {
    return NextResponse.json({ message: "Ошибка авторизации" }, { status: 500 });
  }
}
