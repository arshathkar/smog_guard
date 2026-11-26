import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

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

for (const route of ROUTES) {
  test(`route ${route} renders without critical or serious axe violations`, async ({ page }) => {
    const response = await page.goto(route, { waitUntil: "networkidle" });
    expect(response?.ok()).toBe(true);
    await expect(page.locator("h1").first()).toBeVisible();

    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .analyze();

    const severe = results.violations.filter(
      (v) => v.impact === "critical" || v.impact === "serious",
    );
    expect(severe, JSON.stringify(severe, null, 2)).toEqual([]);
  });
}
