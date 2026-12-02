/**
 * Signs in to the DEVELOPMENT demo mode and captures dashboard pages.
 * Requires `next dev` without Supabase credentials.
 *
 *   node scripts/dashboard-screenshots.mjs <outDir> [role=Anant] [width=1440] path1 path2 ...
 */
import { chromium } from "@playwright/test";

const [out, role = "Anant", width = "1440", ...paths] = process.argv.slice(2);
const base = process.env.BASE_URL ?? "http://localhost:3000";
const browser = await chromium.launch({ channel: "chrome" });
const context = await browser.newContext({ viewport: { width: Number(width), height: 900 } });
const page = await context.newPage();
const issues = [];
page.on("console", (m) => m.type() === "error" && issues.push(`console: ${m.text().slice(0, 240)}`));
page.on("pageerror", (e) => issues.push(`pageerror: ${e.message.slice(0, 240)}`));

async function visit(url) {
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      await page.goto(url, { waitUntil: "networkidle", timeout: 120000 });
      return;
    } catch (error) {
      console.log("retry", url, String(error.message).split("\n")[0]);
      await page.waitForTimeout(3000);
    }
  }
}

await visit(`${base}/login`);
await page.getByRole("button", { name: new RegExp(role) }).click();
await page.waitForURL("**/dashboard**", { timeout: 60000 });

for (const path of paths.length ? paths : ["/dashboard"]) {
  await visit(base + path);
  await page.waitForTimeout(700);
  const name = path.replace(/^\/dashboard\/?/, "").replace(/[/?=&]+/g, "-") || "overview";
  await page.screenshot({ path: `${out}/${role.toLowerCase()}-${width}-${name}.png`, fullPage: true });
  const h1 = await page.locator("h1").first().textContent().catch(() => "-");
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
  console.log(`${path} -> ${page.url().replace(base, "")} | h1: ${h1} | overflowX: ${overflow}`);
}
console.log(issues.length ? issues.join("\n") : "no console errors");
await browser.close();
