import { expect, test } from "@playwright/test";

test.describe("public website", () => {
  test("home page renders the hero, primary CTA and one H1", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
    await expect(page.getByRole("heading", { level: 1 })).toContainText("We build digital experiences");
    await expect(page.getByRole("link", { name: /Start your project/ })).toHaveAttribute("href", "/get-quote");
  });

  test("mega menu opens from the keyboard and links to a service page", async ({ page }) => {
    await page.goto("/");
    const trigger = page.getByRole("navigation", { name: "Main" }).getByRole("button", { name: "Services" });
    await trigger.focus();
    await page.keyboard.press("Enter");
    await expect(trigger).toHaveAttribute("aria-expanded", "true");
    await page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "AI Agents" }).click();
    await expect(page).toHaveURL(/\/services\/ai-agents$/);
    await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
  });

  test("unknown taxonomy slugs return a real 404", async ({ request }) => {
    expect((await request.get("/services/does-not-exist")).status()).toBe(404);
    expect((await request.get("/technologies/react")).status()).toBe(200);
  });

  test("sitemap and robots are served", async ({ request }) => {
    const sitemap = await request.get("/sitemap.xml");
    expect(sitemap.status()).toBe(200);
    expect(await sitemap.text()).toContain("/services/web-development");
    expect((await request.get("/robots.txt")).status()).toBe(200);
  });

  test("structured data is present on service pages", async ({ page }) => {
    await page.goto("/services/web-development");
    const types = await page.locator('script[type="application/ld+json"]').allTextContents();
    const joined = types.join(" ");
    expect(joined).toContain('"@type":"Service"');
    expect(joined).toContain('"@type":"BreadcrumbList"');
    expect(joined).not.toContain("aggregateRating");
  });
});

test.describe("forms", () => {
  test("contact form shows validation errors", async ({ page }) => {
    await page.goto("/contact");
    await page.getByRole("button", { name: "Send message" }).click();
    await expect(page.getByText("Your name is required.")).toBeVisible();
    await expect(page.getByText("Enter a valid email address.")).toBeVisible();
  });

  test("multi-step quote form submits and lands on the thank-you page", async ({ page }) => {
    await page.goto("/get-quote?service=mvp-development");
    await page.getByLabel("Full name").fill("Playwright Test");
    await page.getByLabel("Business email").fill("playwright@example.com");
    await page.getByLabel("Country").selectOption("Canada");
    await page.getByRole("button", { name: "Continue" }).click();

    await expect(page.getByRole("heading", { name: /Your project/ })).toBeVisible();
    await expect(page.getByRole("checkbox", { name: "MVP Development" })).toBeChecked();
    await page.getByRole("radio", { name: "$5,000–$10,000" }).check();
    await page.getByRole("radio", { name: "Within 1–3 months" }).check();
    await page.getByRole("button", { name: "Continue" }).click();

    await page.getByLabel("Tell us about the project").fill("An end-to-end test of the quote form: we need an MVP for appointment booking.");
    await page.getByRole("radio", { name: "Email" }).check();
    await page.getByRole("checkbox", { name: /I agree/ }).check();
    // The server rejects submissions completed in under 2.5 s (bot heuristic).
    await page.waitForTimeout(2600);
    await page.getByRole("button", { name: "Send enquiry" }).click();

    if (process.env.E2E_NO_BACKEND === "1") {
      // Production build without Supabase: the form must refuse honestly, never fake success.
      await expect(page.getByRole("alert").filter({ hasText: "could not send your enquiry" })).toBeVisible();
      return;
    }
    await expect(page).toHaveURL(/\/get-quote\/thank-you\?ref=/);
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Thank you");
  });
});

test.describe("dashboard access", () => {
  test("unauthenticated visitors are sent to the sign-in page", async ({ page }) => {
    await page.goto("/dashboard/leads");
    await expect(page).toHaveURL(/\/login/);
  });

  test("dashboard is excluded from indexing", async ({ request }) => {
    const res = await request.get("/dashboard", { maxRedirects: 0 });
    expect(res.headers()["x-robots-tag"]).toContain("noindex");
  });
});
