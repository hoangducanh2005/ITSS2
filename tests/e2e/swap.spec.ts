import { expect, test } from "@playwright/test";

test("two demo actors see safe consent states and contact gating", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("class-swap:onboarding:v1", "completed"));
  await page.goto("/");
  await page.getByRole("button", { name: "Chọn tài khoản" }).click();
  await page.getByRole("link", { name: "Mở tính năng" }).first().click();
  await expect(page.getByText("Chưa có match")).toHaveCount(0);
  const demoMatch = page.getByRole("article").filter({ hasText: "demo-match-001" });
  await expect(demoMatch.getByText("Chờ bạn đồng ý")).toBeVisible();
  await demoMatch.getByRole("link", { name: "Xem chi tiết" }).click();
  await expect(page).toHaveURL(/\/swap\/demo-match-001$/);
  await expect(page.getByText("Liên hệ được phép")).toHaveCount(0);
  await page.getByRole("button", { name: "Đồng ý" }).click();
  await expect(page.getByText("Chờ đối phương")).toBeVisible();

  await page.getByRole("link", { name: "Về trang tổng quan" }).click();
  await page.getByRole("button", { name: "Đăng xuất" }).click();
  await page.getByLabel("Chọn tài khoản demo").selectOption("demo-b");
  await page.getByRole("button", { name: "Chọn tài khoản" }).click();
  await page.getByRole("link", { name: "Mở tính năng" }).first().click();
  await demoMatch.getByRole("link", { name: "Xem chi tiết" }).click();
  await expect(page).toHaveURL(/\/swap\/demo-match-001$/);
  await expect(page.locator("main header").getByText("Chờ bạn đồng ý")).toBeVisible();
  await page.getByRole("button", { name: "Đồng ý" }).click();
  await expect(page.getByText("Đã đồng ý", { exact: true }).first()).toBeVisible();
  await expect(page.getByText("Liên hệ được phép")).toBeVisible();

  const futureTime = new Date(Date.now() + 48 * 60 * 60 * 1000).toISOString().slice(0, 16);
  await page.locator("#schedule-time").fill(futureTime);
  await page.getByRole("button", { name: "Chốt giờ" }).click();
  await expect(page.getByText("Đã chốt giờ", { exact: true })).toBeVisible();
  await expect(page.getByText("Hướng dẫn QLĐT")).toBeVisible();
  await expect(page.getByText("đổi lớp thành công")).toHaveCount(0);
});

test("an accepted match can be rejected before scheduling", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("class-swap:onboarding:v1", "completed"));
  await page.goto("/");
  await page.getByRole("button", { name: "Chọn tài khoản" }).click();
  await page.getByRole("link", { name: "Mở tính năng" }).first().click();
  const demoMatch = page.getByRole("article").filter({ hasText: "demo-match-001" });
  await demoMatch.getByRole("link", { name: "Xem chi tiết" }).click();
  await page.getByRole("button", { name: "Đồng ý" }).click();

  await page.getByRole("link", { name: "Về trang tổng quan" }).click();
  await page.getByRole("button", { name: "Đăng xuất" }).click();
  await page.getByLabel("Chọn tài khoản demo").selectOption("demo-b");
  await page.getByRole("button", { name: "Chọn tài khoản" }).click();
  await page.getByRole("link", { name: "Mở tính năng" }).first().click();
  await demoMatch.getByRole("link", { name: "Xem chi tiết" }).click();
  await page.getByRole("button", { name: "Đồng ý" }).click();

  await expect(page.getByText("Đã đồng ý", { exact: true }).first()).toBeVisible();
  await expect(page.getByRole("button", { name: "Từ chối" })).toBeVisible();
  await page.getByRole("button", { name: "Từ chối" }).click();
  await expect(page.getByText("Đã từ chối", { exact: true }).first()).toBeVisible();
  await expect(page.getByRole("button", { name: "Từ chối" })).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Chốt giờ" })).toHaveCount(0);
  await expect(page.getByText("Liên hệ được phép")).toHaveCount(0);
});
