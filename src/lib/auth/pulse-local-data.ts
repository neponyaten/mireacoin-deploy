import type { Page } from "playwright";
import type { PulseSnapshot } from "@/lib/integrations/attendance/sync-service";
import { PULSE_ORIGIN } from "./pulse-local-config";

const GROUP_PAGE = "/services/group";
const COURSE_PAGE = "/services/merged-disciplines";
const GROUP_CODE = /[А-ЯЁA-Z]{2,8}-\d{2,4}-\d{2,4}/u;
const POINTS_REQUEST = "/rtu_tc.attendance.api.LearnRatingScoreService/GetAttendancesAndLRSByDisciplinesIds";
const WAIT_MS = 15_000;

export async function readPulseGroup(page: Page) {
  await page.goto(new URL(GROUP_PAGE, PULSE_ORIGIN).href, { waitUntil: "commit", timeout: WAIT_MS });
  const rosterTitle = page.locator(".ant-card-head-title").filter({ hasText: /^Список группы\s*\(\d+\)$/u });
  await rosterTitle.waitFor({ timeout: WAIT_MS });
  if (new URL(page.url()).origin !== PULSE_ORIGIN) throw new Error("Pulse group source changed");

  const roster = await rosterTitle.evaluate((title, groupPattern) => {
    const expected = Number(title.textContent?.match(/\((\d+)\)/u)?.[1]);
    const container = title.closest(".ant-card");
    const groupLabel = [...document.querySelectorAll("span")].find((element) =>
      !element.children.length && element.textContent?.trim() === "Группа" &&
      new RegExp(`^${groupPattern}$`, "u").test(element.nextElementSibling?.textContent?.trim() ?? ""));
    const group = groupLabel?.nextElementSibling?.textContent?.trim();
    const members = [...(container?.querySelectorAll(".ant-card-body span.ant-typography") ?? [])]
      .filter((element) => !element.children.length)
      .map((element) => element.textContent?.trim().normalize("NFC").replace(/\u0301/g, "") ?? "")
      .filter((name) => /^[\p{L}\p{M}'’\-]+(?:\s+[\p{L}\p{M}'’\-]+){1,4}$/u.test(name));
    return { group, expected, members };
  }, GROUP_CODE.source);

  if (!roster.group || roster.members.length !== roster.expected || roster.members.length > 300) {
    throw new Error("Pulse group roster is incomplete");
  }
  return { group: roster.group, members: roster.members };
}

const pointsRow = (page: Page) => page.locator(`a[href^="${COURSE_PAGE}/"]`);
const termSelect = (page: Page) => page.locator(".ant-select:visible").filter({ hasText: /^\d+\s+семестр/u }).first();
const termOptions = (page: Page) => page.locator(".ant-select-dropdown:not(.ant-select-dropdown-hidden) .ant-select-item-option:visible");

async function readSemesterPoints(page: Page, semester: number) {
  const rows = await pointsRow(page).evaluateAll((links) => links.map((link) => {
    const fields = [...link.querySelectorAll("strong")];
    const score = fields.find((element) => element.textContent?.trim() === "БРС");
    return {
      href: link.getAttribute("href"),
      title: fields[0]?.textContent?.trim(),
      score: score?.parentElement?.nextElementSibling?.textContent?.trim(),
      hasBrs: Boolean(score),
    };
  }));

  const points = [];
  for (const row of rows) {
    if (!row.hasBrs) continue;
    const path = new URL(row.href ?? "", PULSE_ORIGIN);
    const ids = path.pathname.slice(COURSE_PAGE.length + 1).split("/");
    const values = row.score?.match(/^(\d+(?:[,.]\d+)?)\s+из\s+(\d+(?:[,.]\d+)?)$/u);
    if (path.origin !== PULSE_ORIGIN || ids.length !== 2 || ids.some((id) => !/^[0-9a-f-]{36}$/iu.test(id)) ||
        !values || !row.title || row.title.length > 300) throw new Error("Unexpected Pulse discipline format");
    const score = Number(values[1].replace(",", "."));
    if (!Number.isFinite(score) || score > 100_000) throw new Error("Invalid Pulse score");
    points.push({ externalId: `brs:${ids[0]}:${ids[1]}:${semester}`, title: row.title, points: score });
  }
  return points;
}

export async function readPulsePoints(page: Page): Promise<Pick<PulseSnapshot, "group" | "studentId" | "points">> {
  await page.goto(new URL(COURSE_PAGE, PULSE_ORIGIN).href, { waitUntil: "commit", timeout: WAIT_MS });
  const select = termSelect(page);
  await select.waitFor({ timeout: WAIT_MS });
  if (new URL(page.url()).origin !== PULSE_ORIGIN) throw new Error("Pulse discipline source changed");
  const enrollment = (await page.locator(".ant-select:visible").first().innerText()).trim();
  const group = enrollment.match(GROUP_CODE)?.[0];
  const studentId = enrollment.match(/^([\p{L}\d][\p{L}\d./-]{1,40})\s*\(/u)?.[1];
  const original = Number((await select.innerText()).match(/^\s*(\d+)\s+семестр/u)?.[1]);
  if (!Number.isInteger(original) || original < 1 || original > 20) throw new Error("Pulse semester is unknown");

  const waitForCourses = async () => {
    await page.locator(".ant-spin-spinning:visible").first().waitFor({ state: "hidden", timeout: WAIT_MS });
    if (await page.getByText(/^(Не удалось|Ошибка при) (?:загрузить|получить|загрузке|получении)/u).first().isVisible()) {
      throw new Error("Pulse course report failed");
    }
  };

  const options = termOptions(page);
  await select.click();
  await options.first().waitFor({ timeout: WAIT_MS });
  const terms = (await options.allTextContents()).map((label) => ({
    semester: Number(label.match(/^\s*(\d+)\s+семестр/u)?.[1]), current: label.includes("Актуальный"),
  })).filter(({ semester }) => Number.isInteger(semester) && semester > 0 && semester <= 20);
  await page.keyboard.press("Escape");
  const current = terms.find((term) => term.current)?.semester ?? Math.max(...terms.map((term) => term.semester));
  if (!Number.isInteger(current)) throw new Error("Pulse semester list is unavailable");

  let selected = original;
  const openTerm = async (semester: number) => {
    await select.click();
    await termOptions(page).filter({ hasText: new RegExp(`^\\s*${semester}\\s+семестр`, "u") }).click({ timeout: WAIT_MS });
    selected = semester;
  };
  const points: PulseSnapshot["points"] = [];
  try {
    for (const { semester } of terms.filter((term) => term.semester <= current)) {
      if (selected !== semester) {
        const report = page.waitForResponse((response) => {
          const url = new URL(response.url());
          return url.origin === PULSE_ORIGIN && url.pathname === POINTS_REQUEST;
        }, { timeout: 5_000 }).catch(() => null);
        await openTerm(semester);
        const response = await report;
        if (response && !response.ok()) throw new Error("Pulse course report failed");
      }
      await waitForCourses();
      await pointsRow(page).first().waitFor({ timeout: 3_000 }).catch(() => undefined);
      await waitForCourses();
      points.push(...await readSemesterPoints(page, semester));
    }
  } finally {
    if (selected !== original) await openTerm(original).catch(() => undefined);
  }
  if (new Set(points.map((point) => point.externalId)).size !== points.length) throw new Error("Duplicate Pulse courses");
  return { group, studentId, points };
}
