import { expect, test } from "@playwright/test";

const routes = ["/", "/services", "/services/ai-agents", "/portfolio", "/portfolio/codeinterview", "/blog", "/contact", "/get-quote", "/about"];

test.describe("mobile layout", () => {
  for (const route of routes) {
    test(`no horizontal overflow on ${route}`, async ({ page }) => {
      await page.goto(route);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      expect(overflow).toBeLessThanOrEqual(0);
    });
  }

  test("mobile menu opens and navigates", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Open menu" }).click();
    const dialog = page.getByRole("dialog");
    await dialog.getByRole("button", { name: "Industries" }).click();
    await dialog.getByRole("link", { name: "Healthcare" }).click();
    // Generous timeout: in `next dev` the first visit to a route compiles it.
    await expect(page).toHaveURL(/\/industries\/healthcare$/, { timeout: 60_000 });
  });
});
