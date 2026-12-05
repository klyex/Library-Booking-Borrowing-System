import { chromium } from "playwright";

const baseUrl = process.env.PUBLIC_PAGES_BASE_URL ?? "http://localhost:3000";
const widths = [320, 375, 390, 440, 768, 1024, 1440, 1920];
const routes = ["/", "/login", "/register"];

function parseRgb(value) {
  const match = value.match(/rgba?\(([^)]+)\)/);
  return match ? match[1].split(",").slice(0, 3).map(Number) : null;
}

function luminance(rgb) {
  const channels = rgb.map((channel) => channel / 255).map((channel) => (channel <= 0.03928 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4));
  return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
}

function contrast(foreground, background) {
  const foregroundRgb = parseRgb(foreground);
  const backgroundRgb = parseRgb(background);
  if (!foregroundRgb || !backgroundRgb) return null;
  const foregroundLuminance = luminance(foregroundRgb);
  const backgroundLuminance = luminance(backgroundRgb);
  return (Math.max(foregroundLuminance, backgroundLuminance) + 0.05) / (Math.min(foregroundLuminance, backgroundLuminance) + 0.05);
}

const browser = await chromium.launch({ headless: true, channel: "chrome" });
const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
const failures = [];

for (const route of routes) {
  for (const width of widths) {
    await page.setViewportSize({ width, height: 844 });
    await page.goto(`${baseUrl}${route}`, { waitUntil: "networkidle" });
    await page.mouse.move(2, 2);

    const result = await page.evaluate(() => {
      const actionSelectors = ".public-primary-button,.public-secondary-button,.public-cta-button,button[type=submit]";
      const actions = [...document.querySelectorAll(actionSelectors)].filter((element) => element.offsetWidth || element.offsetHeight).map((element) => {
        const styles = getComputedStyle(element);
        return { text: element.textContent?.trim(), color: styles.color, background: styles.backgroundColor };
      });
      return {
        actions,
        overflow: document.documentElement.scrollWidth > window.innerWidth,
        headingCount: document.querySelectorAll("h1").length,
      };
    });

    if (result.overflow) failures.push(`${route} at ${width}px has horizontal overflow`);
    if (result.headingCount !== 1) failures.push(`${route} at ${width}px has ${result.headingCount} h1 elements`);
    for (const action of result.actions) {
      const ratio = contrast(action.color, action.background);
      if (ratio === null || ratio < 4.5) failures.push(`${route} at ${width}px action "${action.text}" has contrast ${ratio ?? "unknown"}`);
    }
  }
}

await browser.close();
if (failures.length) {
  console.error(failures.join("\n"));
  process.exit(1);
}
console.log(`PASS ${routes.length * widths.length} public route/viewport checks: visible action contrast, one h1, and no horizontal overflow.`);
