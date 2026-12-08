import { defineConfig, devices } from "@playwright/test";

const baseURL = process.env.PHASE2_QA_BASE_URL ?? "http://127.0.0.1:3000";
const target = new URL(baseURL);
if (target.hostname === "itss2-phase2.vercel.app" || target.origin !== baseURL || !["http:", "https:"].includes(target.protocol)) {
  throw new Error("Set PHASE2_QA_BASE_URL to the origin of an isolated Phase 2 QA deployment.");
}

export default defineConfig({
  testDir: "./tests/qa",
  fullyParallel: true,
  forbidOnly: true,
  reporter: "list",
  timeout: 45_000,
  use: {
    baseURL,
    launchOptions: process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : undefined,
  },
  projects: [
    { name: "api", testMatch: "**/api.spec.ts" },
    { name: "desktop", testMatch: "**/system.spec.ts", use: { ...devices["Desktop Chrome"], viewport: { width: 1366, height: 900 } } },
    { name: "mobile", testMatch: "**/system.spec.ts", use: { ...devices["Desktop Chrome"], viewport: { width: 375, height: 812 } } },
  ],
});
