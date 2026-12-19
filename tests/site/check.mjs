// Checks the built docs site (npm run site) in a real browser:
// axe-core (WCAG 2.2 A/AA) on every page, previews included, in every theme light and dark for the
// index, the themes page and one entry; every other page in plain light and dark. Also fails on
// console errors (a CSP violation shows up there), broken internal links and missing skip links.
//   node tests/site/check.mjs [--shots <dir>]
import { createServer } from "node:http";
import { readFileSync, readdirSync, existsSync, mkdirSync } from "node:fs";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

const root = fileURLToPath(new URL("../../site/", import.meta.url));
const axeSource = readFileSync(fileURLToPath(new URL("../../node_modules/axe-core/axe.min.js", import.meta.url)), "utf8");
const themes = JSON.parse(readFileSync(new URL("../../packages/python/src/joinery/themes.json", import.meta.url), "utf8")).map(t => t.value ?? t.name);
const shots = process.argv.includes("--shots") ? process.argv[process.argv.indexOf("--shots") + 1] : null;
if (shots) mkdirSync(shots, { recursive: true });

const TYPES = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript", ".json": "application/json" };
const server = createServer((req, res) => {
  const path = normalize(decodeURIComponent(new URL(req.url, "http://x").pathname)).replace(/^(\.\.[/\\])+/, "");
  const file = join(root, path.endsWith("/") ? path + "index.html" : path);
  if (!file.startsWith(root) || !existsSync(file)) { res.writeHead(404).end("not found"); return; }
  res.writeHead(200, { "content-type": TYPES[extname(file)] ?? "application/octet-stream" }).end(readFileSync(file));
}).listen(0);
const base = `http://127.0.0.1:${server.address().port}/`;

const pages = readdirSync(root).filter(f => f.endsWith(".html"));
const full = new Set(["index.html", "themes.html", "dialog.html", "button.html"]);
const browser = await chromium.launch();
const problems = [];
let runs = 0;
const seenLinks = new Set();

for (const page of [...pages, ...readdirSync(join(root, "compare")).slice(0, 1).map(f => `compare/${f}`)]) {
  const looks = full.has(page) ? themes.flatMap(t => [[t, "light"], [t, "dark"]]) : [["plain", "light"], ["plain", "dark"]];
  for (const [theme, scheme] of looks) {
    const context = await browser.newContext({ colorScheme: scheme });
    await context.addInitScript(([t, s]) => { try { localStorage.setItem("joinery-theme", JSON.stringify({ theme: t, scheme: s })); } catch {} }, [theme, scheme]);
    const tab = await context.newPage();
    tab.on("console", m => { if (m.type() === "error") problems.push(`${page} ${theme}/${scheme}: console: ${m.text()}`); });
    tab.on("pageerror", e => problems.push(`${page} ${theme}/${scheme}: ${e.message}`));
    await tab.goto(base + page, { waitUntil: "load" });
    for (const frame of tab.frames()) await frame.waitForLoadState("load").catch(() => {});
    // Lazy previews: load them all before axe looks inside.
    await tab.evaluate(() => { for (const f of document.querySelectorAll("iframe[loading=lazy]")) f.loading = "eager"; });
    await tab.waitForTimeout(300);
    for (const frame of tab.frames()) await frame.waitForLoadState("load").catch(() => {});
    // evaluate, not a script tag: the page's CSP rightly refuses inline scripts.
    for (const frame of tab.frames()) await frame.evaluate(axeSource).catch(() => {});
    // Each preview is its own document (a real page embeds one component, not ten), so axe runs per
    // document: the docs page, then every preview frame on it.
    const violations = [];
    for (const frame of tab.frames()) {
      const where = frame === tab.mainFrame() ? "" : ` [${frame.url().split("/").pop()}]`;
      // In a preview, a card's h3 has no h2 above it: its level belongs to the page that uses it.
      const rules = frame === tab.mainFrame() ? {} : { "heading-order": { enabled: false } };
      const found = await frame.evaluate(async rules => (await window.axe.run(document, {
        rules,
        runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"] },
        resultTypes: ["violations"], iframes: false,
      })).violations.map(v => `${v.id}: ${v.nodes.slice(0, 3).map(n => n.target.join(" ")).join(" | ")}`), rules).catch(e => [`axe failed: ${e.message}`]);
      violations.push(...found.map(v => v + where));
    }
    runs++;
    for (const v of violations) problems.push(`${page} ${theme}/${scheme}: ${v}`);
    if (theme === "plain" && scheme === "light") {
      if (!(await tab.$("a.site-skip[href='#main']"))) problems.push(`${page}: no skip link`);
      for (const href of await tab.$$eval("a[href]", as => as.map(a => a.getAttribute("href")))) {
        if (/^(https?:|#)/.test(href) || seenLinks.has(page + href)) continue;
        seenLinks.add(page + href);
        const target = new URL(href, base + page).pathname.slice(1);
        if (!existsSync(join(root, target))) problems.push(`${page}: broken link ${href}`);
      }
    }
    if (shots && full.has(page) && scheme === "light" || shots && page === "button.html") {
      await tab.screenshot({ path: join(shots, `${page.replace(/[/.]/g, "-")}${theme}-${scheme}.png`), fullPage: page !== "themes.html" });
    }
    await context.close();
  }
}
await browser.close();
server.close();
console.log(`site check: ${pages.length} pages, ${runs} axe runs`);
if (problems.length) { console.error(problems.join("\n")); process.exit(1); }
