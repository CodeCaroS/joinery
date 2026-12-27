// Fails when the documentation and the code disagree. Run with `npm run check`.
import { loadRegistry, FRAMEWORKS, exists, tokensUsedIn, CSS_DIR, read_, STATE_MEANING, STATUS_MEANING, INTERACTION_STATES, isInteractive, COMPONENT_GROUPS } from "./registry-lib.mjs";
import { usedIn } from "./example-code.mjs";
import { splitTop } from "./api-lib.mjs";
import { KINDS, violations, copyPatterns, vagueLabels, testedProblems } from "./check-lib.mjs";
import { readdirSync } from "node:fs";
import { parseFeature } from "./gherkin-lib.mjs";

const { tokens, tokenByName, relationTypes, sources, elements, byId } = loadRegistry();
const { version } = JSON.parse(read_("package.json"));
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
  // Other names people search for (the docs search reads them). Optional.
  const { aliases } = el;
  if (aliases !== undefined && !(Array.isArray(aliases) && aliases.every(a => typeof a === "string" && a.trim() && a === a.trim().toLowerCase()) && new Set(aliases).size === aliases.length)) err(el, "aliases must be an array of unique, non-empty, lower-case strings");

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

  // A choice compares at least two known elements, each with when to pick it.
  if (el.kind === "choice") {
    if ((el.options ?? []).length < 2) err(el, "a choice needs at least two options");
    const seen = new Set();
    for (const o of el.options ?? []) {
      const target = elements.find(e => e.id === o.element);
      if (!target || target.kind === "choice") err(el, `option "${o.element}" is no component, pattern or foundation`);
      if (target?.status === "deprecated") err(el, `option "${o.element}" is deprecated`);
      if (seen.has(o.element)) err(el, `option "${o.element}" is listed twice`);
      seen.add(o.element);
      if (typeof o.choose !== "string" || !o.choose.trim().endsWith(".")) err(el, `option "${o.element}" needs "choose": when to pick it, as a sentence`);
    }
    if (!el.rules?.length) err(el, "a choice needs at least one rule");
  }

  // A page is made of known components, says why each important part is there, and has its own address in the demo.
  if (el.kind === "page") {
    if (!Array.isArray(el.body) || !el.body.length) err(el, "a page needs a body");
    if (!/^\/[a-z/-]*$/.test(el.route ?? "")) err(el, "a page needs a route");
    if (!Number.isInteger(el.order) || elements.some(e => e !== el && e.order === el.order)) err(el, "a page needs an order of its own");
    if (elements.some(e => e !== el && e.route === el.route)) err(el, `route ${el.route} is taken`);
    if (!el.examples[0].html) err(el, `missing registry/pages/${el.id}.html; run npx vitest run --project node tests/example-code.test.js -u`);
    if (/\sstyle="/.test(el.examples[0].html.replace(/<[^>]*class="[^"]*\bjn-[^>]*>/g, ""))) err(el, "a page has no styles of its own");
    const used = usedIn(el.body ?? []);
    for (const name of used) if (!elements.some(e => e.kind === "component" && e.name === name)) err(el, `unknown component "${name}"`);
    // A form sends its fields by name; without one the answer is lost. And with GET they would stand in the address.
    const inForms = (nodes, form) => { for (const n of nodes) if (typeof n !== "string") {
      if (n.tag === "form" && n.attrs?.method !== "post") err(el, "a form needs method post");
      const known = elements.find(e => e.name === n.c);
      if (form && known?.props.some(p => p.name === "id") && known.model && !["RadioGroup", "CheckboxGroup"].includes(n.c) && !n.props.name) err(el, `${n.c} "${n.props.id}" in a form needs a name`);
      inForms(n.children ?? [], form || n.tag === "form");
    } };
    inForms(el.body ?? [], false);
    if (!el.parts?.length) err(el, "a page says why its parts are there (parts)");
    for (const p of el.parts ?? []) if (!p.why?.endsWith(".") || !used.includes(elements.find(e => e.id === p.element)?.name)) err(el, `part "${p.element}" needs "why" as a sentence and has to be on the page`);
  }

  if (el.kind === "component") {
    for (const key of ["whenToUse", "whenNotToUse", "anatomy", "props", "a11y", "examples"]) {
      if (!el[key] || (Array.isArray(el[key]) && !el[key].length)) err(el, `component needs ${key}`);
    }
    if (!el.css?.length) err(el, "component needs at least one CSS file");
    if (!COMPONENT_GROUPS.includes(el.group)) err(el, `group must be one of ${COMPONENT_GROUPS.join(", ")}`);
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
    for (const ex of el.examples ?? []) {
      if (!ex.name || typeof ex.html !== "string") err(el, "example needs name and html");
      // #185: every example says what it shows, so the docs never present a preview without a point.
      if (typeof ex.shows !== "string" || !/^\S.{10,}\.$/s.test(ex.shows) || /[.!?]\s+[A-Z]/.test(ex.shows)) err(el, `example "${ex.name}" needs "shows": one sentence on what it shows, ending with a period`);
      if (ex.viewport !== undefined && ex.viewport !== "phone") err(el, `example "${ex.name}": viewport can only be "phone"`);
      // context: the HTML the preview places the example in (a label beside an icon), with {example} where it goes.
      if (ex.context !== undefined && (typeof ex.context !== "string" || ex.context.split("{example}").length !== 2)) err(el, `example "${ex.name}": context is HTML with {example} once`);
    }
    // Behavior is described in Gherkin next to the registry entry and run in React, Vue, Svelte and Jinja.
    const featurePath = `registry/components/${el.id}.feature`;
    if (!exists(featurePath)) err(el, `missing behavior spec ${featurePath}`);
    else {
      try {
        const feature = parseFeature(read_(featurePath), featurePath);
        if (feature.name !== el.name) err(el, `${featurePath}: Feature name "${feature.name}" must be "${el.name}"`);
        if (!feature.scenarios.length) err(el, `${featurePath}: no scenarios`);
        for (const s of feature.scenarios) if (!s.steps.length) err(el, `${featurePath}: scenario "${s.name}" has no steps`);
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
        || /^:root:has\(\.jn-.*\)$/.test(first) || (/^:root\[data-theme[^\]]*\]$/.test(first) && /\s\.jn-/.test(part));
      if (!ok) errors.push(`${CSS_DIR}components/${file}: selector "${part}" does not start at a .jn- class (CSS isolation)`);
    }
  }
}

// Checks: every check with a pattern is run like a lint rule; check-lib.mjs says what each kind of pattern
// searches.
const listCss = dir => readdirSync(new URL(`../${CSS_DIR}${dir}`, import.meta.url)).filter(f => f.endsWith(".css")).map(f => dir + f);
const cssAll = [...listCss("").filter(f => !["tokens.css", "joinery.css"].includes(f)), ...listCss("components/")];
const listDir = (dir, ext) => readdirSync(new URL(`../${dir}`, import.meta.url)).filter(f => f.endsWith(ext)).map(f => dir + f);
// The three framework packages, the Jinja macros with their Python helpers, and the framework-free behaviors
// they all share.
const sourceAll = [...Object.values(FRAMEWORKS).flatMap(({ dir, ext }) => listDir(dir, ext)),
  ...listDir("packages/python/src/joinery/templates/joinery/", ".jinja"), ...listDir("packages/python/src/joinery/", ".py"),
  ...listDir("packages/core/behaviors/", ".js")];
const blankComments = text => text.replace(/\/\*[\s\S]*?\*\//g, m => m.replace(/[^\n]/g, " "));
// Comments may name what the code avoids (innerHTML, style=""): blank comments that start a line
// (// …, /* … */, and {# … #} in Jinja), keeping line numbers. Only at the start of a line, so a "/*"
// inside a string can't hide the code after it.
const blank = m => m.replace(/[^\n]/g, " ");
const blankSourceComments = (text, file) => {
  let out = text.replace(/^[ \t]*\/\*[\s\S]*?\*\//gm, blank).replace(/^[ \t]*\/\/.*$/gm, blank);
  if (file.endsWith(".jinja")) out = out.replace(/\{#[\s\S]*?#\}/g, blank);
  if (file.endsWith(".py")) out = out.replace(/^[ \t]*#.*$/gm, blank);
  return out;
};
const cssFile = f => ({ name: f, where: CSS_DIR + f, text: blankComments(read_(CSS_DIR + f)) });
const targets = {
  css: () => cssAll.map(cssFile),
  // Declarations also cover the theme values in tokens.css.
  decl: () => [...cssAll, "tokens.css"].map(cssFile),
  source: () => sourceAll.map(f => ({ name: f, where: f, text: blankSourceComments(read_(f), f) })),
  tag: () => targets.source(),
  html: () => elements.filter(e => e.examples).flatMap(e => (e.examples ?? []).map(ex => ({ name: e.id, where: `${e._file} example "${ex.name}"`, text: ex.html }))),
};
for (const el of elements) for (const c of el.checks ?? []) {
  if (!["never", "limited"].includes(c.status)) err(el, `check ${c.id}: status must be never or limited`);
  if (!c.reason) err(el, `check ${c.id}: missing reason`);
  for (const kind of KINDS) {
    if (!c[kind]) continue;
    for (const t of targets[kind]()) {
      for (const line of violations(c, kind, t)) err(el, `${t.where}:${line}: ${el.name} check "${c.text}" (${c.reason})`);
    }
  }
  for (const a of c.allow ?? []) if (![...cssAll, "tokens.css", ...sourceAll, ...elements.map(e => e.id)].includes(a.file)) err(el, `check ${c.id}: allowed file ${a.file} does not exist`);
}
// States: every interactive component names all eight interaction states, with a look or "n/a: <reason>".
for (const el of elements.filter(e => e.kind === "component")) {
  const states = el.interaction;
  if (!states) { if (isInteractive(el)) err(el, `interactive component without "interaction": name ${INTERACTION_STATES.join(", ")} (a look, or "n/a: <reason>")`); continue; }
  const keys = Object.keys(states);
  if (keys.join() !== INTERACTION_STATES.join()) err(el, `interaction: keys must be ${INTERACTION_STATES.join(", ")} in this order (has ${keys.join(", ")})`);
  for (const [k, v] of Object.entries(states)) {
    if (typeof v !== "string" || !v.trim()) err(el, `interaction.${k}: describe the look, or write "n/a: <reason>"`);
    else if (/^n\/a\b/i.test(v) && !/^n\/a: \S/i.test(v)) err(el, `interaction.${k}: "n/a" needs a reason ("n/a: <reason>")`);
  }
}

// States in CSS: hover only on devices that can hover, a pressed state for every hovered control, and
// touch feedback of our own on every pressed control. Walks the rules of each component file with their
// enclosing at-rules and their declarations.
const HOVER_MEDIA = /@media[^{]*\(\s*(any-)?hover\s*:\s*hover\s*\)/;
const MOTION_ONLY = /prefers-reduced-motion\s*:\s*no-preference/;
const statesCheck = byId.get("states");
const allowedHover = new Set((statesCheck?.checks ?? []).find(c => c.id === "active-with-hover")?.allow?.map(a => a.file + " " + a.selector) ?? []);
// The hovered or pressed element's own compound: the part before the pseudo-class, without anything in
// parentheses (:not(…), :is(…), :has(…)), after the last combinator.
const ownCompound = (part, pseudo) => {
  let c = part.slice(0, part.indexOf(pseudo));
  while (/\([^()]*\)/.test(c)) c = c.replace(/\([^()]*\)/g, "");
  return c.split(/[\s>+~]+/).at(-1);
};
const hasClass = (compound, cls) => new RegExp(`${cls.replace(/[.-]/g, "\\$&")}(?![\\w-])`).test(compound);
for (const file of listCss("components/")) {
  const text = blankComments(read_(CSS_DIR + file));
  const rules = [], stack = [];
  let start = 0, line = 1, startLine = 1;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (ch === "\n") line++;
    if (ch === "{") {
      const prelude = text.slice(start, i).trim();
      stack.push({ prelude, rule: prelude.startsWith("@") ? null : { selector: prelude, parents: stack.map(s => s.prelude), line: startLine, body: "", from: i + 1 } });
      if (stack.at(-1).rule) rules.push(stack.at(-1).rule);
      start = i + 1; startLine = line;
    } else if (ch === "}") { const top = stack.pop(); if (top?.rule) top.rule.body = text.slice(top.rule.from, i); start = i + 1; startLine = line; }
    else if (ch === ";") { start = i + 1; startLine = line; }
    else if (/\s/.test(ch) && start === i) { start = i + 1; startLine = ch === "\n" ? line : startLine; }
  }
  const where = CSS_DIR + file;
  // Pressed rules that count: a real :active (not :not(:active)) outside a motion-only block, which
  // would leave reduced motion without any press.
  const pressedParts = rules.filter(r => !r.parents.some(p => MOTION_ONLY.test(p)))
    .flatMap(r => splitTop(r.selector).filter(q => /:active(?!\))/.test(q.replace(/:not\(:active\)/g, ""))));
  for (const r of rules.filter(r => r.selector.includes(":hover"))) {
    if (!r.parents.some(p => HOVER_MEDIA.test(p))) err(statesCheck, `${where}:${r.line}: "${r.selector}" uses :hover outside @media (hover: hover); touch screens keep it after a tap`);
    for (const part of splitTop(r.selector).filter(p => p.includes(":hover"))) {
      const compound = ownCompound(part, ":hover");
      if (/\[aria-disabled|:disabled/.test(compound)) continue; // resets a hover on a disabled control
      const cls = compound.match(/\.jn-[\w-]+/g)?.at(-1) ?? compound;
      if (allowedHover.has(`${file} ${cls}`)) continue;
      if (!cls.startsWith(".jn-")) { err(statesCheck, `${where}:${r.line}: the hovered element in "${part}" has no .jn- class of its own, so its pressed state can't be checked`); continue; }
      if (!pressedParts.some(q => hasClass(ownCompound(q, ":active"), cls) || hasClass(q.slice(0, q.indexOf(":active")), cls))) {
        err(statesCheck, `${where}:${r.line}: ${cls} has a hover state but no :active (pressed) rule that also works with reduced motion`);
      }
    }
  }
  // Every pressed element turns off the tap flash and double-tap zoom itself (a rule naming its class).
  const pressedClasses = new Set(pressedParts.map(q => ownCompound(q, ":active").match(/\.jn-[\w-]+/g)?.at(-1)).filter(Boolean));
  for (const cls of pressedClasses) {
    const base = cls.replace(/--[\w-]+$/, ""); // a modifier (.jn-button--quiet) is on an element that also has its base class
    const own = rules.filter(r => splitTop(r.selector).some(q => [cls, base].some(c => hasClass(q.split(/[\s>+~]+/).at(-1), c))));
    if (!own.some(r => /-webkit-tap-highlight-color:\s*transparent/.test(r.body))) err(statesCheck, `${where}: ${cls} has a pressed state but keeps the browser's tap flash (-webkit-tap-highlight-color: transparent)`);
    if (!own.some(r => /touch-action:\s*(manipulation|none)/.test(r.body))) err(statesCheck, `${where}: ${cls} has a pressed state but no touch-action: manipulation (a quick second tap zooms)`);
  }
}
for (const a of (statesCheck?.checks ?? []).flatMap(c => c.allow ?? [])) {
  if (!a.selector || !listCss("components/").includes(a.file)) err(statesCheck, `allowed ${a.file} ${a.selector ?? ""}: needs an existing component file and a selector`);
}

// Copy: filler words, stock lines and template residue in the registry and the hand-written docs, and
// button labels that name no action. The Copy foundation itself names the words and is left out, and so
// are source titles, which quote other people.
const copyEl = byId.get("copy");
if (copyEl) {
  const listJson = dir => readdirSync(new URL(`../${dir}`, import.meta.url)).filter(f => /\.(json|feature)$/.test(f)).map(f => dir + f);
  const copyFiles = [...["foundations", "components", "patterns", "choices", "pages"].flatMap(k => listJson(`registry/${k}/`)), "registry/relations.json",
    "GUIDELINES.md", "CONTRIBUTING.md", "START.md", "AGENTS.md", "RELEASING.md"].filter(f => f !== "registry/foundations/copy.json" && exists(f));
  const patterns = copyPatterns(copyEl);
  for (const f of copyFiles) read_(f).split("\n").forEach((line, i) => {
    for (const { check, re, instead } of patterns) if (re.test(line)) err(copyEl, `${f}:${i + 1}: ${check.text}: "${line.match(re)[0]}" (instead: ${instead})`);
  });
  const vague = new Set(copyEl.checks.find(c => c.id === "vague-labels")?.labels ?? []);
  for (const el of elements.filter(e => e.kind === "component" || e.examples)) {
    for (const p of el.props ?? []) if (typeof p.default === "string" && vague.has(p.default.replace(/^"|"$/g, "").toLowerCase())) err(copyEl, `${el._file}: prop ${p.name} defaults to ${p.default}, a label that names no action`);
    // Buttons, links and submit inputs: "Read more" and "here" are mostly link texts.
    for (const ex of el.examples ?? []) for (const { tag, label } of vagueLabels(ex.html, vague)) err(copyEl, `${el._file} example "${ex.name}": ${tag} "${label}" names no action`);
  }
}

// Anti-pattern 20: titles, labels and summaries in the examples end without a period.
for (const el of elements.filter(e => e.examples)) for (const ex of el.examples ?? []) {
  for (const m of ex.html.matchAll(/<(h[1-6]|label|summary)\b[^>]*>([^<]*)</g)) {
    if (/\.\s*$/.test(m[2])) err(el, `example "${ex.name}": <${m[1]}> "${m[2]}" ends with a period`);
  }
}

// Elevation: at most two shadow strengths (Space, Typography and Elevation checks keep the CSS on the tokens).
const shadows = tokens.filter(t => t.group === "shadow");
if (shadows.length > 2) err(byId.get("elevation"), `${shadows.length} shadow tokens (${shadows.map(t => t.var).join(", ")}); at most two strengths`);

// Each relation is declared on one side only: the reverse is generated.
const declared = new Set(), linked = new Set();
for (const el of elements) for (const r of el.relations ?? []) {
  const inv = relationTypes[r.type]?.inverse;
  if (declared.has(`${r.target}|${inv}|${el.id}`)) err(el, `relation ${r.type} -> ${r.target} is already declared from the other side`);
  // Any relation back, of whatever type, would show two links between the same pair.
  else if (linked.has(`${r.target}|${el.id}`)) err(el, `relation ${r.type} -> ${r.target}: ${r.target} already relates to ${el.id}; keep one`);
  declared.add(`${el.id}|${r.type}|${r.target}`);
  linked.add(`${el.id}|${r.target}`);
}

// Every CSS file belongs to an element, and every token is used somewhere.
const cssFiles = cssAll;
for (const f of cssFiles) if (!elements.some(e => e.css?.includes(f))) err(null, `${CSS_DIR}${f} belongs to no registry element`);
// joinery.css imports every CSS file, so the all-in-one bundle never misses a component. tailwind.css is the
// other way round: it imports the bundle, for apps with Tailwind.
const bundle = read_(CSS_DIR + "joinery.css");
for (const f of cssFiles.filter(f => f !== "tailwind.css")) if (!bundle.includes(`@import "./${f}";`)) err(null, `${CSS_DIR}joinery.css does not import ${f}`);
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
console.log(`registry ok: ${count("foundation")} foundations, ${count("component")} components (${scenarios} behavior scenarios), ${count("pattern")} patterns, ${count("choice")} choices, ${count("page")} pages, ${tokens.length} tokens, ${Object.keys(sources).length} sources.`);
