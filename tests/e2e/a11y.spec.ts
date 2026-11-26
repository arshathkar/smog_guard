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
    expect(response?.headers()["x-content-type-options"]).toBe("nosniff");
    expect(response?.headers()["x-frame-options"]).toBe("DENY");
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
