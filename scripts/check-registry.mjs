// Fails when the documentation and the code disagree. Run with `npm run check`.
import { loadRegistry, FRAMEWORKS, exists, tokensUsedIn, CSS_DIR, read_, STATE_MEANING, STATUS_MEANING } from "./registry-lib.mjs";
import { splitTop } from "./api-lib.mjs";
import { readdirSync } from "node:fs";
import { parseFeature } from "./gherkin-lib.mjs";

const { tokens, tokenByName, relationTypes, sources, elements, byId } = loadRegistry();
const errors = [], warnings = [];
const err = (el, msg) => errors.push(`${el?._file ?? "registry"}: ${msg}`);

// Sources: a known kind, a title, and an https URL unless it is a lead without one (an image).
const SOURCE_KINDS = ["standard", "docs", "article", "product", "lead"];
for (const [id, src] of Object.entries(sources)) {
  if (!SOURCE_KINDS.includes(src.kind)) err(null, `source "${id}": kind "${src.kind}" must be one of ${SOURCE_KINDS.join(", ")}`);
  if (!src.title) err(null, `source "${id}" needs a title`);
  if (src.url ? !/^https:\/\//.test(src.url) : src.kind !== "lead") err(null, `source "${id}" needs an https URL (only a lead may have none)`);
}

const ids = new Set();
for (const el of elements) {
  if (el.id !== el._expectedId) err(el, `id "${el.id}" must match the file name "${el._expectedId}"`);
  if (el.kind !== el._expectedKind) err(el, `kind "${el.kind}" must be "${el._expectedKind}" in this folder`);
  if (ids.has(el.id)) err(el, `duplicate id "${el.id}"`);
  ids.add(el.id);
  for (const key of ["name", "summary"]) if (!el[key]) err(el, `missing ${key}`);

  for (const rule of el.rules ?? []) {
    if (!rule.text) err(el, "rule without text");
    if (!Array.isArray(rule.sources)) err(el, `rule "${rule.text}" needs sources (or [] for own assessment)`);
    for (const s of rule.sources ?? []) if (!sources[s]) err(el, `unknown source "${s}" in rule "${rule.text}"`);
  }

  for (const r of el.relations ?? []) {
    if (!relationTypes[r.type]) err(el, `unknown relation type "${r.type}"`);
    if (!byId.has(r.target) && !elements.some(e => e.id === r.target)) err(el, `relation to unknown element "${r.target}"`);
    if (r.target === el.id) err(el, "relation to itself");
  }

  for (const c of el._css) if (!c.exists) err(el, `CSS file ${CSS_DIR}${c.file} does not exist`);
  for (const t of el._tokens) if (!tokenByName.has(t)) err(el, `uses unknown token --jn-${t}`);

  if (el.kind === "component") {
    for (const key of ["whenToUse", "whenNotToUse", "anatomy", "props", "a11y", "examples"]) {
      if (!el[key] || (Array.isArray(el[key]) && !el[key].length)) err(el, `component needs ${key}`);
    }
    if (!el.css?.length) err(el, "component needs at least one CSS file");
    if (!STATUS_MEANING[el.status]) err(el, `status must be one of ${Object.keys(STATUS_MEANING).join(", ")}`);
    // Where other attributes go (React ...rest, Vue $attrs, Svelte ...rest, Jinja keyword arguments); tests/parity.test.js checks it.
    if (!el.anatomy?.some(p => p.part === el.attributes)) err(el, `attributes must name the anatomy part that receives other attributes, got "${el.attributes}"`);
    if (!STATE_MEANING[el.state]) err(el, `state must be one of ${Object.keys(STATE_MEANING).join(", ")}`);
    if (["controlled", "both"].includes(el.state) && !el.events?.length && !el.model) err(el, `a ${el.state} component needs an event or a model`);
    // Python: one Jinja template per component, named by id, defining a macro named like the component.
    const jinja = `packages/python/src/joinery/templates/joinery/${el.id}.jinja`;
    if (!exists(jinja)) err(el, `missing Jinja macro ${jinja}`);
    else if (!new RegExp(`\\{%-?\\s*macro ${el.name}\\(`).test(read_(jinja))) err(el, `${jinja} does not define the macro ${el.name}`);
    for (const [fw, { dir, ext }] of Object.entries(FRAMEWORKS)) {
      if (!exists(`${dir}${el.name}${ext}`)) err(el, `missing ${fw} implementation ${dir}${el.name}${ext}`);
      const index = read_(`${dir}index.js`);
      if (!new RegExp(`["']\\./${el.name}\\${ext}["']`).test(index)) err(el, `${dir}index.js does not export ${el.name}`);
    }
    // Every class in the CSS is documented in the anatomy, and every anatomy part exists in the CSS.
    const css = el._css.filter(c => c.exists).map(c => read_(CSS_DIR + c.file)).join("\n");
    const own = el.css.at(-1);
    const ownCss = read_(CSS_DIR + own);
    const classes = new Set([...ownCss.replace(/\/\*[\s\S]*?\*\//g, "").matchAll(/\.(jn-[a-z0-9_-]+)/g)].map(m => m[1]));
    const parts = new Set(el.anatomy.map(a => a.part));
    for (const c of classes) {
      const base = c.replace(/--[a-z0-9-]+$/, "");
      if (!parts.has(base)) err(el, `class .${c} in ${own} is not described in anatomy`);
    }
    // A part marked "hook" is a class for scripts and tests that needs no rule of its own.
    const hooks = new Set(el.anatomy.filter(a => a.hook).map(a => a.part));
    for (const p of parts) if (!new RegExp(`\\.${p}(?![\\w-])`).test(css) && p !== "jn-sr" && !hooks.has(p)) err(el, `anatomy part ${p} has no CSS`);
    for (const ex of el.examples ?? []) if (!ex.name || typeof ex.html !== "string") err(el, "example needs name and html");
    // Behavior is described in Gherkin next to the registry entry and run in React, Vue, Svelte and Jinja.
    const featurePath = `registry/components/${el.id}.feature`;
    if (!exists(featurePath)) err(el, `missing behavior spec ${featurePath}`);
    else {
      try {
        const feature = parseFeature(read_(featurePath), featurePath);
        if (feature.name !== el.name) err(el, `${featurePath}: Feature name "${feature.name}" must be "${el.name}"`);
        if (!feature.scenarios.length) err(el, `${featurePath}: no scenarios`);
        el._scenarios = feature.scenarios.length;
      } catch (e) { err(el, `${featurePath}: ${e.message.split("\n")[0]}`); }
    }
  }
}

// CSS isolation (GUIDELINES): every selector in a component file targets a .jn- class in its first
// compound, or starts at :root and reaches a .jn- class (:root:has(.jn-…), :root[data-theme] .jn-…),
// so joinery never styles an app's own elements.
for (const file of readdirSync(new URL(`../${CSS_DIR}components/`, import.meta.url)).filter(f => f.endsWith(".css"))) {
  const css = read_(`${CSS_DIR}components/${file}`).replace(/\/\*[\s\S]*?\*\//g, "");
  for (const m of css.matchAll(/([^{};]+)\{/g)) {
    const selector = m[1].trim();
    if (selector.startsWith("@") || /^(from|to|[\d.]+%)(\s*,\s*(from|to|[\d.]+%))*$/.test(selector)) continue;
    for (const part of splitTop(selector)) {
      const first = part.split(/\s*[\s>+~]\s*(?![^(]*\))/)[0];
      // The class must be the compound's own, not one inside :not(), :has(), :is() or :where() …
      const own = first.replace(/:(not|has|is|where)\((?:[^()]|\([^()]*\))*\)/g, "");
      // … except :where(.jn-x) as the whole start, and :root only to react to a component or a theme.
      const ok = /^[a-z]*\.jn-/.test(own) || /^:where\(\.jn-/.test(first)
        || /^:root:has\(\.jn-[^)]*\)$/.test(first) || (/^:root\[data-theme[^\]]*\]$/.test(first) && /\s\.jn-/.test(part));
      if (!ok) errors.push(`${CSS_DIR}components/${file}: selector "${part}" does not start at a .jn- class (CSS isolation)`);
    }
  }
}

// Checks: every check with a pattern is run like a lint rule. css runs over all CSS, source over the
// React, Vue and Svelte implementations, the Jinja macros and the behaviors, html over the component examples. With unless, a file that
// also matches unless is fine (for "has X but no Y" checks).
const listCss = dir => readdirSync(new URL(`../${CSS_DIR}${dir}`, import.meta.url)).filter(f => f.endsWith(".css")).map(f => dir + f);
const cssAll = [...listCss("").filter(f => !["tokens.css", "joinery.css"].includes(f)), ...listCss("components/")];
const listDir = (dir, ext) => readdirSync(new URL(`../${dir}`, import.meta.url)).filter(f => f.endsWith(ext)).map(f => dir + f);
// The three framework packages, the Jinja macros and the framework-free behaviors they all share.
const sourceAll = [...Object.values(FRAMEWORKS).flatMap(({ dir, ext }) => listDir(dir, ext)),
  ...listDir("packages/python/src/joinery/templates/joinery/", ".jinja"), ...listDir("packages/core/behaviors/", ".js")];
const blankComments = text => text.replace(/\/\*[\s\S]*?\*\//g, m => m.replace(/[^\n]/g, " "));
// Comments may name what the code avoids (innerHTML, style=""): blank comments that start a line
// (// …, /* … */, and {# … #} in Jinja), keeping line numbers. Only at the start of a line, so a "/*"
// inside a string can't hide the code after it.
const blank = m => m.replace(/[^\n]/g, " ");
const blankSourceComments = (text, file) => {
  let out = text.replace(/^[ \t]*\/\*[\s\S]*?\*\//gm, blank).replace(/^[ \t]*\/\/.*$/gm, blank);
  if (file.endsWith(".jinja")) out = out.replace(/\{#[\s\S]*?#\}/g, blank);
  return out;
};
const targets = {
  css: () => cssAll.map(f => ({ name: f, where: CSS_DIR + f, text: blankComments(read_(CSS_DIR + f)) })),
  source: () => sourceAll.map(f => ({ name: f, where: f, text: blankSourceComments(read_(f), f) })),
  html: () => elements.filter(e => e.kind === "component").flatMap(e => (e.examples ?? []).map(ex => ({ name: e.id, where: `${e._file} example "${ex.name}"`, text: ex.html }))),
};
for (const el of elements) for (const c of el.checks ?? []) {
  if (!["never", "limited"].includes(c.status)) err(el, `check ${c.id}: status must be never or limited`);
  if (!c.reason) err(el, `check ${c.id}: missing reason`);
  for (const kind of Object.keys(targets)) {
    if (!c[kind]) continue;
    const re = new RegExp(c[kind], "i"), unless = c.unless && new RegExp(c.unless, "i");
    for (const t of targets[kind]()) {
      if ((c.allow ?? []).some(a => a.file === t.name)) continue;
      if (unless?.test(t.text)) continue;
      t.text.split("\n").forEach((line, i) => { if (re.test(line)) err(el, `${t.where}:${i + 1}: ${el.name} check "${c.text}" (${c.reason})`); });
    }
  }
  for (const a of c.allow ?? []) if (![...cssAll, ...sourceAll, ...elements.map(e => e.id)].includes(a.file)) err(el, `check ${c.id}: allowed file ${a.file} does not exist`);
}
// Anti-pattern 20: titles, labels and summaries in the examples end without a period.
for (const el of elements.filter(e => e.kind === "component")) for (const ex of el.examples ?? []) {
  for (const m of ex.html.matchAll(/<(h[1-6]|label|summary)\b[^>]*>([^<]*)</g)) {
    if (/\.\s*$/.test(m[2])) err(el, `example "${ex.name}": <${m[1]}> "${m[2]}" ends with a period`);
  }
}

// Elevation: at most two shadow strengths (Space, Typography and Elevation checks keep the CSS on the tokens).
const shadows = tokens.filter(t => t.group === "shadow");
if (shadows.length > 2) err(byId.get("elevation"), `${shadows.length} shadow tokens (${shadows.map(t => t.var).join(", ")}); at most two strengths`);

// Each relation is declared on one side only: the reverse is generated.
const declared = new Set();
for (const el of elements) for (const r of el.relations ?? []) {
  const inv = relationTypes[r.type]?.inverse;
  if (declared.has(`${r.target}|${inv}|${el.id}`)) err(el, `relation ${r.type} -> ${r.target} is already declared from the other side`);
  declared.add(`${el.id}|${r.type}|${r.target}`);
}

// Every CSS file belongs to an element, and every token is used somewhere.
const cssFiles = cssAll;
for (const f of cssFiles) if (!elements.some(e => e.css?.includes(f))) err(null, `${CSS_DIR}${f} belongs to no registry element`);
// joinery.css imports every CSS file, so the all-in-one bundle never misses a component.
const bundle = read_(CSS_DIR + "joinery.css");
for (const f of cssFiles) if (!bundle.includes(`@import "./${f}";`)) err(null, `${CSS_DIR}joinery.css does not import ${f}`);
const usedAnywhere = new Set(cssFiles.flatMap(f => tokensUsedIn(read_(CSS_DIR + f))));
for (const t of tokens) if (!usedAnywhere.has(t.name)) warnings.push(`token --jn-${t.name} is not used by any CSS`);
for (const id of Object.keys(sources)) {
  if (!elements.some(e => (e.rules ?? []).some(r => (r.sources ?? []).includes(id)))) warnings.push(`source "${id}" is cited by no rule`);
}

for (const w of warnings) console.warn(`warning: ${w}`);
if (errors.length) {
  for (const e of errors) console.error(`error: ${e}`);
  console.error(`\n${errors.length} error(s).`);
  process.exit(1);
}
const count = kind => elements.filter(e => e.kind === kind).length;
const scenarios = elements.reduce((n, e) => n + (e._scenarios ?? 0), 0);
console.log(`registry ok: ${count("foundation")} foundations, ${count("component")} components (${scenarios} behavior scenarios), ${count("pattern")} patterns, ${tokens.length} tokens, ${Object.keys(sources).length} sources.`);
