// Checks the built docs site (npm run site) in a real browser:
// axe-core (WCAG 2.2 A/AA) on every page, previews included, in every theme light and dark for the
// index, the themes page and one entry; every other page in plain light and dark. Also fails on
// console errors (a CSP violation shows up there), broken internal links and missing skip links.
//   node tests/site/check.mjs [--shots <dir>]
import { createServer } from "node:http";
import { readFileSync, readdirSync, existsSync, mkdirSync } from "node:fs";
import { availableParallelism } from "node:os";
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
const full = new Set(["index.html", "elements.html", "themes.html", "dialog.html", "button.html"]);
const browser = await chromium.launch();
const problems = [];
let runs = 0;
const seenLinks = new Set();

// Every page: the full pages in every theme, the others in plain light and dark, the compare pages
// (each already shows its example in every theme) once.
const compare = readdirSync(join(root, "compare")).filter(f => f.endsWith(".html")).map(f => `compare/${f}`);
const work = [...pages, ...compare];
const checkPage = async page => {
  const looks = full.has(page) ? themes.flatMap(t => [[t, "light"], [t, "dark"]])
    : page.startsWith("compare/") ? [["plain", "light"]] : [["plain", "light"], ["plain", "dark"]];
  for (const [theme, scheme] of looks) {
    const context = await browser.newContext({ colorScheme: scheme });
    await context.addInitScript(([t, s]) => { try { localStorage.setItem("joinery-theme", JSON.stringify({ theme: t, scheme: s })); } catch {} }, [theme, scheme]);
    const tab = await context.newPage();
    // The playground's frames show what an agent got wrong; evals/ scores them, so they are not checked here.
    const frames = () => tab.frames().filter(f => !f.url().includes("/playground/"));
    // CSP violations are recorded in every frame by an event listener (an init script runs in each
    // frame before the page). axe itself sets inline styles while it measures; those come from code
    // run by evaluate (no source file), so only violations with a source file count. The console's
    // CSP messages don't say who caused them, so they are left to the listener.
    await context.addInitScript(() => {
      window.__cspViolations = [];
      document.addEventListener("securitypolicyviolation", e => {
        if (e.sourceFile) window.__cspViolations.push(`${e.violatedDirective} at ${e.sourceFile.split("/").pop()}:${e.lineNumber} ${e.sample}`);
      });
    });
    tab.on("console", m => {
      if (m.type() !== "error" || /Content Security Policy/.test(m.text())) return;
      problems.push(`${page} ${theme}/${scheme}: console: ${m.text()}`);
    });
    tab.on("pageerror", e => problems.push(`${page} ${theme}/${scheme}: ${e.message}`));
    await tab.goto(base + page, { waitUntil: "load" });
    // Lazy previews: load them all before axe looks inside. Not waited for until then: a preview that has not
    // started to load never reaches "load", and each one would cost 30 seconds.
    await tab.evaluate(() => { for (const f of document.querySelectorAll("iframe[loading=lazy]")) f.loading = "eager"; });
    await tab.waitForTimeout(300);
    for (const frame of frames()) await frame.waitForLoadState("load").catch(() => {});
    // evaluate, not a script tag: the page's CSP rightly refuses inline scripts.
    for (const frame of frames()) await frame.evaluate(axeSource).catch(() => {});
    // A bar that sticks to the end of a whole page covers whatever is scrolled under it; axe would call that too small a target.
    for (const frame of frames()) if (/-page-1\.html/.test(frame.url())) await frame.evaluate(() => { for (const bar of document.querySelectorAll(".jn-bar, .jn-actionbar")) bar.style.position = "static"; });
    // Each preview is its own document (a real page embeds one component, not ten), so axe runs per
    // document: the docs page, then every preview frame on it.
    const violations = [];
    for (const frame of frames()) {
      const where = frame === tab.mainFrame() ? "" : ` [${frame.url().split("/").pop()}]`;
      // In a preview, a card's h3 has no h2 above it: its level belongs to the page that uses it.
      const rules = frame === tab.mainFrame() || /-page-1\.html/.test(frame.url()) ? {} : { "heading-order": { enabled: false } };
      // A tree item with a group inside is named by its own label (APG treeview); its visible text also holds
      // the items below it, which axe's label-content-name-mismatch reads as a mismatch (as in a11y.test.js).
      const found = await frame.evaluate(async rules => (await window.axe.run(document, {
        rules: document.querySelector("[role=tree]") ? { ...rules, "label-content-name-mismatch": { enabled: false } } : rules,
        runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"] },
        resultTypes: ["violations"], iframes: false,
      })).violations.map(v => `${v.id}: ${v.nodes.slice(0, 3).map(n => n.target.join(" ")).join(" | ")}`), rules).catch(e => [`axe failed: ${e.message}`]);
      violations.push(...found.map(v => v + where));
    }
    for (const frame of frames()) {
      for (const v of await frame.evaluate(() => window.__cspViolations ?? []).catch(() => [])) problems.push(`${page} ${theme}/${scheme}: CSP: ${v}`);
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
};
// Several pages at a time: a page mostly waits for its previews to load.
await Promise.all(Array.from({ length: Math.min(4, availableParallelism()) }, async () => {
  for (let page; (page = work.shift());) await checkPage(page);
}));

// Overview and element page (#229): no sideways scrolling, search and groups stay in reach, the pictures
// are out of reach for keyboard and screen readers, and a link to a closed reference section opens it.
const wholePages = readdirSync(new URL("../../registry/pages/", import.meta.url)).filter(f => f.endsWith(".json")).map(f => f.replace(".json", ""));
const elementCount = pages.length - ["index.html", "elements.html", "pages.html", "themes.html", "start.html", "playground.html"].length - wholePages.length;
for (const width of [320, 390, 1280]) {
  const tab = await browser.newPage({ viewport: { width, height: 800 } });
  const say = text => problems.push(`${width}px: ${text}`);
  for (const page of ["index.html", "elements.html", "pages.html", "list-page.html", "button.html", "color.html", "start.html", ...wholePages.map(id => `examples/${id}-1.html`)]) {
    await tab.goto(base + page, { waitUntil: "load" });
    const [scroll, client] = await tab.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.clientWidth]);
    if (scroll > client) say(`${page}: ${scroll - client}px wider than the window`);
  }
  await tab.goto(`${base}button.html#rules`, { waitUntil: "load" });
  if (!(await tab.$eval("#rules", d => d.open))) say("button.html#rules: the section stays closed");
  await tab.waitForTimeout(700); // the previews above it have grown by then
  const top = await tab.$eval("#rules", d => d.getBoundingClientRect().top);
  if (top < 0 || top > 120) say(`button.html#rules: the section is ${Math.round(top)}px from the top`);
  const overlaps = () => tab.$$eval(".site-example__foot", feet => feet.some(f => {
    const a = f.querySelector("summary").getBoundingClientRect(), b = f.querySelector(".site-example__links").getBoundingClientRect();
    return a.right > b.left && a.bottom > b.top && a.left < b.right && a.top < b.bottom;
  }));
  if (await overlaps()) say("button.html: Show code and the links beside it overlap");
  await tab.evaluate(() => { document.documentElement.style.fontSize = "200%"; });
  if (await overlaps()) say("button.html at 200 % text: Show code and the links beside it overlap");
  if (await tab.$eval("#behavior", d => d.open)) say("button.html: Behavior is open without being asked for");

  await tab.goto(base + "elements.html", { waitUntil: "load" });
  const shown = () => tab.$$eval("[data-search]", items => items.filter(i => !i.hidden).length);
  if (await shown() !== elementCount) say(`elements.html: ${await shown()} of ${elementCount} elements listed`);
  if (await tab.$$eval(".site-pic", pics => pics.some(p => !p.inert || p.getAttribute("aria-hidden") !== "true"))) say("elements.html: a picture can be reached");
  const twice = await tab.evaluate(() => { const seen = new Set(); return [...document.querySelectorAll("[id]")].map(e => e.id).filter(id => seen.size === seen.add(id).size); });
  if (twice.length) say(`elements.html: ids used twice: ${twice.slice(0, 5).join(", ")}`);
  await tab.click("h1"); // closedby="any" would close a pictured dialog
  // A dialog that is the picture stands open; one behind a button in the picture (ImageViewer) stays closed.
  if (await tab.$$eval(".site-pic__stage > dialog", d => !d.length || d.some(x => !x.open))) say("elements.html: a pictured dialog closed");
  if (await tab.$$eval("[data-search] > p", p => p.some(x => /\b(e\.g|i\.e)\.$/.test(x.textContent)))) say("elements.html: a summary is cut inside an abbreviation");
  await tab.evaluate(() => scrollTo(0, 3000));
  if (await tab.$eval("#q", e => { const r = e.getBoundingClientRect(); return r.top < 0 || r.bottom > innerHeight; })) say("elements.html: the search is out of reach after scrolling");
  await tab.click('.jn-chip[data-value="overlays"]');
  if (await shown() !== await tab.$$eval('[data-group="overlays"] [data-search]', i => i.length)) say("elements.html: the group chip does not filter");
  if (!tab.url().includes("group=overlays")) say("elements.html: the group is not in the URL");
  await tab.fill("#q", "tooltip label");
  if (await shown() !== 1) say("elements.html: search within a group fails");
  await tab.click("[data-clear]");
  await tab.fill("#q", "color");
  const firstName = await tab.$eval("[data-search]:not([hidden]) > a", a => a.textContent);
  if (firstName !== "Color") say(`elements.html: searching "color" lists ${firstName} first`);
  await tab.click("[data-clear]");
  if (await shown() !== elementCount) say("elements.html: Show all does not show all");
  await tab.goto(`${base}index.html?kind=foundation`, { waitUntil: "load" }); // links from before #229, and from when the overview was the first page
  await tab.waitForURL(/elements\.html/);
  await tab.waitForLoadState("load");
  if (await tab.$$eval(".site-group:not([hidden])", g => g.map(x => x.dataset.group).join()) !== "foundations") say("elements.html?kind=foundation: old links no longer filter");
  await tab.close();
}
await browser.close();
server.close();
console.log(`site check: ${pages.length} pages, ${runs} axe runs`);
if (problems.length) { console.error(problems.join("\n")); process.exit(1); }
