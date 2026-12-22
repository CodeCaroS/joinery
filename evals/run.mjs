// Weak-prompt check (#110): gives a coding agent vague tasks (prompts.json) with nothing but joinery's own
// instructions, and records what it gets wrong. A mistake that comes back in several pages is fixed in joinery
// (a rule, a whenNotToUse, an example, a check), never by a better prompt; then the run is repeated.
//   npm run eval                       all prompts, saved as evals/runs/<version>/
//   npm run eval -- --only menus,orders --label try   some prompts, under another name
//   npm run eval -- --score <label>    score the saved pages again, without the agent
// Needs the Claude Code CLI (`claude`), signed in; every page costs tokens, so CI does not run it.
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { spawn } from "node:child_process";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createServer } from "node:http";
import { extname } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";
import { score } from "./score.mjs";

const root = fileURLToPath(new URL("../", import.meta.url));
const args = process.argv.slice(2);
const opt = name => (args.includes(`--${name}`) ? args[args.indexOf(`--${name}`) + 1] : undefined);
const version = JSON.parse(readFileSync(join(root, "package.json"), "utf8")).version;
const rescore = opt("score");
const label = rescore ?? opt("label") ?? version;
const model = opt("model") ?? "sonnet";
const only = opt("only")?.split(",");
const prompts = JSON.parse(readFileSync(new URL("prompts.json", import.meta.url), "utf8")).prompts.filter(p => !only || only.includes(p.id));
const out = join(root, "evals/runs", label);
mkdirSync(out, { recursive: true });

const TASK = `\n\nWrite one page as index.html in this folder. Plain HTML with joinery's classes, no framework, no build step. Load joinery/css/joinery.css and, as a module, joinery/behaviors/auto.js. How to use joinery is in AGENTS.md. Don't ask questions back.`;

// A scratch project that holds what a project using joinery has: the instructions, the graph, the CSS and behaviors.
function project() {
  const dir = mkdtempSync(join(tmpdir(), "joinery-eval-"));
  const agents = readFileSync(join(root, "AGENTS.md"), "utf8").split("## When you change joinery")[0];
  writeFileSync(join(dir, "AGENTS.md"), agents);
  for (const [from, to] of [["DESIGN.md", "DESIGN.md"], ["skills", "skills"], ["docs/graph.json", "docs/graph.json"], ["docs/elements", "docs/elements"], ["packages/core/css", "joinery/css"], ["packages/core/behaviors", "joinery/behaviors"]]) cpSync(join(root, from), join(dir, to), { recursive: true });
  return dir;
}

function agent(prompt, dir) {
  return new Promise((resolve, reject) => {
    const child = spawn("claude", ["-p", prompt.prompt + TASK, "--model", model, "--output-format", "json", "--no-session-persistence", "--strict-mcp-config", "--setting-sources", "project",
      "--tools", "Read,Write,Edit,Grep,Glob", "--allowedTools", "Read,Write,Edit,Grep,Glob", "--max-budget-usd", "3"], { cwd: dir, stdio: ["ignore", "pipe", "pipe"] });
    let text = "", err = "";
    child.stdout.on("data", d => { text += d; });
    child.stderr.on("data", d => { err += d; });
    child.on("error", reject);
    child.on("close", () => { try { const r = JSON.parse(text); resolve({ cost: r.total_cost_usd, turns: r.num_turns }); } catch { reject(new Error(err || text)); } });
  });
}

const results = {};
const queue = [...prompts];
if (!rescore) await Promise.all([1, 2, 3, 4, 5, 6].map(async () => {
  for (let p; (p = queue.shift());) {
    const dir = project();
    for (const old of [".html", ".rendered.html"]) rmSync(join(out, p.id + old), { force: true });
    try {
      const run = await agent(p, dir);
      if (!existsSync(join(dir, "index.html"))) throw new Error("no index.html written");
      cpSync(join(dir, "index.html"), join(out, `${p.id}.html`));
      results[p.id] = run;
      console.log(`${p.id}: built in ${run.turns} turns, $${run.cost.toFixed(2)}`);
    } catch (e) { results[p.id] = { failed: e.message.slice(0, 300) }; console.error(`${p.id}: ${e.message.slice(0, 300)}`); }
    rmSync(dir, { recursive: true, force: true });
  }
}));

// Score: the HTML, then axe, errors and overflow in a real browser at two widths.
const axe = readFileSync(join(root, "node_modules/axe-core/axe.min.js"), "utf8");
const saved = join(out, "results.json");
const before = existsSync(saved) ? JSON.parse(readFileSync(saved, "utf8")) : null;
const browser = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {});
const stage = mkdtempSync(join(tmpdir(), "joinery-stage-"));
cpSync(join(root, "packages/core/css"), join(stage, "joinery/css"), { recursive: true });
cpSync(join(root, "packages/core/behaviors"), join(stage, "joinery/behaviors"), { recursive: true });
// Over http: a browser loads no modules from file://.
const TYPES = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript" };
const server = createServer((req, res) => {
  const file = join(stage, new URL(req.url, "http://x").pathname.replace(/\.\./g, ""));
  if (!TYPES[extname(file)] || !existsSync(file)) { res.writeHead(404).end(); return; }
  res.writeHead(200, { "content-type": TYPES[extname(file)] }).end(readFileSync(file));
}).listen(0);
const pages = {};
// The page as the Playground shows it: what the scripts had written, but no script, no address that leads anywhere
// and nothing else that acts. Runs in the page, on the parsed document, so odd markup hides nothing.
const sample = () => {
  const picture = `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 9"><rect width="16" height="9" fill="#9aa0a6"/></svg>')}`;
  const doc = document.cloneNode(true);
  const css = [...doc.querySelectorAll("style")].map(s => s.textContent).join("\n").replace(/@import[^;]*;|url\((?!["']?(?:data:|#))[^)]*\)/gi, "").replaceAll("</", "<\\/");
  doc.querySelectorAll("script, template, noscript, meta, base, link, style, iframe, object, embed, animate, set").forEach(el => el.remove());
  for (const el of doc.querySelectorAll("*")) for (const { name, value } of [...el.attributes]) {
    if (/^on/i.test(name) || ["srcset", "action", "formaction", "ping", "target", "srcdoc", "http-equiv", "poster"].includes(name)) el.removeAttribute(name);
    else if (/^(href|xlink:href)$/.test(name) && !value.startsWith("#")) el.setAttribute(name, "#");
    else if (name === "src" && !/^data:image\//.test(value)) el.setAttribute(name, picture);
    else if (name === "style" && /url\(/i.test(value)) el.removeAttribute(name);
  }
  const title = doc.createElement("i");
  title.textContent = document.title;
  return `<!DOCTYPE html>\n<html lang="en"><head><!-- head --><title>${title.innerHTML}</title><style>${css}</style></head>\n${doc.body.outerHTML}</html>\n`;
};
for (const p of prompts) {
  const file = join(out, `${p.id}.html`);
  if (!existsSync(file)) { pages[p.id] = { prompt: p.prompt, ...results[p.id] }; continue; }
  const html = readFileSync(file, "utf8");
  cpSync(file, join(stage, `${p.id}.html`));
  const r = { prompt: p.prompt, ...(results[p.id] ?? { cost: before?.pages[p.id]?.cost, turns: before?.pages[p.id]?.turns }), problems: {} };
  const found = new Set(), errors = new Set();
  for (const width of [1280, 390]) {
    const tab = await browser.newPage({ viewport: { width, height: 900 } });
    tab.on("pageerror", e => errors.add(e.message));
    await tab.goto(`http://127.0.0.1:${server.address().port}/${p.id}.html`);
    await tab.waitForTimeout(400);
    if (await tab.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth)) found.add(`scrolls sideways at ${width}px`);
    if (width === 1280) {
      const rendered = await tab.content();
      const { problems, ...rest } = score(html, p, rendered);
      Object.assign(r, rest);
      Object.assign(r.problems, problems);
      writeFileSync(join(out, `${p.id}.rendered.html`), await tab.evaluate(sample));
    }
    await tab.evaluate(axe);
    for (const v of await tab.evaluate(async () => (await window.axe.run(document, { resultTypes: ["violations"] })).violations.map(v => `${v.id}: ${v.nodes[0].target.join(" ")}${v.nodes.length > 1 ? ` (${v.nodes.length}×)` : ""}`))) found.add(v);
    if (opt("shots")) { mkdirSync(opt("shots"), { recursive: true }); await tab.screenshot({ path: join(opt("shots"), `${label}-${p.id}-${width}.png`), fullPage: true }); }
    await tab.close();
  }
  if (found.size) r.problems.accessibility = [...found];
  if (errors.size) r.problems["script error"] = [...errors];
  pages[p.id] = r;
}
await browser.close();
server.close();
rmSync(stage, { recursive: true, force: true });

// What comes back in several pages is what joinery has to fix.
const recurring = {};
for (const [id, r] of Object.entries(pages)) for (const kind of Object.keys(r.problems ?? {})) (recurring[kind] ??= []).push(id);
const all = { version: rescore ? before.version : version, model: rescore ? before.model : model, pages: only && before ? { ...before.pages, ...pages } : pages };
writeFileSync(saved, JSON.stringify(all, null, 2) + "\n");
const kinds = Object.entries(recurring).sort((a, b) => b[1].length - a[1].length);
for (const [id, r] of Object.entries(pages)) {
  console.log(`\n${id}: ${r.failed ? `failed: ${r.failed}` : `${r.used.join(", ")}${r.missing.length ? ` | missing ${r.missing.join("; ")}` : ""}${r.avoided.length ? ` | wrong pick ${r.avoided.join(", ")}` : ""}`}`);
  for (const [kind, list] of Object.entries(r.problems ?? {})) console.log(`  ${kind}: ${list.slice(0, 6).join(" | ")}${list.length > 6 ? ` … ${list.length}` : ""}`);
}
console.log(`\nIn how many pages each mistake is:\n${kinds.map(([k, ids]) => `  ${ids.length}  ${k}: ${ids.join(", ")}`).join("\n")}`);
