import { expect, test } from "@playwright/test";

const routes = ["/", "/services", "/services/ai-agents", "/portfolio", "/portfolio/category/business-websites", "/blog", "/contact", "/get-quote", "/about"];

test.describe("mobile layout", () => {
  for (const route of routes) {
    test(`no horizontal overflow on ${route}`, async ({ page }) => {
      await page.goto(route);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      expect(overflow).toBeLessThanOrEqual(0);
    });
  }

  test("the homepage architecture can be traced by touch", async ({ page }) => {
    await page.goto("/");
    const architecture = page.getByRole("group", { name: "Example product architecture", exact: true });
    await expect(architecture.locator("[data-packet]")).toHaveCount(7);
    const web = architecture.getByRole("group", { name: /^Web app/ });
    await web.tap();
    await expect(architecture.locator('[data-edge][stroke-width="2.2"]')).toHaveCount(1);
  });

  test("a project title and link are visible when portfolio opens on a phone", async ({ page }) => {
    await page.goto("/portfolio");
    const firstProject = page.getByRole("list", { name: "Projects" }).getByRole("link").first();
    await expect(firstProject.getByRole("heading", { level: 2 })).toBeInViewport({ ratio: 1 });
    // Cards open the live project in a new tab; the test does not visit third-party sites.
    await expect(firstProject).toHaveAttribute("href", /^https:\/\//);
    await expect(firstProject).toHaveAttribute("target", "_blank");
    await expect(firstProject).toHaveAttribute("rel", /noopener/);
  });

  test("mobile menu opens and navigates", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Open menu" }).click();
    const dialog = page.getByRole("dialog");
    await expect(dialog.getByRole("link", { name: "Industries", exact: true })).toHaveAttribute("href", "/industries");
    await dialog.getByRole("button", { name: "Industries menu" }).click();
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
    const intro = page.getByRole("heading", { level: 1, name: "Let’s connect." });
    const formHeading = page.getByRole("heading", { name: "Send us a message" });
    await expect(intro).toBeVisible();
    const [formBox, introBox] = await Promise.all([form.boundingBox(), intro.boundingBox()]);
    expect(introBox!.y).toBeGreaterThan(formBox!.y + formBox!.height);
    await expect(intro).toHaveCSS("font-size", "18px");
    await expect(formHeading).toBeInViewport();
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
