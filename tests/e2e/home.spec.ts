import { expect, test } from "@playwright/test";

test("home shell is navigable", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("class-swap:onboarding:v1", "completed"));
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Đổi lớp rõ ràng, đúng thời điểm." })).toBeVisible();
  await page.getByRole("link", { name: "Mở tính năng" }).first().click();
  await expect(page).toHaveURL(/\/swap$/);
  await expect(page.getByRole("heading", { name: "Đổi lớp" })).toBeVisible();
});
