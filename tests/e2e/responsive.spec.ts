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

  test("the mobile Get a Quote button opens a vertically stacked enquiry form", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Open menu" }).click();
    const dialog = page.getByRole("dialog");
    await expect(dialog.getByRole("link", { name: /^Contact/i })).toHaveCount(0);
    await dialog.getByRole("link", { name: "Get a Quote", exact: true }).click();
    await expect(page).toHaveURL(/\/get-quote$/);
    const form = page.getByRole("form", { name: "Project enquiry" });
    await expect(form.getByRole("textbox")).toHaveCount(5);
    const fields = await form.getByRole("textbox").evaluateAll((elements) => elements.map((element) => {
      const { x, y, width, height } = element.getBoundingClientRect();
      return { x, y, width, height };
    }));
    expect(fields).toHaveLength(5);
    for (let index = 1; index < fields.length; index += 1) {
      expect(fields[index]!.x).toBeCloseTo(fields[0]!.x, 0);
      expect(fields[index]!.width).toBeCloseTo(fields[0]!.width, 0);
      expect(fields[index]!.y).toBeGreaterThan(fields[index - 1]!.y + fields[index - 1]!.height);
    }
    const button = await form.getByRole("button", { name: "Send Message" }).boundingBox();
    expect(button!.width).toBeCloseTo(fields[0]!.width, 0);
    expect(button!.height).toBeGreaterThanOrEqual(44);
  });
});
