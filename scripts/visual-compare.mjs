// Visual regression (#100): screenshots every example preview of two built sites, the pull request's
// base and its head, in every built-in theme, light and dark, and compares them pixel by pixel.
// Both sites are photographed in the same run, on the same machine and browser, so fonts and
// antialiasing are equal and only the change itself shows up. CI runs it on every pull request
// (.github/workflows/visual.yml).
//
//   node scripts/visual-compare.mjs <base site dir> <head site dir> <report dir>
//
// The report dir gets before, after and diff pictures of every change and summary.md. Exit code 1
// when something changed or an example is gone or renamed, unless VISUAL_CHANGE=1 (the pull request carries the label "visual change").
// Set CHROMIUM to a browser binary if Playwright's own is missing.
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, resolve } from "node:path";
import { chromium } from "playwright";
import pixelmatch from "pixelmatch";
import { PNG } from "pngjs";

const [baseDir, headDir, outDir] = process.argv.slice(2).map(p => p && resolve(p));
if (!outDir) { console.error("usage: node scripts/visual-compare.mjs <base site> <head site> <report dir>"); process.exit(2); }
// A pixel counts as changed above this color distance (pixelmatch's threshold, 0 to 1); a picture counts
// as changed when more than MAX_PIXELS pixels differ, which absorbs single antialiased edge pixels.
const THRESHOLD = 0.1, MAX_PIXELS = 4;
// The themes each site ships (assets/joinery/behaviors/themes.js); only themes in both are compared, a
// theme new in the pull request is listed as new.
const themesOf = async dir => (await import(pathToFileURL(join(dir, "assets/joinery/behaviors/themes.js")).href)).THEMES.map(t => t.value);
const [baseThemes, headThemes] = await Promise.all([themesOf(baseDir), themesOf(headDir)]);
const LOOKS = headThemes.filter(t => baseThemes.includes(t)).flatMap(t => [[t, "light"], [t, "dark"]]);

const TYPES = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".woff2": "font/woff2" };
// Each site on its own local server: module scripts don't load from file:// URLs.
const serve = dir => new Promise(done => {
  const server = createServer(async (req, res) => {
    const path = join(dir, decodeURIComponent(new URL(req.url, "http://x").pathname));
    if (!path.startsWith(dir)) { res.writeHead(403).end(); return; }
    try { res.writeHead(200, { "content-type": TYPES[extname(path)] ?? "application/octet-stream" }).end(await readFile(path)); }
    catch { res.writeHead(404).end(); }
  }).listen(0, "127.0.0.1", () => done({ server, url: `http://127.0.0.1:${server.address().port}` }));
});

// Preview files are numbered per component, so a new or moved example shifts the numbers: pages are
// paired by their title ("Button: Primary · joinery preview") instead.
const byTitle = dir => new Map(readdirSync(join(dir, "examples")).filter(f => f.endsWith(".html")).sort()
  .map(f => [readFileSync(join(dir, "examples", f), "utf8").match(/<title>([^<]*)<\/title>/)?.[1] ?? f, f]));
const [basePages, headPages] = [byTitle(baseDir), byTitle(headDir)];
const pages = [...headPages.keys()];
const removed = [...basePages.keys()].filter(t => !headPages.has(t));
const browser = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {});
const sites = await Promise.all([baseDir, headDir].map(serve));
// Same size, scale, motion and caret for every shot; animations stop at their end state.
const STILL = "*, *::before, *::after { animation-duration: 0s !important; animation-delay: 0s !important; animation-iteration-count: 1 !important; transition-duration: 0s !important; transition-delay: 0s !important; caret-color: transparent !important; }";
// Each page loads once; the looks are switched in place (as the theme switch does), so a run stays short.
const open = async (page, url) => {
  await page.goto(url, { waitUntil: "load" });
  await page.addStyleTag({ content: STILL });
  await page.evaluate(() => document.fonts.ready);
  // Pictures too: a lazy one below the fold, or one not decoded yet, is missing in one of the two shots.
  await page.evaluate(() => Promise.all([...document.images].map(img => { img.loading = "eager"; return img.decode().catch(() => {}); })));
};
const shot = async (page, theme, scheme) => {
  await page.emulateMedia({ colorScheme: scheme, reducedMotion: "reduce" });
  await page.evaluate(([t, s]) => new Promise(done => {
    const r = document.documentElement; r.dataset.theme = t; r.dataset.scheme = s;
    requestAnimationFrame(() => requestAnimationFrame(done));
  }), [theme, scheme]);
  return page.screenshot({ fullPage: true, animations: "disabled" });
};

const changed = [], added = [];
// Four workers, each with a base and a head page. bypassCSP: the pages forbid inline styles, and the
// still-style above is one.
const context = await browser.newContext({ viewport: { width: 800, height: 600 }, deviceScaleFactor: 1, bypassCSP: true });
const queue = [...pages];
const compare = async (base, head, title) => {
  const file = headPages.get(title);
  await Promise.all([open(base, `${sites[0].url}/examples/${basePages.get(title)}`), open(head, `${sites[1].url}/examples/${file}`)]);
  for (const [theme, scheme] of LOOKS) {
    const [a, b] = await Promise.all([shot(base, theme, scheme), shot(head, theme, scheme)]);
    if (a.equals(b)) continue;
    const before = PNG.sync.read(a), after = PNG.sync.read(b);
    const name = `${file.replace(/\.html$/, "")}-${theme}-${scheme}`;
    let pixels = Infinity, diff;
    if (before.width === after.width && before.height === after.height) {
      diff = new PNG({ width: before.width, height: before.height });
      pixels = pixelmatch(before.data, after.data, diff.data, before.width, before.height, { threshold: THRESHOLD });
    }
    if (pixels <= MAX_PIXELS) continue;
    mkdirSync(outDir, { recursive: true });
    writeFileSync(join(outDir, `${name}-before.png`), a);
    writeFileSync(join(outDir, `${name}-after.png`), b);
    if (diff) writeFileSync(join(outDir, `${name}-diff.png`), PNG.sync.write(diff));
    changed.push({ name, pixels: pixels === Infinity ? `size ${before.width}x${before.height} -> ${after.width}x${after.height}` : `${pixels} px` });
  }
};
await Promise.all([1, 2, 3, 4].map(async () => {
  const [base, head] = [await context.newPage(), await context.newPage()];
  for (let title; (title = queue.shift());) {
    if (!basePages.has(title)) { added.push(title); continue; }
    await compare(base, head, title);
  }
}));
changed.sort((a, b) => a.name.localeCompare(b.name));
added.sort();
await browser.close();
for (const { server } of sites) server.close();

const lines = [`# Visual changes`, "", `${pages.length} examples x ${LOOKS.length} looks compared with the base branch.`, ""];
const newThemes = headThemes.filter(t => !baseThemes.includes(t));
if (added.length) lines.push(`New examples (nothing to compare): ${added.join("; ")}`, "");
if (removed.length) lines.push(`Removed examples: ${removed.join("; ")}`, "");
if (newThemes.length) lines.push(`New themes (nothing to compare): ${newThemes.join(", ")}`, "");
lines.push(changed.length ? `${changed.length} pictures changed (before, after and diff in the "visual-report" artifact):` : "No picture changed.", "", ...changed.map(c => `- ${c.name}: ${c.pixels}`));
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "summary.md"), lines.join("\n") + "\n");
console.log(lines.join("\n"));
if ((changed.length || removed.length) && process.env.VISUAL_CHANGE !== "1") {
  // A renamed example is a removed and a new one: its look was compared with nothing.
  console.error(`\n${changed.length} pictures changed, ${removed.length} examples removed or renamed. If this is intended, add the label "visual change" and a CHANGELOG line.`);
  process.exit(1);
}
