import { randomBytes } from "node:crypto";
import * as oidc from "openid-client";
import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { getCurrentUserFromRequest, hashToken } from "@/lib/api/auth-user";
import { getSessionId } from "@/lib/api/session";
import { prisma } from "@/lib/prisma";
import { MireaAccountError, saveMireaAccount } from "./mirea-account";

const ATTEMPT_TTL_MS = 10 * 60 * 1000;
const CALLBACK_PATH = "/api/auth/callback/mirea";

function readMireaConfig() {
  const clientId = process.env.MIREA_OIDC_CLIENT_ID?.trim();
  const clientSecret = process.env.MIREA_OIDC_CLIENT_SECRET?.trim();
  const issuer = new URL(process.env.MIREA_OIDC_ISSUER ?? "https://sso.mirea.ru/realms/mirea");
  const callback = process.env.MIREA_OIDC_REDIRECT_URI;
  const redirectUri = callback ? new URL(callback) : null;
  const mode = process.env.MIREA_OIDC_RESPONSE_MODE ?? "query";
  const scope = process.env.MIREA_OIDC_SCOPE?.trim() || "openid profile email";
  const authMethod = process.env.MIREA_OIDC_TOKEN_AUTH_METHOD ?? (clientSecret ? "client_secret_post" : "none");
  const loopback = redirectUri?.protocol === "http:" && ["localhost", "127.0.0.1", "[::1]"].includes(redirectUri.hostname);
  if (!clientId || !redirectUri || issuer.protocol !== "https:" || issuer.username || issuer.password ||
      issuer.search || issuer.hash || redirectUri.pathname !== CALLBACK_PATH || redirectUri.search || redirectUri.hash ||
      redirectUri.username || redirectUri.password || (redirectUri.protocol !== "https:" && !loopback) ||
      (mode !== "query" && mode !== "form_post") || (mode === "form_post" && redirectUri.protocol !== "https:") ||
      !scope.split(/\s+/).includes("openid") ||
      (authMethod !== "none" && (!clientSecret || (authMethod !== "client_secret_post" && authMethod !== "client_secret_basic")))) return null;

  return {
    issuer, clientId, clientSecret, redirectUri, mode, scope, authMethod,
    resource: process.env.MIREA_OIDC_RESOURCE?.trim(),
  } as const;
}

export type MireaConfig = NonNullable<ReturnType<typeof readMireaConfig>>;

export function getMireaConfig() {
  try {
    return readMireaConfig();
  } catch {
    return null;
  }
}

export function safeReturnTo(value: string | null) {
  if (!value || value.includes("\\") || /[\u0000-\u0020]/u.test(value)) return "/app";
  try {
    const base = new URL("https://mireacoin.invalid");
    const target = new URL(value, base);
    if (!value.startsWith("/") || target.origin !== base.origin ||
        !/^\/(app|admin)(\/|$)/.test(target.pathname)) return "/app";
    return target.pathname + target.search;
  } catch {
    return "/app";
  }
}

export function authError(request: NextRequest, error: string, config?: MireaConfig) {
  const url = new URL("/auth", config?.redirectUri ?? request.url);
  url.searchParams.set("error", error);
  return NextResponse.redirect(url, { status: 303, headers: { "Cache-Control": "no-store", "Referrer-Policy": "no-referrer" } });
}

function attemptCookieName(config: MireaConfig) {
  return config.redirectUri.protocol === "https:" ? "__Host-mirea_login" : "mirea_login";
}

function setAttemptCookie(response: NextResponse, config: MireaConfig, value: string, maxAge: number) {
  response.cookies.set(attemptCookieName(config), value, {
    httpOnly: true, secure: config.redirectUri.protocol === "https:",
    sameSite: config.mode === "form_post" ? "none" : "lax", path: "/", maxAge,
  });
}

async function discover(config: MireaConfig) {
  const authentication = config.authMethod === "client_secret_basic" ? oidc.ClientSecretBasic(config.clientSecret) :
    config.authMethod === "client_secret_post" ? oidc.ClientSecretPost(config.clientSecret) : oidc.None();
  return oidc.discovery(config.issuer, config.clientId, config.clientSecret, authentication,
    { execute: [oidc.enableNonRepudiationChecks], timeout: 8 });
}

export async function startMireaLogin(request: NextRequest, config: MireaConfig) {
  const params = request.nextUrl.searchParams;
  const previousToken = getSessionId(request);
  const linkUser = params.get("link") === "1" ? await getCurrentUserFromRequest(request) : null;
  if (params.get("link") === "1" && !linkUser) return authError(request, "link", config);

  const client = await discover(config);
  const browserToken = randomBytes(32).toString("base64url");
  const state = oidc.randomState();
  const verifier = oidc.randomPKCECodeVerifier();
  const nonce = oidc.randomNonce();
  const redirect = oidc.buildAuthorizationUrl(client, {
    redirect_uri: config.redirectUri.href,
    response_mode: config.mode,
    scope: config.scope,
    code_challenge: await oidc.calculatePKCECodeChallenge(verifier),
    code_challenge_method: "S256", nonce, state,
    ...(config.resource ? { resource: config.resource } : {}),
  });
  const now = new Date();
  await prisma.$transaction([
    prisma.mireaLoginAttempt.deleteMany({ where: { expiresAt: { lte: now } } }),
    prisma.mireaLoginAttempt.create({ data: {
      state, verifier, nonce, browserHash: hashToken(browserToken),
      returnTo: safeReturnTo(params.get("next")), linkUserId: linkUser ? Number(linkUser.id) : null,
      previousSessionHash: previousToken ? hashToken(previousToken) : null,
      expiresAt: new Date(now.getTime() + ATTEMPT_TTL_MS),
    } }),
  ]);
  const response = NextResponse.redirect(redirect);
  response.headers.set("Cache-Control", "no-store");
  setAttemptCookie(response, config, browserToken, ATTEMPT_TTL_MS / 1000);
  return response;
}

function claim(value: unknown, max = 200) {
  return typeof value === "string" && value.trim() && value.length <= max ? value.trim() : undefined;
}

export async function finishMireaLogin(request: NextRequest, config: MireaConfig) {
  const browserToken = request.cookies.get(attemptCookieName(config))?.value;
  if (!browserToken || request.method !== (config.mode === "form_post" ? "POST" : "GET")) return null;
  const contentType = request.headers.get("content-type") ?? "";
  if (request.method === "POST" && !/^application\/x-www-form-urlencoded(?:\s*;|$)/i.test(contentType)) return null;
  const form = request.method === "POST" ? await request.clone().formData() : null;
  const states = form ? form.getAll("state") : request.nextUrl.searchParams.getAll("state");
  const state = states[0];
  if (states.length !== 1 || typeof state !== "string" || !state || state.length > 128) return null;
  const condition = { state, browserHash: hashToken(browserToken), expiresAt: { gt: new Date() } };
  const attempt = await prisma.mireaLoginAttempt.findUnique({ where: condition });
  if (!attempt || (await prisma.mireaLoginAttempt.deleteMany({ where: condition })).count !== 1) return null;

  const redirect = new URL(config.redirectUri);
  redirect.search = request.nextUrl.search;
  const callback = form ? new Request(redirect, { method: "POST", headers: {
    "Content-Type": contentType,
  }, body: await request.text() }) : redirect;
  const client = await discover(config);
  const tokens = await oidc.authorizationCodeGrant(client, callback, {
    pkceCodeVerifier: attempt.verifier, expectedNonce: attempt.nonce, expectedState: attempt.state,
  }, config.resource ? { resource: config.resource } : undefined);
  const identity = tokens.claims();
  if (!identity) throw new MireaAccountError("profile");
  const userInfo = client.serverMetadata().userinfo_endpoint
    ? await oidc.fetchUserInfo(client, tokens.access_token, identity.sub) : {};
  const profile: Record<string, unknown> = { ...identity, ...userInfo };
  const email = profile.email_verified === true ? claim(profile.email, 254)?.toLowerCase() : undefined;
  const firstName = claim(profile.given_name);
  const lastName = claim(profile.family_name);
  const fullName = claim(profile.name) ?? ([lastName, firstName].filter(Boolean).join(" ") || undefined);
  const group = claim(profile.group, 100);
  const studentId = claim(profile.student_id, 100);
  const userId = await saveMireaAccount(config.issuer.href, identity.sub, {
    email, firstName, lastName, fullName, group, studentId,
  }, attempt.linkUserId, attempt.previousSessionHash);
  return { userId, subject: identity.sub, accessToken: tokens.access_token, attempt };
}

export function clearAttemptCookie(response: NextResponse, config: MireaConfig) {
  response.headers.set("Cache-Control", "no-store");
  response.headers.set("Referrer-Policy", "no-referrer");
  setAttemptCookie(response, config, "", 0);
  return response;
}
