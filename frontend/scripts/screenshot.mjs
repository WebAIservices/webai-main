/**
 * Visual QA helper: captures full-page screenshots of routes at several
 * viewports and reports console errors, page errors, failed requests and
 * horizontal overflow.
 *
 *   node scripts/screenshot.mjs --base http://localhost:3000 --out <dir> \
 *     --viewports desktop,tablet,mobile /  /services /portfolio
 */
import { chromium } from "@playwright/test";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

const args = process.argv.slice(2);
const opt = (name, fallback) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? args.splice(i, 2)[1] : fallback;
};
const flag = (name) => {
  const i = args.indexOf(`--${name}`);
  if (i >= 0) {
    args.splice(i, 1);
    return true;
  }
  return false;
};

const base = opt("base", "http://localhost:3000");
const out = path.resolve(opt("out", "screenshots"));
const viewportNames = opt("viewports", "desktop,mobile").split(",");
const fullPage = !flag("viewport-only");
const reducedMotion = flag("reduced-motion");
const routes = args.length ? args : ["/"];

const viewports = {
  wide: { width: 1920, height: 1080 },
  desktop: { width: 1440, height: 900 },
  laptop: { width: 1024, height: 768 },
  tablet: { width: 768, height: 1024 },
  mobile: { width: 390, height: 844 },
  small: { width: 320, height: 640 },
};

await mkdir(out, { recursive: true });
const browser = await chromium.launch({ channel: "chrome" });
const report = [];

for (const vpName of viewportNames) {
  const viewport = viewports[vpName];
  if (!viewport) throw new Error(`Unknown viewport ${vpName}`);
  const context = await browser.newContext({
    viewport,
    deviceScaleFactor: 1,
    reducedMotion: reducedMotion ? "reduce" : "no-preference",
  });
  for (const route of routes) {
    const page = await context.newPage();
    const issues = [];
    page.on("console", (msg) => {
      if (msg.type() === "error" || msg.type() === "warning") issues.push(`console.${msg.type()}: ${msg.text().slice(0, 300)}`);
    });
    page.on("pageerror", (err) => issues.push(`pageerror: ${err.message.slice(0, 300)}`));
    page.on("requestfailed", (req) => {
      const url = req.url();
      if (!url.includes("_next/webpack-hmr") && !url.includes("__nextjs")) issues.push(`requestfailed: ${url} ${req.failure()?.errorText}`);
    });
    page.on("response", (res) => {
      if (res.status() >= 400 && !res.url().includes("favicon")) issues.push(`http ${res.status()}: ${res.url()}`);
    });
    const started = Date.now();
    let status = 0;
    try {
      const res = await page.goto(base + route, { waitUntil: "networkidle", timeout: 120000 });
      status = res?.status() ?? 0;
    } catch (e) {
      issues.push(`navigation: ${e.message.split("\n")[0]}`);
    }
    await page.waitForTimeout(2000); // let hydration finish
    // Scroll through the page so scroll-triggered reveals run before capture.
    await page.evaluate(async () => {
      const step = Math.max(200, Math.floor(window.innerHeight * 0.7));
      for (let y = 0; y < document.documentElement.scrollHeight; y += step) {
        window.scrollTo(0, y);
        await new Promise((r) => setTimeout(r, 250));
      }
      window.scrollTo(0, 0);
    });
    await page.waitForTimeout(900);
    // Full-page capture can catch scroll reveals mid-fade; real scrolling was verified separately.
    await page.addStyleTag({ content: "[data-reveal]{opacity:1!important;transform:none!important}" });
    const metrics = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      clientWidth: document.documentElement.clientWidth,
      height: document.documentElement.scrollHeight,
      h1: [...document.querySelectorAll("h1")].map((h) => h.textContent?.trim().slice(0, 80)),
      title: document.title,
      overflowing: [...document.querySelectorAll("body *")]
        .filter((el) => {
          const r = el.getBoundingClientRect();
          if (!(r.right > document.documentElement.clientWidth + 1 && r.width > 0)) return false;
          if (getComputedStyle(el).position === "fixed") return false;
          // Ignore content inside intentionally scrollable or clipped containers.
          for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) {
            const s = getComputedStyle(p);
            if (["auto", "scroll", "hidden", "clip"].includes(s.overflowX)) return false;
          }
          return true;
        })
        .slice(0, 5)
        .map((el) => `${el.tagName.toLowerCase()}.${String(el.className).slice(0, 60)}`),
    }));
    const file = path.join(out, `${vpName}${route === "/" ? "-home" : route.replace(/\//g, "-")}.png`);
    await page.screenshot({ path: file, fullPage });
    report.push({
      viewport: vpName,
      route,
      status,
      ms: Date.now() - started,
      title: metrics.title,
      h1: metrics.h1,
      overflowX: metrics.scrollWidth > metrics.clientWidth ? `${metrics.scrollWidth}>${metrics.clientWidth}` : "none",
      overflowing: metrics.overflowing,
      height: metrics.height,
      issues,
      file,
    });
    await page.close();
  }
  await context.close();
}

await browser.close();
await writeFile(path.join(out, "report.json"), JSON.stringify(report, null, 2));
for (const r of report) {
  console.log(
    `[${r.viewport}] ${r.route} -> ${r.status} ${r.ms}ms h1=${JSON.stringify(r.h1)} overflowX=${r.overflowX}${r.overflowing.length ? " " + JSON.stringify(r.overflowing) : ""}`,
  );
  for (const issue of r.issues) console.log(`    ! ${issue}`);
}
