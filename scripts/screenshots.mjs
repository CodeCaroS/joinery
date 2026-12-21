// README pictures, taken from the generated gallery so they always show the current components and themes.
// Run after `npm run docs`: `npm run screenshots`. Set CHROMIUM to a browser binary if Playwright's own is missing.
import { mkdirSync } from "node:fs";
import { fileURLToPath, pathToFileURL } from "node:url";
import { chromium } from "playwright";

const gallery = pathToFileURL(fileURLToPath(new URL("../docs/gallery.html", import.meta.url))).href;
const out = fileURLToPath(new URL("../docs/screenshots/", import.meta.url));
const SHOTS = [
  { file: "gallery-plain-light.png", theme: "plain", scheme: "light" },
  { file: "gallery-plain-dark.png", theme: "plain", scheme: "dark" },
];

mkdirSync(out, { recursive: true });
const browser = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {});
for (const { file, theme, scheme } of SHOTS) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 2, colorScheme: scheme, reducedMotion: "reduce" });
  await page.goto(gallery);
  // Through the gallery's own switches, so their pressed state matches the picture.
  await page.click(`[data-set="theme"] [data-value="${theme}"]`);
  await page.click(`[data-set="scheme"] [data-value="${scheme}"]`);
  // The UndoToast example is fixed to the viewport and would cover the components below it.
  await page.addStyleTag({ content: ".jn-undo-toast { display: none !important; }" });
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: out + file });
  await page.close();
  console.log(`screenshots: ${file}`);
}
await browser.close();
