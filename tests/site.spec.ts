import { test, expect } from "@playwright/test";
test.use({
  baseURL: process.env.SITE_URL || "http://127.0.0.1:4340",
  launchOptions: {
    executablePath: process.env.CHROMIUM_PATH,
    args: ["--enable-unsafe-swiftshader"],
  },
});
test("the entire story is available in order without controls", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/");
  await expect(page.locator("html")).toHaveClass(/ready/);
  await expect(page.locator("button,select,input")).toHaveCount(0);
  await expect(page.locator(".journey > section")).toHaveCount(5);
  await expect(
    page.getByRole("link", { name: "Résumé", exact: true }),
  ).toHaveAttribute("href", "/career/");
  for (const id of [
    "story",
    "tools",
    "career",
    "fullstack",
    "infra",
    "education",
    "work",
    "edumotion",
    "quevo",
    "afk",
    "contact",
  ]) {
    const section = page.locator("#" + id);
    await section.evaluate((el) => el.scrollIntoView({ block: "center" }));
    await expect(section).toBeInViewport();
  }
  await expect(page.locator("a.game")).toHaveCount(6);
  await expect(page.locator(".tools svg")).toHaveCount(23);
  await page.evaluate(() => scrollTo(0, 0));
  await expect(page.locator(".cover")).toHaveCSS("opacity", "1");
  expect(errors).toEqual([]);
});
for (const path of ["/", "/career/", "/projects/", "/about/"]) {
  test(path + " reads on a phone with reduced motion", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(path);
    await page.evaluate(() => document.fonts.ready);
    await expect(page.locator("h1")).toBeVisible();
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(375);
    await expect(
      page.locator('[href="mailto:peemlomsak@gmail.com"]').last(),
    ).toBeVisible();
  });
}
test("print and direct links work without scripting", async ({
  browser,
  baseURL,
}) => {
  const page = await browser.newPage({ javaScriptEnabled: false, baseURL });
  await page.goto("/career/");
  await page.emulateMedia({ media: "print" });
  await expect(
    page.locator(".history li").filter({ hasText: /19 billion/ }),
  ).toBeVisible();
  await expect(
    page.locator(".history li").filter({ hasText: /seven-node/ }),
  ).toBeVisible();
  await expect(page.locator(".company img")).toHaveCount(3);
  await page.goto("/#tools");
  await expect(page.locator("#tools")).toBeInViewport();
});

test("the illustrated systems respond to direct manipulation", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page.locator("html")).toHaveClass(/ready/);
  const rack = page.locator("#opsta .stage");
  await rack.click();
  await expect(rack).toHaveAttribute("data-hint", /offline/);
  await rack.click();
  await expect(rack).toHaveAttribute("data-hint", /online/);
  const clock = page.locator("#fullstack .stage");
  await clock.click();
  await expect(clock).toHaveAttribute("data-hint", /Copier/);
  const stream = page.locator("#infra .stage");
  await stream.hover();
  await page.mouse.down();
  await expect(stream).toHaveAttribute("data-hint", /Stalled/);
  await page.mouse.up();
  await expect(stream).toHaveAttribute("data-hint", /Hold the stream/);
  const queue = page.locator("#quevo .stage");
  await queue.click();
  await expect(queue).toHaveAttribute("data-hint", /claim rejected/);
});

test("career fits in one screen without clipping the job history", async ({
  page,
}) => {
  await page.goto("/career/");
  await page.evaluate(() => document.fonts.ready);
  for (const [width, height] of [
    [1366, 768],
    [1280, 720],
    [1024, 768],
    [375, 812],
    [320, 568],
    [844, 390],
  ]) {
    await page.setViewportSize({ width, height });
    await expect(page.locator("#tools h3:visible")).toHaveCount(6);
    await expect(page.locator("#tools .kit svg:visible")).toHaveCount(23);
    expect(
      await page.evaluate(() => [
        document.documentElement.scrollWidth,
        document.documentElement.scrollHeight,
      ]),
    ).toEqual([width, height]);
    for (const el of await page
      .locator(".history section, #education, #tools")
      .all()) {
      await expect(el).toBeInViewport({ ratio: 0.99 });
    }
  }
});

test("career and story share the same labeled tool icons", async ({ page }) => {
  await page.goto("/career/");
  const kit = page.locator(".kit span");
  const titles = (await kit.allTextContents()).map((title) => title.trim());
  expect(titles).toEqual(
    expect.arrayContaining(["C#", ".NET", "Shell", "Linux", "GitLab CI"]),
  );
  await expect(kit.locator("svg")).toHaveCount(titles.length);
  await page.goto("/");
  expect(
    await page
      .locator(".bench .node")
      .evaluateAll((nodes) =>
        nodes.map((node) => node.getAttribute("data-tool")),
      ),
  ).toEqual(titles.map((title) => title.trim()));
});

test.describe("touch gesture hints", () => {
  test.use({
    hasTouch: true,
    viewport: { width: 390, height: 812 },
    reducedMotion: "reduce",
  });
  test("each demonstration retires independently on touch", async ({
    page,
  }) => {
    await page.goto("/");
    const hold = page.locator(".node .gesture.hold");
    await expect(hold).toBeVisible();
    await expect(hold).toHaveCSS("animation-name", "none");
    await page.locator(".node").first().tap();
    await expect(hold).toHaveCount(0);
    await expect(page.locator(".sand .gesture.drag")).toBeVisible();
    const rack = page.locator("#opsta .stage");
    await expect(rack.locator(".gesture.tap")).toBeVisible();
    await rack.tap();
    await expect(rack.locator(".gesture")).toHaveCount(0);
    await expect(rack).toHaveAttribute("data-hint", /offline/);
  });
});
