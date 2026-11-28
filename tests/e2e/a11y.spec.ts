import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

const ROUTES = [
  "/",
  "/today?sample=true",
  "/home",
  "/switch",
  "/community",
  "/impact",
  "/setup",
  "/settings",
  "/about",
];

const SECURITY_HEADERS = [
  ["x-content-type-options", "nosniff"],
  ["x-frame-options", "DENY"],
  ["referrer-policy", "strict-origin-when-cross-origin"],
  ["x-xss-protection", "0"],
  ["cross-origin-opener-policy", "same-origin"],
  ["cross-origin-resource-policy", "same-origin"],
] as const;

async function expectNoSevereAxe(page: Page) {
  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze();
  const severe = results.violations.filter(
    (v) => v.impact === "critical" || v.impact === "serious",
  );
  expect(severe, JSON.stringify(severe, null, 2)).toEqual([]);
}

for (const route of ROUTES) {
  test(`route ${route} renders without critical or serious axe violations`, async ({ page }) => {
    const response = await page.goto(route, { waitUntil: "networkidle" });
    expect(response?.ok()).toBe(true);
    for (const [header, value] of SECURITY_HEADERS) {
      expect(response?.headers()[header]).toBe(value);
    }
    expect(response?.headers()["content-security-policy"]).toContain("default-src 'self'");
    await expect(page.locator("h1").first()).toBeVisible();
    await expectNoSevereAxe(page);
  });
}

test("dark mode passes axe across Today and Impact routes", async ({ page }) => {
  await page.goto("/settings", { waitUntil: "networkidle" });
  await page.getByRole("button", { name: /^dark$/i }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await page.goto("/today?sample=true", { waitUntil: "networkidle" });
  await expectNoSevereAxe(page);
  await page.goto("/impact", { waitUntil: "networkidle" });
  await expectNoSevereAxe(page);
});

test("AskDock and PlacePickerModal dialogs pass axe and dismiss on Escape", async ({ page }) => {
  await page.goto("/today?sample=true", { waitUntil: "networkidle" });
  await page.getByRole("button", { name: /Ask Assistant/i }).click();
  await expect(page.getByRole("dialog", { name: /SmogGuard AI Assistant/i })).toBeVisible();
  await expectNoSevereAxe(page);
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog", { name: /SmogGuard AI Assistant/i })).toBeHidden();

  await page.getByRole("button", { name: /Current location:/i }).click();
  await expect(page.getByRole("dialog", { name: /Select location/i })).toBeVisible();
  await expectNoSevereAxe(page);
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog", { name: /Select location/i })).toBeHidden();
});

test("all 4 Setup steps and Impact/Community tabs pass axe", async ({ page }) => {
  await page.goto("/setup", { waitUntil: "networkidle" });
  for (const step of ["1. Location", "2. Family", "3. Rooms", "4. Routine"]) {
    await page.getByRole("tab", { name: step }).click();
    await expectNoSevereAxe(page);
  }
  await page.goto("/impact", { waitUntil: "networkidle" });
  await page.getByRole("tab", { name: /City/i }).click();
  await expectNoSevereAxe(page);
  await page.goto("/community", { waitUntil: "networkidle" });
  await page.getByRole("tab", { name: /School/i }).click();
  await expectNoSevereAxe(page);
});

test("skip-to-main-content link is focusable and targets #main-content", async ({ page }) => {
  await page.goto("/today?sample=true", { waitUntil: "networkidle" });
  await page.keyboard.press("Tab");
  const skipLink = page.locator("a.skip-link");
  await expect(skipLink).toBeFocused();
  expect(await skipLink.getAttribute("href")).toBe("#main-content");
  await expect(page.locator("#main-content")).toBeAttached();
});

test("bottom navigation uses aria-current for active page", async ({ page }) => {
  await page.goto("/today?sample=true", { waitUntil: "networkidle" });
  const todayLink = page
    .getByRole("navigation", { name: /Main navigation/i })
    .getByRole("link", { name: /Today/i });
  await expect(todayLink).toHaveAttribute("aria-current", "page");
  const homeLink = page
    .getByRole("navigation", { name: /Main navigation/i })
    .getByRole("link", { name: /^Home$/i });
  expect(await homeLink.getAttribute("aria-current")).toBeNull();
});

test("html element has lang attribute set to en", async ({ page }) => {
  await page.goto("/today?sample=true", { waitUntil: "networkidle" });
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
});

test("API route returns proper security headers", async ({ request }) => {
  const response = await request.post("/api/ai", {
    data: { task: "ask@v1", input: "What is AQI?" },
    headers: { "Content-Type": "application/json" },
  });
  expect(response.ok()).toBe(true);
  for (const [header, value] of SECURITY_HEADERS) {
    expect(response.headers()[header]).toBe(value);
  }
  expect(response.headers()["content-security-policy"]).toContain("default-src 'self'");
});

test("X-Powered-By header is not exposed", async ({ page }) => {
  const response = await page.goto("/today?sample=true", { waitUntil: "networkidle" });
  expect(response?.headers()["x-powered-by"]).toBeUndefined();
});
