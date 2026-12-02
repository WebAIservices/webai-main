/**
 * Captures real screenshots of live portfolio projects into public/projects.
 * Usage: node scripts/capture-project-screenshots.mjs
 * Uses the locally installed Google Chrome via Playwright's "chrome" channel.
 */
import { chromium } from "@playwright/test";
import { mkdir } from "node:fs/promises";
import path from "node:path";

// The CodeInterview landing page shows usage figures we cannot verify, so its
// desktop capture is cropped above that row (clipHeight). The restaurant demo
// (ananteats.vercel.app) is not captured: it currently never leaves its
// loading state.
const targets = [
  { slug: "codeinterview", url: "https://codeinterview-anant.vercel.app", clipHeight: 660 },
  { slug: "ai-compiler", url: "https://ai-based-compiler.vercel.app" },
];

const outRoot = path.resolve("public/projects");
const browser = await chromium.launch({ channel: "chrome" });

for (const target of targets) {
  const dir = path.join(outRoot, target.slug);
  await mkdir(dir, { recursive: true });
  for (const viewport of [
    { name: "desktop", width: 1440, height: 900 },
    { name: "mobile", width: 390, height: 844 },
  ]) {
    const context = await browser.newContext({
      viewport: { width: viewport.width, height: viewport.height },
      deviceScaleFactor: viewport.name === "mobile" ? 2 : 1,
    });
    const page = await context.newPage();
    try {
      await page.goto(target.url, { waitUntil: "networkidle", timeout: 60000 });
      await page.waitForTimeout(2500);
      const file = path.join(dir, `${viewport.name}.png`);
      const clip =
        viewport.name === "desktop" && target.clipHeight
          ? { x: 0, y: 0, width: viewport.width, height: target.clipHeight }
          : undefined;
      await page.screenshot({ path: file, clip });
      console.log("saved", file);
    } catch (error) {
      console.error("failed", target.url, viewport.name, error.message);
    }
    await context.close();
  }
}

await browser.close();
