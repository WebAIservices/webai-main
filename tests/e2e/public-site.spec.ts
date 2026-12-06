import { expect, test } from "@playwright/test";

test.describe("public website", () => {
  test("home page renders the hero, primary CTA and one H1", async ({ page }) => {
    await page.setViewportSize({ width: 1264, height: 630 });
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Let's build digital experiences");
    const cta = page.getByRole("link", { name: /Start your project/ });
    await expect(cta).toHaveAttribute("href", "/get-quote");
    await expect(cta).toBeInViewport({ ratio: 1 });
    await expect(page.getByText("From high-performance websites to scalable software", { exact: false })).toHaveCount(0);

    const architecture = page.getByRole("group", { name: "Example product architecture", exact: true });
    await expect(architecture).toBeInViewport({ ratio: 1 });
    await expect(architecture.locator("[data-edge]")).toHaveCount(7);
    await expect(architecture.locator("[data-packet]")).toHaveCount(7);
    await page.emulateMedia({ reducedMotion: "reduce" });
    await expect(architecture.locator("[data-packet]")).toHaveCount(0);
    await architecture.getByRole("group", { name: /^API layer/ }).focus();
    await expect(architecture.locator('[data-edge][stroke-width="2.2"]')).toHaveCount(6);
  });

  test("industry and technology heroes each offer one quote action", async ({ page }) => {
    for (const route of ["/industries/real-estate", "/technologies/react"]) {
      await page.goto(route);
      const hero = page.locator("main > section").first();
      const quoteLinks = hero.locator('a[href="/get-quote"]');
      await expect(quoteLinks).toHaveCount(1);
      await expect(quoteLinks).toHaveAccessibleName(/get a quote/i);
    }
  });

  test("portfolio opens on its projects and keeps category navigation", async ({ page }) => {
    await page.setViewportSize({ width: 1264, height: 630 });
    await page.goto("/portfolio");
    await expect(page.getByRole("heading", { level: 1, name: "Portfolio" })).toBeVisible();
    const projects = page.getByRole("list", { name: "Projects" });
    await expect(projects.getByRole("heading").first()).toBeInViewport({ ratio: 1 });

    const category = page.getByRole("navigation", { name: "Project categories" }).getByRole("link", { name: "Business Websites" });
    await category.click();
    await expect(page).toHaveURL(/\/portfolio\/category\/business-websites$/);
    await expect(projects.getByRole("heading").first()).toBeInViewport({ ratio: 1 });
  });

  test("mega menu opens from the keyboard and links to a service page", async ({ page }) => {
    await page.goto("/");
    const trigger = page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Services", exact: true });
    await trigger.focus();
    await page.keyboard.press("ArrowDown");
    await expect(trigger).toHaveAttribute("aria-expanded", "true");
    await page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "AI Agents" }).click();
    await expect(page).toHaveURL(/\/services\/ai-agents$/);
    await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
  });

  test("Portfolio opens its menu on hover and links to all projects on click", async ({ page }) => {
    await page.goto("/");
    const nav = page.getByRole("navigation", { name: "Main" });
    const portfolio = nav.getByRole("link", { name: "Portfolio", exact: true });
    await expect(async () => {
      await page.mouse.move(0, 0);
      await portfolio.hover();
      await expect(portfolio).toHaveAttribute("aria-expanded", "true", { timeout: 1000 });
    }).toPass({ timeout: 8000 });
    const banner = nav.getByRole("link", { name: /Zafiro Indio/ });
    await expect(banner).toBeVisible();
    await expect(banner).toHaveAttribute("href", "/portfolio/zafiroindio");
    await portfolio.click();
    await expect(page).toHaveURL(/\/portfolio$/);
    await expect(portfolio).toHaveAttribute("aria-expanded", "false");
  });

  test("unknown taxonomy slugs return a real 404", async ({ request }) => {
    expect((await request.get("/services/does-not-exist")).status()).toBe(404);
    expect((await request.get("/technologies/react")).status()).toBe(200);
  });

  test("sitemap and robots are served", async ({ request }) => {
    const sitemap = await request.get("/sitemap.xml");
    expect(sitemap.status()).toBe(200);
    const xml = await sitemap.text();
    expect(xml).toContain("/services/web-development");
    expect(xml).toContain("/get-quote</loc>");
    expect(xml).not.toContain("/contact</loc>");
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
  test("Get a Quote is the only enquiry link in the header and footer", async ({ page, request }) => {
    for (const legacy of ["/contact", "/get-quote/thank-you"]) {
      const response = await request.get(legacy, { maxRedirects: 0 });
      expect(response.status()).toBe(308);
      expect(response.headers().location).toBe("/get-quote");
    }
    await page.goto("/");
    const header = page.getByRole("banner");
    const footer = page.getByRole("contentinfo");
    await expect(header.getByRole("link", { name: /^Contact/i })).toHaveCount(0);
    await expect(footer.getByRole("link", { name: /^Contact/i })).toHaveCount(0);
    await expect(footer.getByRole("link", { name: "Get a Quote", exact: true })).toHaveAttribute("href", "/get-quote");
    await header.getByRole("link", { name: "Get a Quote", exact: true }).click();
    await expect(page).toHaveURL(/\/get-quote$/);
    const intro = page.getByRole("heading", { level: 1, name: "Let’s connect." });
    const formHeading = page.getByRole("heading", { name: "Send us a message" });
    await expect(intro).toBeVisible();
    await expect(page.locator(".quote-conversation")).toBeVisible();
    await expect(formHeading).toBeVisible();
    const [introBox, formHeadingBox] = await Promise.all([intro.boundingBox(), formHeading.boundingBox()]);
    expect(formHeadingBox!.x).toBeGreaterThan(introBox!.x + introBox!.width);
    expect(formHeadingBox!.y).toBeCloseTo(introBox!.y, 0);
    await expect(page.getByRole("form", { name: "Project enquiry" })).toHaveCount(1);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", /\/get-quote$/);
  });

  test("the enquiry form has five fields and shows accessible validation errors", async ({ page }) => {
    await page.setViewportSize({ width: 1264, height: 630 });
    await page.goto("/get-quote");
    const form = page.getByRole("form", { name: "Project enquiry" });
    const submitButton = form.getByRole("button", { name: "Send Message" });
    await expect(form.getByRole("textbox")).toHaveCount(5);
    await expect(submitButton).toBeInViewport({ ratio: 1 });
    const [name, email, phone, company, message, submit] = await Promise.all([
      form.getByLabel("Full Name").boundingBox(),
      form.getByLabel("Email Address").boundingBox(),
      form.getByLabel("Phone Number").boundingBox(),
      form.getByLabel("Company / Business Name").boundingBox(),
      form.getByLabel("What would you like to discuss?").boundingBox(),
      submitButton.boundingBox(),
    ]);
    expect(email!.y).toBeCloseTo(phone!.y, 0);
    expect(email!.x).toBeLessThan(phone!.x);
    for (const box of [company!, message!, submit!]) expect(box.width).toBeCloseTo(name!.width, 0);

    await submitButton.click();
    await expect(page.getByText("Your name is required.")).toBeVisible();
    await expect(page.getByText("Enter a valid email address.")).toBeVisible();
    await expect(page.getByText("A message is required.")).toBeVisible();
    await expect(form.getByLabel("Full Name")).toHaveAttribute("aria-invalid", "true");
    await expect(form.getByLabel("Full Name")).toBeFocused();
  });

  test("an enquiry with just the required fields reaches the backend", async ({ page }) => {
    await page.goto("/get-quote");
    const form = page.getByRole("form", { name: "Project enquiry" });
    await form.getByLabel("Full Name").fill("Playwright Test");
    await form.getByLabel("Email Address").fill("playwright@example.test");
    await form.getByLabel("What would you like to discuss?").fill("We need a website.");
    // The server rejects submissions completed in under 2.5 s (bot heuristic).
    await page.waitForTimeout(2600);
    await form.getByRole("button", { name: "Send Message" }).click();

    if (process.env.E2E_NO_BACKEND === "1") {
      await expect(page.getByRole("alert").filter({ hasText: "could not send your enquiry" })).toBeVisible();
      return;
    }
    await expect(page).toHaveURL(/\/get-quote$/);
    await expect(page.getByRole("status").filter({ hasText: "Thank you for reaching out!" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Thank you for reaching out!" })).toBeFocused();
  });

  test("a failed request preserves values and can be retried without duplicate in-flight requests", async ({ page }) => {
    let attempts = 0;
    let finishFailure!: () => void;
    const failure = new Promise<void>((resolve) => { finishFailure = resolve; });
    await page.route("**/v1/quote", async (route) => {
      if (route.request().method() !== "POST") return route.continue();
      attempts += 1;
      if (attempts > 1) return route.continue();
      await failure;
      await route.fulfill({
        status: 503,
        json: { ok: false, error: { code: "service_unavailable", message: "Please try again shortly." } },
        headers: { "Access-Control-Allow-Origin": "*" },
      });
    });

    await page.goto("/get-quote");
    const form = page.getByRole("form", { name: "Project enquiry" });
    const phone = form.getByLabel("Phone Number");
    const message = form.getByLabel("What would you like to discuss?");
    await form.getByLabel("Full Name").fill("Playwright Retry");
    await form.getByLabel("Email Address").fill("playwright-retry@example.test");
    await form.getByLabel("Company / Business Name").fill("Example");
    await phone.fill("+44 20 7946 0000");
    await message.fill("We need a mobile app.");
    await page.waitForTimeout(2600);
    try {
      await form.getByRole("button", { name: "Send Message" }).click();
      await expect(form.getByRole("button", { name: "Sending Message..." })).toBeDisabled();
      await form.evaluate((element: HTMLFormElement) => element.requestSubmit());
      await expect.poll(() => attempts).toBe(1);
    } finally {
      finishFailure();
    }
    await expect(form.getByRole("alert")).toHaveText("Please try again shortly.");
    await expect(phone).toHaveValue("+44 20 7946 0000");
    await expect(message).toHaveValue("We need a mobile app.");
    await expect(page.getByRole("heading", { name: "Thank you for reaching out!" })).toHaveCount(0);
    await form.getByRole("button", { name: "Send Message" }).click();
    await expect.poll(() => attempts).toBe(2);
    if (process.env.E2E_NO_BACKEND !== "1") {
      await expect(page.getByRole("heading", { name: "Thank you for reaching out!" })).toBeVisible();
    }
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
