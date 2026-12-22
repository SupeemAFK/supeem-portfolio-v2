import { test, expect } from "@playwright/test";
test.use({
  baseURL: process.env.SITE_URL || "http://127.0.0.1:4321",
  launchOptions: { executablePath: process.env.CHROMIUM_PATH },
  reducedMotion: "reduce",
});
test("a second tab can process a stalled queue", async ({ page, context }) => {
  await page.goto("/#cluster");
  await page.getByRole("button", { name: "Pause this tab" }).click();
  await expect(page.locator("strong")).toHaveText(/^[1-9]/);
  const added = context.waitForEvent("page");
  await page.getByText("Open another tab").click();
  const second = await added;
  await expect(page.getByText(/2 tabs connected/)).toBeVisible();
  await expect(page.getByText("1 active")).toBeVisible();
  await second.close();
  await expect(page.getByText("0 active")).toBeVisible();
  await page.getByText("Resume this tab").click();
  await page.getByText("Add worker").click();
  await expect(page.locator("strong")).toHaveText("0 queued");
});
test("navigation and interactive controls", async ({ page }) => {
  await page.goto("/");
  await page.locator("#audio").click();
  await expect(page.locator("#audio")).toHaveAttribute("aria-pressed", "true");
  await page.locator("#audio").click();
  await page.locator("input").fill("60");
  await expect(page.locator("output")).toHaveText("60 FPS");
  await page.getByText("Career", { exact: true }).click();
  await expect(page.locator("h1")).toContainText("Peemmapat");
  await expect(page.locator(".stack svg")).toHaveCount(16);
  await page.pdf({
    path: test.info().outputPath("resume.pdf"),
    format: "A4",
    margin: { top: "12mm", bottom: "12mm", left: "12mm", right: "12mm" },
  });
});
test("mobile and desktop stay within the viewport", async ({ page }) => {
  for (const path of ["/", "/career/"]) {
    await page.goto(path);
    await page.evaluate(() => document.fonts.ready);
    for (const width of [320, 390, 768, 820, 1280, 1600]) {
      await page.setViewportSize({ width, height: 720 });
      expect(await page.evaluate(() => document.body.scrollWidth)).toBe(width);
    }
  }
});
