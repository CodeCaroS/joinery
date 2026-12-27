// Loads the registry (registry/**.json), the CSS and the tokens, and works out every relation,
// including the reverse side and the relations to foundations that follow from token use.
// Used by check-registry, build-docs and the tests, so they can never disagree.
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { usedIn } from "./example-code.mjs";
import { loadTokens, flatten } from "./tokens-lib.mjs";

const root = new URL("../", import.meta.url);
// Git on Windows can check files out with CRLF; everything here works with LF.
const read = path => readFileSync(new URL(path, root), "utf8").replace(/\r\n/g, "\n");
export const CSS_DIR = "packages/core/css/";
export const FRAMEWORKS = {
  react: { dir: "packages/react/src/", ext: ".jsx" },
  vue: { dir: "packages/vue/src/", ext: ".vue" },
  svelte: { dir: "packages/svelte/src/", ext: ".svelte" },
};
export const KINDS = { foundations: "foundation", components: "component", patterns: "pattern", choices: "choice", pages: "page" };
// Components are grouped by what they are for (#198): the docs site, README and gallery list them under these
// headings, in this order. check-registry requires one on every component.
export const COMPONENT_GROUPS = ["Actions", "Forms", "Choosing", "Navigation", "Feedback", "Overlays", "Content and data", "Charts", "Layout"];
// Which foundation a token group belongs to.
export const GROUP_TO_FOUNDATION = {
  color: "color", space: "space", radius: "radius", font: "typography", text: "typography", weight: "typography",
  leading: "typography", size: "sizing", focus: "focus", motion: "motion", photo: "elevation",
};

export const exists = path => existsSync(new URL(path, root));

/** var(--jn-xxx) names used in a CSS string, without the prefix, in order of first use. */
export function tokensUsedIn(css) {
  const seen = new Set();
  for (const m of css.replace(/\/\*[\s\S]*?\*\//g, "").matchAll(/var\(\s*--jn-([a-z0-9-]+)/g)) seen.add(m[1]);
  return [...seen];
}

export function loadRegistry() {
  const tokens = flatten(loadTokens());
  const tokenByName = new Map(tokens.map(t => [t.name, t]));
  const relationTypes = JSON.parse(read("registry/relations.json"));
  delete relationTypes.$description;
  const sources = JSON.parse(read("registry/sources.json"));
  delete sources.$description;

  const elements = [];
  for (const [folder, kind] of Object.entries(KINDS)) {
    for (const file of readdirSync(new URL(`registry/${folder}/`, root)).filter(f => f.endsWith(".json")).sort()) {
      const el = JSON.parse(read(`registry/${folder}/${file}`));
      el._file = `registry/${folder}/${file}`;
      el._expectedId = file.replace(/\.json$/, "");
      el._expectedKind = kind;
      // A whole page is a tree of components (body); its HTML stands beside it (tests/example-code.test.js writes it).
      if (kind === "page") {
        const html = `registry/pages/${el._expectedId}.html`;
        el.examples = [{ name: "The whole page", shows: el.summary, html: exists(html) ? read(html).trim() : "" }];
      }
      elements.push(el);
    }
  }
  elements.sort((a, b) => (a.order ?? 0) - (b.order ?? 0)); // the pages, in the order people meet them; the rest stays as read
  const byId = new Map(elements.map(e => [e.id, e]));

  // Tokens per element: components and base from their CSS, other foundations from their token groups.
  for (const el of elements) {
    el._css = (el.css ?? []).map(f => ({ file: f, exists: exists(CSS_DIR + f) }));
    if (el.css) {
      const used = new Set();
      for (const f of el._css.filter(c => c.exists)) tokensUsedIn(read(CSS_DIR + f.file)).forEach(t => used.add(t));
      el._vars = (el.cssVars ?? []).map(v => v.name);
      el._tokens = [...used].filter(t => !el._vars.includes(t));
    } else {
      el._tokens = tokens.filter(t => (el.tokenGroups ?? []).includes(t.group)).map(t => t.name);
    }
  }

  // The glyphs (--jn-glyph-*) are named by the icons foundation, not by tokens.
  const icons = byId.get("icons");
  const glyphs = new Set([...(icons?.glyphs ?? []), ...(icons?.glyphSettings ?? [])].map(g => `glyph-${g.name}`));
  for (const el of elements) el._tokens = el._tokens.filter(t => !glyphs.has(t));

  // Edges: declared ones, their inverse, and derived "uses foundation" edges.
  const edges = [];
  for (const el of elements) {
    for (const r of el.relations ?? []) {
      edges.push({ from: el.id, to: r.target, type: r.type, note: r.note ?? "", declared: true });
      const inv = relationTypes[r.type]?.inverse;
      if (inv) edges.push({ from: r.target, to: el.id, type: inv, note: r.note ?? "", declared: false });
    }
    if (el.kind === "component") {
      const foundations = new Set(el._tokens.map(t => GROUP_TO_FOUNDATION[tokenByName.get(t)?.group]).filter(Boolean));
      if (el.css) foundations.add("base");
      for (const f of [...foundations].sort()) {
        const via = el._tokens.filter(t => GROUP_TO_FOUNDATION[tokenByName.get(t)?.group] === f);
        edges.push({ from: el.id, to: f, type: "uses-foundation", note: via.join(", "), declared: false });
        edges.push({ from: f, to: el.id, type: "used-by", note: via.join(", "), declared: false });
      }
    }
  }
  // A choice (registry/choices) compares elements that people mix up: every option is an edge, so each option's
  // page leads back to the choice.
  for (const el of elements) for (const o of el.options ?? []) {
    edges.push({ from: el.id, to: o.element, type: "compares", note: o.choose, declared: false });
    edges.push({ from: o.element, to: el.id, type: "compared-in", note: o.choose, declared: false });
  }
  // Likewise a page and the components it is made of.
  const ids = new Map(elements.filter(e => e.kind === "component").map(e => [e.name, e.id]));
  for (const el of elements.filter(e => e.body)) for (const name of usedIn(el.body)) if (ids.has(name)) {
    const note = el.parts?.find(p => p.element === ids.get(name))?.why ?? "";
    edges.push({ from: el.id, to: ids.get(name), type: "made-of", note, declared: false });
    edges.push({ from: ids.get(name), to: el.id, type: "seen-on", note, declared: false });
  }
  return { tokens, tokenByName, relationTypes, sources, elements, byId, edges };
}

export const read_ = read;

/** The choices an element is an option of, each with its other options. */
export const choicesOf = (el, elements) => elements.filter(c => c.options?.some(o => o.element === el.id))
  .map(c => ({ choice: c, others: c.options.filter(o => o.element !== el.id) }));

// What a component's status promises (docs index and site).
export const STATUS_MEANING = {
  stable: "built in all four integrations and tested; its props, events and HTML change only with a CHANGELOG entry (under Breaking while joinery is 0.x, raising the minor version)",
  preview: "built in all four integrations and tested automatically; waits for the manual keyboard and screen reader run (#80) before it becomes stable, so its props, events and HTML may still change",
  planned: "described in the registry, not built yet; the API may still change",
  deprecated: "still works for at least one more minor release; the page names its replacement",
};
// The eight interaction states every interactive component names (registry field `interaction`), each
// with what it looks like or "n/a: <reason>". Checked by check-registry, shown on every component page.
export const INTERACTION_STATES = ["default", "hover", "focus", "active", "disabled", "loading", "error", "success"];
// Interactive: it reports events, or its examples hold a control (link, button, form field, summary, tabindex).
export const isInteractive = el => el.kind === "component" && (Boolean(el.events?.length)
  || (el.examples ?? []).some(ex => /<(button|a|input|select|textarea|summary)\b|tabindex="0"/.test(ex.html)));

// The manual checks of a component (registry field `tested`), one line each, and what is said without any.
export const testedLines = el => (el.tested ?? []).map(t => `${t.at}, version ${t.version}, ${t.with} with ${t.browser}: ${t.result === "pass" ? "no problem found" : "problem found"}${t.note ? `. ${t.note}` : ""}`);
export const NOT_TESTED = "No person has checked this component with a screen reader yet. The automated checks cover its names, roles and states; what they cannot tell is listed under What tests cannot see.";

// Who holds a component's state (the registry field "state").
export const STATE_MEANING = {
  none: "No state of its own: what it shows comes from its props.",
  own: "Holds its own state (open, copied, chosen theme) and reports changes; the app needs to do nothing.",
  controlled: "Controlled: the app holds the value or open state and sets it from the events (v-model, bind:value).",
  both: "Works on its own, and the app can also set the state through a prop and hear the changes.",
};

const TEXT = /(^|: )text\b/g; // the type, not a field of that name
/** A prop's type as the docs show it: "text" is a string, and React also takes elements there. */
export const shownType = type => type.replace(TEXT, "$1string");
const isText = p => p.type.search(TEXT) >= 0;
/** The sentence under a props table that says which props take elements in React, or "". */
export const elementsNote = props => {
  const names = (props ?? []).filter(isText).map(p => (p.type === "text" ? p.name : `the texts in ${p.name}`));
  return names.length ? `React also takes elements for ${names.join(", ")}.` : "";
};
