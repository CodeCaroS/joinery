// Builds the browsable docs site into site/ (not committed; CI publishes it to GitHub Pages).
// Everything comes from the registry, the tokens and the CSS, like docs/: change those, never site/.
//   npm run site            then open site/index.html through any static server
// Pages: index (what joinery is and the ways in), elements (tiles, search + filter), pages (whole pages), one page per element, one preview page per example (shown in an
// iframe, so dialogs, drawers and enhance.js behave as in a real page), a theme comparison per
// component, and a themes page that makes a custom theme in the browser.
import { cpSync, mkdirSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { loadRegistry, exists, read_, STATE_MEANING, STATUS_MEANING, COMPONENT_GROUPS, isInteractive, testedLines, NOT_TESTED, choicesOf, shownType, elementsNote } from "./registry-lib.mjs";
import { loadThemes } from "./tokens-lib.mjs";
import { codeOf, treeOf } from "./example-code.mjs";
import { highlightLines } from "../packages/core/behaviors/highlight.js";

const themes = loadThemes();
const { elements, byId, edges, sources, relationTypes, tokenByName } = loadRegistry();
const version = JSON.parse(read_("package.json")).version;
const out = new URL("../site/", import.meta.url);
// The CodeBlock component's markup (registry/components/code-block.json), highlighted with the same
// tokenizer. The copy button reads the code from the <pre> (data-copy-from, see site.js) instead of
// carrying it a second time in data-value.
const codeLines = (code, language) => highlightLines(code, language)
  .map(line => `<span class="jn-code__line">${line.map(t => (t.t ? `<span class="jn-code__${t.t}">${esc(t.s)}</span>` : esc(t.s))).join("")}</span>`).join("\n");
const codeBlock = (id, label, code, language, name = label) => `<div class="jn-code"><div class="jn-code__bar"><p class="jn-code__label">${esc(label)}</p><span class="jn-copy"><button type="button" class="jn-button jn-button--secondary jn-button--small jn-copy__button" data-copy-from="${id}"><span class="jn-button__label">Copy<span class="jn-sr"> ${esc(name)}</span></span></button><span class="jn-copy__status" role="status"></span></span></div><pre class="jn-code__body" id="${id}" tabindex="0" role="region" aria-label="${esc(name)}"><code${language ? ` class="language-${language}"` : ""}>${codeLines(code, language)}</code></pre></div>`;

// Example HTML over several lines: block elements start a new, indented line; inline content (text,
// buttons, links, spans, inputs) stays where it is, so the whitespace added never changes the layout.
const BLOCK = new Set("div section article aside header footer nav main ul ol li p fieldset legend form dialog table thead tbody tr td th figure figcaption details summary h1 h2 h3 h4 h5 h6 pre".split(" "));
function formatHtml(html) {
  const parts = html.match(/<!--[\s\S]*?-->|<\/?[A-Za-z][^>]*>|[^<]+/g) ?? [];
  let out = "", depth = 0, inPre = 0, open = null; // open: the block whose line has no other block yet
  for (const part of parts) {
    const m = /^<(\/?)([A-Za-z][\w-]*)/.exec(part), name = m?.[2].toLowerCase(), closing = Boolean(m?.[1]);
    if (!m || !BLOCK.has(name) || (inPre && name !== "pre")) { out += part; continue; }
    if (name === "pre") inPre += closing ? -1 : 1;
    if (closing) {
      depth--;
      // <p>Saved</p> stays on one line: no block was opened inside it.
      out += open === name ? part : `\n${"  ".repeat(Math.max(0, depth))}${part}`;
      open = null;
    } else {
      out += `${out ? "\n" : ""}${"  ".repeat(depth)}${part}`;
      depth++;
      open = name;
    }
  }
  return out;
}
rmSync(out, { recursive: true, force: true });
for (const dir of ["", "examples/", "compare/", "assets/"]) mkdirSync(new URL(dir, out), { recursive: true });
cpSync(new URL("../packages/core/css/", import.meta.url), new URL("assets/joinery/css/", out), { recursive: true });
cpSync(new URL("../packages/core/behaviors/", import.meta.url), new URL("assets/joinery/behaviors/", out), { recursive: true });
cpSync(new URL("site/", import.meta.url), new URL("assets/", out), { recursive: true });
cpSync(new URL("../brand/", import.meta.url), new URL("assets/brand/", out), { recursive: true, filter: f => !/\.(py|md)$/.test(f) && !f.endsWith("preview.png") && !f.endsWith("social.png") });

// The logo inline, in the theme's ink: the letters follow every theme and scheme, the joint stays orange.
const LOGO = read_("brand/joinery-logo.svg").trim().replace(/ role="img" aria-label="joinery"><title>joinery<\/title>/, ' aria-hidden="true" focusable="false">').replaceAll('fill="#14213D"', 'fill="currentColor"');
const PLACEHOLDER = "data:image/svg+xml," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 9"><rect width="16" height="9" fill="#9aa0a6"/><path d="M0 9l5-5 4 4 2-2 5 3z" fill="#6b7178"/></svg>');
const KIND_LABEL = { foundation: "Foundation", component: "Component", pattern: "Pattern", choice: "Choice", page: "Page" };
const esc = s => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
// Registry prose uses `code` spans; nothing else is interpreted.
const prose = s => esc(s).replace(/`([^`]+)`/g, "<code>$1</code>");
const slug = s => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const labelOf = type => {
  for (const [k, v] of Object.entries(relationTypes)) {
    if (k === type) return v.label;
    if (v.inverse === type) return v.inverseLabel;
  }
  return { "uses-foundation": "uses foundation", "used-by": "is used by", "compares": "compares", "compared-in": "is compared in", "made-of": "is made of", "seen-on": "is part of the page" }[type] ?? type;
};
const elLink = id => byId.has(id) ? `<a href="${id}.html">${esc(byId.get(id).name)}</a>` : `<code>${esc(id)}</code>`;
const srcLinks = ids => (ids ?? []).length
  ? (ids).map(id => sources[id]?.url ? `<a href="${esc(sources[id].url)}" rel="noopener">${esc(sources[id].title)}</a>` : esc(sources[id]?.title ?? id)).join("; ")
  : "own assessment";

// Content-Security-Policy as a meta tag: scripts and styles only from the site itself, no inline
// script and no style attribute (swatches get their color through the CSSOM, see site.js).
const CSP = "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; frame-src 'self'; object-src 'none'; base-uri 'none'; form-action 'none'";
const head = ({ title, depth = 0, extra = "" }) => {
  const up = "../".repeat(depth);
  return `<!DOCTYPE html>
<!-- Generated by scripts/build-site.mjs. Do not edit. -->
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="${CSP}">
<meta name="referrer" content="no-referrer">
<title>${esc(title)}</title>
<script src="${up}assets/boot.js"></script>
<link rel="icon" href="${up}assets/brand/favicon.svg" type="image/svg+xml">
<link rel="icon" href="${up}assets/brand/favicon.ico" sizes="48x48">
<link rel="apple-touch-icon" href="${up}assets/brand/apple-touch-icon.png">
<link rel="stylesheet" href="${up}assets/joinery/css/joinery.css">
${extra}`;
};
// Density, color mode and theme are chosen once, not on every page: they sit behind one "Look" button (Popover).
const segmented = (label, options, attrs = "") => `<div class="jn-segmented" role="group" aria-label="${label}"${attrs}>${options.map(([v, l, on]) => `<button type="button" class="jn-segmented__option" data-value="${v}" aria-pressed="${on}">${esc(l)}</button>`).join("")}</div>`;
const lookMenu = () => `<div class="jn-popover site-look"><button type="button" class="jn-button jn-button--secondary jn-popover__trigger" popovertarget="look"><span class="jn-button__label">Look</span></button><div id="look" class="jn-popover__panel site-look__panel" popover="auto">
<p aria-hidden="true">Density</p>${segmented("Density", [["default", "Normal", true], ["compact", "Compact", false]], " data-density-switch")}
<div class="jn-theme-switch"><p aria-hidden="true">Color mode</p>${segmented("Color mode", [["light", "Light", false], ["dark", "Dark", false], ["system", "System", true]])}<p aria-hidden="true">Theme</p>${segmented("Theme", themes.map((t, i) => [t.name, t.label ?? t.name, i === 0]))}</div>
</div></div>`;
// `own`: the page enhances its own controls (index.js) instead of everything on it (auto.js).
const shell = ({ title, crumbs = [], main, depth = 0, scripts = [], own = false, wide = false, inElements = false }) => {
  const up = "../".repeat(depth);
  const trail = crumbs.length ? `<nav class="jn-crumbs" aria-label="Breadcrumb"><ol class="jn-crumbs__list">${crumbs.map(([label, href], i) => `<li class="jn-crumbs__item">${i === crumbs.length - 1 ? `<span class="jn-crumbs__current" aria-current="page">${esc(label)}</span>` : `<a class="jn-crumbs__link" href="${href}">${esc(label)}</a>`}</li>`).join("")}</ol></nav>` : "";
  return `${head({ title, depth, extra: `<link rel="stylesheet" href="${up}assets/site.css">` })}
${own ? "" : `<script type="module" src="${up}assets/joinery/behaviors/auto.js"></script>\n`}<script type="module" src="${up}assets/site.js"></script>
${scripts.map(s => `<script type="module" src="${up}assets/${s}"></script>`).join("\n")}
</head>
<body class="jn-root">
<a class="site-skip" href="#main">Skip to content</a>
<header class="site-bar">
  <a class="site-home" href="${up}index.html" aria-label="joinery, first page">${LOGO}</a>
  <nav class="site-nav" aria-label="Site"><ul>${[["start.html", "Start here"], ["elements.html", "Elements"], ["pages.html", "Pages"], ["themes.html", "Themes"], ["https://github.com/CodeCaroS/joinery", "Code"]].map(([href, label]) => `<li><a href="${href.startsWith("http") ? href : up + href}"${title.startsWith(`${label} · `) ? ' aria-current="page"' : inElements === label || (inElements === true && label === "Elements") ? ' aria-current="true"' : ""}>${label}</a></li>`).join("")}</ul></nav>
  ${lookMenu()}
</header>
<main id="main" tabindex="-1"${wide ? ' class="site-wide"' : ""}>
${trail}
${main}
</main>
<footer class="site-foot${wide ? " site-wide" : ""}"><p>joinery ${esc(version)} · MIT · generated from the registry, so these pages always match the tests.</p></footer>
</body></html>
`;
};

// ---------- Code for every framework, from an example's props ----------
const byName = new Map(elements.filter(e => e.kind === "component").map(e => [e.name, e]));
const codeFor = (el, ex) => ({ html: formatHtml(ex.html), ...(el.kind === "component" ? codeOf(treeOf(el, ex), byName) : el.body ? codeOf(el.body, byName) : {}) });
const FW = [["html", "HTML"], ["react", "React"], ["vue", "Vue"], ["svelte", "Svelte"], ["jinja", "Jinja"]];
const FW_LANGUAGE = { html: "html", react: "jsx", vue: "vue", svelte: "svelte", jinja: "jinja" };

// ---------- Gherkin, rendered as readable lists ----------
function gherkin(text) {
  const H = [];
  let list = false, table = [];
  const flushTable = () => {
    if (!table.length) return;
    const rows = table.map(r => r.replace(/^\||\|$/g, "").split("|").map(c => c.trim()));
    const t = `<table class="site-gtable"><tbody>${rows.map(r => `<tr>${r.map(c => `<td>${esc(c)}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
    H.push(list ? `<li class="site-step-note">${t}</li>` : t);
    table = [];
  };
  const close = () => { flushTable(); if (list) { H.push("</ol>"); list = false; } };
  let doc = null; // lines of a """ doc string
  for (const raw of text.split("\n")) {
    const line = raw.trim();
    if (line === '"""') {
      if (doc) { const pre = `<pre class="site-doc"><code>${esc(doc.join("\n"))}</code></pre>`; H.push(list ? `<li class="site-step-note">${pre}</li>` : pre); doc = null; } else doc = [];
      continue;
    }
    if (doc) { doc.push(line); continue; }
    if (!line || line.startsWith("#")) continue;
    if (line.startsWith("|")) { table.push(line); continue; }
    flushTable();
    let m;
    if ((m = line.match(/^Feature:\s*(.*)/))) { close(); H.push(`<p class="site-feature">${esc(m[1])}</p>`); }
    else if ((m = line.match(/^(Scenario Outline|Scenario|Example|Background|Rule):\s*(.*)/))) {
      close(); H.push(`<h3 class="site-scenario">${m[1] === "Scenario" || m[1] === "Example" ? "" : `${m[1]}: `}${esc(m[2])}</h3>`);
    } else if ((m = line.match(/^(Given|When|Then|And|But|\*)\s+(.*)/))) {
      if (!list) { H.push('<ol class="site-steps">'); list = true; }
      H.push(`<li><b>${m[1]}</b> ${esc(m[2])}</li>`);
    } else if (list) H.push(`<li class="site-step-note">${esc(line)}</li>`);
    else H.push(`<p>${esc(line)}</p>`);
  }
  close();
  return H.join("\n");
}

// An example as it stands on a page of the docs: in its list or context, dialogs in place, pictures that exist.
function shownHtml(el, ex, assets) {
  let html = ex.html;
  if (/^<dialog /.test(html)) html = html.replace("<dialog ", "<dialog open "); // shown in place, as in the gallery
  if (el.parent) html = `<${el.parent}>${html}</${el.parent}>`; // a ListRow is an <li>: show it in its list
  if (ex.context) html = ex.context.replace("{example}", html); // shown where it is meant to sit, e.g. an icon beside its label
  // Example pictures point at an app's own files. /photos/<name>.svg are the docs' sample pictures
  // (scripts/site/samples); any other picture gets a plain stand-in of the same shape.
  html = html.replace(/(<img\b[^>]*?\ssrc=")\/photos\/([\w-]+\.svg)"/g, `$1${assets}samples/$2"`);
  html = html.replace(/(<link\b[^>]*?\shref=")\/photos\/([\w-]+\.svg)"/g, `$1${assets}samples/$2"`); // React's image preload
  return html.replace(/(<img\b[^>]*?\ssrc=")(?!data:|(?:\.\.\/)?assets\/samples\/)[^"]*"/g, `$1${PLACEHOLDER}"`);
}
// The first sentence of a summary, or of a long one the part before its colon: enough to tell entries apart.
const brief = text => {
  const sentence = text.match(/^.+?(?<!\b(?:e\.g|i\.e|vs|etc))\.(?=\s|$)/)?.[0] ?? text;
  return sentence.length <= 110 ? sentence : (sentence.match(/^.+?(?=[:;]\s)/)?.[0].concat(".") ?? sentence);
};
const groupId = text => text.toLowerCase().replace(/[^a-z]+/g, "-");
const KIND_GROUP = { pattern: "patterns", foundation: "foundations", choice: "choices", page: "pages" };

// ---------- Pictures of components, for the overview and the choices ----------
// A tile's picture is the element's own HTML, drawn with the page's CSS, so it follows the look the reader chose.
// It is a picture: inert, hidden from screen readers, never enhanced (index.js), its ids made unique. What
// opens on demand is shown open.
// Components that take the width they are given.
const TILE_FILL = new Set(["action-bar", "app-bar", "aspect-ratio", "bar-chart", "bottom-bar", "chat-composer", "chat-log", "code-block", "description-list", "line-chart", "list-group", "list-row", "list-summary", "progress-line", "range-slider", "filter-bar", "separator", "skeleton", "split-panels", "table", "tabs", "timeline", "disclosure"]);
const TILE_HTML = {
  "filter-bar": '<section class="jn-filterbar"><div class="jn-filterbar__controls"><div class="jn-field"><label class="jn-field__label" for="q">Search videos</label><input id="q" class="jn-field__control" type="search"></div></div><p class="jn-filterbar__result">24 of 130 videos</p></section>',
  toast: '<div class="jn-toast jn-toast--plain"><div class="jn-toast__box"><p class="jn-toast__message">Copied</p></div></div>',
};
function picture(el, prefix = "") {
  const ex = el.examples?.[0];
  if (!ex) return "";
  const own = id => `t-${prefix}${el.id}-${id}`;
  const html = (TILE_HTML[el.id] ?? shownHtml(el, ex, "assets/"))
    .replace(/\s(?:popover="[^"]*"|popovertarget="[^"]*"|closedby="[^"]*"|autofocus(?:="[^"]*")?)/gi, "")
    .replace(/(<a\b[^>]*?\shref=")[^"]*"/g, '$1#"') // an app's own addresses, which lead nowhere here
    .replace(/\s(id|for|name)="([^"]+)"/gi, (m, k, v) => ` ${k}="${own(v)}"`)
    .replace(/\s(aria-(?:labelledby|describedby|controls|activedescendant|owns|errormessage|details))="([^"]+)"/g, (m, k, v) => ` ${k}="${v.split(/\s+/).map(own).join(" ")}"`);
  return `<div class="site-pic${TILE_FILL.has(el.id) ? " site-pic--fill" : ""}" aria-hidden="true" inert><div class="site-pic__stage">${html}</div></div>`;
}

// ---------- One page per element ----------
const colorSwatch = n => {
  const t = tokenByName.get(n);
  return t?.group === "color" ? `<span class="site-swatch" data-swatch="var(--jn-${n})" aria-hidden="true"></span>` : "";
};
// What the overview's search looks through. Tokens are apart (data-tokens): nearly every element uses a color
// token, so "color" would find nearly every element.
const tokenText = el => (el._tokens ?? []).map(n => `--jn-${n}`).join(" ");
const searchText = el => [el.name, el.id, el.summary, ...(el.anatomy ?? []).map(a => a.part), ...(el.props ?? []).map(p => p.name), ...(el.aliases ?? [])].join(" ").toLowerCase();

const pages = elements.filter(e => e.kind === "page");
const routes = new Map(pages.map(p => [p.route, p.id])); // the example pages link to each other
for (const el of elements) {
  const S = []; // [id, heading, html]
  const add = (heading, html) => html && S.push([slug(heading), heading, html]);

  const choices = choicesOf(el, elements);
  const orElse = choices.length ? `<h3>Or something else</h3><ul>${choices.map(({ choice, others }) => `<li>${elLink(choice.id)}: compared with ${others.map(o => esc(o.label ?? byId.get(o.element).name)).join(", ")}</li>`).join("")}</ul>` : "";
  if (el.options) add("Options", `<ul class="site-options">${el.options.map(o => `<li>${picture(byId.get(o.element), `${el.id}-`)}<div><h3>${o.label ? `${esc(o.label)} <span class="site-quiet">(${elLink(o.element)})</span>` : elLink(o.element)}</h3><p>${prose(o.choose)}</p></div></li>`).join("")}</ul>`);
  if (el.whenToUse || el.whenNotToUse) add("When to use", `${el.whenToUse ? `<p>${prose(el.whenToUse)}</p>` : ""}${el.whenNotToUse ? `<h3>When not to use</h3><p>${prose(el.whenNotToUse)}</p>` : ""}${orElse}`);
  else if (orElse) add("When to use", orElse);
  if (el.kind === "page") {
    const code = codeFor(el, el.examples[0]);
    add("The page", `<figure class="site-example" aria-label="On a wide window"><iframe class="site-page" src="examples/${el.id}-1.html" title="${esc(el.name)} on a wide window" loading="lazy"></iframe></figure>
<h3 id="phone">On a phone</h3><figure class="site-example" aria-labelledby="phone"><iframe class="site-page site-page--phone" src="examples/${el.id}-1.html" title="${esc(el.name)} on a phone" loading="lazy"></iframe></figure>
<p class="site-example__links"><a href="examples/${el.id}-1.html">Open alone</a> <a href="compare/${el.id}-1.html">All themes</a></p>`);
    add("Why these parts", `<dl class="site-dl">${el.parts.map(p => `<dt>${elLink(p.element)}</dt><dd>${prose(p.why)}</dd>`).join("")}</dl>`);
    add("Code", `<p>Set joinery up once as in <a href="start.html">Start here</a> (its CSS, <code>class="jn-root"</code> on the body, and <code>behaviors/auto.js</code> for HTML and Jinja); then this runs. The texts and numbers are samples; loading, saving and what a button does are your app's.</p><div class="site-fw">${segmented("Code for", FW.map(([k, l], i) => [k, l, i === 0]), " data-fw-switch")}</div><div class="site-code" data-code>${FW.map(([k, label]) => `<div class="site-code__panel" data-fw="${k}"${k === "html" ? "" : " hidden"}>${codeBlock(`code-0-${k}`, label, code[k], FW_LANGUAGE[k], `${el.name} ${label}`)}</div>`).join("")}</div>`);
  } else if (el.examples?.length) {
    add("Examples", `${el.kind === "component" ? `<div class="site-fw">${segmented("Code for", FW.map(([k, l], i) => [k, l, i === 0]), " data-fw-switch")}</div>` : ""}${el.examples.map((ex, i) => {
      const code = codeFor(el, ex);
      // A pattern's example is plain HTML made of components: there is no framework call to show.
      const fws = el.kind === "component" ? FW : FW.slice(0, 1);
      const of = `<span class="jn-sr"> for ${esc(ex.name)}</span>`;
      return `<figure class="site-example" aria-labelledby="ex-${i}">
  <figcaption><h3 id="ex-${i}">${esc(ex.name)}</h3>${ex.shows ? `<p class="site-shows">${prose(ex.shows)}</p>` : ""}</figcaption>
  <iframe class="site-frame${ex.viewport === "phone" ? " site-frame--phone" : ""}" src="examples/${el.id}-${i + 1}.html" title="${esc(`${el.name} example: ${ex.name}`)}" loading="lazy"></iframe>
  <div class="site-example__foot"><details class="site-code-toggle"><summary>Show code <span class="site-quiet" data-fw-name>(HTML)</span>${of}</summary><div class="site-code" data-code>${fws.map(([k, label]) => `<div class="site-code__panel" data-fw="${k}"${k === "html" ? "" : " hidden"}>${codeBlock(`code-${i}-${k}`, label, code[k], FW_LANGUAGE[k], `${ex.name} ${label}`)}</div>`).join("")}</div></details>
  <p class="site-example__links"><a href="examples/${el.id}-${i + 1}.html">Open alone${of}</a> <a href="compare/${el.id}-${i + 1}.html">All themes${of}</a></p></div>
</figure>`;
    }).join("\n")}`);
  }
  // Remove this note (and its use below) at the first release.
  const unreleased = `<p>The packages are not on npm or PyPI yet: <a href="start.html">Start here</a> shows how to install them from the repository.</p>`;
  if (el.kind === "component") add("Install", `${unreleased}<dl class="site-dl"><dt>React</dt><dd><code>npm i @codecaros/joinery-react</code></dd><dt>Vue</dt><dd><code>npm i @codecaros/joinery-vue</code></dd><dt>Svelte</dt><dd><code>npm i @codecaros/joinery-svelte</code></dd><dt>Python (Jinja)</dt><dd><code>pip install codecaros-joinery</code></dd><dt>CSS</dt><dd>${el.css.map(f => `<code>@codecaros/joinery-core/css/${esc(f)}</code>`).join(", ")}</dd></dl>`);
  if (el.props?.length) add("Props", `<div class="site-scroll" tabindex="0" role="region" aria-label="Props table"><table class="site-table"><thead><tr><th scope="col">Name</th><th scope="col">Type</th><th scope="col">Default</th><th scope="col">Description</th></tr></thead><tbody>${el.props.map(p => `<tr><th scope="row"><code>${esc(p.name)}</code></th><td><code>${esc(shownType(p.type))}</code></td><td>${p.default ? `<code>${esc(p.default)}</code>` : p.required ? "required" : ""}</td><td>${prose(p.description)}</td></tr>`).join("")}</tbody></table></div>${elementsNote(el.props) ? `<p>${prose(elementsNote(el.props))}</p>` : ""}${el.kind === "component" ? `<p>Other attributes (<code>aria-*</code>, <code>data-*</code> and native ones such as <code>required</code>) go to <code>.${esc(el.attributes)}</code>.</p>` : ""}${el.events?.length ? `<h3>Events</h3><dl class="site-dl">${el.events.map(e => `<dt><code>${esc(e.name)}</code>${e.type && e.type !== "native" ? ` with <code>${esc(e.type)}</code>` : ""}</dt><dd>${prose(e.description)}</dd>`).join("")}</dl>` : ""}${el.state ? `<h3>State</h3><p><code>${esc(el.state)}</code>: ${esc(STATE_MEANING[el.state])}</p>` : ""}${el.states?.length ? `<h3>States</h3><p>${el.states.map(s => `<code>${esc(s)}</code>`).join(", ")}</p>` : ""}${el.interaction ? `<h3>Interaction states</h3><dl class="site-dl">${Object.entries(el.interaction).map(([k, v]) => `<dt>${esc(k)}</dt><dd>${prose(v)}</dd>`).join("")}</dl>` : ""}`);
  if (el.a11y?.length) add("Accessibility", `<ul>${el.a11y.map(a => `<li>${prose(a)}</li>`).join("")}</ul>${isInteractive(el) || el.tested?.length ? `<h3>Checked by hand</h3>${el.tested?.length ? `<ul>${testedLines(el).map(t => `<li>${prose(t)}</li>`).join("")}</ul>` : `<p>${NOT_TESTED.replace("What tests cannot see", '<a href="manual-checks.html">What tests cannot see</a>')}</p>`}` : ""}`);
  if (el.glyphs) add("Glyphs", `<p>Characters that components draw, each in a custom property. Set them on <code>:root</code> or on any container.</p><ul>${[...el.glyphs, ...el.glyphSettings].map(g => `<li><code>--jn-glyph-${esc(g.name)}</code>${g.default ? ` <span>${esc(g.default)}</span>` : ""}: ${prose(g.use)}</li>`).join("")}</ul>`);
  if (el.rules?.length) add("Rules", `<ol class="site-rules">${el.rules.map(r => `<li><p>${prose(r.text)}</p><p class="site-src">Source: ${srcLinks(r.sources)}</p></li>`).join("")}</ol>`);
  if (el.checks?.length) add("Checklist", `<div class="site-scroll" tabindex="0" role="region" aria-label="Checklist table"><table class="site-table"><thead><tr><th scope="col">#</th><th scope="col">Check</th><th scope="col">Status</th><th scope="col">Why</th></tr></thead><tbody>${el.checks.map(c => `<tr><td>${esc(c.number)}</td><td>${prose(c.text)}</td><td>${esc(c.status)}</td><td>${prose(c.reason)}</td></tr>`).join("")}</tbody></table></div>${el.checks.filter(c => c.words || c.phrases || c.labels).map(c => `<h3>${esc(c.number)}. ${prose(c.text)}</h3>${c.labels ? `<p>${c.labels.map(l => `<q>${esc(l)}</q>`).join(", ")}</p>` : `<dl class="site-dl">${[...(c.words ?? []).map(w => [w.word, w.instead]), ...(c.phrases ?? []).map(p => [p.phrase, p.instead])].map(([k, v]) => `<dt><code>${esc(k)}</code></dt><dd>${esc(v)}</dd>`).join("")}</dl>`}`).join("")}`);
  // What a screen reader announces, from tests/behavior/screen-reader.test.js.
  const spokenPath = `docs/screen-reader/${el.id}.md`;
  if (exists(spokenPath)) {
    const parts = read_(spokenPath).split(/^## /m).slice(1).map(part => {
      const [title, ...lines] = part.split("\n");
      return `<h3>${esc(title)}</h3><ol class="site-spoken">${lines.filter(l => l.startsWith("1. ")).map(l => `<li>${esc(l.slice(3))}</li>`).join("")}</ol>`;
    });
    add("Screen reader", `<p>What a screen reader announces when it reads each example from start to end: Guidepup's virtual screen reader, the same in React, Vue, Svelte and Jinja. A simulation of the W3C name and role rules; NVDA and VoiceOver run separately in CI.</p>${parts.join("")}`);
  }
  const featurePath = `registry/components/${el.id}.feature`;
  if (el.kind === "component" && exists(featurePath)) add("Behavior", `<p>Every scenario runs in a real browser against React, Vue, Svelte and the Jinja HTML. <a href="https://github.com/CodeCaroS/joinery/blob/main/${featurePath}">Source: ${el.id}.feature</a></p>${gherkin(read_(featurePath))}`);
  const rel = edges.filter(e => e.from === el.id && !["uses-foundation", "used-by", "compares", "compared-in", "made-of"].includes(e.type));
  const usedBy = edges.filter(e => e.from === el.id && e.type === "used-by");
  const uses = edges.filter(e => e.from === el.id && e.type === "uses-foundation");
  if (rel.length || usedBy.length || uses.length) add("Relations", `<ul>${rel.map(e => `<li>${esc(labelOf(e.type))} ${elLink(e.to)}${e.note ? `: ${prose(e.note)}` : ""}</li>`).join("")}${uses.length ? `<li>uses ${uses.map(e => elLink(e.to)).join(", ")}</li>` : ""}${usedBy.length ? `<li>is used by ${usedBy.map(e => elLink(e.to)).join(", ")}</li>` : ""}</ul>`);
  if (el.anatomy?.length) add("Anatomy", `<dl class="site-dl">${el.anatomy.map(a => `<dt><code>.${esc(a.part)}</code></dt><dd>${prose(a.role)}</dd>`).join("")}</dl>`);
  if (el._tokens?.length || el.cssVars?.length) add("Tokens", `<ul class="site-tokens">${(el._tokens ?? []).map(n => `<li>${colorSwatch(n)}<code>--jn-${esc(n)}</code>${tokenByName.get(n)?.value ? ` <span class="site-quiet">${esc(tokenByName.get(n).value)}</span>` : ""}</li>`).join("")}</ul>${el.cssVars?.length ? `<h3>Component variables</h3><dl class="site-dl">${el.cssVars.map(v => `<dt><code>--jn-${esc(v.name)}</code></dt><dd>${prose(v.description)}</dd>`).join("")}</dl>` : ""}`);
  // What most readers came for stays open; the reference below it opens on demand. A page without examples
  // is about its rules, so those are open there.
  const open = new Set(["when-to-use", "options", "examples", "the-page", "why-these-parts", "code", ...(el.examples?.length && el.kind !== "page" ? [] : ["rules", "checklist", "glyphs"]), ...(el.kind === "foundation" ? ["tokens"] : [])]);
  // A foundation such as Color is its tokens: they come first.
  if (el.kind === "foundation") S.sort((a, b) => (b[0] === "tokens") - (a[0] === "tokens"));
  const closed = S.filter(([id]) => !open.has(id));
  const group = el.group ?? KIND_LABEL[el.kind] + "s";
  const siblings = elements.filter(e => e.kind === el.kind && e.group === el.group && e !== el);
  const main = `<article class="site-entry">
<h1>${esc(el.name)}</h1>
<p class="site-meta">${KIND_LABEL[el.kind]}${el.status ? ` · <a href="elements.html#status">${esc(el.status)}</a>` : ""}</p>
<p class="site-lead">${prose(el.summary)}</p>
<nav class="site-toc" aria-label="On this page"><ul>${S.map(([id, h]) => `<li><a href="#${id}">${esc(h)}</a></li>`).join("")}</ul></nav>
<div class="site-body">
${S.filter(([id]) => open.has(id)).map(([id, h, html]) => `<section aria-labelledby="${id}"><h2 id="${id}">${esc(h)}</h2>\n${html}\n</section>`).join("\n")}
${closed.length ? `<section aria-labelledby="reference"><h2 id="reference">Reference</h2>
<div class="jn-accordion site-parts">${closed.map(([id, h, html]) => `<details class="jn-disclosure site-part" id="${id}"><summary class="jn-disclosure__summary"><h3>${esc(h)}</h3></summary><div class="jn-disclosure__body">\n${html.replaceAll("<h3", "<h4").replaceAll("</h3>", "</h4>")}\n</div></details>`).join("\n")}</div></section>` : ""}
${siblings.length ? `<nav class="site-more" aria-labelledby="more"><h2 id="more">More in ${esc(group)}</h2><ul>${siblings.map(e => `<li><a href="${e.id}.html">${esc(e.name)}</a></li>`).join("")}</ul></nav>` : ""}
</div></article>`;
  writeFileSync(new URL(`${el.id}.html`, out), shell({ title: `${el.name} · joinery`, wide: true, inElements: el.kind === "page" ? "Pages" : true, ...(el.kind === "choice" ? { own: true, scripts: ["choice.js"] } : {}), crumbs: el.kind === "page" ? [["Pages", "pages.html"], [el.name]] : [["Elements", "elements.html"], [group, `elements.html?group=${KIND_GROUP[el.kind] ?? groupId(group)}`], [el.name]], main }));

  // Preview pages, one per example, and one theme comparison each.
  (el.examples ?? []).forEach((ex, i) => {
    // A whole page is the document itself, not an example with room around it.
    if (el.kind === "page") writeFileSync(new URL(`examples/${el.id}-1.html`, out), `${head({ title: `${el.name} · joinery example page`, depth: 1, extra: '<link rel="stylesheet" href="../assets/preview.css">' })}
<script type="module" src="../assets/joinery/behaviors/auto.js"></script>
<script type="module" src="../assets/page-preview.js"></script>
</head>
<body class="jn-root">
${shownHtml(el, ex, "../assets/").replace(/ (href|action)="(\/[^"#]*)(#[^"]*)?"/g, (m, k, to, hash = "") => (routes.has(to) ? ` ${k}="${routes.get(to)}-1.html${hash}"` : m))}
</body></html>
`);
    else    writeFileSync(new URL(`examples/${el.id}-${i + 1}.html`, out), `${head({ title: `${el.name}: ${ex.name} · joinery preview`, depth: 1, extra: '<link rel="stylesheet" href="../assets/preview.css">' })}
<script type="module" src="../assets/joinery/behaviors/auto.js"></script>
<script type="module" src="../assets/preview.js"></script>
</head>
<body class="jn-root"><main id="main" tabindex="-1" class="pv" data-element="${el.id}"><h1 class="jn-sr">${esc(`${el.name}: ${ex.name}`)}</h1>
${shownHtml(el, ex, "../assets/")}
</main></body></html>
`);
    const looks = themes.flatMap(t => [[t, "light"], [t, "dark"]]);
    writeFileSync(new URL(`compare/${el.id}-${i + 1}.html`, out), shell({
      title: `${el.name} in every theme · joinery`, depth: 1, inElements: el.kind === "page" ? "Pages" : true,
      crumbs: [el.kind === "page" ? ["Pages", "../pages.html"] : ["Elements", "../elements.html"], [el.name, `../${el.id}.html`], ["Compare themes"]],
      main: `<h1>${esc(el.name)}: ${esc(ex.name)}, in every theme</h1>
<p class="site-lead">The same HTML in all ${themes.length} built-in themes, light and dark. Each one passes the same contrast checks.</p>
<ul class="site-compare">${looks.map(([t, s]) => `<li><h2>${esc(t.label ?? t.name)}, ${s}</h2><iframe class="${el.kind === "page" ? "site-page" : "site-frame"}" src="../examples/${el.id}-${i + 1}.html?theme=${t.name}&amp;scheme=${s}" title="${esc(`${el.name} in ${t.name}, ${s}`)}" loading="lazy"></iframe></li>`).join("")}</ul>`,
    }));
  });
}

// ---------- Elements: components as tiles with a picture, patterns and foundations as lists ----------
const entry = e => `<li data-search="${esc(searchText(e))}" data-name="${esc(`${e.name} ${e.id}`.toLowerCase())}" data-tokens="${esc(tokenText(e))}">${e.kind === "component" ? picture(e) : ""}<a href="${e.id}.html">${esc(e.name).replace(/([a-z])(?=[A-Z])/g, "$1<wbr>")}</a>${e.status === "planned" ? ' <span class="site-quiet">planned</span>' : ""}<p>${prose(brief(e.summary))}</p></li>`;
const GROUPS = [
  ...COMPONENT_GROUPS.map(g => [groupId(g), g, elements.filter(e => e.kind === "component" && e.group === g)]),
  ...[["pattern", "Patterns"], ["choice", "Choices"], ["foundation", "Foundations"]].map(([k, label]) => [KIND_GROUP[k], label, elements.filter(e => e.kind === k)]),
].filter(([, , list]) => list.length);
const listed = GROUPS.reduce((n, [, , list]) => n + list.length, 0);
writeFileSync(new URL("elements.html", out), shell({
  title: "Elements · joinery", own: true, wide: true, scripts: ["index.js"],
  main: `<h1>Elements</h1>
<p class="site-lead">Components with live pictures, the choices between similar ones, and the patterns and foundations behind them. <a href="pages.html">See whole pages built with them</a>.</p>
<div class="site-index">
<form class="site-filter" role="search" data-filter>
  <div class="jn-field"><label class="jn-field__label" for="q">Search</label><input id="q" class="jn-field__control" type="search" autocomplete="off"></div>
  <div class="jn-chips site-groups" role="group" aria-label="Show only" data-group-filter><ul class="jn-chips__list">${GROUPS.map(([id, label, list]) => `<li><button type="button" class="jn-chip" aria-pressed="false" data-value="${id}"><span class="jn-chip__label">${esc(label)}</span><span class="jn-chip__count">${list.length}</span></button></li>`).join("")}</ul></div>
  <div class="site-result"><p class="site-quiet" role="status" data-count>${listed} elements</p><button type="button" class="jn-button jn-button--secondary jn-button--small" data-clear hidden><span class="jn-button__label">Show all</span></button></div>
</form>
<div class="site-results" data-results>
${GROUPS.map(([id, label, list]) => `<section class="site-group" data-group="${id}" aria-labelledby="g-${id}"><h2 id="g-${id}">${esc(label)}</h2>
<ul class="${list[0].kind === "component" ? "site-tiles" : "site-list"}">${list.map(entry).join("")}</ul></section>`).join("\n")}
<p class="site-empty" hidden data-empty>Nothing matches. Try a shorter word or show all. Whole pages, such as a sign-in page, are under <a href="pages.html">Pages</a>.</p>
<section aria-labelledby="status"><h2 id="status">Status</h2><dl class="site-dl">${Object.entries(STATUS_MEANING).map(([k, v]) => `<dt><code>${esc(k)}</code></dt><dd>${prose(v[0].toUpperCase() + v.slice(1))}.</dd>`).join("")}</dl></section>
</div></div>`,
}));

// ---------- Pages, and the first page ----------
// A page as a picture: the real page in a frame, made smaller, out of reach for keyboard and screen readers.
const shot = (page, query = "") => `<div class="site-shot" aria-hidden="true" inert><iframe src="examples/${page.id}-1.html${query}" title="" loading="lazy" tabindex="-1"></iframe></div>`;
writeFileSync(new URL("pages.html", out), shell({
  title: "Pages · joinery", wide: true,
  main: `<h1>Pages</h1>
<p class="site-lead">Whole pages made only of joinery, with nothing of their own in CSS. Open one, copy its code in your framework and put your data in.</p>
<ul class="site-shots">${pages.map(p => `<li>${shot(p)}<h2><a href="${p.id}.html">${esc(p.name)}</a></h2><p>${prose(p.summary)}</p></li>`).join("")}</ul>
${exists("evals/runs") ? '<p>There is also the <a href="playground.html">playground</a>: pages a coding agent built from one vague sentence, with its mistakes.</p>' : ""}`,
}));
const count = kind => elements.filter(e => e.kind === kind && e.status !== "planned").length;
const firstPage = byId.get("list-page"), schemeOf = i => (i % 2 ? "dark" : "light");
writeFileSync(new URL("index.html", out), shell({
  title: "joinery: a design system for React, Vue, Svelte and Jinja", wide: true, scripts: ["home.js"],
  main: `<div class="site-hero"><h1>Interfaces made of parts that fit</h1>
<p class="site-lead">joinery is a design system: ${count("component")} components for React, Vue, Svelte and Jinja, on one shared core of CSS. The same HTML everywhere, and every build checks contrast, keyboard use and what a screen reader would say.</p>
<div class="jn-cluster"><a class="jn-button jn-button--primary" href="start.html"><span class="jn-button__label">Start here</span></a><a class="jn-button jn-button--secondary" href="elements.html"><span class="jn-button__label">See the elements</span></a></div></div>
<section aria-labelledby="themes-title"><h2 id="themes-title">One page, ${themes.length} themes</h2>
<p>The same HTML each time. A theme sets colors, a font and the corners, each works in light and dark, and one whose contrast is too low does not build.</p>
<ul class="site-shots">${themes.map((t, i) => `<li>${shot(firstPage, `?theme=${t.name}&amp;scheme=${schemeOf(i)}`)}<h3>${esc(t.label ?? t.name)}</h3><p>shown ${schemeOf(i)}</p></li>`).join("")}</ul>
<p><a href="themes.html">Compare the themes or make your own</a></p></section>
<section aria-labelledby="ways"><h2 id="ways">Where to go</h2>
<ul class="site-points">
<li><h3><a href="start.html">Start here</a></h3><p>From an empty folder to a running page in your framework.</p></li>
<li><h3><a href="elements.html">Elements</a></h3><p>Every component with live examples, code and when not to use it.</p></li>
<li><h3><a href="pages.html">Pages</a></h3><p>${pages.length} whole pages to copy: a list with filters, a form in steps, settings and more.</p></li>
<li><h3><a href="elements.html?group=choices">Choices</a></h3><p>Which of several similar elements fits, for example Menu or Select.</p></li>
</ul></section>
<section aria-labelledby="different"><h2 id="different">What is different here</h2>
<ul class="site-points">
<li><h3>Rules with their sources</h3><p>Each element says when to use it, when not, and where each rule comes from. A rule without a source says so.</p></li>
<li><h3>Four integrations, one result</h3><p>Every example is rendered by all four and has to give the same HTML, also the code shown here.</p></li>
<li><h3>Behavior in plain sentences</h3><p>What a component does is written as Given, When, Then, and runs in a real browser.</p></li>
<li><h3>Made for coding agents too</h3><p>The whole system is also one data file and a DESIGN.md, so an agent picks the right part instead of inventing one.</p></li>
</ul></section>`,
}));

// ---------- Themes, and a custom theme made in the browser ----------
const swatchNames = ["paper", "ink", "quiet", "accent", "marker", "error", "ok"];
const sampleIds = ["button", "status-tag", "toggle-switch", "mark"].filter(id => byId.get(id)?.examples?.length);
const sample = sampleIds.map(id => byId.get(id).examples[0].html).join("\n");
writeFileSync(new URL("themes.html", out), shell({
  title: "Themes · joinery", scripts: ["themes-page.js"],
  main: `<h1>Themes</h1>
<p class="site-lead">A theme is colors, a font and corners, nothing else. Every built-in theme passes the same contrast checks in light and dark; one that fails does not build.</p>
<section aria-labelledby="built-in"><h2 id="built-in">Built in</h2>
<ul class="site-themes">${themes.map(t => `<li><h3>${esc(t.label ?? t.name)}</h3><p>${prose(t.description)}</p><p class="site-quiet">Font: ${t.font ? `<code>${esc(t.font)}</code>` : "system sans"} · Corners: ${t.corners ?? "slight"}</p>
<table class="site-table site-table--swatch"><caption class="jn-sr">${esc(t.name)} colors</caption><thead><tr><th scope="col">Color</th><th scope="col">Light</th><th scope="col">Dark</th></tr></thead><tbody>${swatchNames.map(k => `<tr><th scope="row">${k}</th>${t.colors[k].map(v => `<td><span class="site-swatch" data-swatch="${esc(v)}" aria-hidden="true"></span><code>${esc(v)}</code></td>`).join("")}</tr>`).join("")}</tbody></table></li>`).join("")}</ul>
</section>
<section aria-labelledby="custom"><h2 id="custom">Make your own</h2>
<p>Pick one accent color. joinery derives the rest in OKLCH and checks every pair against WCAG AA. The same function runs in <code>npm run theme -- new &lt;name&gt; --accent &lt;color&gt;</code>.</p>
<form class="site-maker" data-theme-maker>
  <div class="jn-field"><label class="jn-field__label" for="accent">Accent color</label><input id="accent" class="jn-field__control" type="color" value="#2f6f4f"></div>
  <div class="jn-field"><label class="jn-field__label" for="accent-hex">As hex</label><input id="accent-hex" class="jn-field__control" type="text" value="#2f6f4f" pattern="#[0-9a-fA-F]{6}" spellcheck="false" aria-describedby="accent-hint"><p class="jn-field__hint" id="accent-hint">Six digits, like #2f6f4f.</p></div>
</form>
<p role="status" class="site-quiet" data-maker-status></p>
<div class="site-maker__preview">${["light", "dark"].map(s => `<div class="site-maker__look" data-maker-look data-scheme="${s}"><p class="site-maker__label">${s}</p>${sample}</div>`).join("")}</div>
<h3>CSS</h3>
${codeBlock("maker-css", "Theme CSS", "", "css")}
</section>`,
}));

// ---------- Start here: START.md as a page ----------
// A small Markdown reader for the shapes START.md uses: headings, paragraphs, lists, tables and code.
const REPO = "https://github.com/CodeCaroS/joinery/blob/main/";
const inline = text => esc(text)
  .replace(/`([^`]+)`/g, "<code>$1</code>")
  .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
  .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (m, label, href) => `<a href="${/^https?:/.test(href) ? href : REPO + href}">${label}</a>`);
function markdown(text) {
  const lines = text.split("\n"), out = [];
  let codes = 0, section = "", lastPara = "";
  for (let i = 0; i < lines.length;) {
    const line = lines[i];
    if (line.startsWith("```")) {
      const lang = line.slice(3).trim(), body = [];
      for (i++; i < lines.length && !lines[i].startsWith("```"); i++) body.push(lines[i]);
      i++;
      // Named after the file the paragraph before it introduces ("Replace `src/App.jsx`:"), else the terminal.
      const file = lastPara.trim().endsWith(":") ? lastPara.match(/`([^`\s]+\.\w+)`/)?.[1] : null;
      out.push(codeBlock(`start-code-${++codes}`, `${file ?? (lang === "sh" ? "Terminal" : lang)}${section ? ` · ${section}` : ""}`, body.join("\n"), lang));
    } else if (/^#{1,3} /.test(line)) {
      const level = line.match(/^#+/)[0].length, title = line.slice(level + 1);
      const id = title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
      if (level === 2) section = title;
      out.push(`<h${level}${level > 1 ? ` id="${id}"` : ""}>${inline(title)}</h${level}>`); i++;
    } else if (line.startsWith("- ")) {
      const items = [];
      for (; i < lines.length && lines[i].startsWith("- "); i++) items.push(`<li>${inline(lines[i].slice(2))}</li>`);
      out.push(`<ul>${items.join("")}</ul>`);
    } else if (line.startsWith("|")) {
      const rows = [];
      for (; i < lines.length && lines[i].startsWith("|"); i++) rows.push(lines[i].slice(1, -1).split("|").map(c => c.trim()));
      const [headRow, , ...body] = rows;
      out.push(`<div class="site-scroll" tabindex="0" role="region" aria-label="${esc(headRow.filter(Boolean)[0] ?? "Table")} table"><table class="site-table"><thead><tr>${headRow.map(c => `<th scope="col">${inline(c)}</th>`).join("")}</tr></thead><tbody>${body.map(r => `<tr>${r.map((c, j) => j ? `<td>${inline(c)}</td>` : `<th scope="row">${inline(c)}</th>`).join("")}</tr>`).join("")}</tbody></table></div>`);
    } else if (line.trim()) {
      const para = [];
      for (; i < lines.length && lines[i].trim() && !/^(#|- |\||```)/.test(lines[i]); i++) para.push(lines[i]);
      lastPara = para.join(" ");
      out.push(`<p>${inline(lastPara)}</p>`);
    } else i++;
  }
  return out.join("\n");
}
writeFileSync(new URL("start.html", out), shell({ title: "Start here · joinery", main: markdown(read_("START.md")) }));

// ---------- Playground: the pages an agent built from weak prompts (evals/), the last two runs side by side ----------
const runs = exists("evals/runs") ? readdirSync(new URL("../evals/runs/", import.meta.url)).filter(d => /^\d+\.\d+\.\d+$/.test(d) && exists(`evals/runs/${d}/results.json`))
  .sort((a, b) => a.localeCompare(b, "en", { numeric: true })).slice(-2).reverse() : [];
if (runs.length) {
  const results = Object.fromEntries(runs.map(r => [r, JSON.parse(read_(`evals/runs/${r}/results.json`)).pages]));
  const { prompts } = JSON.parse(read_("evals/prompts.json"));
  const shown = (r, id) => results[r][id]?.used && exists(`evals/runs/${r}/${id}.rendered.html`);
  // evals/run.mjs saved each page without scripts, addresses and everything else that acts (.rendered.html). Here
  // it gets its CSP, joinery's CSS and behaviors, and a word to search engines that it is a sample.
  const PLAYGROUND_CSP = CSP.replace("style-src 'self'", "style-src 'self' 'unsafe-inline'");
  for (const r of runs) {
    mkdirSync(new URL(`playground/${r}/`, out), { recursive: true });
    for (const { id } of prompts.filter(p => shown(r, p.id))) {
      const parts = read_(`evals/runs/${r}/${id}.rendered.html`).split("<!-- head -->");
      if (parts.length !== 2 || !/^<!DOCTYPE html>\n<html lang="en"><head>$/.test(parts[0]) || /<script|<iframe|<meta|<base|<link|\son[a-z]+\s*=\s*["']/i.test(parts[1])) throw new Error(`evals/runs/${r}/${id}.rendered.html: not a cleaned sample; run npm run eval -- --score ${r}`);
      writeFileSync(new URL(`playground/${r}/${id}.html`, out), `${parts[0]}<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="${PLAYGROUND_CSP}"><meta name="referrer" content="no-referrer"><meta name="robots" content="noindex">
<script src="../../assets/boot.js"></script><link rel="stylesheet" href="../../assets/joinery/css/joinery.css"><script type="module" src="../../assets/joinery/behaviors/auto.js"></script>${parts[1]}`);
    }
  }
  const wrong = r => Object.entries(r.problems ?? {}).map(([kind, list]) => `<li>${esc(kind)}: ${esc(list.slice(0, 3).join("; "))}${list.length > 3 ? ` and ${list.length - 3} more` : ""}</li>`)
    .concat((r.missing ?? []).map(m => `<li>missing: ${esc(m)}</li>`), (r.avoided ?? []).map(m => `<li>wrong pick: ${esc(byId.get(m).name)}</li>`)).join("");
  writeFileSync(new URL("playground.html", out), shell({
    title: "Playground · joinery", wide: true, inElements: "Pages", crumbs: [["Pages", "pages.html"], ["Playground"]],
    main: `<h1>Playground</h1>
<p class="site-lead">Whole pages a coding agent built from one vague sentence and joinery's own instructions, nothing else. What it gets wrong more than once is fixed in joinery, and the run is repeated. The pages are samples with their mistakes, also in accessibility: don't copy them.</p>
${prompts.map(({ id, prompt }) => `<section aria-labelledby="p-${id}"><h2 id="p-${id}">“${esc(prompt)}”</h2>
<ul class="site-compare site-play">${runs.filter(r => shown(r, id)).map(r => `<li><h3>Version ${esc(r)}</h3><iframe class="site-page" src="playground/${r}/${id}.html" title="${esc(`${prompt}, version ${r}`)}" loading="lazy"></iframe>
<p><a href="playground/${r}/${id}.html">Open alone<span class="jn-sr">: ${esc(prompt)}, version ${esc(r)}</span></a></p>
<p>Picked ${results[r][id].used.map(elLink).join(", ")}.</p>${wrong(results[r][id]) ? `<details class="site-code-toggle"><summary>What it got wrong<span class="jn-sr"> in ${esc(prompt)}, version ${esc(r)}</span></summary><ul>${wrong(results[r][id])}</ul></details>` : "<p>Nothing found wrong.</p>"}</li>`).join("")}</ul></section>`).join("\n")}`,
  }));
}

writeFileSync(new URL(".nojekyll", out), "");
console.log(`site: ${elements.length} element pages, ${elements.reduce((n, e) => n + (e.examples?.length ?? 0), 0)} previews, themes page -> site/`);
