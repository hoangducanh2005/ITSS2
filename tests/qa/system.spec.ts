import { readFile } from "node:fs/promises";
import type { Page } from "@playwright/test";
import { expect, protectContext, test, type Actor } from "./fixtures";

const GUIDE_KEY = "class-swap:onboarding:v1";

async function startWithGuideCompleted(page: Page) {
  await page.addInitScript((key) => localStorage.setItem(key, "completed"), GUIDE_KEY);
}

async function withoutHorizontalOverflow(page: Page) {
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize()!.width);
}

async function signIn(page: Page, actor: Actor) {
  await page.goto("/");
  await page.getByLabel("Chọn tài khoản demo").selectOption(actor);
  await page.getByRole("button", { name: "Chọn tài khoản" }).click();
  await expect(page.getByRole("button", { name: "Đăng xuất" })).toBeVisible();
}

async function openMatch(page: Page, id: string) {
  await page.getByRole("navigation", { name: "Điều hướng chính" }).getByRole("link", { name: "Đổi lớp" }).click();
  const card = page.getByRole("article").filter({ hasText: id });
  await card.getByRole("link", { name: "Xem chi tiết" }).click();
  await expect(page).toHaveURL(new RegExp(`/swap/${id}$`));
}

test.beforeEach(async ({ context, baseURL }) => {
  await protectContext(context, baseURL!);
});

test("first visit, skip, replay and completion work without covering actions", async ({ page }) => {
  await page.goto("/");
  const dialog = page.getByRole("dialog");
  await expect(dialog.getByRole("heading", { name: "Chuẩn bị lịch dự phòng" })).toBeVisible();
  const highlightedCard = page.locator('[data-tour="home-combo"]');
  await expect(highlightedCard).toHaveAttribute("data-tour-active", "true");
  await expect.poll(async () => {
    const [card, panel] = await Promise.all([highlightedCard.boundingBox(), dialog.boundingBox()]);
    return Boolean(card && panel && card.y >= 0 && card.y + card.height <= panel.y);
  }).toBe(true);
  await expect(dialog.getByRole("button", { name: "Tiếp" })).toBeInViewport({ ratio: 1 });
  await expect(dialog.getByRole("button", { name: "Bỏ qua" })).toBeInViewport({ ratio: 1 });
  await withoutHorizontalOverflow(page);
  await dialog.getByRole("button", { name: "Bỏ qua" }).click();
  await expect(dialog).toHaveCount(0);
  await page.reload();
  const replay = page.getByRole("button", { name: "Xem lại hướng dẫn" });
  await expect(page.getByRole("button", { name: "Chọn tài khoản" })).toBeEnabled();
  await expect(dialog).toHaveCount(0);
  await replay.click();
  await expect(dialog.getByRole("heading", { name: "Chuẩn bị lịch dự phòng" })).toBeVisible();

  for (const title of ["Sao chép mã lớp", "Lưu và khôi phục combo", "Ghi lại lớp mong muốn", "Đổi lớp sau đăng ký"]) {
    await dialog.getByRole("button", { name: "Tiếp" }).click();
    await expect(dialog.getByRole("heading", { name: title })).toBeVisible();
    await withoutHorizontalOverflow(page);
  }
  await expect(page.locator('[data-tour="home-swap"]')).toHaveAttribute("data-tour-active", "true");
  await dialog.getByRole("button", { name: "Quay lại" }).click();
  await expect(dialog.getByRole("heading", { name: "Ghi lại lớp mong muốn" })).toBeVisible();
  await dialog.getByRole("button", { name: "Tiếp" }).click();
  await dialog.getByRole("button", { name: "Hoàn tất" }).click();
  await expect(replay).toBeFocused();
  await expect.poll(() => page.evaluate((key) => localStorage.getItem(key), GUIDE_KEY)).toBe("completed");
  await expect(page.getByRole("article").filter({ hasText: "Lịch dự phòng" })).toContainText("Trước đăng ký");
  await expect(page.getByRole("article").filter({ hasText: "Đổi lớp" })).toContainText("Sau đăng ký");
});

test("guide can be dismissed and reopened when localStorage is blocked", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, "localStorage", { get() { throw new DOMException("Blocked", "SecurityError"); } });
  });
  await page.goto("/combo");
  const dialog = page.getByRole("dialog");
  await expect(dialog.getByRole("heading", { name: "Chuẩn bị lịch dự phòng" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);
  await expect(page.getByText("Trình duyệt chưa lưu được combo.", { exact: false })).toBeVisible();
  await page.getByRole("button", { name: "Xem lại hướng dẫn" }).click();
  await dialog.getByRole("button", { name: "Bỏ qua" }).click();
  await expect(page.getByRole("button", { name: "Thêm vào combo" })).toBeEnabled();
});

test("edits, copies and round-trips combo while invalid files preserve saved data", async ({ page, context, baseURL }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"], { origin: baseURL });
  await startWithGuideCompleted(page);
  await page.goto("/combo");
  await page.getByLabel("Mã học phần", { exact: true }).fill("QA101");
  await page.getByLabel("Mã lớp chính", { exact: true }).fill("QA-01");
  await page.getByRole("button", { name: "Thêm lớp thay thế" }).click();
  await page.getByLabel("Mã lớp thay thế 1").fill("QA-02");
  await page.getByRole("button", { name: "Thêm vào combo" }).click();
  const saved = page.getByRole("article").filter({ hasText: "QA101" });
  await expect(saved).toContainText("QA-02");
  await saved.getByRole("button", { name: "Sửa" }).click();
  await page.getByLabel("Mã lớp chính", { exact: true }).fill("QA-03");
  await page.getByRole("button", { name: "Lưu thay đổi" }).click();
  await saved.getByRole("button", { name: "Sao chép mã lớp" }).click();
  await expect(page.getByText("Đã sao chép mã lớp QA-03.")).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe("QA-03");

  const [download] = await Promise.all([
    page.waitForEvent("download"),
    page.getByRole("button", { name: "Tải combo" }).click(),
  ]);
  expect(download.suggestedFilename()).toBe("combo-lich-du-phong.json");
  const buffer = await readFile((await download.path())!);
  expect(JSON.parse(buffer.toString("utf8"))).toEqual({
    version: 1, courses: [{ courseCode: "QA101", classCode: "QA-03", alternativeClassCodes: ["QA-02"] }],
  });

  const picker = page.getByLabel("File combo JSON");
  for (const [input, message] of [
    ["", "đang rỗng"],
    ["{", "không phải JSON"],
    ['{"version":2,"courses":[]}', "chưa được hỗ trợ"],
    ['{"version":1,"courses":[{"courseCode":"X","alternativeClassCodes":[]}]}', "thiếu trường"],
    ['{"version":1,"courses":[{"courseCode":"X","classCode":3,"alternativeClassCodes":[]}]}', "sai định dạng"],
  ]) {
    await picker.setInputFiles({ name: "bad.json", mimeType: "application/json", buffer: Buffer.from(input) });
    await expect(page.getByRole("alert").filter({ hasText: message })).toBeVisible();
    await expect(saved).toContainText("QA-03");
  }
  await page.reload();
  await expect(saved).toContainText("QA-03");
  await saved.getByRole("button", { name: "Xóa", exact: true }).click();
  await expect(saved).toHaveCount(0);
  await picker.setInputFiles({ name: "restored.json", mimeType: "application/json", buffer });
  await expect(saved).toContainText("QA-02");
  await expect(saved).toContainText("QA-03");
  await page.reload();
  await expect(saved).toContainText("QA-03");
  await withoutHorizontalOverflow(page);
});

test("wishes can be added, reloaded and removed locally", async ({ page }) => {
  await startWithGuideCompleted(page);
  await page.goto("/");
  await page.getByRole("link", { name: "Mong muốn" }).click();
  await page.getByLabel("Mã lớp mong muốn").fill("QA-WISH-01");
  await page.getByRole("button", { name: "Thêm mong muốn" }).click();
  const remove = page.getByRole("button", { name: "Xóa mong muốn QA-WISH-01" });
  await expect(remove).toBeVisible();
  await page.reload();
  await expect(remove).toBeVisible();
  await remove.click();
  await expect(page.getByText("Chưa có lớp mong muốn.")).toBeVisible();
  await withoutHorizontalOverflow(page);
});

test("two browsers consent and schedule with contact and QLĐT guidance", async ({ page, browser, baseURL, createMatch }) => {
  const id = await createMatch();
  const otherContext = await browser.newContext({ baseURL, viewport: page.viewportSize()! });
  try {
    await protectContext(otherContext, baseURL!);
    const other = await otherContext.newPage();
    await Promise.all([startWithGuideCompleted(page), startWithGuideCompleted(other)]);
    await Promise.all([signIn(page, "demo-a"), signIn(other, "demo-b")]);
    await Promise.all([openMatch(page, id), openMatch(other, id)]);
    await expect(page.getByText("Liên hệ được phép")).toHaveCount(0);
    await page.getByRole("button", { name: "Đồng ý", exact: true }).click();
    await expect(page.getByText("Chờ đối phương")).toBeVisible();
    await expect(page.getByText("Liên hệ được phép")).toHaveCount(0);

    await other.reload();
    await expect(other.getByText("Chờ bạn đồng ý")).toBeVisible();
    await expect(other.getByText("Liên hệ được phép")).toHaveCount(0);
    await other.getByRole("button", { name: "Đồng ý", exact: true }).click();
    await expect(other.getByText("demo-a@example.test", { exact: false })).toBeVisible();
    await page.reload();
    await expect(page.getByText("demo-b@example.test", { exact: false })).toBeVisible();

    const vietnamTime = new Date(Date.now() + 55 * 60 * 60 * 1000).toISOString().slice(0, 16);
    await other.getByLabel("Thời gian Việt Nam").fill(vietnamTime);
    await other.getByRole("button", { name: "Chốt giờ" }).click();
    await expect(other.getByText("Hướng dẫn QLĐT")).toBeVisible();
    await expect(other.getByText("Đã chốt giờ", { exact: true })).toBeVisible();
    await page.reload();
    await expect(page.getByText("Hướng dẫn QLĐT")).toBeVisible();
    await withoutHorizontalOverflow(page);
    await withoutHorizontalOverflow(other);
  } finally {
    await otherContext.close();
  }
});
