import { resolve } from "node:path";
import type { Page } from "playwright";
import { readPulseGroup, readPulsePoints } from "./pulse-local-data";
import { PULSE_ORIGIN } from "./pulse-local-config";

export class PulseLocalError extends Error {
  constructor(public readonly code: "busy" | "browser" | "portal" | "profile" | "account-mismatch") {
    super(code);
  }
}

const browserState = globalThis as typeof globalThis & { pulseBrowserProfiles?: Set<string> };
const LOGIN_WAIT_MS = 3 * 60_000;

function isPulse(page: Page) {
  return new URL(page.url()).origin === PULSE_ORIGIN;
}

async function readProfile(page: Page) {
  await page.getByRole("button", { name: "Выйти из аккаунта", exact: true }).waitFor({ timeout: 30_000 });
  if (!isPulse(page)) throw new PulseLocalError("profile");

  const contact = page.locator("span.ant-typography-secondary").filter({ hasText: /^[^\s@]+@[^\s@]+\.[^\s@]+$/u });
  if (await contact.count() !== 1) throw new PulseLocalError("profile");
  const profile = await contact.evaluate((element) => ({
    email: element.textContent?.trim().toLowerCase(),
    fullName: element.previousElementSibling?.textContent?.trim().normalize("NFC").replace(/\u0301/g, ""),
  }));

  if (!profile.email || profile.email.length > 254 || !profile.fullName || profile.fullName.length > 200) {
    throw new PulseLocalError("profile");
  }
  return { email: profile.email, fullName: profile.fullName };
}

export async function signInThroughPulse(browserId: string, expectedEmail?: string) {
  if (!/^[A-Za-z0-9_-]{43}$/u.test(browserId)) throw new PulseLocalError("browser");
  const active = browserState.pulseBrowserProfiles ??= new Set();
  if (active.has(browserId)) throw new PulseLocalError("busy");
  active.add(browserId);

  try {
    const { chromium } = await import("playwright");
    const context = await chromium.launchPersistentContext(resolve(".pulse-local/browsers", browserId), {
      channel: "chrome",
      headless: false,
      acceptDownloads: false,
      timeout: 20_000,
    }).catch(() => { throw new PulseLocalError("browser"); });

    try {
      const page = context.pages()[0] ?? await context.newPage();
      await page.goto(PULSE_ORIGIN, { waitUntil: "commit", timeout: 30_000 });
      const profileLink = page.locator('a[title="Профиль"][href]');
      const signInLink = page.getByRole("link", { name: "Войти через SSO" });
      await profileLink.or(signInLink).first().waitFor({ timeout: 45_000 });

      if (await signInLink.isVisible()) {
        if (!isPulse(page)) throw new PulseLocalError("portal");
        const href = await signInLink.getAttribute("href");
        const login = new URL(href ?? "", PULSE_ORIGIN);
        if (login.origin !== PULSE_ORIGIN || login.pathname !== "/api/auth/login") throw new PulseLocalError("portal");
        await signInLink.click({ timeout: 15_000 });
      }
      await profileLink.first().waitFor({ timeout: LOGIN_WAIT_MS });
      if (!isPulse(page)) throw new PulseLocalError("profile");
      const href = await profileLink.first().getAttribute("href");
      if (!href || new URL(href, PULSE_ORIGIN).origin !== PULSE_ORIGIN) throw new PulseLocalError("profile");
      await profileLink.first().click({ timeout: 15_000 });
      const profile = await readProfile(page);
      if (expectedEmail && profile.email !== expectedEmail) throw new PulseLocalError("account-mismatch");

      const startedAt = new Date();
      const pointsPage = await context.newPage();
      const [roster, disciplines] = await Promise.allSettled([readPulseGroup(page), readPulsePoints(pointsPage)]);
      const group = roster.status === "fulfilled" ? roster.value.group :
        disciplines.status === "fulfilled" ? disciplines.value.group : undefined;
      const studentId = disciplines.status === "fulfilled" ? disciplines.value.studentId : undefined;
      return {
        profile: { ...profile, group, studentId },
        startedAt,
        snapshot: {
          group,
          studentId,
          members: roster.status === "fulfilled" ? roster.value.members : undefined,
          points: disciplines.status === "fulfilled" ? disciplines.value.points : [],
          attendance: [],
        },
        failed: roster.status === "rejected" || disciplines.status === "rejected",
      };
    } catch (error) {
      if (error instanceof PulseLocalError) throw error;
      throw new PulseLocalError("portal");
    } finally {
      await context.close().catch(() => undefined);
    }
  } finally {
    active.delete(browserId);
  }
}
